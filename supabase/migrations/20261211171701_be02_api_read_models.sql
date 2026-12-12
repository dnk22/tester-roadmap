-- BE-02 v1.2: column allowlists and read-only invoker views.
-- No write function, auth trigger or unimplemented endpoint is exposed here.
create policy read_own on platform.lesson_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.lesson_progress for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.lesson_progress for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_update on platform.lesson_progress for update to testerlab_writer
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on platform.lesson_progress to testerlab_writer;
grant select (user_id, lesson_id, status, started_at, completed_at, last_accessed_at, updated_at) on platform.lesson_progress to authenticated;

create view api.lesson_progress with (security_invoker = true) as
  select user_id, lesson_id, status, started_at, completed_at, last_accessed_at, updated_at
  from platform.lesson_progress;
revoke all on api.lesson_progress from public, anon, authenticated;
grant select on api.lesson_progress to authenticated;

create policy read_own on platform.question_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.question_progress for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.question_progress for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_update on platform.question_progress for update to testerlab_writer
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on platform.question_progress to testerlab_writer;
grant select (user_id, question_id, last_question_version, last_result, attempt_count, correct_count, incorrect_count, first_answered_at, last_answered_at, updated_at) on platform.question_progress to authenticated;

create view api.question_progress with (security_invoker = true) as
  select user_id, question_id, last_question_version, last_result, attempt_count, correct_count, incorrect_count, first_answered_at, last_answered_at, updated_at
  from platform.question_progress;
revoke all on api.question_progress from public, anon, authenticated;
grant select on api.question_progress to authenticated;

create policy read_own on platform.quiz_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.quiz_attempts for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.quiz_attempts for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_delete on platform.quiz_attempts for delete to testerlab_writer
  using ((select auth.uid()) = user_id);
grant select, insert, delete on platform.quiz_attempts to testerlab_writer;
grant select (id, user_id, scope_type, scope_id, quiz_mode, assessment_version, total_questions, correct_answers, incorrect_answers, started_at, submitted_at) on platform.quiz_attempts to authenticated;

create view api.quiz_history with (security_invoker = true) as
  select id, user_id, scope_type, scope_id, quiz_mode, assessment_version, total_questions, correct_answers, incorrect_answers, started_at, submitted_at
  from platform.quiz_attempts;
revoke all on api.quiz_history from public, anon, authenticated;
grant select on api.quiz_history to authenticated;

create policy read_own on platform.quiz_attempt_answers for select to authenticated
  using (exists (select 1 from platform.quiz_attempts as a
          where a.id = quiz_attempt_answers.attempt_id and a.user_id = (select auth.uid())));
create policy writer_select on platform.quiz_attempt_answers for select to testerlab_writer
  using (exists (select 1 from platform.quiz_attempts as a
          where a.id = quiz_attempt_answers.attempt_id and a.user_id = (select auth.uid())));
create policy writer_insert on platform.quiz_attempt_answers for insert to testerlab_writer
  with check (exists (select 1 from platform.quiz_attempts as a
          where a.id = quiz_attempt_answers.attempt_id and a.user_id = (select auth.uid())));
create policy writer_delete on platform.quiz_attempt_answers for delete to testerlab_writer
  using (exists (select 1 from platform.quiz_attempts as a
          where a.id = quiz_attempt_answers.attempt_id and a.user_id = (select auth.uid())));
grant select, insert, delete on platform.quiz_attempt_answers to testerlab_writer;
grant select (attempt_id, question_id, question_version, selected_answer_ids, is_correct) on platform.quiz_attempt_answers to authenticated;

create view api.quiz_attempt_answers with (security_invoker = true) as
  select attempt_id, question_id, question_version, selected_answer_ids, is_correct
  from platform.quiz_attempt_answers;
revoke all on api.quiz_attempt_answers from public, anon, authenticated;
grant select on api.quiz_attempt_answers to authenticated;

create policy read_own on platform.practice_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.practice_progress for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.practice_progress for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_update on platform.practice_progress for update to testerlab_writer
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on platform.practice_progress to testerlab_writer;
grant select (user_id, practice_id, completion_status, latest_assessment_result, attempt_count, passed_count, failed_count, started_at, completed_at, last_attempted_at, updated_at) on platform.practice_progress to authenticated;

create view api.practice_progress with (security_invoker = true) as
  select user_id, practice_id, completion_status, latest_assessment_result, attempt_count, passed_count, failed_count, started_at, completed_at, last_attempted_at, updated_at
  from platform.practice_progress;
revoke all on api.practice_progress from public, anon, authenticated;
grant select on api.practice_progress to authenticated;

create policy read_own on platform.practice_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.practice_attempts for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.practice_attempts for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_delete on platform.practice_attempts for delete to testerlab_writer
  using ((select auth.uid()) = user_id);
grant select, insert, delete on platform.practice_attempts to testerlab_writer;
grant select (id, user_id, practice_id, practice_version, completion_status, assessment_result, score, started_at, submitted_at) on platform.practice_attempts to authenticated;

create view api.practice_history with (security_invoker = true) as
  select id, user_id, practice_id, practice_version, completion_status, assessment_result, score, started_at, submitted_at
  from platform.practice_attempts;
revoke all on api.practice_history from public, anon, authenticated;
grant select on api.practice_history to authenticated;

create policy read_own on platform.practice_artifacts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.practice_artifacts for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.practice_artifacts for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_update on platform.practice_artifacts for update to testerlab_writer
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy writer_delete on platform.practice_artifacts for delete to testerlab_writer
  using ((select auth.uid()) = user_id);
grant select, insert, delete on platform.practice_artifacts to testerlab_writer;
grant update (title, content, schema_version, updated_at) on platform.practice_artifacts to testerlab_writer;
grant select (id, user_id, practice_id, artifact_type, title, schema_version, created_at, updated_at) on platform.practice_artifacts to authenticated;

create view api.practice_artifacts with (security_invoker = true) as
  select id, user_id, practice_id, artifact_type, title, schema_version, created_at, updated_at
  from platform.practice_artifacts;
revoke all on api.practice_artifacts from public, anon, authenticated;
grant select on api.practice_artifacts to authenticated;

create policy read_own on platform.bookmarks for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.bookmarks for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.bookmarks for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_delete on platform.bookmarks for delete to testerlab_writer
  using ((select auth.uid()) = user_id);
grant select, insert, delete on platform.bookmarks to testerlab_writer;
grant select (user_id, target_type, target_id, created_at) on platform.bookmarks to authenticated;

create view api.bookmarks with (security_invoker = true) as
  select user_id, target_type, target_id, created_at
  from platform.bookmarks;
revoke all on api.bookmarks from public, anon, authenticated;
grant select on api.bookmarks to authenticated;

create policy read_own on platform.activity_daily for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writer_select on platform.activity_daily for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on platform.activity_daily for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
create policy writer_update on platform.activity_daily for update to testerlab_writer
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on platform.activity_daily to testerlab_writer;
grant select (user_id, activity_date, lessons_completed, quiz_submissions, questions_answered, practice_submissions) on platform.activity_daily to authenticated;

create view api.daily_activity with (security_invoker = true) as
  select user_id, activity_date, lessons_completed, quiz_submissions, questions_answered, practice_submissions
  from platform.activity_daily;
revoke all on api.daily_activity from public, anon, authenticated;
grant select on api.daily_activity to authenticated;

create policy writer_select on private.operation_receipts for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_insert on private.operation_receipts for insert to testerlab_writer
  with check ((select auth.uid()) = user_id);
grant select, insert on private.operation_receipts to testerlab_writer;

create policy writer_select on private.user_import_state for select to testerlab_writer
  using ((select auth.uid()) = user_id);
create policy writer_update on private.user_import_state for update to testerlab_writer
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, update on private.user_import_state to testerlab_writer;

create policy writer_select on private.retention_policies for select to testerlab_writer
  using (true);
grant select on private.retention_policies to testerlab_writer;

create policy writer_select on private.demo_content_registry for select to testerlab_writer
  using (true);
grant select on private.demo_content_registry to testerlab_writer;
create policy registration_insert on private.user_import_state for insert to testerlab_registration_writer
  with check (status = 'ELIGIBLE' and eligible_until > pg_catalog.now() and eligible_until <= pg_catalog.now() + interval '10 minutes');
grant insert on private.user_import_state to testerlab_registration_writer;
