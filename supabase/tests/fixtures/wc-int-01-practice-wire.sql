-- Run after wc-int-01-quiz-wire.sql on a disposable stack only.
begin;
insert into platform.content_practices (id,module_id,component_key,engine_version,version,assessment_method,config,status)
values
 ('wire-observation','wire-module','system-observation',1,2,'UNASSESSED','{"topics":["cpu","os"],"offerNotes":true}','published'),
 ('wire-boundary','wire-module','boundary-values',1,2,'AUTOMATIC','{"minimum":-9007199254740989,"maximum":9007199254740989,"technique":"three-value"}','published'),
 ('wire-registration','wire-module','registration-report',1,2,'SELF_ASSESSMENT',
  '{"minimumAliasLength":3,"maximumAliasLength":12,"minimumAge":18,"maximumAge":60,"defects":["accept-short-alias","reject-upper-age"]}','published');
commit;
