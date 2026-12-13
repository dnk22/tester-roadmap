-- WC-INT-01 M2 / WEB-05.5. Draft group only: no hosted activation between M1 and M4.
-- Legacy attempts have no engine version or typed evidence. Do not guess or delete.
do $migration$
begin
  lock table platform.practice_attempts in access exclusive mode nowait;
  if exists (select from platform.practice_attempts) then
    raise exception using errcode = 'P0001', message = 'PRACTICE_MIGRATION_BLOCKED',
      detail = 'Legacy Practice attempts require explicit disposition before target migration.';
  end if;
end
$migration$;

drop view api.practice_history;
drop function api.submit_practice(uuid,text,text,timestamptz,jsonb);
drop function private.submit_practice_impl(uuid,text,text,timestamptz,jsonb);
alter table platform.practice_attempts
  drop constraint practice_attempts_identifiers_check,
  alter column practice_version type integer using practice_version::integer,
  add column engine_version integer not null,
  add constraint practice_attempts_identifiers_check check (
    pg_catalog.char_length(practice_id) <= 128 and practice_id collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  add constraint practice_attempts_version_check check (practice_version >= 1 and engine_version >= 1);

grant select (engine_version) on platform.practice_attempts to authenticated;
create view api.practice_history with (security_invoker = true) as
  select id, user_id, practice_id, practice_version, engine_version, completion_status,
    assessment_result, score, started_at, submitted_at
  from platform.practice_attempts;
revoke all on api.practice_history from public, anon, authenticated, service_role;
grant select on api.practice_history to authenticated;

-- The writer sees only the versioned published contract. Existing module RLS
-- also requires a published ancestor domain; raw config is never exposed to clients.
grant select (id, module_id, component_key, engine_version, version, assessment_method, config, status)
  on platform.content_practices to testerlab_writer;
create policy practice_writer_select on platform.content_practices
  for select to testerlab_writer
  using (status = 'published' and exists (
    select from platform.content_modules m
    where m.id = content_practices.module_id and m.status = 'published'
  ));

-- Same whitespace and UTF-16 units as the TypeScript synthetic form contract.
-- Count an astral Unicode point as two UTF-16 units, without altering text.
create function private.practice_js_whitespace_v1()
returns text language sql immutable security invoker set search_path = ''
return U&'\0009\000a\000b\000c\000d\0020\00a0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200a\2028\2029\202f\205f\3000\feff';

create function private.practice_trim_v1(p_text text)
returns text language sql immutable strict security invoker set search_path = ''
return pg_catalog.btrim(p_text, private.practice_js_whitespace_v1());

create function private.practice_safe_report_text_v1(p_text text)
returns boolean language sql immutable strict security invoker set search_path = ''
return p_text collate "C" !~* (
  'data:[^,;' || private.practice_js_whitespace_v1() || ']+;base64,|authorization['
  || private.practice_js_whitespace_v1() || ']*:[' || private.practice_js_whitespace_v1()
  || ']*(bearer|basic)[' || private.practice_js_whitespace_v1() || ']+[a-z0-9+/_=.~-]+'
);

create function private.practice_integer_v1(p_value jsonb, p_min bigint, p_max bigint)
returns bigint language plpgsql immutable security invoker set search_path = ''
as $$
declare n numeric;
begin
  if pg_catalog.jsonb_typeof(p_value) is distinct from 'number' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  n := (p_value #>> '{}')::numeric;
  if n not between p_min and p_max or n <> pg_catalog.trunc(n) then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return n::bigint;
end
$$;

create function private.practice_report_field_v1(p_value jsonb, p_limit integer)
returns text language plpgsql immutable security invoker set search_path = ''
as $$
declare v text;
begin
  if pg_catalog.jsonb_typeof(p_value) is distinct from 'string' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  v := private.practice_trim_v1(p_value #>> '{}');
  if pg_catalog.char_length(v) + pg_catalog.regexp_count(v collate "C", U&'[\+010000-\+10ffff]')
       not between 1 and p_limit then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return v;
end
$$;

-- Shape-only canonicalization is independent of the current registry, so an
-- exact retained receipt can win even after publication changes.
create function private.normalize_practice_submission_v1(p_input jsonb)
returns jsonb language plpgsql immutable security invoker set search_path = ''
as $$
declare
  n integer;
  unique_count integer;
  sorted_values jsonb;
  v_scenario jsonb;
  v_report jsonb;
  v_alias text;
  v_age bigint;
  v_steps text;
begin
  if pg_catalog.jsonb_typeof(p_input) is distinct from 'object'
    or pg_catalog.octet_length(pg_catalog.convert_to(p_input::text,'UTF8')) > 65536 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  select count(*) into n from pg_catalog.jsonb_object_keys(p_input);
  if n = 2 and p_input ?& array['observed','confirmed'] then
    if p_input->'confirmed' is distinct from 'true'::jsonb
      or pg_catalog.jsonb_typeof(p_input->'observed') is distinct from 'array' then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    if pg_catalog.jsonb_array_length(p_input->'observed') not between 1 and 4
      or exists (
        select from pg_catalog.jsonb_array_elements(p_input->'observed') a(v)
        where pg_catalog.jsonb_typeof(v) is distinct from 'string'
          or v #>> '{}' not in ('cpu','ram','storage','os')
      ) then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    select count(distinct value), pg_catalog.jsonb_agg(value order by value collate "C")
      into unique_count, sorted_values from pg_catalog.jsonb_array_elements_text(p_input->'observed');
    if unique_count <> pg_catalog.jsonb_array_length(p_input->'observed') then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    return pg_catalog.jsonb_build_object('observed', sorted_values, 'confirmed', true);
  elsif n = 1 and p_input ? 'values' then
    if pg_catalog.jsonb_typeof(p_input->'values') is distinct from 'array' then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    if pg_catalog.jsonb_array_length(p_input->'values') not between 1 and 10 then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    select count(distinct num), pg_catalog.jsonb_agg(num order by num)
      into unique_count, sorted_values
      from (
        select private.practice_integer_v1(v,-9007199254740991,9007199254740991) as num
        from pg_catalog.jsonb_array_elements(p_input->'values') a(v)
      ) checked;
    if unique_count <> pg_catalog.jsonb_array_length(p_input->'values') then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    return pg_catalog.jsonb_build_object('values', sorted_values);
  elsif n = 3 and p_input ?& array['scenario','report','acknowledged'] then
    v_scenario := p_input->'scenario';
    v_report := p_input->'report';
    if pg_catalog.jsonb_typeof(v_scenario) is distinct from 'object'
      or pg_catalog.jsonb_typeof(v_report) is distinct from 'object'
      or pg_catalog.jsonb_typeof(p_input->'acknowledged') is distinct from 'array' then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    if (select count(*) from pg_catalog.jsonb_object_keys(v_scenario)) <> 2
      or not (v_scenario ?& array['alias','age'])
      or pg_catalog.jsonb_typeof(v_scenario->'alias') is distinct from 'string'
      or (select count(*) from pg_catalog.jsonb_object_keys(v_report)) <> 4
      or not (v_report ?& array['title','steps','expected','actual'])
      or pg_catalog.jsonb_array_length(p_input->'acknowledged') <> 3
      or not (p_input->'acknowledged' @> '["actual","expected","steps"]'::jsonb) then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    v_alias := private.practice_trim_v1(v_scenario->>'alias');
    if v_alias collate "C" !~ '^[A-Za-z0-9_-]{1,32}$' then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    v_age := private.practice_integer_v1(v_scenario->'age',0,150);
    v_steps := private.practice_report_field_v1(v_report->'steps',2000);
    v_report := pg_catalog.jsonb_build_object(
      'title',private.practice_report_field_v1(v_report->'title',120),
      'steps',v_steps,
      'expected',private.practice_report_field_v1(v_report->'expected',1000),
      'actual',private.practice_report_field_v1(v_report->'actual',1000)
    );
    if not private.practice_safe_report_text_v1(v_report->>'title')
      or not private.practice_safe_report_text_v1(v_report->>'expected')
      or not private.practice_safe_report_text_v1(v_report->>'actual')
      or (select count(*) from pg_catalog.regexp_split_to_table(v_steps, '\r?\n') a(v)
          where private.practice_trim_v1(v) <> '') not between 1 and 64
      or exists (
        select from pg_catalog.regexp_split_to_table(v_steps, '\r?\n') a(v)
        where not private.practice_safe_report_text_v1(private.practice_trim_v1(v))
      ) then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    return pg_catalog.jsonb_build_object(
      'scenario',pg_catalog.jsonb_build_object('alias',v_alias,'age',v_age),
      'report',v_report,'acknowledged','["actual","expected","steps"]'::jsonb
    );
  end if;
  raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
end
$$;

create function private.practice_registration_decision_v1(
  p_alias_length integer, p_age bigint, p_min_alias bigint,
  p_max_alias bigint, p_min_age bigint, p_max_age bigint, p_reject_upper boolean
)
returns text language sql immutable strict security invoker set search_path = ''
return case when p_alias_length not between p_min_alias and p_max_alias then 'alias-length'
  when p_age not between p_min_age and p_max_age or (p_reject_upper and p_age=p_max_age) then 'age-range'
  else 'accepted' end;

-- One code-owned version per engine. Config is normalized canonical content,
-- never the request's idea of the lesson, bounds, pass criteria or verdict.
create function private.assess_practice_v1(
  p_component text,p_engine integer,p_method text,p_config jsonb,p_submission jsonb
)
returns table(assessment_result text,result_summary jsonb)
language plpgsql immutable security invoker set search_path = ''
as $$
declare
  v_min bigint;
  v_max bigint;
  v_selected bigint[];
  v_expected bigint[];
  v_choices bigint[];
  v_missing bigint[];
  v_extra bigint[];
  v_min_alias bigint;
  v_max_alias bigint;
  v_age_length integer;
  v_age bigint;
  v_defects jsonb;
  v_base jsonb := pg_catalog.jsonb_build_object('componentKey',p_component,'engineVersion',p_engine);
begin
  if p_engine is distinct from 1 or pg_catalog.jsonb_typeof(p_config) is distinct from 'object' then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
  case p_component
    when 'system-observation' then
      if (select count(*) from pg_catalog.jsonb_object_keys(p_config)) <> 2 then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if p_method is distinct from 'UNASSESSED' then
        raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
      end if;
      if pg_catalog.jsonb_typeof(p_config->'topics') is distinct from 'array'
        or pg_catalog.jsonb_typeof(p_config->'offerNotes') is distinct from 'boolean' then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if not (p_submission ? 'observed')
        or pg_catalog.jsonb_array_length(p_config->'topics') <> pg_catalog.jsonb_array_length(p_submission->'observed')
        or not ((p_config->'topics') @> (p_submission->'observed')) then
        raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
      end if;
      assessment_result := 'NOT_ASSESSED';
      result_summary := v_base || pg_catalog.jsonb_build_object('observed',p_submission->'observed');

    when 'boundary-values' then
      if (select count(*) from pg_catalog.jsonb_object_keys(p_config)) <> 3 then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if p_method is distinct from 'AUTOMATIC' then
        raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
      end if;
      if p_config->'technique' is distinct from '"three-value"'::jsonb then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      begin
        v_min := private.practice_integer_v1(p_config->'minimum',-9007199254740989,9007199254740989);
        v_max := private.practice_integer_v1(p_config->'maximum',-9007199254740989,9007199254740989);
      exception when invalid_parameter_value then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end;
      if v_min > v_max then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if not (p_submission ? 'values') then
        raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
      end if;
      v_expected := array(select distinct k from unnest(array[
        v_min-1,v_min,v_min+1,v_max-1,v_max,v_max+1
      ]) a(k) order by k);
      v_choices := v_expected || array[v_min-2,v_min+2,v_max-2,v_max+2];
      v_selected := array(select value::bigint from pg_catalog.jsonb_array_elements_text(p_submission->'values'));
      if not (v_selected <@ v_choices) then
        raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
      end if;
      v_missing := array(select k from unnest(v_expected) a(k) where not (k = any(v_selected)));
      v_extra := array(select k from unnest(v_selected) a(k) where not (k = any(v_expected)));
      assessment_result := case when v_selected=v_expected then 'PASSED' else 'FAILED' end;
      result_summary := v_base || pg_catalog.jsonb_build_object(
        'selected',v_selected,'expected',v_expected,'missing',v_missing,'extra',v_extra
      );

    when 'registration-report' then
      if (select count(*) from pg_catalog.jsonb_object_keys(p_config)) <> 5 then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if p_method is distinct from 'SELF_ASSESSMENT' then
        raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
      end if;
      begin
        v_min_alias := private.practice_integer_v1(p_config->'minimumAliasLength',2,20);
        v_max_alias := private.practice_integer_v1(p_config->'maximumAliasLength',2,24);
        v_min := private.practice_integer_v1(p_config->'minimumAge',1,119);
        v_max := private.practice_integer_v1(p_config->'maximumAge',2,120);
      exception when invalid_parameter_value then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end;
      v_defects := p_config->'defects';
      if pg_catalog.jsonb_typeof(v_defects) is distinct from 'array' or v_min_alias > v_max_alias or v_min >= v_max then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if pg_catalog.jsonb_array_length(v_defects) > 2
        or not (v_defects <@ '["accept-short-alias","reject-upper-age"]'::jsonb)
        or (select count(distinct v) from pg_catalog.jsonb_array_elements(v_defects) a(v))
          <> pg_catalog.jsonb_array_length(v_defects) then
        raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
      end if;
      if not (p_submission ?& array['scenario','report','acknowledged']) then
        raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
      end if;
      v_age_length := pg_catalog.char_length(p_submission->'scenario'->>'alias');
      v_age := (p_submission->'scenario'->>'age')::bigint;
      assessment_result := 'SELF_ASSESSED';
      -- The report was validated only for this acknowledged simulated run.
      -- Actual prose can be retained only by explicit, independent artifact save.
      result_summary := v_base || pg_catalog.jsonb_build_object(
        'expectedDecision',private.practice_registration_decision_v1(v_age_length,v_age,v_min_alias,v_max_alias,v_min,v_max,false),
        'actualDecision',private.practice_registration_decision_v1(v_age_length,v_age,
          case when v_defects ? 'accept-short-alias' then 1 else v_min_alias end,
          v_max_alias,v_min,v_max,v_defects ? 'reject-upper-age')
      );
    else
      raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end case;
  if pg_catalog.octet_length(pg_catalog.convert_to(result_summary::text,'UTF8')) > 65536 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return next;
end
$$;

create function private.submit_practice_impl(
  p_attempt_id uuid,p_practice_id text,p_practice_version integer,p_engine_version integer,
  p_started_at timestamptz,p_submission jsonb,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language plpgsql volatile security definer set search_path = ''
set timezone = 'UTC' set lock_timeout = '3s'
as $$
declare
  v_ctx record;
  v_progress platform.practice_progress%rowtype;
  v_attempt platform.practice_attempts%rowtype;
  v_definition record;
  v_assessed record;
  v_submission jsonb;
  v_limit integer;
begin
  perform private.require_learning_actor();
  if p_attempt_id is null or p_practice_id is null
    or pg_catalog.char_length(p_practice_id) not between 1 and 128
    or p_practice_id collate "C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or p_practice_version is null or p_practice_version < 1
    or p_engine_version is null or p_engine_version < 1
    or p_started_at is null or not pg_catalog.isfinite(p_started_at) then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;

  v_submission := private.normalize_practice_submission_v1(p_submission);
  perform private.lock_content_publication_shared();
  select * into strict v_ctx from private.begin_practice_mutation(
    p_attempt_id,'SUBMIT_PRACTICE',
    pg_catalog.jsonb_build_array(p_practice_id,p_practice_version,p_engine_version,p_started_at,v_submission)
  );
  if v_ctx.replay is not null then return v_ctx.replay; end if;

  -- M3 replaces the existing target tuple guard with the shared registry guard.
  perform private.require_quiz_content(p_expected_schema_version,p_expected_content_digest);
  if p_started_at > v_ctx.accepted_at then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  select d.version,d.engine_version,d.component_key,d.assessment_method,d.config
    into v_definition from platform.content_practices d
    where d.id=p_practice_id and d.status='published';
  if not found then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_FOUND';
  end if;
  if v_definition.version <> p_practice_version or v_definition.engine_version <> p_engine_version then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
  select * into strict v_assessed from private.assess_practice_v1(
    v_definition.component_key,v_definition.engine_version,v_definition.assessment_method,v_definition.config,v_submission
  );

  select r.practice_history_limit into v_limit
    from private.retention_policies r where r.policy_key='DEFAULT';
  if not found or v_limit < 1 then
    raise exception using errcode='P0001',message='INTERNAL_ERROR';
  end if;
  insert into platform.practice_attempts (
    id,user_id,practice_id,practice_version,engine_version,completion_status,assessment_result,
    score,result_summary,started_at,submitted_at
  ) values (
    p_attempt_id,v_ctx.actor,p_practice_id,p_practice_version,p_engine_version,'COMPLETED',
    v_assessed.assessment_result,null,v_assessed.result_summary,p_started_at,v_ctx.accepted_at
  ) on conflict (id) do nothing returning * into v_attempt;
  if not found then raise exception using errcode='P0001',message='OPERATION_CONFLICT'; end if;

  insert into platform.practice_progress as progress (
    user_id,practice_id,completion_status,latest_assessment_result,attempt_count,passed_count,
    failed_count,started_at,completed_at,last_attempted_at,updated_at
  ) values (
    v_ctx.actor,p_practice_id,'COMPLETED',v_assessed.assessment_result,1,
    (v_assessed.assessment_result='PASSED')::integer,(v_assessed.assessment_result='FAILED')::integer,
    v_ctx.accepted_at,v_ctx.accepted_at,v_ctx.accepted_at,v_ctx.accepted_at
  ) on conflict (user_id,practice_id) do update set
    completion_status='COMPLETED',
    latest_assessment_result=case
      when progress.last_attempted_at > excluded.last_attempted_at then progress.latest_assessment_result
      else excluded.latest_assessment_result end,
    attempt_count=progress.attempt_count+1,
    passed_count=progress.passed_count+excluded.passed_count,
    failed_count=progress.failed_count+excluded.failed_count,
    completed_at=coalesce(progress.completed_at,greatest(progress.started_at,excluded.completed_at)),
    last_attempted_at=greatest(progress.started_at,progress.last_attempted_at,excluded.last_attempted_at),
    updated_at=greatest(progress.updated_at,excluded.updated_at)
  returning * into v_progress;

  insert into platform.activity_daily as a (user_id,activity_date,practice_submissions)
    values (v_ctx.actor,(v_ctx.accepted_at at time zone 'UTC')::date,1)
    on conflict (user_id,activity_date) do update set practice_submissions=a.practice_submissions+1;

  delete from platform.practice_attempts
    where user_id=v_ctx.actor and id in (
      select a.id from platform.practice_attempts a where a.user_id=v_ctx.actor
      order by a.submitted_at desc,a.id desc offset v_limit
    );
  insert into private.operation_receipts (
    user_id,operation_id,operation_stage,operation_type,payload_hash,result_reference,processed_at
  ) values (v_ctx.actor,p_attempt_id,'MUTATION','SUBMIT_PRACTICE',v_ctx.request_hash,p_attempt_id,v_ctx.accepted_at);
  return pg_catalog.jsonb_build_object(
    'attemptId',v_attempt.id,'practiceId',v_attempt.practice_id,'completionStatus',v_attempt.completion_status,
    'assessmentResult',v_attempt.assessment_result,'score',v_attempt.score,'resultSummary',v_attempt.result_summary,
    'submittedAt',v_attempt.submitted_at,'practiceProgress',private.practice_progress_dto(v_progress)
  );
end
$$;

grant testerlab_writer to current_user;
grant create on schema private to testerlab_writer;

create or replace function private.get_practice_attempt_detail_impl(p_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' set timezone = 'UTC'
as $$
declare
  v_actor uuid := private.require_learning_actor();
  v_attempt platform.practice_attempts%rowtype;
begin
  select a.* into v_attempt from platform.practice_attempts a
    where a.user_id=v_actor and a.id=p_attempt_id;
  if not found then raise exception using errcode='P0001',message='NOT_FOUND'; end if;
  return pg_catalog.jsonb_build_object(
    'id',v_attempt.id,'practiceId',v_attempt.practice_id,'practiceVersion',v_attempt.practice_version,
    'engineVersion',v_attempt.engine_version,'completionStatus',v_attempt.completion_status,
    'assessmentResult',v_attempt.assessment_result,'score',v_attempt.score,
    'startedAt',v_attempt.started_at,'submittedAt',v_attempt.submitted_at,'resultSummary',v_attempt.result_summary
  );
end
$$;

create function api.submit_practice(
  p_attempt_id uuid,p_practice_id text,p_practice_version integer,p_engine_version integer,
  p_started_at timestamptz,p_submission jsonb,p_expected_schema_version integer,p_expected_content_digest text
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.submit_practice_impl(
  p_attempt_id,p_practice_id,p_practice_version,p_engine_version,p_started_at,p_submission,
  p_expected_schema_version,p_expected_content_digest
);

revoke all on function private.practice_js_whitespace_v1(),private.practice_trim_v1(text),
  private.practice_safe_report_text_v1(text),private.practice_integer_v1(jsonb,bigint,bigint),
  private.practice_report_field_v1(jsonb,integer),private.normalize_practice_submission_v1(jsonb),
  private.practice_registration_decision_v1(integer,bigint,bigint,bigint,bigint,bigint,boolean),
  private.assess_practice_v1(text,integer,text,jsonb,jsonb),
  private.submit_practice_impl(uuid,text,integer,integer,timestamptz,jsonb,integer,text),
  api.submit_practice(uuid,text,integer,integer,timestamptz,jsonb,integer,text)
from public,anon,authenticated,service_role,testerlab_registration_writer,testerlab_question_reader,testerlab_quiz_grader;
grant execute on function private.practice_js_whitespace_v1(),private.practice_trim_v1(text),
  private.practice_safe_report_text_v1(text),private.practice_integer_v1(jsonb,bigint,bigint),
  private.practice_report_field_v1(jsonb,integer),private.normalize_practice_submission_v1(jsonb),
  private.practice_registration_decision_v1(integer,bigint,bigint,bigint,bigint,bigint,boolean),
  private.assess_practice_v1(text,integer,text,jsonb,jsonb)
to testerlab_writer;
grant execute on function private.submit_practice_impl(uuid,text,integer,integer,timestamptz,jsonb,integer,text),
  api.submit_practice(uuid,text,integer,integer,timestamptz,jsonb,integer,text)
to authenticated;

alter function private.submit_practice_impl(uuid,text,integer,integer,timestamptz,jsonb,integer,text)
  owner to testerlab_writer;
revoke create on schema private from testerlab_writer;
revoke testerlab_writer from current_user;
