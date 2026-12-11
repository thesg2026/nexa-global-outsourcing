create or replace function media_in_use(p_path text) returns boolean
language sql stable security invoker set search_path = public as $$
  select exists(select 1 from content_revisions where blocks::text like '%' || p_path || '%')
      or exists(select 1 from resources where body::text like '%' || p_path || '%' or meta::text like '%' || p_path || '%')
$$;
revoke execute on function media_in_use(text) from public, anon;
