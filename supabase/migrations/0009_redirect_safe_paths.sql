alter table redirects add constraint redirects_to_safe check (to_path not like '//%' and to_path not like '/\%');
alter table redirects add constraint redirects_from_safe check (from_path not like '/admin%' and from_path not like '/api%' and from_path <> '/');
