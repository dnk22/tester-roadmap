-- Disposable HTTP adapter fixture after quiz-wire; the signup trigger is not simulated.
begin;
insert into auth.users(id) values('00000000-0000-4000-8000-000000060999');
insert into private.user_import_state(user_id,eligible_until,registration_proof_hash)
values('00000000-0000-4000-8000-000000060999',now()+interval '10 minutes',
  encode(sha256(convert_to(repeat('p',43),'UTF8')),'hex'));
insert into platform.content_lessons values('archived-wire-lesson','wire-module',2,'archived');
insert into platform.question_bank(id,lesson_id,question_type,difficulty,content,options,correct_answer_ids,explanation,version,status)
values('archived-wire-q','archived-wire-lesson','SINGLE_CHOICE','beginner','Changed current statement',
  '[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["no"]','Changed current feedback',2,'archived'),
 ('archived-wire-q-b','archived-wire-lesson','SINGLE_CHOICE','beginner','Changed second statement',
  '[{"id":"yes","content":"Yes"},{"id":"no","content":"No"}]','["no"]','Changed current feedback',2,'archived');
commit;
