-- Disposable HTTP fixture only: never applied by migration or publication.
begin;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000040350'),
  ('00000000-0000-4000-8000-000000040351');
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
values ('00000000-0000-4000-8000-000000040350',now()+interval '10 minutes',repeat('a',64));
insert into private.content_registry_state
  (schema_version,content_digest,source_revision,synced_at,question_bank_revision)
values (1,repeat('d',64),repeat('e',40),now(),1);
insert into platform.content_domains values ('wire-domain','published');
insert into platform.content_modules values ('wire-module','wire-domain','published');
insert into platform.content_lessons values
  ('wire-lesson-a','wire-module',1,'published'),('wire-lesson-b','wire-module',1,'published');
insert into platform.assessment_definitions(purpose,lesson_id,module_id,question_count,version)
values ('LESSON_QUIZ','wire-lesson-a',null,1,1),('MODULE_QUIZ',null,'wire-module',2,1);
insert into platform.question_bank (id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,
  explanation,translations,version,status) values
  ('wire-q-a','wire-lesson-a','SINGLE_CHOICE','beginner',E' **Original VI** \n',
    '[{"id":"a","content":"Có"},{"id":"b","content":"Không"}]','["a"]','Original VI feedback',
    '{"en":{"translatedFromVersion":2,"content":"Original EN","options":[{"id":"b","content":"No"},{"id":"a","content":"Yes"}],"explanation":"Original EN feedback"}}',
    2,'published'),
  ('wire-q-b','wire-lesson-b','MULTIPLE_CHOICE','intermediate','Select both choices',
    '[{"id":"a","content":"First"},{"id":"b","content":"Second"}]','["a","b"]','Both choices were correct',null,1,'published');
commit;
