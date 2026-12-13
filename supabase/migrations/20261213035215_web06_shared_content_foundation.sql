-- WEB-06.1 additive preparation. No activation, seed data or legacy RPC changes.
create table platform.content_domains (
  id text primary key check (length(id) <= 128 and id collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status text not null check (status in ('draft', 'published', 'archived'))
);

create table platform.content_modules (
  id text primary key check (length(id) <= 128 and id collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  domain_id text not null references platform.content_domains(id) on delete restrict,
  status text not null check (status in ('draft', 'published', 'archived'))
);

create table platform.content_lessons (
  id text primary key check (length(id) <= 128 and id collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  module_id text not null references platform.content_modules(id) on delete restrict,
  version integer not null check (version >= 1),
  status text not null check (status in ('draft', 'published', 'archived'))
);

create table platform.assessment_definitions (
  id bigint generated always as identity primary key,
  purpose text not null,
  lesson_id text references platform.content_lessons(id) on delete restrict,
  module_id text references platform.content_modules(id) on delete restrict,
  question_count integer not null check (question_count between 1 and 200),
  version integer not null check (version >= 1),
  constraint assessment_definitions_scope check (
    (purpose = 'LESSON_QUIZ' and lesson_id is not null and module_id is null)
    or (purpose = 'MODULE_QUIZ' and module_id is not null and lesson_id is null)
  )
);

create table platform.content_practices (
  id text primary key check (length(id) <= 128 and id collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  module_id text not null references platform.content_modules(id) on delete restrict,
  component_key text not null check (
    length(component_key) <= 128 and component_key collate "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  engine_version integer not null check (engine_version >= 1),
  version integer not null check (version >= 1),
  assessment_method text not null check (
    assessment_method in ('AUTOMATIC', 'SELF_ASSESSMENT', 'UNASSESSED')
  ),
  config jsonb not null check (pg_catalog.jsonb_typeof(config) = 'object'),
  status text not null check (status in ('draft', 'published', 'archived'))
);

create table platform.content_practice_lessons (
  practice_id text not null references platform.content_practices(id) on delete restrict,
  lesson_id text not null references platform.content_lessons(id) on delete restrict,
  primary key (practice_id, lesson_id)
);

create table private.content_registry_state (
  registry_key text primary key default 'singleton' check (registry_key = 'singleton'),
  schema_version integer not null check (schema_version >= 1),
  content_digest text not null check (content_digest collate "C" ~ '^[a-f0-9]{64}$'),
  source_revision text not null check (source_revision collate "C" ~ '^[a-f0-9]{40}$'),
  synced_at timestamptz not null,
  question_bank_revision bigint not null default 0 check (question_bank_revision >= 0)
);

create index content_modules_domain_status_idx on platform.content_modules(domain_id, status);
create index content_lessons_module_status_idx on platform.content_lessons(module_id, status);
create index content_practices_module_status_idx on platform.content_practices(module_id, status);
create index content_practice_lessons_lesson_idx on platform.content_practice_lessons(lesson_id);
create unique index assessment_definitions_lesson_uidx on platform.assessment_definitions(lesson_id)
  where lesson_id is not null;
create unique index assessment_definitions_module_uidx on platform.assessment_definitions(module_id)
  where module_id is not null;

alter table platform.content_domains enable row level security;
alter table platform.content_modules enable row level security;
alter table platform.content_lessons enable row level security;
alter table platform.assessment_definitions enable row level security;
alter table platform.content_practices enable row level security;
alter table platform.content_practice_lessons enable row level security;
alter table private.content_registry_state enable row level security;

revoke all on table
  platform.content_domains, platform.content_modules, platform.content_lessons,
  platform.assessment_definitions, platform.content_practices, platform.content_practice_lessons,
  private.content_registry_state
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;
revoke all on sequence platform.assessment_definitions_id_seq
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;

-- Validate the complete candidate only, after the future transaction has applied
-- its full change set. No row trigger makes intermediate publication order binding.
create function private.validate_content_registry()
returns void
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if exists (
    select from platform.content_modules m
    join platform.content_domains d on d.id = m.domain_id
    where m.status = 'published' and d.status <> 'published'
  ) or exists (
    select from platform.content_lessons l
    join platform.content_modules m on m.id = l.module_id
    where l.status = 'published' and m.status <> 'published'
  ) or exists (
    select from platform.content_practices p
    join platform.content_modules m on m.id = p.module_id
    where p.status = 'published' and m.status <> 'published'
  ) then
    raise exception using errcode = '23514', message = 'Published content requires published ancestry';
  end if;

  if exists (
    select from platform.content_practice_lessons link
    join platform.content_practices p on p.id = link.practice_id
    join platform.content_lessons l on l.id = link.lesson_id
    where p.module_id <> l.module_id
      or (p.status = 'published' and l.status <> 'published')
  ) then
    raise exception using errcode = '23514', message = 'Practice lessons must be in the same module and published when the practice is published';
  end if;

  if exists (
    select from platform.content_lessons l
    where l.status = 'published' and not exists (
      select from platform.assessment_definitions a where a.lesson_id = l.id
    )
  ) or exists (
    select from platform.content_modules m
    where m.status = 'published' and not exists (
      select from platform.assessment_definitions a where a.module_id = m.id
    )
  ) then
    raise exception using errcode = '23514', message = 'Published lessons and modules require designated assessments';
  end if;

  if exists (
    select from platform.content_modules m
    left join platform.content_lessons l on l.module_id = m.id and l.status = 'published'
    where m.status = 'published'
    group by m.id
    having count(l.id) not between 1 and 200
  ) then
    raise exception using errcode = '23514', message = 'Published modules require 1 to 200 published lessons';
  end if;
end
$$;

-- Reserved two-int key: 1414283586 (0x544c4142, TLAB), 1 (publication).
-- Different key space from the BE-02 bigint UID lock. Future participants take
-- this lock before UID locks; no session-level or cross-network holding.
create function private.lock_content_publication_shared()
returns void
language sql
volatile
security invoker
set search_path = ''
as $$
  select pg_catalog.pg_advisory_xact_lock_shared(1414283586, 1);
$$;

create function private.lock_content_publication_exclusive()
returns void
language sql
volatile
security invoker
set search_path = ''
as $$
  select pg_catalog.pg_advisory_xact_lock(1414283586, 1);
$$;

revoke all on function private.validate_content_registry(),
  private.lock_content_publication_shared(), private.lock_content_publication_exclusive()
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;
