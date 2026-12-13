-- WC-INT-01 M3: transaction-bound, private canonical content administration.
-- No Data API wrapper, automated publication, or hosted connection is added.
create role testerlab_publisher nologin noinherit nobypassrls nocreatedb nocreaterole noreplication;
grant testerlab_publisher to postgres with inherit false, set true;
grant usage on schema platform, private to testerlab_publisher;
grant create on schema private to testerlab_publisher;
grant select, insert, update on table platform.content_domains, platform.content_modules,
  platform.content_lessons, platform.assessment_definitions, platform.content_practices,
  platform.content_practice_lessons, platform.question_bank, private.content_registry_state
to testerlab_publisher;
grant delete on platform.content_practice_lessons to testerlab_publisher;
grant usage on sequence platform.assessment_definitions_id_seq to testerlab_publisher;

do $$
declare
  table_name regclass;
begin
  foreach table_name in array array[
    'platform.content_domains'::regclass, 'platform.content_modules'::regclass,
    'platform.content_lessons'::regclass, 'platform.assessment_definitions'::regclass,
    'platform.content_practices'::regclass, 'platform.content_practice_lessons'::regclass,
    'platform.question_bank'::regclass, 'private.content_registry_state'::regclass
  ] loop
    execute format('create policy publisher_read on %s for select to testerlab_publisher using (true)',table_name);
    execute format('create policy publisher_insert on %s for insert to testerlab_publisher with check (true)',table_name);
    execute format('create policy publisher_update on %s for update to testerlab_publisher using (true) with check (true)',table_name);
  end loop;
end
$$;
create policy publisher_remove_link on platform.content_practice_lessons
  for delete to testerlab_publisher using (true);

grant execute on function private.validate_content_registry(),
  private.lock_content_publication_shared(), private.lock_content_publication_exclusive(),
  private.is_question_bank_id(text), private.question_bank_has_text(text),
  private.valid_question_bank_options(jsonb), private.valid_question_bank_references(jsonb),
  private.valid_question_bank_payload(text,text,text,text,integer,text,jsonb,jsonb,text,jsonb,jsonb),
  private.question_bank_presentation(text,text,text,text,integer,text,jsonb,jsonb),
  private.build_quiz_question_snapshot(text,text,text,text,integer,text,jsonb,jsonb,text,jsonb,jsonb),
  private.grade_quiz_selection(text,jsonb,jsonb,jsonb), private.quiz_graded_question(jsonb,jsonb),
  private.quiz_assignment_question(jsonb)
to testerlab_publisher;

-- Only authored content: no owner or history reads, and no storage timestamps
-- in the semantic projection. Caller must first take the publication lock.
create function private.publication_read_v2()
returns jsonb language sql stable security invoker set search_path = ''
return jsonb_build_object(
  'state',(select jsonb_build_object('schemaVersion',schema_version,'contentDigest',content_digest,
    'sourceRevision',source_revision,'questionBankRevision',question_bank_revision::text)
    from private.content_registry_state where registry_key='singleton'),
  'manifest',jsonb_build_object(
    'schemaVersion',1,
    'domains',(select coalesce(jsonb_agg(to_jsonb(d) order by d.id collate "C"),'[]'::jsonb)
      from platform.content_domains d),
    'modules',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'domainId',domain_id,'status',status)
      order by id collate "C"),'[]'::jsonb) from platform.content_modules),
    'lessons',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'moduleId',module_id,'version',version,'status',status)
      order by id collate "C"),'[]'::jsonb) from platform.content_lessons),
    'assessments',(select coalesce(jsonb_agg(jsonb_build_object('purpose',purpose,'version',version,
      'questionCount',question_count) || case when lesson_id is not null then jsonb_build_object('lessonId',lesson_id)
      else jsonb_build_object('moduleId',module_id) end
      order by purpose collate "C",coalesce(lesson_id,module_id) collate "C"),'[]'::jsonb)
      from platform.assessment_definitions),
    'practices',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'moduleId',p.module_id,'componentKey',p.component_key,
      'engineVersion',p.engine_version,'version',p.version,'assessmentMethod',p.assessment_method,'config',p.config,
      'status',p.status,'lessonIds',coalesce((select jsonb_agg(link.lesson_id order by link.lesson_id collate "C")
        from platform.content_practice_lessons link where link.practice_id=p.id),'[]'::jsonb))
      order by p.id collate "C"),'[]'::jsonb) from platform.content_practices p)),
  'questions',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'lessonId',lesson_id,'type',question_type,
    'difficulty',difficulty,'version',version,'status',status,'content',content,'options',options,
    'correctAnswers',correct_answer_ids,'explanation',explanation,'references',coalesce("references",'[]'::jsonb),
    'translations',case when translations ? 'en' then
      jsonb_set(translations,'{en,references}',coalesce(translations #> '{en,references}','[]'::jsonb))
      else null end)
    order by id collate "C"),'[]'::jsonb) from platform.question_bank)
);

create function private.publication_fingerprint_v2(p_snapshot jsonb)
returns text language sql immutable security invoker set search_path = ''
return encode(sha256(convert_to(p_snapshot::text,'UTF8')),'hex');

create function private.publication_snapshot_v2()
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  snapshot jsonb;
begin
  perform private.lock_content_publication_shared();
  snapshot := private.publication_read_v2();
  return snapshot || jsonb_build_object('fingerprint',private.publication_fingerprint_v2(snapshot));
end
$$;

-- Measure the actual authoritative snapshot and result encodings. 'false' can
-- be one byte longer than 'true'. History includes original snapshot, choices,
-- position and correctness. Charge the greatest envelope per question for
-- a deterministic safe bound; the fixed outer envelopes are under 1 KiB.
create function private.publication_wire_bytes_v2(p_question jsonb)
returns bigint language plpgsql immutable security invoker set search_path = ''
as $$
declare
  snapshot jsonb;
  selected jsonb;
  feedback jsonb;
begin
  if not coalesce(private.valid_question_bank_payload(
    p_question->>'id',p_question->>'lessonId',p_question->>'type',p_question->>'difficulty',
    (p_question->>'version')::integer,p_question->>'content',p_question->'options',
    p_question->'correctAnswers',p_question->>'explanation',p_question->'references',
    nullif(p_question->'translations','null'::jsonb)
  ),false) then
    raise exception using errcode='23514',message='PUBLICATION_INVALID_BANK_ROW';
  end if;
  snapshot := private.build_quiz_question_snapshot(
    p_question->>'id',p_question->>'lessonId',p_question->>'type',p_question->>'difficulty',
    (p_question->>'version')::integer,p_question->>'content',p_question->'options',
    p_question->'correctAnswers',p_question->>'explanation',p_question->'references',
    nullif(p_question->'translations','null'::jsonb)
  );
  select case when p_question->>'type'='SINGLE_CHOICE' then jsonb_build_array(
    (array_agg(o->'id' order by octet_length(convert_to((o->'id')::text,'UTF8')) desc, o->>'id' collate "C"))[1])
    else jsonb_agg(o->'id' order by o->>'id' collate "C") end
  into selected from jsonb_array_elements(snapshot->'options') item(o);
  feedback := private.quiz_graded_question(snapshot,selected) || '{"isCorrect":false}'::jsonb;
  return greatest(
    octet_length(convert_to(snapshot::text,'UTF8')),
    octet_length(convert_to(private.quiz_assignment_question(snapshot)::text,'UTF8')),
    octet_length(convert_to(feedback::text,'UTF8')),
    octet_length(convert_to(jsonb_build_object('questionId',snapshot->'questionId',
      'questionVersion',snapshot->'questionVersion','position',200,'isCorrect',false,
      'selectedAnswerIds',selected,'questionSnapshot',snapshot-array['questionId','questionVersion'])::text,'UTF8'))
  ) + 2;
exception when invalid_parameter_value then
  raise exception using errcode='23514',message='PUBLICATION_UNCONSTRUCTIBLE_QUESTION';
end
$$;

-- Read-only computation on the full proposed release, not intermediate rows.
-- Choose one maximum from every module member, then the largest remaining
-- distinct questions. Ranking is stable even for equal byte lengths.
create function private.publication_coverage_v2(p_release jsonb)
returns jsonb language plpgsql immutable security invoker set search_path = ''
as $$
declare
  report jsonb;
begin
  if octet_length(convert_to(p_release::text,'UTF8'))>33554432 then
    raise exception using errcode='22023',message='PUBLICATION_TOO_LARGE';
  end if;
  if exists (
    with domains as (
      select * from jsonb_to_recordset(p_release #> '{manifest,domains}') t(id text,status text)
    ), modules as (
      select * from jsonb_to_recordset(p_release #> '{manifest,modules}') t(id text,"domainId" text,status text)
    ), lessons as (
      select * from jsonb_to_recordset(p_release #> '{manifest,lessons}') t(id text,"moduleId" text,status text)
    ), practices as (
      select * from jsonb_to_recordset(p_release #> '{manifest,practices}')
        t(id text,"moduleId" text,status text,"lessonIds" jsonb)
    ), edges as (
      select m.status child,d.status parent from modules m left join domains d on d.id=m."domainId"
      union all select l.status,m.status from lessons l left join modules m on m.id=l."moduleId"
      union all select p.status,m.status from practices p left join modules m on m.id=p."moduleId"
      union all select q->>'status',l.status from jsonb_array_elements(p_release->'questions') q
        left join lessons l on l.id=q->>'lessonId'
      union all select p.status,case when l."moduleId"=p."moduleId" then l.status end
        from practices p cross join lateral jsonb_array_elements_text(p."lessonIds") link(lesson_id)
        left join lessons l on l.id=link.lesson_id
    )
    select from edges where parent is null or child is null
      or (child='published' and parent<>'published')
      or (child='archived' and parent='draft')
  ) then
    raise exception using errcode='23514',message='PUBLICATION_INVALID_ANCESTRY';
  end if;
  with lessons as materialized (
    select id, "moduleId" module_id
    from jsonb_to_recordset(p_release #> '{manifest,lessons}') as l(id text, "moduleId" text,status text)
    where status='published'
  ), modules as (
    select id from jsonb_to_recordset(p_release #> '{manifest,modules}') as m(id text,status text)
    where status='published'
  ), definitions as (
    select * from jsonb_to_recordset(p_release #> '{manifest,assessments}') as
      a("lessonId" text,"moduleId" text,"questionCount" integer)
  ), measured as materialized (
    select q->>'id' id,q->>'lessonId' lesson_id,q->>'status' status,private.publication_wire_bytes_v2(q) bytes
    from jsonb_array_elements(p_release->'questions') q
  ), scoped as (
    select measured.id,lesson_id,l.module_id,bytes,
      row_number() over(partition by lesson_id order by bytes desc,measured.id collate "C") as lesson_rank
    from measured join lessons l on l.id=measured.lesson_id where measured.status='published'
  ), ranked as (
    select *,row_number() over(partition by module_id
      order by (lesson_rank=1) desc,bytes desc,id collate "C") as module_rank from scoped
  ), lesson_bounds as (
    select l.id,d."questionCount" required,count(r.id) availability,
      coalesce(sum(r.bytes) filter(where r.lesson_rank<=d."questionCount"),0) bytes
    from lessons l left join definitions d on d."lessonId"=l.id
    left join ranked r on r.lesson_id=l.id group by l.id,d."questionCount"
  ), module_members as (
    select m.id,count(l.id) lesson_count,count(l.id) filter(where lb.availability>0) covered
    from modules m left join lessons l on l.module_id=m.id
    left join lesson_bounds lb on lb.id=l.id group by m.id
  ), module_bounds as (
    select m.id,m.lesson_count,m.covered,greatest(d."questionCount",m.lesson_count) required,
      d."questionCount" configured,count(r.id) availability,
      coalesce(sum(r.bytes) filter(where r.module_rank<=greatest(d."questionCount",m.lesson_count)),0) bytes
    from module_members m left join definitions d on d."moduleId"=m.id
    left join ranked r on r.module_id=m.id group by m.id,m.lesson_count,m.covered,d."questionCount"
  )
  select jsonb_build_object(
    'checkedQuestions',(select count(bytes) from measured),
    'publishedLessons',(select count(*) from lesson_bounds),'publishedModules',(select count(*) from module_bounds),
    'coverageOk',not exists(select from lesson_bounds where required is null or availability<required)
      and not exists(select from module_bounds where configured is null or required not between 1 and 200
        or lesson_count not between 1 and 200 or covered<>lesson_count or availability<required),
    'maxLessonBytes',1024+coalesce((select max(bytes) from lesson_bounds),0),
    'maxModuleBytes',1024+coalesce((select max(bytes) from module_bounds),0)
  ) into report;
  if not (report->>'coverageOk')::boolean then
    raise exception using errcode='23514',message='PUBLICATION_INSUFFICIENT_COVERAGE';
  end if;
  if greatest((report->>'maxLessonBytes')::bigint,(report->>'maxModuleBytes')::bigint)>2097152 then
    raise exception using errcode='23514',message='PUBLICATION_UNCONSTRUCTIBLE_ASSESSMENT';
  end if;
  return report - 'coverageOk';
end
$$;

create function private.publication_manifest_text_v2(p_value jsonb)
returns text language plpgsql immutable security invoker set search_path = ''
as $$
begin
  case jsonb_typeof(p_value)
    when 'object' then
      -- Canonical manifest keys are from the fixed ASCII metadata/engine schemas.
      return '{'||coalesce((select string_agg(to_jsonb(key)::text||':'||
        private.publication_manifest_text_v2(value),',' order by key collate "C") from jsonb_each(p_value)),'')||'}';
    when 'array' then
      return '['||coalesce((select string_agg(private.publication_manifest_text_v2(value),',' order by n)
        from jsonb_array_elements(p_value) with ordinality t(value,n)),'')||']';
    else return p_value::text;
  end case;
end
$$;

create function private.publication_check_transition_v2(p_previous jsonb,p_release jsonb,p_changes jsonb)
returns void language plpgsql immutable security invoker set search_path = ''
as $$
declare
  prior jsonb := p_previous->'manifest';
  wanted jsonb := p_release->'manifest';
  family text;
begin
  foreach family in array array['domains','modules','lessons','practices','assessments'] loop
    if exists (
      select from jsonb_array_elements(prior->family) o
      left join jsonb_array_elements(wanted->family) n on
        case when family='assessments' then
          (o->>'purpose',coalesce(o->>'lessonId',o->>'moduleId'))=
          (n->>'purpose',coalesce(n->>'lessonId',n->>'moduleId'))
        else o->>'id'=n->>'id' end
      where n is null or (o->>'version')::integer>(n->>'version')::integer
        or (o->>'status' in ('published','archived') and n->>'status'='draft')
    ) then
      raise exception using errcode='23514',message='PUBLICATION_ARCHIVE_OR_VERSION_REQUIRED';
    end if;
  end loop;
  if exists (
    select from jsonb_array_elements(prior->'lessons') o
    join jsonb_array_elements(wanted->'lessons') n on o->>'id'=n->>'id'
    where o->'version'=n->'version' and o->'moduleId'<>n->'moduleId'
  ) or exists (
    select from jsonb_array_elements(prior->'practices') o
    join jsonb_array_elements(wanted->'practices') n on o->>'id'=n->>'id'
    where o->'version'=n->'version' and o-'status'<>n-'status'
  ) or exists (
    select from jsonb_array_elements(prior->'assessments') o
    join jsonb_array_elements(wanted->'assessments') n on
      (o->>'purpose',coalesce(o->>'lessonId',o->>'moduleId'))=
      (n->>'purpose',coalesce(n->>'lessonId',n->>'moduleId'))
    where o->'version'=n->'version' and (o->'questionCount'<>n->'questionCount' or
      (o->>'purpose'='MODULE_QUIZ' and
        array(select l->>'id' collate "C" from jsonb_array_elements(prior->'lessons') l
          where l->'moduleId'=o->'moduleId' and l->>'status'='published' order by 1)
        <>
        array(select l->>'id' collate "C" from jsonb_array_elements(wanted->'lessons') l
          where l->'moduleId'=n->'moduleId' and l->>'status'='published' order by 1)))
  ) then
    raise exception using errcode='23514',message='PUBLICATION_SEMANTIC_VERSION_REQUIRED';
  end if;
  if jsonb_array_length(p_changes)>500 or exists (
    select from jsonb_array_elements(p_changes) c group by c #>> '{question,id}' having count(*)>1
  ) or exists (
    select from jsonb_array_elements(p_changes) c
    join jsonb_array_elements(p_previous->'questions') o on o->>'id'=c #>> '{question,id}'
    cross join lateral (select c->'question' n) supplied
    where (o->>'version')::integer>(n->>'version')::integer or
      (o->>'status' in ('published','archived') and n->>'status'='draft') or
      (o->'version'=n->'version' and (
        o->'lessonId'<>n->'lessonId' or o->'type'<>n->'type'
        or not ((o->'correctAnswers') @> (n->'correctAnswers') and (n->'correctAnswers') @> (o->'correctAnswers'))
        or array(select v->>'id' collate "C" from jsonb_array_elements(o->'options') v order by 1)
          <>array(select v->>'id' collate "C" from jsonb_array_elements(n->'options') v order by 1)
        or (o-'status'<>n-'status' and c->'reviewedPresentation' is distinct from 'true'::jsonb)
      ))
  ) or (select coalesce(jsonb_agg(q order by q->>'id' collate "C"),'[]'::jsonb) from (
    select o q from jsonb_array_elements(p_previous->'questions') o
    where not exists (select from jsonb_array_elements(p_changes) c where c #>> '{question,id}'=o->>'id')
    union all select c->'question' from jsonb_array_elements(p_changes) c
  ) all_rows) is distinct from p_release->'questions' then
    raise exception using errcode='23514',message='PUBLICATION_INVALID_BANK_CHANGESET';
  end if;
end
$$;

create function private.publication_verify_plan_v2(p_before text,p_expected jsonb,p_after jsonb,p_release jsonb,p_changes jsonb)
returns jsonb language plpgsql volatile security invoker set search_path = ''
as $$
declare
  snapshot jsonb := private.publication_read_v2();
  manifest jsonb := p_release->'manifest';
  registry_changed boolean;
  bank_changed boolean;
  next_revision numeric;
  expected_digest text;
begin
  if private.publication_fingerprint_v2(snapshot) is distinct from p_before
    or snapshot->'state' is distinct from p_expected then
    raise exception using errcode='40001',message='PUBLICATION_STALE_PLAN';
  end if;
  if p_expected='null'::jsonb and (
    (select sum(jsonb_array_length(value)) from jsonb_each((snapshot->'manifest')-'schemaVersion'))<>0
    or jsonb_array_length(snapshot->'questions')<>0
  ) then
    raise exception using errcode='23514',message='PUBLICATION_REQUIRES_EMPTY_TARGET';
  end if;
  if jsonb_typeof(p_changes) is distinct from 'array'
    or jsonb_typeof(p_release->'questions') is distinct from 'array'
    or manifest->'schemaVersion' is distinct from '1'::jsonb
    or p_after->'schemaVersion' is distinct from '1'::jsonb
    or p_after->>'sourceRevision' is null
    or p_after->>'sourceRevision' collate "C" !~ '^[a-f0-9]{40}$' then
    raise exception using errcode='22023',message='PUBLICATION_INVALID_PLAN';
  end if;
  registry_changed := p_expected='null'::jsonb or snapshot->'manifest'<>manifest;
  bank_changed := snapshot->'questions'<>p_release->'questions';
  next_revision := coalesce((p_expected->>'questionBankRevision')::numeric,0)+bank_changed::integer;
  expected_digest := encode(sha256(convert_to(private.publication_manifest_text_v2(manifest),'UTF8')),'hex');
  if p_after->>'questionBankRevision' is distinct from next_revision::text
    or next_revision>9223372036854775807
    or p_after->>'contentDigest' is distinct from expected_digest
    or (not registry_changed and (p_after->>'sourceRevision',p_after->>'contentDigest')
      is distinct from (p_expected->>'sourceRevision',p_expected->>'contentDigest')) then
    raise exception using errcode='23514',message='PUBLICATION_INCORRECT_FINAL_STATE';
  end if;
  perform private.publication_check_transition_v2(snapshot,p_release,p_changes);
  return private.publication_coverage_v2(p_release);
end
$$;

create function private.publication_dry_run_v2(p_before text,p_expected jsonb,p_after jsonb,p_release jsonb,p_changes jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
begin
  perform private.lock_content_publication_shared();
  return private.publication_verify_plan_v2(p_before,p_expected,p_after,p_release,p_changes);
end
$$;

create function private.publication_write_manifest_v2(p_manifest jsonb)
returns void language plpgsql volatile security invoker set search_path = ''
as $$
begin
  insert into platform.content_domains as d(id,status)
    select id,status from jsonb_to_recordset(p_manifest->'domains') t(id text,status text)
    on conflict(id) do update set status=excluded.status where d.status<>excluded.status;
  insert into platform.content_modules as m(id,domain_id,status)
    select id,"domainId",status from jsonb_to_recordset(p_manifest->'modules') t(id text,"domainId" text,status text)
    on conflict(id) do update set domain_id=excluded.domain_id,status=excluded.status
    where (m.domain_id,m.status)<>(excluded.domain_id,excluded.status);
  insert into platform.content_lessons as l(id,module_id,version,status)
    select id,"moduleId",version,status from jsonb_to_recordset(p_manifest->'lessons') t(id text,"moduleId" text,version integer,status text)
    on conflict(id) do update set module_id=excluded.module_id,version=excluded.version,status=excluded.status
    where (l.module_id,l.version,l.status)<>(excluded.module_id,excluded.version,excluded.status);
  update platform.assessment_definitions a set question_count=(n->>'questionCount')::integer,version=(n->>'version')::integer
    from jsonb_array_elements(p_manifest->'assessments') n
    where (a.purpose,coalesce(a.lesson_id,a.module_id))=(n->>'purpose',coalesce(n->>'lessonId',n->>'moduleId'))
      and (a.question_count,a.version)<>((n->>'questionCount')::integer,(n->>'version')::integer);
  insert into platform.assessment_definitions(purpose,lesson_id,module_id,question_count,version)
    select n->>'purpose',n->>'lessonId',n->>'moduleId',(n->>'questionCount')::integer,(n->>'version')::integer
    from jsonb_array_elements(p_manifest->'assessments') n
    where not exists (select from platform.assessment_definitions a
      where (a.purpose,coalesce(a.lesson_id,a.module_id))=(n->>'purpose',coalesce(n->>'lessonId',n->>'moduleId')));
  insert into platform.content_practices as p(id,module_id,component_key,engine_version,version,assessment_method,config,status)
    select id,"moduleId","componentKey","engineVersion",version,"assessmentMethod",config,status from
      jsonb_to_recordset(p_manifest->'practices') t(id text,"moduleId" text,"componentKey" text,"engineVersion" integer,
        version integer,"assessmentMethod" text,config jsonb,status text)
    on conflict(id) do update set module_id=excluded.module_id,component_key=excluded.component_key,
      engine_version=excluded.engine_version,version=excluded.version,assessment_method=excluded.assessment_method,
      config=excluded.config,status=excluded.status
    where (p.module_id,p.component_key,p.engine_version,p.version,p.assessment_method,p.config,p.status)
      <>(excluded.module_id,excluded.component_key,excluded.engine_version,excluded.version,excluded.assessment_method,excluded.config,excluded.status);
  delete from platform.content_practice_lessons link using jsonb_array_elements(p_manifest->'practices') p
    where link.practice_id=p->>'id' and not ((p->'lessonIds') ? link.lesson_id);
  insert into platform.content_practice_lessons(practice_id,lesson_id)
    select p->>'id',lesson_id from jsonb_array_elements(p_manifest->'practices') p
    cross join lateral jsonb_array_elements_text(p->'lessonIds') l(lesson_id)
    on conflict(practice_id,lesson_id) do nothing;
  perform private.validate_content_registry();
end
$$;

create function private.publication_write_bank_v2(p_changes jsonb)
returns void language sql volatile security invoker set search_path = ''
as $$
  insert into platform.question_bank as q(id,lesson_id,question_type,difficulty,version,status,
    content,options,correct_answer_ids,explanation,"references",translations)
    select n->>'id',n->>'lessonId',n->>'type',n->>'difficulty',(n->>'version')::integer,n->>'status',
      n->>'content',n->'options',n->'correctAnswers',n->>'explanation',n->'references',nullif(n->'translations','null'::jsonb)
    from jsonb_array_elements(p_changes) c cross join lateral (select c->'question' n) entry
    on conflict(id) do update set
      lesson_id=excluded.lesson_id,question_type=excluded.question_type,difficulty=excluded.difficulty,
      version=excluded.version,status=excluded.status,content=excluded.content,options=excluded.options,
      correct_answer_ids=excluded.correct_answer_ids,explanation=excluded.explanation,"references"=excluded."references",
      translations=excluded.translations,updated_at=clock_timestamp()
    where (q.lesson_id,q.question_type,q.difficulty,q.version,q.status,q.content,q.options,q.correct_answer_ids,
      q.explanation,coalesce(q."references",'[]'::jsonb),nullif(q.translations,'{}'::jsonb))
      is distinct from (excluded.lesson_id,excluded.question_type,excluded.difficulty,excluded.version,excluded.status,
        excluded.content,excluded.options,excluded.correct_answer_ids,excluded.explanation,excluded."references",excluded.translations);
$$;

create function private.publication_apply_v2(p_before text,p_expected jsonb,p_after jsonb,p_release jsonb,p_changes jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  result jsonb;
  snapshot jsonb;
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception using errcode='22023',message='PUBLICATION_REQUIRES_READ_COMMITTED';
  end if;
  perform private.lock_content_publication_exclusive();
  result := private.publication_verify_plan_v2(p_before,p_expected,p_after,p_release,p_changes);
  snapshot := private.publication_read_v2();
  if snapshot->'state'=p_after and snapshot-'state'=p_release then
    return jsonb_build_object('status','UNCHANGED','validation',result);
  end if;
  if p_expected='null'::jsonb or snapshot->'manifest'<>p_release->'manifest' then
    perform private.publication_write_manifest_v2(p_release->'manifest');
  end if;
  if jsonb_array_length(p_changes)>0 then perform private.publication_write_bank_v2(p_changes); end if;
  if private.publication_read_v2()-'state' is distinct from p_release then
    raise exception using errcode='23514',message='PUBLICATION_FINAL_CONTENT_DIFFERS';
  end if;
  insert into private.content_registry_state as state(registry_key,schema_version,content_digest,
    source_revision,synced_at,question_bank_revision)
  values ('singleton',(p_after->>'schemaVersion')::integer,p_after->>'contentDigest',
    p_after->>'sourceRevision',clock_timestamp(),(p_after->>'questionBankRevision')::bigint)
  on conflict(registry_key) do update set schema_version=excluded.schema_version,
    content_digest=excluded.content_digest,source_revision=excluded.source_revision,
    synced_at=case when state.content_digest<>excluded.content_digest then excluded.synced_at else state.synced_at end,
    question_bank_revision=excluded.question_bank_revision;
  return jsonb_build_object('status','PUBLISHED','validation',result);
end
$$;

-- Revoke implicit PUBLIC before exposing any function to its approved roles.
do $$
declare
  signature regprocedure;
begin
  foreach signature in array array[
    'private.publication_read_v2()'::regprocedure,
    'private.publication_fingerprint_v2(jsonb)'::regprocedure,
    'private.publication_snapshot_v2()'::regprocedure,
    'private.publication_wire_bytes_v2(jsonb)'::regprocedure,
    'private.publication_coverage_v2(jsonb)'::regprocedure,
    'private.publication_manifest_text_v2(jsonb)'::regprocedure,
    'private.publication_check_transition_v2(jsonb,jsonb,jsonb)'::regprocedure,
    'private.publication_verify_plan_v2(text,jsonb,jsonb,jsonb,jsonb)'::regprocedure,
    'private.publication_dry_run_v2(text,jsonb,jsonb,jsonb,jsonb)'::regprocedure,
    'private.publication_write_manifest_v2(jsonb)'::regprocedure,
    'private.publication_write_bank_v2(jsonb)'::regprocedure,
    'private.publication_apply_v2(text,jsonb,jsonb,jsonb,jsonb)'::regprocedure
  ] loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role',signature);
    execute format('alter function %s owner to testerlab_publisher',signature);
  end loop;
end
$$;
-- postgres may execute only the three controlled administrative entries. It
-- cannot assume the publisher role or invoke the naked internal write helpers.
set local role testerlab_publisher;
grant execute on function private.publication_snapshot_v2(),
  private.publication_dry_run_v2(text,jsonb,jsonb,jsonb,jsonb),
  private.publication_apply_v2(text,jsonb,jsonb,jsonb,jsonb) to postgres;
reset role;
revoke create on schema private from testerlab_publisher;
revoke set option for testerlab_publisher from postgres;
