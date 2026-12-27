-- Orbit Cadet: weltweite Bestenliste. Im Supabase-Dashboard unter "SQL Editor" einfügen und ausführen.
-- Kann gefahrlos mehrfach ausgeführt werden; vorhandene Einträge bleiben erhalten.
create table if not exists public.scores (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 14),
  score bigint not null check (score between 1 and 100000000000),
  rank smallint not null check (rank between 1 and 9),
  created_at timestamptz not null default now()
);
create index if not exists scores_top on public.scores (score desc, created_at);

-- Tabelle komplett dicht: Zugriff nur über die beiden Funktionen unten
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

create or replace function public.top_scores()
returns table (id uuid, name text, score bigint, rank smallint)
language sql stable security definer set search_path = '' as $$
  select s.id, s.name, s.score, s.rank from public.scores s order by s.score desc, s.created_at limit 50;
$$;

-- Trägt ein Ergebnis ein und liefert den weltweiten Platz. p_id macht Wiederholungen bei Funklöchern unschädlich.
create or replace function public.submit_score(p_id uuid, p_name text, p_score bigint, p_rank int)
returns bigint language plpgsql volatile security definer set search_path = '' as $$
declare
  n text := btrim(left(btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g')), 14));
  place bigint;
begin
  if p_id is null or n = '' or p_score is null or p_rank is null or p_score not between 1 and 100000000000 or p_rank not between 1 and 9
     or p_score < (p_rank - 1) * 1000000::bigint  -- jede Beförderung bringt mehr als 1 Mio. Punkte
  then raise exception 'Ungültiges Ergebnis' using errcode = 'PT400'; end if;
  if not exists (select 1 from public.scores s where s.id = p_id) then
    -- Bremse gegen Massen-Einträge: höchstens 30 pro Minute insgesamt
    if (select count(*) from public.scores s where s.created_at > now() - interval '1 minute') >= 30
    then raise exception 'Zu viele Einträge, bitte später' using errcode = 'PT429'; end if;
    insert into public.scores (id, name, score, rank) values (p_id, n, p_score, p_rank) on conflict (id) do nothing;
  end if;
  select count(*) + 1 into place from public.scores s, (select x.score, x.created_at from public.scores x where x.id = p_id) me
    where s.score > me.score or (s.score = me.score and s.created_at < me.created_at);
  return place;
end $$;

revoke all on function public.top_scores() from public;
revoke all on function public.submit_score(uuid, text, bigint, int) from public;
grant execute on function public.top_scores() to anon, authenticated;
grant execute on function public.submit_score(uuid, text, bigint, int) to anon, authenticated;
notify pgrst, 'reload schema';

-- Eintrag löschen (z. B. Beleidigung oder Schummelei):  delete from public.scores where name = '…';
