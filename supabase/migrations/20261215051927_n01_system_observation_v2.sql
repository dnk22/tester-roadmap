-- N01 System Observation v2. Deploy validator before activating the v2 registry.
-- Existing signatures, ownership, ACLs and caller security/receipt logic stay intact.
-- Keep all original v1 normalization branches byte-compatible for retained receipts.

create or replace function private.normalize_practice_submission_v1(p_input jsonb)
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
  v_key text;
  v_value jsonb;
  v_number numeric;
  v_limit integer;
  v_field text;
begin
  if pg_catalog.jsonb_typeof(p_input) is distinct from 'object'
    or pg_catalog.octet_length(pg_catalog.convert_to(p_input::text,'UTF8')) > 65536 then
    raise exception using errcode = '22023', message = 'VALIDATION_ERROR';
  end if;
  select count(*) into n from pg_catalog.jsonb_object_keys(p_input);
  if n = 3 and p_input ?& array['source','report','confirmed'] then
    if p_input->'confirmed' is distinct from 'true'::jsonb
      or pg_catalog.jsonb_typeof(p_input->'source') is distinct from 'string'
      or p_input->>'source' not in ('sample','device')
      or pg_catalog.jsonb_typeof(p_input->'report') is distinct from 'object' then
      raise exception using errcode='22023', message='VALIDATION_ERROR';
    end if;
    v_report := p_input->'report';
    if (select count(*) from pg_catalog.jsonb_object_keys(v_report)) <> 13
      or not (v_report ?& array['os','cpuPercent','cpuContext','ramUsed','ramTotal','ramUnit',
        'storageFree','storageUnit','action','expected','actual','hypothesis','evidenceNeeded'])
      or pg_catalog.jsonb_typeof(v_report->'ramUnit') is distinct from 'string'
      or pg_catalog.jsonb_typeof(v_report->'storageUnit') is distinct from 'string'
      or v_report->>'ramUnit' not in ('MB','GB')
      or v_report->>'storageUnit' not in ('MB','GB') then
      raise exception using errcode='22023', message='VALIDATION_ERROR';
    end if;
    foreach v_key in array array['cpuPercent','ramUsed','ramTotal','storageFree'] loop
      v_value := v_report->v_key;
      if pg_catalog.jsonb_typeof(v_value) is distinct from 'number' then
        raise exception using errcode='22023', message='VALIDATION_ERROR';
      end if;
      v_number := (v_value #>> '{}')::numeric;
      if v_number not between 0 and (case when v_key='cpuPercent' then 100 else 1000000 end)
        or v_number <> pg_catalog.trunc(v_number,2) then
        raise exception using errcode='22023', message='VALIDATION_ERROR';
      end if;
      v_report := pg_catalog.jsonb_set(v_report,array[v_key],pg_catalog.to_jsonb(pg_catalog.trim_scale(v_number)));
    end loop;
    if (v_report->>'ramTotal')::numeric <= 0
      or (v_report->>'ramUsed')::numeric > (v_report->>'ramTotal')::numeric then
      raise exception using errcode='22023', message='VALIDATION_ERROR';
    end if;
    for v_key,v_limit in values ('os',80),('cpuContext',120),('action',240),('expected',240),
      ('actual',320),('hypothesis',240),('evidenceNeeded',240) loop
      v_field := private.practice_report_field_v1(v_report->v_key,v_limit);
      if not private.practice_safe_report_text_v1(v_field) then
        raise exception using errcode='22023', message='VALIDATION_ERROR';
      end if;
      v_report := pg_catalog.jsonb_set(v_report,array[v_key],pg_catalog.to_jsonb(v_field));
    end loop;
    return pg_catalog.jsonb_build_object('source',p_input->>'source','report',v_report,'confirmed',true);
  elsif n = 2 and p_input ?& array['observed','confirmed'] then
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

create or replace function private.assess_practice_v1(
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
  if p_engine = 2 and p_component = 'system-observation' then
    if p_method is distinct from 'UNASSESSED' then
      raise exception using errcode='P0001', message='CONTENT_VERSION_MISMATCH';
    end if;
    if pg_catalog.jsonb_typeof(p_config) is distinct from 'object'
      or p_config->'offerNotes' is distinct from 'true'::jsonb
      or pg_catalog.jsonb_typeof(p_config->'topics') is distinct from 'array' then
      raise exception using errcode='P0001', message='CONTENT_NOT_READY';
    end if;
    if (select count(*) from pg_catalog.jsonb_object_keys(p_config)) <> 2
      or pg_catalog.jsonb_array_length(p_config->'topics') <> 4
      or not (p_config->'topics' @> '["os","cpu","ram","storage"]'::jsonb) then
      raise exception using errcode='P0001', message='CONTENT_NOT_READY';
    end if;
    if pg_catalog.jsonb_typeof(p_submission) is distinct from 'object'
      or not (p_submission ?& array['source','report','confirmed']) then
      raise exception using errcode='22023', message='VALIDATION_ERROR';
    end if;
    p_submission := private.normalize_practice_submission_v1(p_submission);
    assessment_result := 'NOT_ASSESSED';
    result_summary := v_base || pg_catalog.jsonb_build_object(
      'source',p_submission->>'source','completedFields',9
    );
    return next;
    return;
  end if;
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

create or replace function private.validate_guest_practice_summary_v2(
  p_payload jsonb,p_outcome text,p_version integer,p_engine integer,p_current jsonb
)
returns void language plpgsql immutable security invoker set search_path = ''
as $$
declare
  v_component text;
  v_expected jsonb;
  v_selected jsonb;
  v_missing jsonb;
  v_extra jsonb;
  v_check record;
  v_request jsonb;
begin
  if jsonb_typeof(p_payload) is distinct from 'object'
    or octet_length(convert_to(p_payload::text,'UTF8'))>65536
    or p_engine not in (1,2) or private.import_count(p_payload->'engineVersion')<>p_engine then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  v_component := private.import_text(p_payload->'componentKey');
  if p_engine = 2 then
    perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','source','completedFields']);
    if p_version <> 2 or v_component <> 'system-observation'
      or p_current->>'componentKey' is distinct from 'system-observation'
      or p_current->>'assessmentMethod' is distinct from 'UNASSESSED'
      or (p_current->>'version')::integer < p_version
      or (p_version=(p_current->>'version')::integer
        and p_engine is distinct from (p_current->>'engineVersion')::integer)
      or private.import_text(p_payload->'source') not in ('sample','device')
      or private.import_count(p_payload->'completedFields') <> 9
      or p_outcome is distinct from 'NOT_ASSESSED' then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
    return;
  end if;
  if v_component = 'system-observation' and p_version <> 1 then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  if p_version=(p_current->>'version')::integer and (
    v_component<>p_current->>'componentKey' or p_engine<>(p_current->>'engineVersion')::integer
    or p_current->>'assessmentMethod'<>(case v_component
      when 'system-observation' then 'UNASSESSED' when 'boundary-values' then 'AUTOMATIC'
      when 'registration-report' then 'SELF_ASSESSMENT' else '' end)
  ) then
    raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end if;
  case v_component
    when 'system-observation' then
      perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','observed']);
      v_request:=private.normalize_practice_submission_v1(jsonb_build_object('observed',p_payload->'observed','confirmed',true));
      if v_request->'observed' is distinct from p_payload->'observed' or p_outcome<>'NOT_ASSESSED' then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
    when 'boundary-values' then
      perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','selected','expected','missing','extra']);
      v_request:=private.normalize_practice_submission_v1(jsonb_build_object('values',p_payload->'selected'));
      v_selected:=v_request->'values';
      v_expected:=private.normalize_practice_submission_v1(jsonb_build_object('values',p_payload->'expected'))->'values';
      select coalesce(jsonb_agg(value order by ord),'[]'::jsonb) into v_missing
      from jsonb_array_elements(v_expected) with ordinality a(value,ord)
      where not (v_selected @> jsonb_build_array(value));
      select coalesce(jsonb_agg(value order by ord),'[]'::jsonb) into v_extra
      from jsonb_array_elements(v_selected) with ordinality a(value,ord)
      where not (v_expected @> jsonb_build_array(value));
      if jsonb_array_length(v_expected) not between 3 and 6 or jsonb_array_length(v_extra)>4 or v_selected is distinct from p_payload->'selected'
        or v_expected is distinct from p_payload->'expected' or v_missing is distinct from p_payload->'missing'
        or v_extra is distinct from p_payload->'extra'
        or p_outcome<>(case when v_selected=v_expected then 'PASSED' else 'FAILED' end) then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
    when 'registration-report' then
      perform private.assert_import_shape(p_payload,array['componentKey','engineVersion','expectedDecision','actualDecision']);
      if p_outcome<>'SELF_ASSESSED'
        or private.import_text(p_payload->'expectedDecision') not in ('accepted','alias-length','age-range')
        or private.import_text(p_payload->'actualDecision') not in ('accepted','alias-length','age-range') then
        raise exception using errcode='P0200',message='VALIDATION_ERROR';
      end if;
    else
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
  end case;
  if v_request is not null and p_version=(p_current->>'version')::integer then
    select * into strict v_check from private.assess_practice_v1(
      v_component,p_engine,p_current->>'assessmentMethod',p_current->'config',v_request
    );
    if v_check.assessment_result<>p_outcome or v_check.result_summary<>p_payload then
      raise exception using errcode='P0200',message='VALIDATION_ERROR';
    end if;
  end if;
end
$$;
