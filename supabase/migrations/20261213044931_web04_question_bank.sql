-- WEB-04.2: prepared presentation reads only. No bank data, grading or activation.

create role testerlab_question_reader nologin noinherit nobypassrls nosuperuser
  nocreatedb nocreaterole noreplication;

create function private.is_question_bank_id(value text)
returns boolean language sql immutable security invoker set search_path = ''
return coalesce(length(value) <= 128 and value collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$', false);

-- Match the authored text rule without modifying the original Markdown.
create function private.question_bank_has_text(value text)
returns boolean language sql immutable security invoker set search_path = ''
return coalesce(length(btrim(value, U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF')) > 0, false);

create function private.valid_question_bank_options(value jsonb)
returns boolean language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if jsonb_typeof(value) is distinct from 'array' then
    return false;
  end if;
  return jsonb_array_length(value) >= 2 and not exists (
    select from jsonb_array_elements(value) as row(option)
    where case when jsonb_typeof(option) = 'object' then
      option - array['id', 'content'] <> '{}'::jsonb
      or jsonb_typeof(option->'id') is distinct from 'string'
      or not private.is_question_bank_id(option->>'id')
      or jsonb_typeof(option->'content') is distinct from 'string'
      or not private.question_bank_has_text(option->>'content')
    else true end
  ) and not exists (
    select from jsonb_array_elements(value) as row(option)
    group by option->>'id' having count(*) > 1
  );
end
$$;

create function private.valid_question_bank_references(value jsonb)
returns boolean language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if value is null then return true; end if;
  if jsonb_typeof(value) <> 'array' then return false; end if;
  return not exists (
    select from jsonb_array_elements(value) as row(reference)
    where case when jsonb_typeof(reference) = 'object' then
      reference - array['title', 'url', 'type', 'provider', 'language', 'access', 'importance',
        'description', 'durationMinutes', 'author', 'publishedAt', 'verifiedAt'] <> '{}'::jsonb
      or exists (
        select from unnest(array['title', 'url', 'type', 'provider', 'language', 'access', 'importance']) as field(name)
        where jsonb_typeof(reference->name) is distinct from 'string'
          or not private.question_bank_has_text(reference->>name)
      )
      or reference->>'type' not in ('documentation','article','video','course','book','practice-resource','internal')
      or reference->>'access' not in ('free','paid','mixed','unknown')
      or reference->>'importance' not in ('required','recommended','optional')
      or reference->>'language' collate "C" !~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$'
      or case when reference->>'type' = 'internal' then
        reference->>'url' collate "C" !~ '^/([^/]|$)' or position(chr(92) in reference->>'url') > 0
      else reference->>'url' collate "C" !~ '^https?://[^/[:space:]?#]+' end
      or exists (
        select from unnest(array['description', 'author', 'publishedAt', 'verifiedAt']) as field(name)
        where reference ? name and (jsonb_typeof(reference->name) is distinct from 'string'
          or not private.question_bank_has_text(reference->>name))
      )
      or (reference ? 'durationMinutes' and
        case when jsonb_typeof(reference->'durationMinutes') = 'number'
          then (reference->>'durationMinutes')::numeric <= 0 else true end)
    else true end
  );
end
$$;

create function private.valid_question_bank_payload(
  p_id text, p_lesson_id text, p_type text, p_difficulty text, p_version integer,
  p_content text, p_options jsonb, p_answers jsonb, p_explanation text,
  p_references jsonb, p_translations jsonb
)
returns boolean language plpgsql immutable security invoker set search_path = ''
as $$
declare
  en jsonb;
  translated_version numeric;
begin
  -- Bound the full saved question, including the answer-bearing fields which are never public.
  if octet_length(convert_to(jsonb_build_object(
    'id', p_id, 'lessonId', p_lesson_id, 'type', p_type, 'difficulty', p_difficulty,
    'version', p_version, 'content', p_content, 'options', p_options,
    'correctAnswerIds', p_answers, 'explanation', p_explanation,
    'references', p_references, 'translations', p_translations
  )::text, 'UTF8')) > 16384 then return false; end if;

  if not private.question_bank_has_text(p_content)
    or not private.question_bank_has_text(p_explanation)
    or not private.valid_question_bank_options(p_options)
    or not private.valid_question_bank_references(p_references)
    or jsonb_typeof(p_answers) is distinct from 'array' then return false; end if;

  if jsonb_array_length(p_answers) < 1
    or (p_type = 'SINGLE_CHOICE' and jsonb_array_length(p_answers) <> 1)
    or exists (
      select from jsonb_array_elements(p_answers) as answer(id)
      where jsonb_typeof(id) <> 'string' or not exists (
        select from jsonb_array_elements(p_options) as row(option)
        where option->'id' = answer.id
      )
    )
    or exists (
      select from jsonb_array_elements(p_answers) as answer(id)
      group by id having count(*) > 1
    ) then return false; end if;

  if p_translations is null or p_translations = '{}'::jsonb then return true; end if;
  if jsonb_typeof(p_translations) <> 'object' or p_translations - 'en' <> '{}'::jsonb then
    return false;
  end if;
  en := p_translations->'en';
  if jsonb_typeof(en) is distinct from 'object'
    or en - array['translatedFromVersion', 'content', 'options', 'explanation', 'references'] <> '{}'::jsonb
    or jsonb_typeof(en->'translatedFromVersion') is distinct from 'number'
    or jsonb_typeof(en->'content') is distinct from 'string'
    or not private.question_bank_has_text(en->>'content')
    or jsonb_typeof(en->'explanation') is distinct from 'string'
    or not private.question_bank_has_text(en->>'explanation')
    or not private.valid_question_bank_options(en->'options')
    or not private.valid_question_bank_references(en->'references') then return false; end if;
  translated_version := (en->>'translatedFromVersion')::numeric;
  if translated_version <> trunc(translated_version)
    or translated_version not between 1 and p_version then return false; end if;

  -- Stale translations are retained, but no field from them is ever projected.
  return translated_version <> p_version or (
    jsonb_array_length(en->'options') = jsonb_array_length(p_options)
    and not exists (
      select from jsonb_array_elements(p_options) as vi(option)
      where not exists (
        select from jsonb_array_elements(en->'options') as translated(option)
        where translated.option->'id' = vi.option->'id'
      )
    )
  );
end
$$;

create table platform.question_bank (
  id text collate "C" primary key check (private.is_question_bank_id(id)),
  lesson_id text not null references platform.content_lessons(id) on delete restrict,
  question_type text not null check (question_type in ('SINGLE_CHOICE', 'MULTIPLE_CHOICE')),
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  content text not null,
  options jsonb not null,
  correct_answer_ids jsonb not null,
  explanation text not null,
  "references" jsonb,
  translations jsonb,
  version integer not null check (version >= 1),
  status text not null check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint question_bank_payload check (private.valid_question_bank_payload(
    id, lesson_id, question_type, difficulty, version,
    content, options, correct_answer_ids, explanation, "references", translations
  ))
);
create index question_bank_lesson_status_idx on platform.question_bank (lesson_id, status);
alter table platform.question_bank enable row level security;
revoke all on table platform.question_bank
  from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;

grant usage on schema platform, private to testerlab_question_reader;
grant select (id, status) on platform.content_domains to testerlab_question_reader;
grant select (id, domain_id, status) on platform.content_modules to testerlab_question_reader;
grant select (id, module_id, status) on platform.content_lessons to testerlab_question_reader;
grant select (registry_key, question_bank_revision) on private.content_registry_state
  to testerlab_question_reader;
grant select (id, lesson_id, question_type, difficulty, content, options, translations, version, status)
  on platform.question_bank to testerlab_question_reader;

create policy question_reader_published_domain on platform.content_domains
  for select to testerlab_question_reader using (status = 'published');
create policy question_reader_published_module on platform.content_modules
  for select to testerlab_question_reader using (
    status = 'published' and exists (select from platform.content_domains d where d.id = content_modules.domain_id)
  );
create policy question_reader_published_lesson on platform.content_lessons
  for select to testerlab_question_reader using (
    status = 'published' and exists (select from platform.content_modules m where m.id = content_lessons.module_id)
  );
create policy question_reader_published_question on platform.question_bank
  for select to testerlab_question_reader using (
    status = 'published' and exists (select from platform.content_lessons l where l.id = question_bank.lesson_id)
  );
create policy question_reader_active_state on private.content_registry_state
  for select to testerlab_question_reader using (registry_key = 'singleton');

-- The reader inherits the ancestor policies through the joins. No canonical answer columns.
create view private.eligible_question_bank with (security_invoker = true) as
select q.id, q.lesson_id, l.module_id, m.domain_id,
       q.question_type, q.difficulty, q.version, q.content, q.options, q.translations
from platform.question_bank q
join platform.content_lessons l on l.id = q.lesson_id
join platform.content_modules m on m.id = l.module_id
join platform.content_domains d on d.id = m.domain_id
where q.status = 'published' and l.status = 'published'
  and m.status = 'published' and d.status = 'published';
revoke all on private.eligible_question_bank
  from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;
grant select on private.eligible_question_bank to testerlab_question_reader;

create function private.validate_question_bank_scope(p_scope jsonb)
returns void language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if jsonb_typeof(p_scope) is distinct from 'object' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if p_scope - array['scopeType', 'scopeId'] <> '{}'::jsonb
    or jsonb_typeof(p_scope->'scopeType') is distinct from 'string'
    or jsonb_typeof(p_scope->'scopeId') is distinct from 'string'
    or not private.is_question_bank_id(p_scope->>'scopeId')
    or p_scope->>'scopeType' not in ('GLOBAL', 'DOMAIN', 'MODULE', 'LESSON')
    or (p_scope->>'scopeType' = 'GLOBAL' and p_scope->>'scopeId' <> 'global') then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
end
$$;

create function private.question_bank_revision()
returns text language plpgsql volatile security invoker set search_path = ''
as $$
declare
  revision text;
begin
  perform private.lock_content_publication_shared();
  -- A fresh statement after the lock avoids a pre-wait READ COMMITTED snapshot.
  select s.question_bank_revision::text into revision
  from private.content_registry_state s where s.registry_key = 'singleton';
  if not found then
    raise exception using errcode = 'P0001', message = 'CONTENT_NOT_READY';
  end if;
  return revision;
end
$$;

-- This projection rebuilds both option arrays and the EN object. Even future
-- storage fields cannot become public merely because they exist in a JSONB column.
create function private.question_bank_presentation(
  p_id text, p_lesson text, p_type text, p_difficulty text, p_version integer,
  p_content text, p_options jsonb, p_translations jsonb
)
returns jsonb language sql immutable security invoker set search_path = ''
return jsonb_build_object(
  'id', p_id, 'lessonId', p_lesson, 'type', p_type, 'difficulty', p_difficulty,
  'version', p_version, 'content', p_content,
  'options', (select jsonb_agg(jsonb_build_object('id', o->>'id', 'content', o->>'content') order by n)
    from jsonb_array_elements(p_options) with ordinality as item(o, n)),
  'translations', case when (p_translations->'en'->>'translatedFromVersion')::numeric = p_version
    then jsonb_build_object('en', jsonb_build_object(
      'translatedFromVersion', p_version, 'content', p_translations->'en'->>'content',
      'options', (select jsonb_agg(jsonb_build_object('id', en->>'id', 'content', en->>'content') order by n)
        from jsonb_array_elements(p_options) with ordinality as item(vi, n)
        join jsonb_array_elements(p_translations->'en'->'options') as translated(en)
          on en->'id' = vi->'id')
    )) else null end
);

create function private.get_question_bank_summary_impl(p_scope jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  kind text := p_scope->>'scopeType';
  wanted text := p_scope->>'scopeId';
  revision text;
begin
  perform private.validate_question_bank_scope(p_scope);
  revision := private.question_bank_revision();
  return (
    with counts as (
      select case kind when 'GLOBAL' then q.domain_id when 'DOMAIN' then q.module_id
                  when 'MODULE' then q.lesson_id end as group_id, count(*) as size
      from private.eligible_question_bank q
      where kind = 'GLOBAL' or (kind = 'DOMAIN' and q.domain_id = wanted)
        or (kind = 'MODULE' and q.module_id = wanted) or (kind = 'LESSON' and q.lesson_id = wanted)
      group by 1
    )
    select jsonb_build_object('questionBankRevision', revision, 'total', coalesce(sum(size), 0),
      'groups', coalesce(jsonb_agg(jsonb_build_object('scopeId', group_id, 'count', size)
        order by group_id collate "C") filter (where group_id is not null), '[]'::jsonb))
    from counts
  );
end
$$;

create function private.get_published_questions_impl(p_scope jsonb, p_cursor jsonb, p_limit integer)
returns jsonb language plpgsql volatile security definer
set search_path = '' set lock_timeout = '3s'
as $$
declare
  kind text := p_scope->>'scopeType';
  wanted text := p_scope->>'scopeId';
  after_id text := p_cursor->>'afterId';
  revision text;
begin
  perform private.validate_question_bank_scope(p_scope);
  if p_limit is null or p_limit not between 1 and 100 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if p_cursor is not null then
    if jsonb_typeof(p_cursor) <> 'object' then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
    if p_cursor - array['scope', 'afterId', 'questionBankRevision'] <> '{}'::jsonb
      or p_cursor->'scope' is distinct from p_scope
      or jsonb_typeof(p_cursor->'afterId') is distinct from 'string'
      or not private.is_question_bank_id(after_id)
      or jsonb_typeof(p_cursor->'questionBankRevision') is distinct from 'string'
      or p_cursor->>'questionBankRevision' collate "C" !~ '^(0|[1-9][0-9]{0,18})$'
      or (length(p_cursor->>'questionBankRevision') = 19
        and p_cursor->>'questionBankRevision' collate "C" > '9223372036854775807') then
      raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
    end if;
  end if;
  revision := private.question_bank_revision();
  if p_cursor is not null and p_cursor->>'questionBankRevision' <> revision then
    raise exception using errcode = 'P0001', message = 'CONTENT_VERSION_MISMATCH';
  end if;
  return (
    with page as (
      select q.id, q.lesson_id, q.question_type, q.difficulty, q.version, q.content,
        q.options, q.translations, row_number() over (order by q.id) as ordinal
      from private.eligible_question_bank q
      where (after_id is null or q.id > after_id collate "C")
        and (kind = 'GLOBAL' or (kind = 'DOMAIN' and q.domain_id = wanted)
          or (kind = 'MODULE' and q.module_id = wanted) or (kind = 'LESSON' and q.lesson_id = wanted))
      order by q.id
      limit (p_limit + 1)
    )
    select jsonb_build_object('questionBankRevision', revision,
      'questions', coalesce(jsonb_agg(private.question_bank_presentation(
        id, lesson_id, question_type, difficulty, version, content, options, translations
      ) order by id) filter (where ordinal <= p_limit), '[]'::jsonb),
      'nextCursor', case when count(*) > p_limit then
        jsonb_build_object('scope', p_scope, 'afterId', max(id) filter (where ordinal = p_limit),
          'questionBankRevision', revision) else null end)
    from page
  );
end
$$;

-- SQL-standard bodies resolve the private helper at creation; anon needs EXECUTE
-- on the narrow entry point, not USAGE on the private schema.
create function api.get_question_bank_summary(p_scope jsonb)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_question_bank_summary_impl(p_scope);

create function api.get_published_questions(
  p_scope jsonb, p_cursor jsonb default null, p_limit integer default 20
)
returns jsonb language sql volatile security invoker set search_path = ''
return private.get_published_questions_impl(p_scope, p_cursor, p_limit);

revoke all on function
  private.is_question_bank_id(text), private.question_bank_has_text(text),
  private.valid_question_bank_options(jsonb), private.valid_question_bank_references(jsonb),
  private.valid_question_bank_payload(text,text,text,text,integer,text,jsonb,jsonb,text,jsonb,jsonb),
  private.validate_question_bank_scope(jsonb), private.question_bank_revision(),
  private.question_bank_presentation(text,text,text,text,integer,text,jsonb,jsonb),
  private.get_question_bank_summary_impl(jsonb), private.get_published_questions_impl(jsonb,jsonb,integer),
  api.get_question_bank_summary(jsonb), api.get_published_questions(jsonb,jsonb,integer)
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;

grant execute on function private.is_question_bank_id(text),
  private.validate_question_bank_scope(jsonb), private.question_bank_revision(),
  private.question_bank_presentation(text,text,text,text,integer,text,jsonb,jsonb),
  private.lock_content_publication_shared() to testerlab_question_reader;

grant usage on schema api to anon;

grant execute on function private.get_question_bank_summary_impl(jsonb),
  private.get_published_questions_impl(jsonb,jsonb,integer),
  api.get_question_bank_summary(jsonb), api.get_published_questions(jsonb,jsonb,integer)
to anon, authenticated;

-- Keep any implicit postgres ADMIN-only record, but no temporary SET/INHERIT or CREATE.
grant testerlab_question_reader to current_user;
grant create on schema private to testerlab_question_reader;
alter function private.get_question_bank_summary_impl(jsonb) owner to testerlab_question_reader;
alter function private.get_published_questions_impl(jsonb,jsonb,integer) owner to testerlab_question_reader;
revoke create on schema private from testerlab_question_reader;
revoke testerlab_question_reader from current_user;
