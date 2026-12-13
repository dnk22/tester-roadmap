-- WC-INT-01 M1, WEB-04.3. Group source only, never an intermediate hosted deploy.
-- Shared exact-set grading: trusted current/fixed snapshots enter here; caller
-- selections are untrusted and checked for type, membership and cardinality.
create function private.grade_quiz_selection(
  p_type text, p_options jsonb, p_correct jsonb, p_selected jsonb
)
returns boolean language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if jsonb_typeof(p_selected) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  if jsonb_array_length(p_selected) = 0
    or (p_type = 'SINGLE_CHOICE' and jsonb_array_length(p_selected) <> 1)
    or jsonb_array_length(p_selected) > jsonb_array_length(p_options)
    or exists (
      select from jsonb_array_elements(p_selected) as selection(id)
      where jsonb_typeof(id) <> 'string' or not exists (
        select from jsonb_array_elements(p_options) as item(option)
        where item.option->'id' = selection.id
      )
    ) or exists (
      select from jsonb_array_elements(p_selected) as selection(id)
      group by id having count(*) > 1
    ) then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return p_selected @> p_correct and p_correct @> p_selected;
end
$$;

-- Identical private construction for current-bank Guest feedback and Account's
-- pinned assignment. No route or RPC returns this full object before submission.
create function private.build_quiz_question_snapshot(
  p_id text, p_lesson text, p_type text, p_difficulty text, p_version integer,
  p_content text, p_options jsonb, p_correct jsonb, p_explanation text,
  p_references jsonb, p_translations jsonb
)
returns jsonb language plpgsql immutable security invoker set search_path = ''
as $$
declare
  presentation jsonb := private.question_bank_presentation(
    p_id, p_lesson, p_type, p_difficulty, p_version, p_content, p_options, p_translations
  );
  snapshot jsonb;
  en jsonb := presentation #> '{translations,en}';
begin
  snapshot := (presentation - array['id', 'version', 'difficulty', 'translations'])
    || jsonb_build_object(
      'questionId', p_id, 'questionVersion', p_version, 'locale', 'vi',
      'correctAnswerIds', p_correct, 'explanation', p_explanation, 'references', coalesce(p_references, '[]'::jsonb),
      'translations', case when en is not null then jsonb_build_object('en', en || jsonb_build_object(
        'explanation', p_translations #>> '{en,explanation}',
        'references', coalesce(p_translations #> '{en,references}', '[]'::jsonb)
      )) else null end
    );
  if octet_length(convert_to(snapshot::text, 'UTF8')) > 16384 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  return snapshot;
end
$$;

-- Rebuild the full projection rather than deleting a list of private keys.
create function private.quiz_assignment_question(p_snapshot jsonb)
returns jsonb language sql immutable security invoker set search_path = ''
return jsonb_build_object(
  'questionId', p_snapshot->'questionId', 'questionVersion', p_snapshot->'questionVersion',
  'lessonId', p_snapshot->'lessonId', 'type', p_snapshot->'type', 'content', p_snapshot->'content',
  'options', (select jsonb_agg(jsonb_build_object('id', o->'id', 'content', o->'content') order by n)
              from jsonb_array_elements(p_snapshot->'options') with ordinality as item(o, n)),
  'translations', case when p_snapshot #> '{translations,en}' is not null then jsonb_build_object('en',
    jsonb_build_object(
      'translatedFromVersion', p_snapshot #> '{translations,en,translatedFromVersion}',
      'content', p_snapshot #> '{translations,en,content}',
      'options', (select jsonb_agg(jsonb_build_object('id', o->'id', 'content', o->'content') order by n)
              from jsonb_array_elements(p_snapshot #> '{translations,en,options}') with ordinality as item(o, n))
    )) else null end
);

revoke all on function
  private.grade_quiz_selection(text,jsonb,jsonb,jsonb),
  private.build_quiz_question_snapshot(text,text,text,text,integer,text,jsonb,jsonb,text,jsonb,jsonb),
  private.quiz_assignment_question(jsonb)
from public, anon, authenticated, service_role, testerlab_writer, testerlab_registration_writer;
