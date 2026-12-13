-- Disposable HTTP fixture only, after wc-int-01-quiz-wire.sql. No roles or grants.
begin;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000040461'),
  ('00000000-0000-4000-8000-000000040462');
insert into platform.question_progress (
  user_id,question_id,last_question_version,last_result,attempt_count,correct_count,incorrect_count,
  first_answered_at,last_answered_at,updated_at
) values
  ('00000000-0000-4000-8000-000000040461','wire-q-a',1,'INCORRECT',1,0,1,now(),now(),now()),
  ('00000000-0000-4000-8000-000000040462','wire-q-b',1,'CORRECT',1,1,0,now(),now(),now());
insert into platform.bookmarks(user_id,target_type,target_id,created_at) values
  ('00000000-0000-4000-8000-000000040461','QUESTION','wire-q-a',now()),
  ('00000000-0000-4000-8000-000000040461','LESSON','wire-lesson-b',now()),
  ('00000000-0000-4000-8000-000000040462','QUESTION','wire-q-b',now());
commit;
