create table public.leads (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(trim(name)) between 1 and 200),
 phone text not null unique check (phone ~ '^\+1[0-9]{10}$'),
 email text,
 source text not null check (source in ('website','instagram','facebook','phone','referral')),
 budget numeric check (budget between 0 and 1000000000000),
 looking_for text,
 status text not null default 'new' check (status in ('new','contacted','qualified','closed_won','closed_lost')),
 notes jsonb not null default '[]'::jsonb check (jsonb_typeof(notes)='array'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index leads_created_idx on public.leads(created_at desc,id desc);
create index leads_status_idx on public.leads(status,created_at desc,id desc);
create index leads_source_idx on public.leads(source,created_at desc,id desc);
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select,insert,update on public.leads to service_role;
create function public.update_lead(p_id uuid,p_status text,p_note text) returns public.leads
language plpgsql security invoker set search_path = '' as $$
declare current_lead public.leads;
begin
 select * into current_lead from public.leads where id=p_id for update;
 if not found then raise exception 'Lead not found' using errcode='P0002'; end if;
 if p_status is not null and p_status<>current_lead.status and not (
 (current_lead.status='new' and p_status in ('contacted','closed_lost')) or
 (current_lead.status='contacted' and p_status in ('qualified','closed_lost')) or
 (current_lead.status='qualified' and p_status in ('closed_won','closed_lost'))
 ) then raise exception 'Invalid transition' using errcode='P0001'; end if;
 update public.leads set status=coalesce(p_status,status),
 notes=case when p_note is null then notes else notes || jsonb_build_array(jsonb_build_object('text',p_note,'created_at',now())) end,
 updated_at=now() where id=p_id returning * into current_lead;
 return current_lead;
end; $$;
revoke all on function public.update_lead(uuid,text,text) from public,anon,authenticated;
grant execute on function public.update_lead(uuid,text,text) to service_role;
