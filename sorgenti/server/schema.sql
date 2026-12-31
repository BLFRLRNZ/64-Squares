-- 64 Squares: le partite a distanza. Si applica una volta sola al progetto Supabase «64-squares».
-- Nessuno legge o scrive queste tabelle da fuori: le usa solo la funzione «gioco» (index.ts), che riconosce chi chiama e controlla ogni mossa.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- chi gioca: niente email e niente password. Il telefono tiene un numero e un segreto fatti a caso; qui c'è solo l'impronta del segreto
create table public.giocatori (
  id uuid primary key,
  segreto text not null check (segreto ~ '^[0-9a-f]{64}$'),
  nome text not null check (char_length(nome) between 1 and 24),
  paese text not null default '' check (paese ~ '^([A-Z]{2})?$'),
  foto text check (char_length(foto) <= 64000),        -- JPEG piccolo, in base64
  foto_n int not null default 0,                       -- cresce ogni volta che la foto cambia
  campana text not null unique,                        -- il canale su cui il server lo avvisa: lo conosce solo lui
  creato timestamptz not null default now(),
  visto timestamptz not null default now(),
  visibile boolean not null default false,             -- si fa trovare per nome? Lo decide lui, dal Profilo
  cerca text not null default '',                      -- il nome senza accenti e maiuscole: lo prepara l'arbitro
  qui timestamptz,                                     -- quando ha detto l'ultima volta di avere l'app aperta
  chat boolean not null default true,                  -- gli amici possono scrivergli?
  livello int check (livello between 100 and 2400)     -- quanto dice di essere forte: serve solo a scegliere da che punteggio parte
);
-- fra chi si fa trovare un nome è di uno solo
create unique index giocatori_cerca on public.giocatori (cerca) where visibile;

create table public.partite (
  id uuid primary key default gen_random_uuid(),
  codice text unique,                                  -- quello del link di invito
  salone text not null,                                -- il canale dove i due vedono se l'altro è collegato
  stato text not null default 'attesa' check (stato in ('attesa','gioca','finita','annullata')),
  creatore uuid references public.giocatori(id) on delete set null,
  invitato uuid references public.giocatori(id) on delete set null,  -- per le rivincite e le sfide a un amico: chi è atteso
  bianco uuid references public.giocatori(id) on delete set null,
  nero uuid references public.giocatori(id) on delete set null,
  scelta text not null default 'r' check (scelta in ('w','b','r')),  -- il colore voluto da chi sfida
  mosse text not null default '',
  n int not null default 0,                            -- quante mosse
  v int not null default 1,                            -- cresce a ogni cambiamento: chi scrive parte sempre dall'ultima
  base int not null default 0 check (base between 0 and 10800),      -- secondi a testa, 0 senza orologio
  inc int not null default 0 check (inc between 0 and 180),          -- secondi in più a ogni mossa; se base è 0, quanti giorni ci sono per ogni mossa
  tw int not null default 0,                           -- millisecondi rimasti quando è stata fatta l'ultima mossa
  tb int not null default 0,
  dal timestamptz not null default now(),              -- da quando sta pensando chi deve muovere
  patta text not null default '' check (patta in ('','w','b')),      -- chi l'ha proposta
  ris text not null default '' check (ris in ('','1-0','0-1','½')),
  motivo text not null default '',
  seguito uuid references public.partite(id) on delete set null,     -- la rivincita
  nata timestamptz not null default now(),
  finita timestamptz,
  ec int, ew int, eb int, dw int, db int               -- i punteggi Elo: di chi sfida, dei due quando comincia, e alla fine quelli nuovi e di quanto sono cambiati
);
create index partite_creatore on public.partite (creatore);
create index partite_invitato on public.partite (invitato);
create index partite_bianco on public.partite (bianco);
create index partite_nero on public.partite (nero);
create index partite_seguito on public.partite (seguito);

-- chi ha giocato con chi, e com'è andata: così un amico si sfida di nuovo senza link, e il conto resta anche quando le partite si cancellano
create table public.amici (
  chi uuid not null references public.giocatori(id) on delete cascade,
  con uuid not null references public.giocatori(id) on delete cascade,
  vinte int not null default 0,
  perse int not null default 0,
  patte int not null default 0,
  ultima timestamptz not null default now(),
  primary key (chi, con)
);
create index amici_con on public.amici (con);

-- chi non vuole più essere trovato né sfidato da qualcuno. Si torna indietro solo rigiocando insieme, con un link
create table public.blocchi (
  chi uuid not null references public.giocatori(id) on delete cascade,
  con uuid not null references public.giocatori(id) on delete cascade,
  primary key (chi, con)
);
create index blocchi_con on public.blocchi (con);

-- la chat sta sui telefoni: qui ci sono solo i messaggi in viaggio. Appena il telefono di chi li riceve dice che li ha, si cancellano
create table public.messaggi (
  id bigint generated always as identity primary key,
  da uuid not null references public.giocatori(id) on delete cascade,
  a uuid not null references public.giocatori(id) on delete cascade,
  testo text not null check (char_length(testo) between 1 and 500),
  quando timestamptz not null default now()
);
create index messaggi_a on public.messaggi (a, id);
create index messaggi_da on public.messaggi (da);

-- le notifiche: dove bussare quando uno ha l'app chiusa. L'indirizzo lo dà il telefono, ed è di Apple, Google, Mozilla o Microsoft
create table public.avvisi (
  indirizzo text primary key,
  chi uuid not null references public.giocatori(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  nato timestamptz not null default now()
);
create index avvisi_chi on public.avvisi (chi);
-- la chiave con cui l'arbitro firma le notifiche. Se la fa da solo la prima volta che gli serve, e non esce mai da qui
create table public.chiavi (una boolean primary key default true check (una), pubblica text not null, privata text not null);

-- quante volte qualcuno ha fatto una cosa in un certo tempo: serve a fermare chi esagera
create table public.freni (chiave text not null, finestra bigint not null, n int not null default 0, nato timestamptz not null default now(), primary key (chiave, finestra));

alter table public.giocatori enable row level security;
alter table public.partite enable row level security;
alter table public.amici enable row level security;
alter table public.freni enable row level security;
alter table public.blocchi enable row level security;
alter table public.messaggi enable row level security;
alter table public.avvisi enable row level security;
alter table public.chiavi enable row level security;
revoke all on public.giocatori, public.partite, public.amici, public.freni, public.blocchi, public.messaggi, public.avvisi, public.chiavi from public, anon, authenticated;

create function public.frena(k text, ogni int, massimo int) returns boolean language sql volatile set search_path = '' as $$
  insert into public.freni as f (chiave, finestra, n) values (k, floor(extract(epoch from now()) / ogni)::bigint, 1)
  on conflict (chiave, finestra) do update set n = f.n + 1 returning f.n > massimo;
$$;

-- una persona come la vede il server; la foto si chiede a parte
create function public.persona(g uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', id, 'nome', nome, 'paese', paese, 'foto_n', case when foto is null then 0 else foto_n end, 'campana', campana, 'chat', chat, 'avvisi', exists (select 1 from public.avvisi v where v.chi = g)) from public.giocatori where id = g;
$$;
-- una partita con le due persone, e da quanti millisecondi pensa chi deve muovere
create function public.scheda(p public.partite) returns jsonb language sql stable set search_path = '' as $$
  select to_jsonb(p) || jsonb_build_object('da', floor(extract(epoch from clock_timestamp() - p.dal) * 1000)::bigint, 'nata', floor(extract(epoch from p.nata) * 1000)::bigint,
    'finita', floor(extract(epoch from p.finita) * 1000)::bigint, 'B', public.persona(p.bianco), 'N', public.persona(p.nero), 'C', public.persona(p.creatore), 'I', public.persona(p.invitato));
$$;
-- in linea: ha l'app aperta e si fa trovare. Il telefono lo ripete ogni minuto
create function public.in_linea(g public.giocatori) returns boolean language sql stable set search_path = '' as $$
  select g.visibile and g.qui is not null and g.qui > now() - interval '100 seconds';
$$;
-- riconosce chi chiama; segna che è passato di qui, non più di una volta ogni dieci minuti
create function public.riconosci(io uuid, seg text) returns boolean language plpgsql volatile set search_path = '' as $$
declare q timestamptz;
begin
  select visto into q from public.giocatori where id = io and segreto = seg;
  if not found then return false; end if;
  if q < now() - interval '10 minutes' then update public.giocatori set visto = now() where id = io; end if;
  return true;
end $$;

-- crea o aggiorna il profilo. La foto cambia solo se lo si chiede: null la toglie. Se vuole farsi trovare con un nome già preso, non cambia niente
create function public.profilo(io uuid, seg text, nome_ text, paese_ text, cambia boolean, foto_ text, campana_ text, chi text, cerca_ text default null, visibile_ boolean default null) returns jsonb language plpgsql volatile set search_path = '' as $$
declare g public.giocatori;
begin
  select * into g from public.giocatori where id = io;
  if not found then
    if public.frena('nuovi:' || chi, 3600, 20) or public.frena('nuovi', 86400, 3000) then return '{"no":"troppo"}'; end if;
    insert into public.giocatori (id, segreto, nome, paese, foto, foto_n, campana, cerca, visibile) values (io, seg, nome_, paese_, case when cambia then foto_ end, case when cambia and foto_ is not null then 1 else 0 end, campana_, coalesce(cerca_, ''), coalesce(visibile_, false))
    on conflict (id) do nothing returning * into g;
    if not found then return '{"no":"chi"}'; end if;
  else
    if g.segreto <> seg then return '{"no":"chi"}'; end if;
    if public.frena('profilo:' || io, 86400, 60) then return '{"no":"troppo"}'; end if;
    update public.giocatori set nome = nome_, paese = paese_, foto = case when cambia then foto_ else foto end, foto_n = case when cambia then foto_n + 1 else foto_n end, visto = now(), cerca = coalesce(cerca_, cerca), visibile = coalesce(visibile_, visibile) where id = io returning * into g;
  end if;
  return public.persona(g.id) || jsonb_build_object('visibile', g.visibile);
exception when unique_violation then return '{"no":"preso"}';
end $$;

-- una sfida nuova, aperta a chi ha il link oppure anche diretta a un amico. Se ce ne sono troppe in attesa, le più vecchie si ritirano da sole
create function public.sfida(io uuid, seg text, codice_ text, salone_ text, scelta_ text, base_ int, inc_ int, con_ uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
declare p public.partite;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if public.frena('sfida:' || io, 86400, 80) then return '{"no":"troppo"}'; end if;
  if con_ is null then
    delete from public.partite where id in (select id from public.partite where creatore = io and stato = 'attesa' and invitato is null order by nata desc offset 4);
  else
    -- un amico si può sfidare sempre; gli altri solo se si fanno trovare, e non più di tre volte in un'ora
    if exists (select 1 from public.blocchi where chi = con_ and con = io) then return '{"no":"sparito"}'; end if;
    if not exists (select 1 from public.amici where chi = io and con = con_) then
      if con_ = io or not exists (select 1 from public.giocatori where id = con_ and visibile) then return '{"no":"sparito"}'; end if;
      if public.frena('insiste:' || io || ':' || con_, 3600, 3) then return '{"no":"dopo"}'; end if;
    end if;
    delete from public.blocchi where chi = io and con = con_;
    delete from public.partite where creatore = io and invitato = con_ and stato = 'attesa';
  end if;
  insert into public.partite (codice, salone, creatore, invitato, scelta, base, inc, tw, tb) values (codice_, salone_, io, con_, scelta_, base_, inc_, base_ * 1000, base_ * 1000)
  on conflict (codice) do nothing returning * into p;
  if not found then return '{"no":"codice"}'; end if;
  return public.scheda(p);
end $$;

-- che cosa vede chi apre un link prima di accettare: chi lo sfida e come si gioca
create function public.leggi(codice_ text, io uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce((select jsonb_build_object('id', p.id, 'stato', p.stato, 'scelta', p.scelta, 'base', p.base, 'inc', p.inc, 'mia', io is not null and io in (p.creatore, p.bianco, p.nero),
    'nome', g.nome, 'paese', g.paese, 'foto', g.foto, 'elo', p.ec) from public.partite p join public.giocatori g on g.id = p.creatore where p.codice = codice_), '{"no":"codice"}');
$$;

-- entra in una sfida, col codice oppure, per una rivincita, col numero della partita. Il primo che arriva la prende
create function public.entra(io uuid, seg text, codice_ text, g uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
declare p public.partite; b boolean;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  select * into p from public.partite where (codice_ is not null and codice = codice_) or (codice_ is null and id = g and invitato = io) for update;
  if not found then return '{"no":"codice"}'; end if;
  if io in (p.bianco, p.nero) and p.stato <> 'attesa' then return public.scheda(p); end if;
  if p.creatore = io then return public.scheda(p); end if;
  if p.stato <> 'attesa' or p.creatore is null then return '{"no":"presa"}'; end if;
  b := case p.scelta when 'w' then true when 'b' then false else random() < .5 end;
  update public.partite set bianco = case when b then p.creatore else io end, nero = case when b then io else p.creatore end, stato = 'gioca', dal = now(), v = v + 1 where id = p.id returning * into p;
  insert into public.amici (chi, con) values (p.bianco, p.nero), (p.nero, p.bianco) on conflict (chi, con) do update set ultima = now();
  delete from public.blocchi where chi = p.bianco and con = p.nero or chi = p.nero and con = p.bianco;
  return public.scheda(p);
end $$;

-- una partita, per chi ci gioca
create function public.prendi(io uuid, seg text, g uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
declare p public.partite;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  select * into p from public.partite where id = g and io in (bianco, nero, creatore, invitato);
  if not found then return '{"no":"partita"}'; end if;
  return public.scheda(p);
end $$;

-- scrive un cambiamento, solo se nel frattempo la partita non è cambiata: altrimenti non risponde niente e si rilegge
create function public.scrivi(g uuid, da int, x jsonb) returns jsonb language plpgsql volatile set search_path = '' as $$
declare p public.partite;
begin
  update public.partite set v = v + 1, stato = coalesce(x->>'stato', stato), mosse = coalesce(x->>'mosse', mosse), n = coalesce((x->>'n')::int, n),
    tw = coalesce((x->>'tw')::int, tw), tb = coalesce((x->>'tb')::int, tb), dal = case when x ? 'n' then now() else dal end, patta = coalesce(x->>'patta', patta),
    ris = coalesce(x->>'ris', ris), motivo = coalesce(x->>'motivo', motivo), finita = case when x->>'stato' = 'finita' then now() else finita end
  where id = g and v = da returning * into p;
  if not found then return null; end if;
  if x->>'stato' = 'finita' then
    update public.amici set ultima = now(), patte = patte + (p.ris = '½')::int, vinte = vinte + (p.ris = case when chi = p.bianco then '1-0' else '0-1' end)::int, perse = perse + (p.ris = case when chi = p.bianco then '0-1' else '1-0' end)::int
    where chi = p.bianco and con = p.nero or chi = p.nero and con = p.bianco;
  end if;
  return public.scheda(p);
end $$;

-- la rivincita, a colori scambiati. Chi la chiede per primo la propone, l'altro la accetta entrando
create function public.rivincita(io uuid, seg text, g uuid, salone_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare p public.partite; q public.partite; lui uuid;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  select * into p from public.partite where id = g and io in (bianco, nero) and stato = 'finita' for update;
  if not found then return '{"no":"partita"}'; end if;
  lui := case when p.bianco = io then p.nero else p.bianco end;
  if lui is null then return '{"no":"sparito"}'; end if;
  if p.seguito is not null then select * into q from public.partite where id = p.seguito and stato <> 'annullata'; if found then return public.scheda(q); end if; end if;
  if public.frena('sfida:' || io, 86400, 80) then return '{"no":"troppo"}'; end if;
  insert into public.partite (salone, creatore, invitato, scelta, base, inc, tw, tb) values (salone_, io, lui, case when p.bianco = io then 'b' else 'w' end, p.base, p.inc, p.base * 1000, p.base * 1000) returning * into q;
  update public.partite set seguito = q.id, v = v + 1 where id = p.id;
  return public.scheda(q);
end $$;

create function public.messaggio(m public.messaggi) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'da', m.da, 'testo', m.testo, 'quando', floor(extract(epoch from m.quando) * 1000)::bigint);
$$;
-- le partite aperte e quelle finite da poco, gli amici con il conto, e i messaggi da consegnare
create function public.mie(io uuid, seg text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  return jsonb_build_object('L', coalesce((select jsonb_agg(public.scheda(p) order by p.dal desc) from (select * from public.partite where io in (bianco, nero, creatore, invitato)
    and (stato in ('attesa','gioca') or stato = 'finita' and finita > now() - interval '10 days') order by dal desc limit 40) p), '[]'),
    'A', coalesce((select jsonb_agg(public.persona(a.con) - 'campana' || jsonb_build_object('linea', (select public.in_linea(g) from public.giocatori g where g.id = a.con), 'vinte', a.vinte, 'perse', a.perse, 'patte', a.patte, 'ultima', floor(extract(epoch from a.ultima) * 1000)::bigint) order by a.ultima desc)
      from (select * from public.amici where chi = io order by ultima desc limit 60) a), '[]'), 'campana', (select campana from public.giocatori where id = io), 'visibile', (select visibile from public.giocatori where id = io), 'chat', (select chat from public.giocatori where id = io),
    -- i messaggi da consegnare: restano finché il telefono non risponde di averli
    'M', coalesce((select jsonb_agg(public.messaggio(m) order by m.id) from (select * from public.messaggi where a = io order by id limit 200) m), '[]'));
end $$;

-- chi ha l'app aperta e si fa trovare lo ripete ogni minuto; quando la chiude lo dice, se ci riesce
create function public.presente(io uuid, seg text, si boolean) returns jsonb language plpgsql volatile set search_path = '' as $$
declare v boolean;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  update public.giocatori set qui = case when si then now() end where id = io returning visibile into v;
  return jsonb_build_object('visibile', v);
end $$;

-- cerca per nome fra chi si fa trovare; senza un nome, dice chi è in linea adesso. Prima il nome preciso, poi chi è in linea. Può chiederlo anche chi non ha ancora un profilo
create function public.trova(io uuid, seg text, q text, chi text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if io is not null and not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if public.frena('trova:' || coalesce(io::text, chi), 3600, 400) then return '{"no":"troppo"}'; end if;
  return jsonb_build_object('L', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'nome', x.nome, 'paese', x.paese, 'linea', x.linea, 'foto', case when x.amico and x.foto is not null then x.foto_n else 0 end) order by x.esatto desc, x.linea desc, x.cerca) from (
    select g.id, g.nome, g.paese, g.foto, g.foto_n, g.cerca, g.cerca = q as esatto, public.in_linea(g) as linea, exists (select 1 from public.amici a where a.chi = io and a.con = g.id) as amico from public.giocatori g
    where g.visibile and g.id is distinct from io and g.visto > now() - interval '60 days' and case when q = '' then public.in_linea(g) else g.cerca like q || '%' or g.cerca like '% ' || q || '%' end
      and not exists (select 1 from public.blocchi b where b.chi = g.id and b.con = io or b.chi = io and b.con = g.id)
    order by g.cerca = q desc, public.in_linea(g) desc, g.cerca limit 20) x), '[]'));
end $$;

-- la foto di un amico
create function public.volto(io uuid, seg text, con_ uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  return coalesce((select jsonb_build_object('foto', g.foto, 'foto_n', g.foto_n) from public.giocatori g join public.amici a on a.con = g.id where a.chi = io and g.id = con_), '{"no":"sparito"}');
end $$;

-- toglie un amico, o blocca uno sconosciuto: da quel momento non può più trovarlo né sfidarlo senza un link
create function public.dimentica(io uuid, seg text, con_ uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  delete from public.partite where stato = 'attesa' and (creatore = io and invitato = con_ or creatore = con_ and invitato = io);
  delete from public.amici where chi = io and con = con_ or chi = con_ and con = io;
  delete from public.messaggi where da = io and a = con_ or da = con_ and a = io;
  insert into public.blocchi (chi, con) select io, id from public.giocatori where id = con_ and id <> io on conflict do nothing;
  return '{"fatto":true}';
end $$;

-- ---- la chat. Un messaggio a un amico parte da qui: torna con le due persone, per avvisare chi lo riceve
create function public.scrive(io uuid, seg text, con_ uuid, testo_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare m public.messaggi;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if not exists (select 1 from public.amici where chi = io and con = con_) then return '{"no":"sparito"}'; end if;
  if exists (select 1 from public.giocatori where id in (io, con_) and not chat) then return '{"no":"muto"}'; end if;
  if public.frena('scrive:' || io, 300, 60) or public.frena('scrive:' || io, 86400, 1000) then return '{"no":"troppo"}'; end if;
  insert into public.messaggi (da, a, testo) values (io, con_, testo_) returning * into m;
  return jsonb_build_object('m', public.messaggio(m), 'da', public.persona(io), 'a', public.persona(con_));
end $$;
-- consegnati: il telefono li ha salvati, qui non servono più
create function public.ricevuti(io uuid, seg text, quali bigint[]) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  delete from public.messaggi where a = io and id = any (quali);
  return '{"fatto":true}';
end $$;
create function public.parla(io uuid, seg text, si boolean) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  update public.giocatori set chat = si where id = io;
  return jsonb_build_object('chat', si);
end $$;

-- ---- le notifiche. Il telefono dice dove bussare; se ne tengono al massimo tre a testa
create function public.avviso(io uuid, seg text, indirizzo_ text, p text, a text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if public.frena('avviso:' || io, 86400, 60) then return '{"no":"troppo"}'; end if;
  if p is null then delete from public.avvisi where indirizzo = indirizzo_ and chi = io;
  else
    insert into public.avvisi (indirizzo, chi, p256dh, auth) values (indirizzo_, io, p, a) on conflict (indirizzo) do update set chi = io, p256dh = excluded.p256dh, auth = excluded.auth, nato = now();
    delete from public.avvisi where chi = io and indirizzo in (select indirizzo from public.avvisi where chi = io order by nato desc offset 3);
  end if;
  return '{"fatto":true}';
end $$;
-- dove bussare, solo se negli ultimi secondi non ha dato segno di avere l'app aperta
create function public.avvisi_per(chi_ uuid, secondi int) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('indirizzo', v.indirizzo, 'p', v.p256dh, 'a', v.auth)), '[]') from public.avvisi v join public.giocatori g on g.id = v.chi
  where v.chi = chi_ and (g.qui is null or g.qui < now() - secondi * interval '1 second');
$$;
create function public.avviso_morto(indirizzo_ text) returns void language sql volatile set search_path = '' as $$
  delete from public.avvisi where indirizzo = indirizzo_;
$$;
create function public.chiave(p text, s text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if p is not null then insert into public.chiavi (pubblica, privata) values (p, s) on conflict do nothing; end if;
  return (select jsonb_build_object('p', pubblica, 's', privata) from public.chiavi);
end $$;

-- cancella tutto quello che c'è di una persona. Le partite aperte le vince l'altro: tornano indietro per avvisarlo
create function public.cancella(io uuid, seg text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare r jsonb;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  delete from public.partite where stato = 'attesa' and io in (creatore, invitato);
  with q as (update public.partite set stato = 'finita', ris = case when bianco = io then '0-1' else '1-0' end, motivo = 'abbandono', finita = now(), v = v + 1 where stato = 'gioca' and io in (bianco, nero) returning *)
  select coalesce(jsonb_agg(public.scheda(q)), '[]') into r from q;
  delete from public.giocatori where id = io;
  delete from public.partite where bianco is null and nero is null and creatore is null;
  return jsonb_build_object('L', r);
end $$;

-- ogni giorno si buttano le cose vecchie: sfide mai accettate, partite ferme o finite da un mese, profili abbandonati
create function public.pulizia() returns jsonb language plpgsql volatile set search_path = '' as $$
declare a int; b int; c int;
begin
  delete from public.freni where nato < now() - interval '2 days';
  delete from public.messaggi where quando < now() - interval '14 days';
  delete from public.partite where stato in ('attesa','annullata') and dal < now() - interval '14 days' or stato = 'gioca' and dal < now() - interval '45 days' or stato = 'finita' and finita < now() - interval '30 days';
  get diagnostics a = row_count;
  delete from public.giocatori g where visto < now() - interval '180 days' and not exists (select 1 from public.partite where g.id in (bianco, nero, creatore, invitato));
  get diagnostics b = row_count;
  select count(*) into c from public.partite where stato = 'gioca';
  return jsonb_build_object('partite', a, 'persone', b, 'in_corso', c);
end $$;

-- il punteggio Elo: uno per ogni tipo di partita e col metodo Glicko, come su chess.com. Cambia solo con le partite fra persone, perché solo quelle passano di qui
create table public.punteggi (
  chi uuid not null references public.giocatori(id) on delete cascade,
  tipo text not null check (tipo in ('libera','bullet','blitz','rapida','classica','giornaliera')),
  elo double precision not null,
  rd double precision not null,                        -- quanto è incerto: tanto all'inizio, poco dopo una ventina di partite
  n int not null default 0,
  massimo int not null,
  quando timestamptz not null default now(),
  primary key (chi, tipo)
);
alter table public.punteggi enable row level security;
revoke all on public.punteggi from public, anon, authenticated;

create function public.tipo(base int, inc int) returns text language sql immutable set search_path = '' as $$
  select case when base = 0 then case when inc > 0 then 'giornaliera' else 'libera' end when base + 40 * inc < 180 then 'bullet' when base + 40 * inc < 600 then 'blitz' when base + 40 * inc < 2700 then 'rapida' else 'classica' end;
$$;
-- con che punteggio si gioca: quello di quel tipo di partita; la prima volta quello del tipo più vicino; se non ha mai giocato con nessuno, il livello che ha scelto. Se non gioca per un po', l'incertezza ricresce
create function public.forza(g uuid, t text, out elo double precision, out rd double precision) language plpgsql stable set search_path = '' as $$
declare fila constant text[] := array['bullet','blitz','rapida','classica','libera','giornaliera']; suo text;
begin
  select s.elo, sqrt(s.rd * s.rd + 100 * extract(epoch from now() - s.quando) / 86400), s.tipo into elo, rd, suo from public.punteggi s where s.chi = g order by abs(array_position(fila, s.tipo) - array_position(fila, t)), s.rd limit 1;
  if not found then select coalesce(q.livello, 800), 250 into elo, rd from public.giocatori q where q.id = g;
  elsif suo <> t then rd := greatest(rd, 200); end if;
  rd := least(350, rd);
end $$;
-- un passo di Glicko: come diventa il punteggio r1, incerto d1, di chi ha fatto s (1, mezzo o 0) contro r2, incerto d2. Sotto 53 l'incertezza non scende: così una partita alla pari sposta sempre circa otto punti
create function public.passo(r1 double precision, d1 double precision, r2 double precision, d2 double precision, s double precision, out elo double precision, out rd double precision) language plpgsql immutable set search_path = '' as $$
declare q constant double precision := ln(10::double precision) / 400; g double precision := 1 / sqrt(1 + 3 * (q * d2 / pi()) ^ 2); e double precision := 1 / (1 + 10 ^ (-g * (r1 - r2) / 400)); k double precision := 1 / (1 / (d1 * d1) + q * q * g * g * e * (1 - e));
begin elo := greatest(100, least(3500, r1 + q * k * g * (s - e))); rd := greatest(53, sqrt(k)); end $$;
-- lo fa il database da solo: quando una partita comincia segna i due punteggi, quando finisce li aggiorna
create function public.conta() returns trigger language plpgsql volatile set search_path = '' as $$
declare t text := public.tipo(new.base, new.inc); a record; b record; x record; y record; s double precision := case new.ris when '1-0' then 1 when '0-1' then 0 else .5 end;
begin
  if tg_op = 'INSERT' then select round(f.elo) into new.ec from public.forza(new.creatore, t) f;
  elsif new.stato = 'gioca' and old.stato = 'attesa' then
    select round(f.elo) into new.ew from public.forza(new.bianco, t) f;
    select round(f.elo) into new.eb from public.forza(new.nero, t) f;
  -- come su chess.com, una partita a giorni lasciata o scaduta prima della quarta mossa del bianco non conta
  elsif new.stato = 'finita' and old.stato = 'gioca' and new.bianco is not null and new.nero is not null and not (t = 'giornaliera' and new.n < 7 and new.motivo in ('tempo', 'abbandono')) then
    -- se uno finisce due partite nello stesso momento, si contano una dopo l'altra
    perform pg_advisory_xact_lock(hashtextextended(least(new.bianco, new.nero)::text, 64));
    perform pg_advisory_xact_lock(hashtextextended(greatest(new.bianco, new.nero)::text, 64));
    select * into a from public.forza(new.bianco, t);
    select * into b from public.forza(new.nero, t);
    select * into x from public.passo(a.elo, a.rd, b.elo, b.rd, s);
    select * into y from public.passo(b.elo, b.rd, a.elo, a.rd, 1 - s);
    insert into public.punteggi as p (chi, tipo, elo, rd, n, massimo) values (new.bianco, t, x.elo, x.rd, 1, round(x.elo)), (new.nero, t, y.elo, y.rd, 1, round(y.elo))
    on conflict (chi, tipo) do update set elo = excluded.elo, rd = excluded.rd, n = p.n + 1, massimo = greatest(p.massimo, excluded.massimo), quando = now();
    new.ew := round(x.elo); new.eb := round(y.elo); new.dw := round(x.elo) - round(a.elo); new.db := round(y.elo) - round(b.elo);
  end if;
  return new;
end $$;
create trigger conta before insert or update of stato on public.partite for each row execute function public.conta();

-- i miei punteggi, tipo per tipo, e quello di ogni amico nel tipo a cui gioca di più
create function public.punti(io uuid, seg text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  return jsonb_build_object('E', coalesce((select jsonb_agg(jsonb_build_object('tipo', s.tipo, 'elo', round(s.elo), 'rd', round(s.rd), 'n', s.n, 'massimo', s.massimo) order by s.n desc, s.quando desc) from public.punteggi s where s.chi = io), '[]'),
    'livello', (select g.livello from public.giocatori g where g.id = io), 'A', public.elo_di((select coalesce(jsonb_agg(a.con), '[]') from public.amici a where a.chi = io)));
end $$;
create function public.elo_di(x jsonb) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k.chi, k.elo), '{}') from (select distinct on (s.chi) s.chi, round(s.elo) as elo from public.punteggi s where s.chi in (select y::uuid from jsonb_array_elements_text(x) y) order by s.chi, s.n desc, s.quando desc) k;
$$;
create function public.livello(io uuid, seg text, l int) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  update public.giocatori set livello = l where id = io;
  return '{"fatto":true}';
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('frena','persona','scheda','riconosci','in_linea','profilo','sfida','leggi','entra','prendi','scrivi','rivincita','mie','presente','trova','volto','dimentica','messaggio','scrive','ricevuti','parla','avviso','avvisi_per','avviso_morto','chiave','cancella','pulizia','tipo','forza','passo','conta','punti','elo_di','livello') loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

-- tre volte al giorno il database chiede all'arbitro di buttare le cose vecchie
select cron.schedule('pulizia', '17 3,11,19 * * *', $$select net.http_post(url := 'https://sxuprfbdtvbcxigyeivj.supabase.co/functions/v1/gioco', body := '{"fa":"pulizia"}'::jsonb)$$);
