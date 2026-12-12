-- Generated from validated website demo content by verify-demo-registry.mjs.
insert into private.demo_content_registry (content_type, content_id, content_version, definition) values
  ('LESSON', 'demo-request-response', '1', '{"status":"demo","phaseId":"phase-01"}'::jsonb),
  ('LESSON', 'demo-markdown', '1', '{"status":"demo","phaseId":"phase-01"}'::jsonb),
  ('QUESTION', 'demo-request-q1', '1', '{"status":"demo","lessonId":"demo-request-response","phaseId":"phase-01","type":"single-choice","optionIds":["status-only","compare-body","refresh"],"correctAnswerIds":["compare-body"]}'::jsonb),
  ('ASSESSMENT', 'LESSON:demo-request-response', '1', '{"status":"demo","scopeType":"LESSON","scopeId":"demo-request-response","quizMode":"ALL","questionIds":["demo-request-q1"]}'::jsonb),
  ('ASSESSMENT', 'PHASE:phase-01', '1', '{"status":"demo","scopeType":"PHASE","scopeId":"phase-01","quizMode":"ALL","questionIds":["demo-request-q1"]}'::jsonb),
  ('PRACTICE', 'demo-range-p1', '1', '{"status":"demo","lessonIds":["demo-request-response"],"phaseId":"phase-01","engineKey":"range-check","minimum":1,"maximum":5}'::jsonb);
