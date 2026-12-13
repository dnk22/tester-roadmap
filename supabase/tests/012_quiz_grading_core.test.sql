begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, pg_catalog;
select plan(12);

select is(private.grade_quiz_selection('MULTIPLE_CHOICE',
  '[{"id":"a"},{"id":"b"},{"id":"c"}]','["a","b"]','["b","a"]'),true,
  'grading ignores selection order');
select is(private.grade_quiz_selection('MULTIPLE_CHOICE',
  '[{"id":"a"},{"id":"b"},{"id":"c"}]','["a","b"]','["a"]'),false,
  'incomplete correct set gets no partial credit');
select is(private.grade_quiz_selection('MULTIPLE_CHOICE',
  '[{"id":"a"},{"id":"b"},{"id":"c"}]','["a","b"]','["a","b","c"]'),false,
  'adding a wrong option does not match the exact set');
select is(private.grade_quiz_selection('SINGLE_CHOICE',
  '[{"id":"a"},{"id":"b"}]','["a"]','["b"]'),false,'wrong single choice is valid and incorrect');
select throws_ok($q$select private.grade_quiz_selection('SINGLE_CHOICE',
  '[{"id":"a"},{"id":"b"}]','["a"]','["a","b"]')$q$,'22023','VALIDATION_ERROR','single accepts exactly one');
select throws_ok($q$select private.grade_quiz_selection('MULTIPLE_CHOICE',
  '[{"id":"a"},{"id":"b"}]','["a"]','["a","a"]')$q$,'22023','VALIDATION_ERROR','duplicate IDs rejected');
select throws_ok($q$select private.grade_quiz_selection('MULTIPLE_CHOICE',
  '[{"id":"a"},{"id":"b"}]','["a"]','["not-an-option"]')$q$,'22023','VALIDATION_ERROR','unknown IDs rejected');
select throws_ok($q$select private.grade_quiz_selection('MULTIPLE_CHOICE',
  '[{"id":"a"},{"id":"b"}]','["a"]','[]')$q$,'22023','VALIDATION_ERROR','empty selection rejected');

create temp table quiz_core_fixture as
select private.build_quiz_question_snapshot('quiz-core-q','quiz-core-l','SINGLE_CHOICE','beginner',2,
  E' **VI** \n','[{"id":"a","content":"Có"},{"id":"b","content":"Không"}]','["a"]','vi-explanation',null,
  '{"en":{"translatedFromVersion":2,"content":"EN","options":[{"id":"b","content":"No"},{"id":"a","content":"Yes"}],"explanation":"en-explanation"}}'
) as snapshot;
select is((select snapshot #>> '{translations,en,explanation}' from quiz_core_fixture),'en-explanation',
  'applicable original EN feedback is preserved in the private snapshot');
select is((select private.quiz_assignment_question(snapshot) #>> '{translations,en,options,0,id}' from quiz_core_fixture),'a',
  'pre-submit projection preserves canonical option ID order');
select ok((select private.quiz_assignment_question(snapshot)::text !~ 'correctAnswerIds|explanation'
  from quiz_core_fixture), 'no key/feedback anywhere in pre-submit projection');
select ok(not has_function_privilege('anon','private.grade_quiz_selection(text,jsonb,jsonb,jsonb)','execute')
  and not has_function_privilege('authenticated','private.grade_quiz_selection(text,jsonb,jsonb,jsonb)','execute'),
  'no generic lower-level grading helper is available to clients');

select * from finish();
rollback;
