create function public.complete_spanish_adult_placement(p_intake_token uuid,p_score integer,p_level text,p_answers jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare sid uuid; done boolean;
begin
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers) <> 40 or length(p_answers::text)>16000 or p_score not between 0 and 40 then raise exception 'Invalid test'; end if;
 select l.submission_id,l.test_completed into sid,done from public.leads l join public.languages g on g.id=l.language_id
 where l.intake_token=p_intake_token and l.enrollment_type='one_to_one' and l.audience_type='adults' and g.name='Spanish' and l.is_active for update of l;
 if sid is null then raise exception 'Invalid intake'; end if;
 if done then return exists(select 1 from public.submissions where id=sid and form_data->'spanish_test_v1'=p_answers); end if;
 perform public.complete_one_to_one_placement(p_intake_token,p_score,p_level);
 update public.submissions set form_data=jsonb_set(coalesce(form_data,'{}'::jsonb),'{spanish_test_v1}',p_answers) where id=sid;
 if not found then raise exception 'Missing submission'; end if;
 return true;
end $$;
revoke all on function public.complete_spanish_adult_placement(uuid,integer,text,jsonb) from public;
grant execute on function public.complete_spanish_adult_placement(uuid,integer,text,jsonb) to anon,authenticated;
