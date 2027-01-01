-- 64 Squares: le partite a distanza. Si applica una volta sola al progetto Supabase «64-squares».
-- Nessuno legge o scrive queste tabelle da fuori: le usa solo la funzione «gioco» (index.ts), che riconosce chi chiama e controlla ogni mossa.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- chi gioca: niente email. Il telefono tiene un numero e un segreto fatti a caso; qui c'è solo l'impronta del segreto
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
  ec int, ew int, eb int, dw int, db int,              -- i punteggi Elo: di chi sfida, dei due quando comincia, e alla fine quelli nuovi e di quanto sono cambiati
  trovata boolean not null default false               -- nata dalla ricerca di un avversario: i due non si conoscono, quindi giocare non li fa diventare amici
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
-- le richieste di amicizia: chi chiede (da) e a chi (a). Se l'altro dice di no la richiesta resta, ma lui non la vede più e chi l'ha mandata non può insistere: dopo un mese sparisce
create table public.richieste (
  da uuid not null references public.giocatori(id) on delete cascade,
  a uuid not null references public.giocatori(id) on delete cascade,
  no boolean not null default false,
  quando timestamptz not null default now(),
  primary key (da, a)
);
create index richieste_a on public.richieste (a);

-- chi cerca un avversario, e con quale tempo. Con l'orologio la ricerca vale finché il telefono la ripete (viva); a giorni resta anche ad app chiusa. Quando qualcuno lo trova, partita dice quale
create table public.attese (
  chi uuid not null references public.giocatori(id) on delete cascade,
  base int not null,
  inc int not null,
  elo int not null,
  nata timestamptz not null default now(),
  viva timestamptz not null default now(),
  partita uuid references public.partite(id) on delete cascade,
  primary key (chi, base, inc)
);
create index attese_tempo on public.attese (base, inc) where partita is null;
create index attese_partita on public.attese (partita);

-- la chat sta sui telefoni: qui ci sono solo i messaggi in viaggio. Appena il telefono di chi li riceve dice che li ha, si cancellano
create table public.messaggi (
  id bigint generated always as identity primary key,
  da uuid not null references public.giocatori(id) on delete cascade,
  a uuid not null references public.giocatori(id) on delete cascade,
  testo text not null check (char_length(testo) between 1 and 500),
  quando timestamptz not null default now(),
  voce jsonb
);
create index messaggi_a on public.messaggi (a, id);
create index messaggi_da on public.messaggi (da);
-- un vocale è un messaggio come gli altri, che in voce dice quanto dura e com'è fatta la sua onda. L'audio sta qui a parte (Opus dentro Ogg, in base64) e se ne va insieme al messaggio, appena l'altro telefono l'ha salvato
create table public.vocali (
  id bigint primary key references public.messaggi(id) on delete cascade,
  dati text not null check (char_length(dati) between 100 and 260000)
);

-- le notifiche: dove bussare quando uno ha l'app chiusa. L'indirizzo lo dà il telefono, ed è di Apple, Google, Mozilla o Microsoft; quello dell'app per Android comincia con «fcm:»
create table public.avvisi (
  indirizzo text primary key,
  chi uuid not null references public.giocatori(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  nato timestamptz not null default now()
);
create index avvisi_chi on public.avvisi (chi);
-- la chiave con cui l'arbitro firma le notifiche. Se la fa da solo la prima volta che gli serve, e non esce mai da qui
-- android: i numeri del progetto Firebase che servono all'app per iscriversi. Non sono segreti, finiscono nei telefoni: stanno qui per non doverli scrivere nel codice, che è pubblico
create table public.chiavi (una boolean primary key default true check (una), pubblica text not null, privata text not null, android jsonb);

-- quante volte qualcuno ha fatto una cosa in un certo tempo: serve a fermare chi esagera
create table public.freni (chiave text not null, finestra bigint not null, n int not null default 0, nato timestamptz not null default now(), primary key (chiave, finestra));

-- l'account: chi mette un nickname e una password si ritrova su un altro telefono. La password non arriva mai fin qui: il telefono manda una chiave ricavata da lei, e se ne conserva solo l'impronta
create table public.account (
  chi uuid primary key references public.giocatori(id) on delete cascade,
  nick text not null check (nick ~ '^[A-Za-z0-9][A-Za-z0-9._-]{2,19}$'),
  chiave text not null check (chiave ~ '^[0-9a-f]{64}$'),
  nato timestamptz not null default now(),
  posta text check (posta ~ '^[0-9a-f]{64}$')          -- l'impronta dell'email per il recupero, per chi l'ha messa
);
create unique index account_nick on public.account (lower(nick));
create unique index account_posta on public.account (posta) where posta is not null;
-- i telefoni entrati con la password: ognuno ha il suo segreto. Quello del primo sta in giocatori
create table public.telefoni (
  chi uuid not null references public.giocatori(id) on delete cascade,
  segreto text not null check (segreto ~ '^[0-9a-f]{64}$'),
  nato timestamptz not null default now(),
  primary key (chi, segreto)
);
-- quello che segue l'account oltre alle partite a distanza: lezioni, problemi, partite già giocate. Lo prepara il telefono, compresso, e il server non ci guarda dentro
create table public.zaini (
  chi uuid primary key references public.giocatori(id) on delete cascade,
  v int not null default 1,                            -- cresce a ogni salvataggio: chi scrive parte sempre dall'ultimo
  d text not null check (char_length(d) <= 120000),
  ieri text,                                           -- com'era l'ultima volta di un altro giorno: se un errore lo rovina, si riparte da qui
  quando timestamptz not null default now()
);

alter table public.giocatori enable row level security;
alter table public.partite enable row level security;
alter table public.amici enable row level security;
alter table public.freni enable row level security;
alter table public.blocchi enable row level security;
alter table public.richieste enable row level security;
alter table public.attese enable row level security;
alter table public.messaggi enable row level security;
alter table public.vocali enable row level security;
alter table public.avvisi enable row level security;
alter table public.chiavi enable row level security;
alter table public.account enable row level security;
alter table public.telefoni enable row level security;
alter table public.zaini enable row level security;
revoke all on public.giocatori, public.partite, public.amici, public.freni, public.blocchi, public.richieste, public.attese, public.messaggi, public.vocali, public.avvisi, public.chiavi, public.account, public.telefoni, public.zaini from public, anon, authenticated;

create function public.frena(k text, ogni int, massimo int) returns boolean language sql volatile set search_path = '' as $$
  insert into public.freni as f (chiave, finestra, n) values (k, floor(extract(epoch from now()) / ogni)::bigint, 1)
  on conflict (chiave, finestra) do update set n = f.n + 1 returning f.n > massimo;
$$;

-- una persona come la vede il server; la foto si chiede a parte
create function public.persona(g uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', id, 'nome', nome, 'paese', paese, 'foto_n', case when foto is null then 0 else foto_n end, 'campana', campana, 'chat', chat, 'avvisi', exists (select 1 from public.avvisi v where v.chi = g), 'tel', exists (select 1 from public.telefoni t where t.chi = g)) from public.giocatori where id = g;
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
  select visto into q from public.giocatori where id = io and (segreto = seg or exists (select 1 from public.telefoni t where t.chi = io and t.segreto = seg));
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
    if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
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
  -- chi si è trovato con la ricerca non diventa amico nemmeno con la rivincita: per quello c'è la richiesta
  if not p.trovata then insert into public.amici (chi, con) values (p.bianco, p.nero), (p.nero, p.bianco) on conflict (chi, con) do update set ultima = now(); end if;
  delete from public.blocchi where chi = p.bianco and con = p.nero or chi = p.nero and con = p.bianco;
  delete from public.richieste where da = p.bianco and a = p.nero or da = p.nero and a = p.bianco;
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
  insert into public.partite (salone, creatore, invitato, scelta, base, inc, tw, tb, trovata) values (salone_, io, lui, case when p.bianco = io then 'b' else 'w' end, p.base, p.inc, p.base * 1000, p.base * 1000, p.trovata) returning * into q;
  update public.partite set seguito = q.id, v = v + 1 where id = p.id;
  return public.scheda(q);
end $$;

create function public.messaggio(m public.messaggi) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'da', m.da, 'testo', m.testo, 'quando', floor(extract(epoch from m.quando) * 1000)::bigint) || case when m.voce is null then '{}'::jsonb else jsonb_build_object('voce', m.voce) end;
$$;
-- le partite aperte e quelle finite da poco, gli amici con il conto, e i messaggi da consegnare
create function public.mie(io uuid, seg text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  delete from public.attese where chi = io and partita is not null;
  return jsonb_build_object('L', coalesce((select jsonb_agg(public.scheda(p) order by p.dal desc) from (select * from public.partite where io in (bianco, nero, creatore, invitato)
    and (stato in ('attesa','gioca') or stato = 'finita' and finita > now() - interval '10 days') order by dal desc limit 40) p), '[]'),
    'A', coalesce((select jsonb_agg(public.persona(a.con) - 'campana' || jsonb_build_object('linea', (select public.in_linea(g) from public.giocatori g where g.id = a.con), 'vinte', a.vinte, 'perse', a.perse, 'patte', a.patte, 'ultima', floor(extract(epoch from a.ultima) * 1000)::bigint) order by a.ultima desc)
      from (select * from public.amici where chi = io order by ultima desc limit 60) a), '[]'), 'campana', (select campana from public.giocatori where id = io), 'visibile', (select visibile from public.giocatori where id = io), 'chat', (select chat from public.giocatori where id = io),
    -- i messaggi da consegnare: restano finché il telefono non risponde di averli
    'M', coalesce((select jsonb_agg(public.messaggio(m) order by m.id) from (select * from public.messaggi where a = io order by id limit 200) m), '[]'),
    -- chi mi ha chiesto l'amicizia, e a chi l'ho chiesta io
    'R', coalesce((select jsonb_agg(public.persona(r.da) - 'campana' order by r.quando desc) from (select * from public.richieste where a = io and not no order by quando desc limit 30) r), '[]'),
    'I', coalesce((select jsonb_agg(r.a) from public.richieste r where r.da = io), '[]'),
    -- con che tempo sto cercando un avversario a giorni
    'Q', coalesce((select jsonb_agg(jsonb_build_object('inc', x.inc, 'nata', floor(extract(epoch from x.nata) * 1000)::bigint) order by x.nata) from public.attese x where x.chi = io and x.base = 0), '[]'),
    -- l'account, se c'è: a che punto è lo zaino, e il profilo com'è adesso, che può averlo cambiato un altro telefono
    'conto', (select jsonb_build_object('nick', a.nick, 'v', coalesce(z.v, 0), 'nome', g.nome, 'paese', g.paese, 'foto_n', case when g.foto is null then 0 else g.foto_n end) from public.account a join public.giocatori g on g.id = a.chi left join public.zaini z on z.chi = a.chi where a.chi = io));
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

-- la foto di un amico, o la mia se l'ho cambiata da un altro telefono
create function public.volto(io uuid, seg text, con_ uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  return coalesce((select jsonb_build_object('foto', g.foto, 'foto_n', g.foto_n) from public.giocatori g where g.id = con_ and (con_ = io or exists (select 1 from public.amici a where a.chi = io and a.con = con_))), '{"no":"sparito"}');
end $$;

-- toglie un amico, o blocca uno sconosciuto: da quel momento non può più trovarlo né sfidarlo senza un link
create function public.dimentica(io uuid, seg text, con_ uuid) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  delete from public.partite where stato = 'attesa' and (creatore = io and invitato = con_ or creatore = con_ and invitato = io);
  delete from public.amici where chi = io and con = con_ or chi = con_ and con = io;
  delete from public.messaggi where da = io and a = con_ or da = con_ and a = io;
  delete from public.richieste where da = io and a = con_ or da = con_ and a = io;
  insert into public.blocchi (chi, con) select io, id from public.giocatori where id = con_ and id <> io on conflict do nothing;
  return '{"fatto":true}';
end $$;

-- chiedere l'amicizia a chi si fa trovare (si vuoto), oppure rispondere a chi l'ha chiesta. Se si sono cercati tutti e due sono amici subito. ritira toglie la propria richiesta
-- Torna con le due persone quando c'è qualcuno da avvisare
create function public.amicizia(io uuid, seg text, con_ uuid, si boolean, ritira boolean) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if ritira then delete from public.richieste where da = io and a = con_ and not no; return '{"fatto":true}'; end if;
  if si is false then update public.richieste set no = true, quando = now() where da = con_ and a = io; return '{"fatto":true}'; end if;
  if exists (select 1 from public.amici where chi = io and con = con_) then return '{"amici":true}'; end if;
  if exists (select 1 from public.richieste where da = con_ and a = io and (si is null or not no)) then
    delete from public.richieste where da = io and a = con_ or da = con_ and a = io;
    insert into public.amici (chi, con) values (io, con_), (con_, io) on conflict do nothing;
    return jsonb_build_object('amici', true, 'da', public.persona(io), 'a', public.persona(con_));
  end if;
  -- a chi si fa trovare, o a chi ci si è trovati davanti in una partita
  if si or con_ = io or not exists (select 1 from public.giocatori where id = con_ and visibile) and not exists (select 1 from public.partite p where p.stato in ('gioca', 'finita') and (p.bianco = io and p.nero = con_ or p.bianco = con_ and p.nero = io)) or exists (select 1 from public.blocchi where chi = con_ and con = io) then return '{"no":"sparito"}'; end if;
  if public.frena('amicizia:' || io, 86400, 30) then return '{"no":"troppo"}'; end if;
  delete from public.blocchi where chi = io and con = con_;
  insert into public.richieste (da, a) values (io, con_) on conflict do nothing;
  if not found then return '{"chiesta":true}'; end if;
  return jsonb_build_object('chiesta', true, 'da', public.persona(io), 'a', public.persona(con_));
end $$;

-- ---- trovare un avversario. Quanto può essere lontano il suo punteggio: poco all'inizio, sempre di più aspettando. A giorni si parte già larghi, e ci si allarga con le ore
create function public.raggio(base_ int, secondi double precision) returns double precision language sql immutable set search_path = '' as $$
  select least(2000, case when base_ = 0 then 300 + secondi / 36 else 80 + secondi * 5 end);
$$;
-- se c'è qualcuno che aspetta con lo stesso tempo e un punteggio vicino si comincia subito, altrimenti si resta in fila. Con l'orologio il telefono lo richiama ogni pochi secondi
create function public.cerca(io uuid, seg text, base_ int, inc_ int, salone_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare m public.attese; a public.attese; p public.partite; b boolean := random() < .5; e int; r double precision; t text := public.tipo(base_, inc_); vero boolean;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if public.frena('cerca:' || io, 3600, 1500) then return '{"no":"troppo"}'; end if;
  -- uno alla volta per ogni tempo: così due che si cercano nello stesso momento cominciano una partita sola
  perform pg_advisory_xact_lock(hashtextextended('cerca:' || base_ || ':' || inc_, 65));
  -- mentre aspettavo qualcuno ha trovato me, e l'avviso si è perso
  delete from public.attese x where x.chi = io and x.base = base_ and x.inc = inc_ and x.partita is not null returning * into m;
  if found then select * into p from public.partite where id = m.partita and stato = 'gioca'; if found then return jsonb_build_object('p', public.scheda(p)); end if; end if;
  select round(f.elo), g.nome not like 'Prova %' into e, vero from public.forza(io, t) f, public.giocatori g where g.id = io;
  insert into public.attese as x (chi, base, inc, elo) values (io, base_, inc_, e)
  on conflict (chi, base, inc) do update set elo = excluded.elo, viva = now(), nata = case when base_ > 0 and x.viva < now() - interval '1 minute' then now() else x.nata end returning * into m;
  if vero and m.nata = now() then perform public.conteggia('cerca', t); end if;
  r := public.raggio(base_, extract(epoch from now() - m.nata));
  -- il più vicino, contando quanto hanno aspettato tutti e due. Mai chi si è bloccato, né chi ha già con me una partita a giorni aperta
  select x.* into a from public.attese x where x.base = base_ and x.inc = inc_ and x.chi <> io and x.partita is null and (base_ = 0 or x.viva > now() - interval '18 seconds')
    and abs(x.elo - e) <= (r + public.raggio(base_, extract(epoch from now() - x.nata))) / 2
    and not exists (select 1 from public.blocchi k where k.chi = x.chi and k.con = io or k.chi = io and k.con = x.chi)
    -- i giocatori di prova si incontrano solo fra loro
    and exists (select 1 from public.giocatori g where g.id = x.chi and (g.nome not like 'Prova %') = vero)
    and not (base_ = 0 and exists (select 1 from public.partite q where q.stato = 'gioca' and q.base = 0 and (q.bianco = io and q.nero = x.chi or q.bianco = x.chi and q.nero = io)))
  order by abs(x.elo - e), x.nata limit 1;
  if not found then return jsonb_build_object('elo', e, 'raggio', round(r), 'secondi', floor(extract(epoch from now() - m.nata)),
    'altri', (select count(*) from public.attese x where x.base = base_ and x.inc = inc_ and x.chi <> io and x.partita is null and (base_ = 0 or x.viva > now() - interval '18 seconds')),
    -- chi aspetta con un altro tempo: se qui non c'è nessuno si può giocare a quello
    'T', coalesce((select jsonb_agg(jsonb_build_object('base', y.base, 'inc', y.inc, 'elo', y.elo)) from (select * from (select distinct on (x.base, x.inc) x.base, x.inc, x.elo, x.nata from public.attese x
      where (x.base, x.inc) <> (base_, inc_) and x.chi <> io and x.partita is null and (x.base = 0 or x.viva > now() - interval '18 seconds') and not exists (select 1 from public.blocchi k where k.chi = x.chi and k.con = io or k.chi = io and k.con = x.chi) and exists (select 1 from public.giocatori g where g.id = x.chi and (g.nome not like 'Prova %') = vero)
      and not exists (select 1 from public.attese z where z.chi = io and z.base = x.base and z.inc = x.inc) order by x.base, x.inc, abs(x.elo - e)) w order by w.base = 0, abs(w.elo - e) limit 2) y), '[]'));
  end if;
  insert into public.partite (salone, creatore, invitato, scelta, base, inc, tw, tb, trovata) values (salone_, a.chi, io, case when b then 'w' else 'b' end, base_, inc_, base_ * 1000, base_ * 1000, true) returning * into p;
  update public.partite set bianco = case when b then a.chi else io end, nero = case when b then io else a.chi end, stato = 'gioca', dal = now(), v = v + 1 where id = p.id returning * into p;
  delete from public.attese where chi = io and base = base_ and inc = inc_;
  update public.attese set partita = p.id where chi = a.chi and base = base_ and inc = inc_;
  if vero then perform public.conteggia('trovata', t); end if;
  return jsonb_build_object('p', public.scheda(p), 'nuova', true);
end $$;
-- smettere di cercare. Se intanto qualcuno mi aveva trovato, torna la partita
create function public.smetti(io uuid, seg text, base_ int, inc_ int) returns jsonb language plpgsql volatile set search_path = '' as $$
declare m public.attese; p public.partite;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  perform pg_advisory_xact_lock(hashtextextended('cerca:' || base_ || ':' || inc_, 65));
  delete from public.attese where chi = io and base = base_ and inc = inc_ returning * into m;
  select * into p from public.partite where id = m.partita and stato = 'gioca';
  return case when p.id is null then '{"fatto":true}'::jsonb else jsonb_build_object('p', public.scheda(p)) end;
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
-- un vocale. Pesa più di un testo, quindi ce n'è un massimo in viaggio: venti per ogni amico e mille in tutto, così nessuno può riempire lo spazio degli altri
create function public.vocale(io uuid, seg text, con_ uuid, testo_ text, voce_ jsonb, dati_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare m public.messaggi;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if not exists (select 1 from public.amici where chi = io and con = con_) then return '{"no":"sparito"}'; end if;
  if exists (select 1 from public.giocatori where id in (io, con_) and not chat) then return '{"no":"muto"}'; end if;
  if public.frena('scrive:' || io, 300, 60) or public.frena('vocale:' || io, 86400, 300) then return '{"no":"troppo"}'; end if;
  if (select count(*) from public.messaggi where da = io and a = con_ and voce is not null) >= 20 then return '{"no":"fila"}'; end if;
  if (select count(*) from public.vocali) >= 1000 then return '{"no":"pieno"}'; end if;
  insert into public.messaggi (da, a, testo, voce) values (io, con_, testo_, voce_) returning * into m;
  insert into public.vocali (id, dati) values (m.id, dati_);
  return jsonb_build_object('m', public.messaggio(m), 'da', public.persona(io), 'a', public.persona(con_));
end $$;
-- l'audio di un vocale, solo per chi lo deve ricevere. Resta qui finché il suo telefono non dice di averlo (ricevuti)
create function public.senti(io uuid, seg text, quale bigint) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  return coalesce((select jsonb_build_object('d', v.dati) from public.vocali v join public.messaggi m on m.id = v.id where v.id = quale and m.a = io), '{"no":"sparito"}');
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
  return (select jsonb_build_object('p', pubblica, 's', privata, 'android', android) from public.chiavi);
end $$;

-- ---- l'account. Metterlo, o cambiare nickname e password: gli altri telefoni escono, e non ricevono più nemmeno le notifiche, finché non rientrano con la password nuova. tieni_ è l'indirizzo delle notifiche di questo
create function public.metti_account(io uuid, seg text, nick_ text, chiave_ text, tieni_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if public.frena('account:' || io, 86400, 20) then return '{"no":"troppo"}'; end if;
  insert into public.account (chi, nick, chiave) values (io, nick_, chiave_) on conflict (chi) do update set nick = excluded.nick, chiave = excluded.chiave;
  update public.giocatori set segreto = seg where id = io;
  delete from public.telefoni where chi = io;
  delete from public.avvisi where chi = io and indirizzo is distinct from tieni_;
  return jsonb_build_object('nick', nick_);
exception when unique_violation then return '{"no":"occupato"}';
end $$;

-- entrare da un altro telefono. I tentativi si contano per nickname e per indirizzo, così chi prova a indovinare si ferma presto. Se i telefoni sono più di otto, esce il più vecchio
create function public.entra_account(nick_ text, chiave_ text, seg_ text, ind text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare a public.account; g public.giocatori; z public.zaini;
begin
  if public.frena('entra:' || lower(nick_) || ':' || ind, 900, 10) or public.frena('entra:' || lower(nick_), 3600, 60) or public.frena('entra:' || ind, 3600, 40) then return '{"no":"troppo"}'; end if;
  select * into a from public.account x where lower(x.nick) = lower(nick_) and x.chiave = chiave_;
  if not found then return '{"no":"password"}'; end if;
  insert into public.telefoni (chi, segreto) values (a.chi, seg_) on conflict do nothing;
  delete from public.telefoni t where t.chi = a.chi and t.segreto in (select u.segreto from public.telefoni u where u.chi = a.chi order by u.nato desc offset 8);
  update public.giocatori set visto = now() where id = a.chi returning * into g;
  select * into z from public.zaini x where x.chi = a.chi;
  return jsonb_build_object('id', g.id, 'nick', a.nick, 'nome', g.nome, 'paese', g.paese, 'foto', g.foto, 'foto_n', case when g.foto is null then 0 else g.foto_n end, 'campana', g.campana, 'visibile', g.visibile, 'chat', g.chat, 'livello', g.livello, 'v', coalesce(z.v, 0), 'd', z.d);
end $$;

-- questo telefono non è più riconosciuto. Solo per chi ha un account: gli altri non saprebbero come rientrare
create function public.esci_account(io uuid, seg text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if not exists (select 1 from public.account where chi = io) then return '{"no":"account"}'; end if;
  delete from public.telefoni where chi = io and segreto = seg;
  update public.giocatori set segreto = encode(sha256(gen_random_uuid()::text::bytea), 'hex') where id = io and segreto = seg;
  return '{"fatto":true}';
end $$;

-- lo zaino: si legge, oppure si scrive partendo dall'ultima versione. Se nel frattempo ha scritto un altro telefono si riceve la sua, così le si mettono insieme e si riprova
create function public.zaino(io uuid, seg text, v_ int, d_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare z public.zaini;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if not exists (select 1 from public.account where chi = io) then return '{"no":"account"}'; end if;
  if d_ is not null then
    if public.frena('zaino:' || io, 86400, 600) then return '{"no":"troppo"}'; end if;
    if v_ = 0 then insert into public.zaini (chi, d) values (io, d_) on conflict (chi) do nothing returning * into z;
    else update public.zaini set ieri = case when quando < date_trunc('day', now()) then d else ieri end, d = d_, v = v + 1, quando = now() where chi = io and v = v_ returning * into z; end if;
    if found then return jsonb_build_object('v', z.v); end if;
  end if;
  select * into z from public.zaini where chi = io;
  return jsonb_build_object('v', coalesce(z.v, 0), 'd', z.d) || case when d_ is null then '{}'::jsonb else '{"no":"vecchio"}'::jsonb end;
end $$;

-- ---- l'email per recuperare la password. È facoltativa, e qui non c'è: se ne conserva un'impronta, fatta con una chiave del server. Quando serve, l'indirizzo lo riscrive chi vuole il codice
-- un codice per volta, per ogni persona e per ogni scopo: metti (l'email nell'account), recupera (la password), rimetti (il gettone di chi il codice l'ha già scritto giusto). Valgono un quarto d'ora, e cinque tentativi
create table public.codici (
  chi uuid not null references public.giocatori(id) on delete cascade,
  che text not null check (che in ('metti', 'recupera', 'rimetti')),
  posta text not null check (posta ~ '^[0-9a-f]{64}$'),
  codice text not null check (codice ~ '^[0-9a-f]{64}$'),
  prove smallint not null default 0,
  nato timestamptz not null default now(),
  primary key (chi, che)
);
alter table public.codici enable row level security;
revoke all on public.codici from public, anon, authenticated;

create function public.ha_posta(io uuid, seg text) returns boolean language sql stable set search_path = '' as $$
  select public.riconosci(io, seg) and exists (select 1 from public.account where chi = io and posta is not null);
$$;
-- io c'è quando si mette l'email nel proprio account, manca quando la si usa per rientrare. Le email si contano per indirizzo, per rete e in tutto: chi le manda ne concede trecento al giorno
create function public.nuovo_codice(io uuid, seg text, posta_ text, codice_ text, ind text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare a public.account;
begin
  if io is not null and not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if public.frena('posta-i:' || ind, 3600, 12) or public.frena('posta:' || posta_, 3600, 3) or public.frena('posta-g:' || posta_, 86400, 6) then return '{"no":"troppo"}'; end if;
  if io is null then select * into a from public.account where posta = posta_; else select * into a from public.account where chi = io; end if;
  if not found then return case when io is null then '{"niente":true}'::jsonb else '{"no":"account"}'::jsonb end; end if;
  if public.frena('posta-t', 86400, 250) then return '{"no":"troppo"}'; end if;
  delete from public.codici where nato < now() - interval '1 day';
  insert into public.codici (chi, che, posta, codice) values (a.chi, case when io is null then 'recupera' else 'metti' end, posta_, codice_)
    on conflict (chi, che) do update set posta = excluded.posta, codice = excluded.codice, prove = 0, nato = now();
  return jsonb_build_object('nick', a.nick);
end $$;
-- giusto una volta sola, e poi non vale più
create function public.codice_giusto(c uuid, che_ text, posta_ text, codice_ text) returns boolean language plpgsql volatile set search_path = '' as $$
declare r public.codici;
begin
  update public.codici set prove = prove + 1 where chi = c and che = che_ and posta = posta_ and prove < 5 and nato > now() - interval '15 minutes' returning * into r;
  if not found or r.codice <> codice_ then return false; end if;
  delete from public.codici where chi = c and che = che_;
  return true;
end $$;
-- mette l'email nell'account, o la toglie se posta_ è nullo. Ogni email sta in un account solo: a chi ha dimostrato che è sua si può dire quale
create function public.metti_posta(io uuid, seg text, posta_ text, codice_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare n text;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if posta_ is null then
    update public.account set posta = null where chi = io;
    delete from public.codici where chi = io;
    return '{"fatto":true}';
  end if;
  if not public.codice_giusto(io, 'metti', posta_, codice_) then return '{"no":"codice"}'; end if;
  select nick into n from public.account where posta = posta_ and chi <> io;
  if found then return jsonb_build_object('no', 'usata', 'nick', n); end if;
  update public.account set posta = posta_ where chi = io;
  return '{"fatto":true}';
end $$;
-- il codice è quello giusto: si dice il nickname, che serve al telefono per ricavare la chiave dalla password nuova, e si dà un gettone per cambiarla
create function public.apri_codice(posta_ text, codice_ text, gettone_ text, ind text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare a public.account;
begin
  if public.frena('codice-i:' || ind, 3600, 30) then return '{"no":"troppo"}'; end if;
  select * into a from public.account where posta = posta_;
  if not found or not public.codice_giusto(a.chi, 'recupera', posta_, codice_) then return '{"no":"codice"}'; end if;
  insert into public.codici (chi, che, posta, codice) values (a.chi, 'rimetti', posta_, gettone_)
    on conflict (chi, che) do update set posta = excluded.posta, codice = excluded.codice, prove = 0, nato = now();
  return jsonb_build_object('nick', a.nick);
end $$;
-- la password nuova: gli altri telefoni escono, come quando la si cambia, e questo è dentro. Torna quello che torna a chi entra
create function public.rimetti_account(gettone_ text, chiave_ text, seg_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare c uuid; a public.account; g public.giocatori; z public.zaini;
begin
  delete from public.codici where che = 'rimetti' and codice = gettone_ and nato > now() - interval '15 minutes' returning chi into c;
  if c is null then return '{"no":"codice"}'; end if;
  update public.account set chiave = chiave_ where chi = c returning * into a;
  if not found then return '{"no":"codice"}'; end if;
  update public.giocatori set segreto = seg_, visto = now() where id = c returning * into g;
  delete from public.telefoni where chi = c;
  delete from public.avvisi where chi = c;
  select * into z from public.zaini x where x.chi = c;
  return jsonb_build_object('id', g.id, 'nick', a.nick, 'nome', g.nome, 'paese', g.paese, 'foto', g.foto, 'foto_n', case when g.foto is null then 0 else g.foto_n end, 'campana', g.campana, 'visibile', g.visibile, 'chat', g.chat, 'livello', g.livello, 'v', coalesce(z.v, 0), 'd', z.d);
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
  delete from public.richieste where quando < now() - interval '30 days';
  delete from public.attese where nata < now() - interval '7 days' or (base > 0 or partita is not null) and viva < now() - interval '1 hour';
  delete from public.partite where stato in ('attesa','annullata') and dal < now() - interval '14 days' or stato = 'gioca' and dal < now() - interval '45 days' or stato = 'finita' and finita < now() - interval '30 days';
  get diagnostics a = row_count;
  delete from public.giocatori g where visto < now() - case when exists (select 1 from public.account a where a.chi = g.id) then interval '2 years' else interval '180 days' end and not exists (select 1 from public.partite where g.id in (bianco, nero, creatore, invitato));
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

-- ---- le statistiche: le riceve e le fa leggere la funzione «conti» (conti.ts), le mostra la cartella statistiche/
-- Ci sono solo somme, giorno per giorno: nessuna riga parla di una persona, e non c'è modo di risalire a chi è stato.
-- conteggi: quante volte è successa una cosa. che è la famiglia (lezione, storia, partita…), cosa quale; cosa '*' è il totale della famiglia
create table public.conteggi (giorno date not null, che text not null, cosa text not null, volte bigint not null default 0, primary key (giorno, che, cosa));
-- presenze: quante persone l'hanno fatta quel giorno, divise per da quanti giorni mancavano: 0 è la prima volta di sempre, 31 più di un mese.
-- Lo dice il telefono, che ricorda solo per sé l'ultima volta. Così si contano le persone diverse di un periodo senza riconoscerne nessuna: sono quelle che l'ultima volta erano venute prima che cominciasse. Vale per periodi fino a 31 giorni
create table public.presenze (giorno date not null, che text not null, cosa text not null, da smallint not null check (da between 0 and 31), n int not null default 0, primary key (giorno, che, cosa, da));
-- chi può leggerle. Del codice c'è solo l'impronta: come se ne fa uno nuovo sta in LEGGIMI.md
create table public.accessi (impronta text primary key check (impronta ~ '^[0-9a-f]{64}$'), nome text not null default '', nato timestamptz not null default now(), visto timestamptz);
alter table public.conteggi enable row level security;
alter table public.presenze enable row level security;
alter table public.accessi enable row level security;
revoke all on public.conteggi, public.presenze, public.accessi from public, anon, authenticated;

-- le somme che manda un telefono. Le righe sono già controllate da conti.ts: g giorno, c che, q cosa, v volte, d da quanti giorni mancava (niente, se oggi era già passato di lì)
create function public.segna(lotto text, righe jsonb, chi text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare oggi date := (now() at time zone 'Europe/Rome')::date;
begin
  if public.frena('segna:' || chi, 3600, 600) or public.frena('segna', 86400, 200000) then return '{"no":"troppo"}'; end if;
  -- lo stesso pacco due volte, perché la prima si era persa la risposta: si conta una volta sola
  if public.frena('lotto:' || lotto, 1000000000, 1) then return '{"fatto":true}'; end if;
  insert into public.conteggi as t (giorno, che, cosa, volte)
    select least(x.g, oggi), x.c, x.q, sum(x.v) from jsonb_to_recordset(righe) as x(g date, c text, q text, v int) where x.g between oggi - 40 and oggi + 1 and x.v > 0 group by 1, 2, 3 order by 1, 2, 3
    on conflict (giorno, che, cosa) do update set volte = t.volte + excluded.volte;
  insert into public.presenze as t (giorno, che, cosa, da, n)
    select least(x.g, oggi), x.c, x.q, x.d, count(*) from jsonb_to_recordset(righe) as x(g date, c text, q text, d int) where x.g between oggi - 40 and oggi + 1 and x.d is not null group by 1, 2, 3, 4 order by 1, 2, 3, 4
    on conflict (giorno, che, cosa, da) do update set n = t.n + excluded.n;
  return '{"fatto":true}';
end $$;

-- quello che passa di qui lo conta il database da solo, quando succede: le sfide, le partite fra persone, i messaggi (quanti, non quali) e i profili. Così resta il conto anche quando le partite si cancellano
create function public.conteggia(che_ text, cosa_ text) returns void language sql volatile set search_path = '' as $$
  insert into public.conteggi as t (giorno, che, cosa, volte) select (now() at time zone 'Europe/Rome')::date, che_, q, 1 from unnest(array['*', cosa_]) q where q is not null order by q
  on conflict (giorno, che, cosa) do update set volte = t.volte + 1;
$$;
create function public.registra() returns trigger language plpgsql volatile set search_path = '' as $$
declare t text;
begin
  if tg_table_name = 'partite' then
    -- le partite di prova (prove/amico.py, giocatori che si chiamano «Prova …») non contano
    if exists (select 1 from public.giocatori where id in (new.creatore, new.bianco, new.nero) and nome like 'Prova %') then return null; end if;
    t := public.tipo(new.base, new.inc);
    -- quelle nate dalla ricerca le conta la funzione cerca
    if tg_op = 'INSERT' then if not new.trovata then perform public.conteggia('sfida', t); end if;
    elsif new.stato = 'gioca' and old.stato = 'attesa' then perform public.conteggia('online-via', t);
    elsif new.stato = 'finita' and old.stato = 'gioca' then perform public.conteggia('online', t); perform public.conteggia('online-fine', nullif(new.motivo, ''));
    end if;
  elsif tg_table_name = 'messaggi' then
    if not exists (select 1 from public.giocatori where id = new.da and nome like 'Prova %') then perform public.conteggia('messaggio', case when new.voce is not null then 'vocale' end); end if;
  elsif new.nome not like 'Prova %' then perform public.conteggia('profilo', null);
  end if;
  return null;
-- un conto che non riesce non deve mai fermare una partita
exception when others then return null;
end $$;
create trigger registra after insert or update of stato on public.partite for each row execute function public.registra();
create trigger registra after insert on public.messaggi for each row execute function public.registra();
create trigger registra after insert on public.giocatori for each row execute function public.registra();

-- tutto quello che serve alla pagina delle statistiche, in una volta sola. Chi prova codici a caso si ferma dopo venti
create function public.statistiche(impronta_ text, chi text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare oggi date := (now() at time zone 'Europe/Rome')::date;
begin
  if (select f.n from public.freni f where f.chiave = 'accesso:' || chi and f.finestra = floor(extract(epoch from now()) / 3600)::bigint) >= 20 then return '{"no":"troppo"}'; end if;
  update public.accessi set visto = now() where impronta = impronta_;
  if not found then perform public.frena('accesso:' || chi, 3600, 20); return '{"no":"codice"}'; end if;
  return jsonb_build_object('oggi', oggi, 'quando', floor(extract(epoch from now()) * 1000)::bigint, 'dal', (select min(giorno) from public.conteggi),
    -- di ogni cosa, le volte e le persone. Quattro periodi (oggi, 7 giorni, 30 giorni, sempre), e i tre che vengono prima dei primi (ieri, i 7 giorni prima, i 30 prima): [volte ×4, persone ×4, volte prima ×3, persone prima ×3]
    'C', coalesce((select jsonb_object_agg(z.che, z.o) from (select y.che, jsonb_object_agg(y.cosa, y.a) as o from (
      select che, cosa, jsonb_build_array(coalesce(v.v1, 0), coalesce(v.v7, 0), coalesce(v.v30, 0), coalesce(v.vv, 0), coalesce(p.p1, 0), coalesce(p.p7, 0), coalesce(p.p30, 0), coalesce(p.pp, 0),
        coalesce(v.w1, 0), coalesce(v.w7, 0), coalesce(v.w30, 0), coalesce(p.q1, 0), coalesce(p.q7, 0), coalesce(p.q30, 0)) as a
      from (select che, cosa, sum(volte) filter (where giorno = oggi) as v1, sum(volte) filter (where giorno > oggi - 7) as v7, sum(volte) filter (where giorno > oggi - 30) as v30, sum(volte) as vv,
          sum(volte) filter (where giorno = oggi - 1) as w1, sum(volte) filter (where giorno between oggi - 13 and oggi - 7) as w7, sum(volte) filter (where giorno between oggi - 59 and oggi - 30) as w30 from public.conteggi group by che, cosa) v
      full join (select che, cosa, sum(n) filter (where giorno = oggi) as p1, sum(n) filter (where giorno > oggi - 7 and (da = 0 or giorno - da <= oggi - 7)) as p7, sum(n) filter (where giorno > oggi - 30 and (da = 0 or giorno - da <= oggi - 30)) as p30, sum(n) filter (where da = 0) as pp,
          sum(n) filter (where giorno = oggi - 1) as q1, sum(n) filter (where giorno between oggi - 13 and oggi - 7 and (da = 0 or giorno - da < oggi - 13)) as q7, sum(n) filter (where giorno between oggi - 59 and oggi - 30 and (da = 0 or giorno - da < oggi - 59)) as q30 from public.presenze group by che, cosa) p using (che, cosa)) y group by y.che) z), '{}'),
    -- giorno per giorno, gli ultimi sessantaquattro, e mese per mese da sempre: di ogni famiglia le volte, le persone e quelle nuove
    'G', coalesce((select jsonb_agg(jsonb_build_array(giorno, che, coalesce(v, 0), coalesce(p, 0), coalesce(u, 0)) order by giorno) from (select giorno, che, volte as v from public.conteggi where cosa = '*' and giorno > oggi - 64) a
      full join (select giorno, che, sum(n) as p, sum(n) filter (where da = 0) as u from public.presenze where cosa = '*' and giorno > oggi - 64 group by giorno, che) b using (giorno, che)), '[]'),
    'M', coalesce((select jsonb_agg(jsonb_build_array(mese, che, coalesce(v, 0), coalesce(p, 0), coalesce(u, 0)) order by mese) from (select to_char(giorno, 'YYYY-MM') as mese, che, sum(volte) as v from public.conteggi where cosa = '*' group by 1, 2) a
      full join (select to_char(giorno, 'YYYY-MM') as mese, che, sum(n) filter (where da = 0 or giorno - da < date_trunc('month', giorno)::date) as p, sum(n) filter (where da = 0) as u from public.presenze where cosa = '*' group by 1, 2) b using (mese, che)), '[]'),
    -- chi poteva tornare: le persone arrivate almeno un giorno, una settimana e un mese fa
    'B', (select jsonb_build_array(coalesce(sum(n) filter (where giorno <= oggi - 1), 0), coalesce(sum(n) filter (where giorno <= oggi - 7), 0), coalesce(sum(n) filter (where giorno <= oggi - 30), 0)) from public.presenze where che = 'app' and cosa = '*' and da = 0),
    -- com'è adesso chi gioca a distanza
    'O', (with g as (select * from public.giocatori where nome not like 'Prova %') select jsonb_build_object('profili', (select count(*) from g), 'visibili', (select count(*) from g where visibile), 'qui', (select count(*) from g where qui > now() - interval '100 seconds'),
      'avvisi', (select count(distinct v.chi) from public.avvisi v join g on g.id = v.chi), 'amicizie', (select count(*) / 2 from public.amici a join g on g.id = a.chi), 'corso', (select count(*) from public.partite where stato = 'gioca'), 'attesa', (select count(*) from public.partite where stato = 'attesa'),
      'paesi', coalesce((select jsonb_agg(jsonb_build_array(paese, n) order by n desc, paese) from (select paese, count(*) as n from g group by paese) x), '[]'),
      'elo', coalesce((select jsonb_agg(jsonb_build_array(e, n) order by e) from (select floor(k.elo / 200)::int * 200 as e, count(*) as n from (select distinct on (s.chi) s.elo from public.punteggi s join g on g.id = s.chi order by s.chi, s.n desc, s.quando desc) k group by 1) x), '[]'))));
end $$;

-- ================= le segnalazioni. Le prove le manda il telefono di chi segnala, perché qui i messaggi non restano; il sigillo (index.ts) dice quali sono passati davvero di qui, parola per parola
-- grave: minori, sesso, minacce. Solo lì si può mandare la chat intera, e quelle prove non scadono finché chi giudica non dice che si possono buttare
create table public.segnalazioni (
  id bigint generated always as identity primary key,
  da uuid references public.giocatori(id) on delete set null,
  contro uuid references public.giocatori(id) on delete set null,
  motivo text not null check (motivo ~ '^[a-z]{3,12}$'),
  grave boolean not null default false,
  intera boolean not null default false,               -- ha mandato tutta la chat, e non solo qualche messaggio
  nota text not null default '' check (char_length(nota) <= 500),
  chi_da jsonb not null,                               -- com'erano i due in quel momento: un profilo può cambiare, o sparire
  chi_contro jsonb not null,
  nata timestamptz not null default now(),
  esito text check (esito in ('niente','richiamo','nome','foto','chat','online')),
  perche text not null default '',
  chiusa timestamptz,
  tieni boolean not null default false,                -- le prove servono ancora: non si cancellano da sole
  saputo boolean not null default false                -- chi ha segnalato ha letto com'è andata
);
create index segnalazioni_da on public.segnalazioni (da);
create index segnalazioni_contro on public.segnalazioni (contro);
-- i messaggi mandati con una segnalazione. dati è l'audio di un vocale (Opus dentro Ogg, in base64)
create table public.prove (
  segnalazione bigint not null references public.segnalazioni(id) on delete cascade,
  messaggio bigint not null,
  mia boolean not null,                                -- l'ha scritto chi segnala
  testo text not null check (char_length(testo) <= 500),
  quando bigint not null,
  voce jsonb,
  vero boolean not null,                               -- il sigillo torna
  scelta boolean not null default false,               -- è uno di quelli che ha indicato chi segnala
  dati text check (char_length(dati) <= 260000),
  primary key (segnalazione, messaggio)
);
-- quello che si è deciso su una persona. fino è vuoto per quello che non ha una durata, infinity se è per sempre
create table public.provvedimenti (
  id bigint generated always as identity primary key,
  chi uuid not null references public.giocatori(id) on delete cascade,
  segnalazione bigint references public.segnalazioni(id) on delete set null,
  che text not null check (che in ('richiamo','nome','foto','chat','online')),
  motivo text not null check (motivo ~ '^[a-z]{3,12}$'),
  perche text not null default '' check (char_length(perche) <= 500),
  dato text,                                           -- il nome che si è tolto: non si può rimettere uguale
  fino timestamptz,
  quando timestamptz not null default now(),
  visto timestamptz,                                   -- quando l'ha letto
  tolto timestamptz                                    -- chi giudica ci ha ripensato
);
create index provvedimenti_chi on public.provvedimenti (chi);
create index provvedimenti_segnalazione on public.provvedimenti (segnalazione);
-- dove bussare quando arriva una segnalazione: i dispositivi dell'app delle statistiche che l'hanno chiesto
create table public.giudici (
  indirizzo text primary key,
  p256dh text not null,
  auth text not null,
  accesso text not null references public.accessi(impronta) on delete cascade,
  nato timestamptz not null default now()
);
create index giudici_accesso on public.giudici (accesso);
alter table public.segnalazioni enable row level security;
alter table public.prove enable row level security;
alter table public.provvedimenti enable row level security;
alter table public.giudici enable row level security;
revoke all on public.segnalazioni, public.prove, public.provvedimenti, public.giudici from public, anon, authenticated;

-- i millisecondi, come li vuole il telefono. Per sempre è un numero enorme
create function public.ms(t timestamptz) returns bigint language sql immutable set search_path = '' as $$
  select case when t = 'infinity' then 8000000000000000 else floor(extract(epoch from t) * 1000)::bigint end;
$$;
-- che cosa non può fare adesso, e fino a quando: senza chat, fuori dall'online (che toglie anche la chat), e i nomi che non può riprendere
create function public.fermo(io uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('chat', max(public.ms(fino)) filter (where che in ('chat','online') and fino > now()), 'online', max(public.ms(fino)) filter (where che = 'online' and fino > now()),
    'nomi', coalesce(jsonb_agg(dato) filter (where che = 'nome' and dato is not null), '[]')) from public.provvedimenti where chi = io and tolto is null;
$$;
-- una persona com'è in questo momento, per le segnalazioni. Nei casi gravi si tiene da parte anche quello che serve alla polizia per risalire al telefono: gli indirizzi delle notifiche
create function public.ritratto(g uuid, tutto boolean) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'nome', p.nome, 'paese', p.paese, 'foto', p.foto, 'nick', (select nick from public.account where chi = p.id), 'creato', public.ms(p.creato), 'visto', public.ms(p.visto))
    || case when tutto then jsonb_build_object('notifiche', (select coalesce(jsonb_agg(indirizzo), '[]') from public.avvisi where chi = p.id)) else '{}' end from public.giocatori p where p.id = g;
$$;
create function public.segnala(io uuid, seg text, con_ uuid, motivo_ text, grave_ boolean, intera_ boolean, nota_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare s public.segnalazioni;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if con_ = io or not exists (select 1 from public.giocatori where id = con_) then return '{"no":"sparito"}'; end if;
  if public.frena('segnala:' || io, 86400, 15) then return '{"no":"troppo"}'; end if;
  if (select count(*) from public.segnalazioni where da = io and contro = con_ and chiusa is null) >= 3 then return '{"no":"gia"}'; end if;
  insert into public.segnalazioni (da, contro, motivo, grave, intera, nota, chi_da, chi_contro, tieni) values (io, con_, motivo_, grave_, intera_, nota_, public.ritratto(io, grave_), public.ritratto(con_, grave_), grave_) returning * into s;
  return jsonb_build_object('s', s.id, 'G', (select coalesce(jsonb_agg(jsonb_build_object('indirizzo', indirizzo, 'p', p256dh, 'a', auth)), '[]') from public.giudici));
end $$;
-- i messaggi, a gruppi. Si possono rimandare: quelli che ci sono già non cambiano. Torna i vocali di cui manca l'audio. C'è un massimo per ogni segnalazione e uno per tutte insieme, così nessuno può riempire il database
create function public.prova(io uuid, seg text, s_ bigint, con_ uuid, x jsonb) returns jsonb language plpgsql volatile set search_path = '' as $$
declare s public.segnalazioni;
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  select * into s from public.segnalazioni where id = s_ and da = io and contro = con_ and nata > now() - interval '3 days';
  if not found then return '{"no":"sparito"}'; end if;
  if (select count(*) from public.prove where segnalazione = s_) >= (case when s.intera then 6000 else 60 end) or pg_total_relation_size('public.prove') > 250000000 then return '{"no":"pieno"}'; end if;
  insert into public.prove (segnalazione, messaggio, mia, testo, quando, voce, vero, scelta)
    select s_, m.id, m.mia, m.testo, m.quando, m.voce, m.vero, m.scelta from jsonb_to_recordset(x) as m (id bigint, mia boolean, testo text, quando bigint, voce jsonb, vero boolean, scelta boolean) on conflict do nothing;
  return jsonb_build_object('V', (select coalesce(jsonb_agg(messaggio), '[]') from public.prove where segnalazione = s_ and voce is not null and dati is null));
end $$;
-- l'audio di un vocale: entra solo se è proprio quello del messaggio
create function public.reperto(io uuid, seg text, s_ bigint, m_ bigint, h_ text, dati_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  if pg_total_relation_size('public.prove') > 250000000 then return '{"no":"pieno"}'; end if;
  update public.prove p set dati = dati_ from public.segnalazioni s where s.id = s_ and s.da = io and p.segnalazione = s.id and p.messaggio = m_ and p.dati is null and p.voce->>'h' = h_;
  return '{"fatto":true}';
end $$;
-- quello che una persona deve sapere: i provvedimenti presi su di lei, e com'è andata con le segnalazioni che ha fatto
create function public.giustizia(io uuid, seg text) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  return public.fermo(io) || jsonb_build_object(
    'P', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'che', che, 'motivo', motivo, 'perche', perche, 'fino', public.ms(fino), 'quando', public.ms(quando)) order by id), '[]') from public.provvedimenti where chi = io and tolto is null and visto is null),
    'S', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'nome', chi_contro->>'nome', 'niente', esito = 'niente') order by id), '[]') from public.segnalazioni where da = io and chiusa is not null and not saputo));
end $$;
create function public.saputo(io uuid, seg text, p bigint[], s bigint[]) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  if not public.riconosci(io, seg) then return '{"no":"chi"}'; end if;
  update public.provvedimenti set visto = now() where chi = io and id = any (p) and visto is null;
  update public.segnalazioni set saputo = true where da = io and id = any (s);
  return '{"fatto":true}';
end $$;

-- ---- chi giudica. Entra col codice delle statistiche, e passa tutto da qui
-- la scheda di una persona: com'è adesso, quante volte è stata segnalata e com'è andata, quante volte ha segnalato lei. Con chi è amica e che cosa si scrive non si vede
create function public.cartella(g uuid) returns jsonb language sql stable set search_path = '' as $$
  select public.ritratto(g, false) || jsonb_build_object('visibile', p.visibile, 'chat', p.chat, 'qui', public.in_linea(p),
    'elo', (select round(elo) from public.punteggi where chi = g order by n desc, quando desc limit 1), 'partite', (select coalesce(sum(n), 0) from public.punteggi where chi = g),
    'S', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'motivo', motivo, 'grave', grave, 'nata', public.ms(nata), 'esito', esito) order by id desc), '[]') from public.segnalazioni where contro = g),
    'fatte', (select count(*) from public.segnalazioni where da = g), 'vane', (select count(*) from public.segnalazioni where da = g and esito = 'niente'),
    'P', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'che', che, 'motivo', motivo, 'perche', perche, 'dato', dato, 'fino', public.ms(fino), 'quando', public.ms(quando), 'visto', public.ms(visto), 'tolto', public.ms(tolto), 'vale', tolto is null and (fino is null or fino > now())) order by id desc), '[]') from public.provvedimenti where chi = g))
  from public.giocatori p where p.id = g;
$$;
-- una segnalazione in breve, per l'elenco
create function public.caso(s public.segnalazioni) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'motivo', s.motivo, 'grave', s.grave, 'intera', s.intera, 'nota', s.nota, 'nata', public.ms(s.nata), 'esito', s.esito, 'perche', s.perche, 'chiusa', public.ms(s.chiusa), 'tieni', s.tieni,
    'lui', s.chi_contro->>'nome', 'da', s.chi_da->>'nome', 'prove', (select count(*) from public.prove where segnalazione = s.id), 'altre', (select count(*) from public.segnalazioni x where x.contro = s.contro and x.id <> s.id));
$$;
-- prende un provvedimento. I giorni a zero vogliono dire per sempre
create function public.provvedi(g uuid, s_ bigint, che_ text, motivo_ text, giorni int, perche_ text) returns jsonb language plpgsql volatile set search_path = '' as $$
declare p public.provvedimenti; q public.giocatori;
begin
  select * into q from public.giocatori where id = g for update;
  if not found then return '{"no":"sparito"}'; end if;
  insert into public.provvedimenti (chi, segnalazione, che, motivo, perche, dato, fino) values (g, s_, che_, motivo_, perche_, case when che_ = 'nome' then q.cerca end,
    case when che_ in ('chat','online') then case when giorni > 0 then now() + giorni * interval '1 day' else 'infinity' end end) returning * into p;
  if che_ = 'nome' then update public.giocatori set nome = 'Giocatore', cerca = '', visibile = false where id = g;
  elsif che_ = 'foto' then update public.giocatori set foto = null, foto_n = foto_n + 1 where id = g;
  elsif che_ = 'online' then update public.giocatori set visibile = false, qui = null where id = g; end if;
  return jsonb_build_object('fatto', true, 'p', p.id);
end $$;
-- la porta di chi giudica: fa dice che cosa vuole, x con quali dati
create function public.giudice(impronta_ text, chi text, fa text, x jsonb) returns jsonb language plpgsql volatile set search_path = '' as $$
declare s public.segnalazioni; p public.provvedimenti; r jsonb; g uuid; q text;
begin
  if (select f.n from public.freni f where f.chiave = 'accesso:' || chi and f.finestra = floor(extract(epoch from now()) / 3600)::bigint) >= 20 then return '{"no":"troppo"}'; end if;
  update public.accessi set visto = now() where impronta = impronta_;
  if not found then perform public.frena('accesso:' || chi, 3600, 20); return '{"no":"codice"}'; end if;
  if fa = 'elenco' then
    return jsonb_build_object('A', (select coalesce(jsonb_agg(public.caso(a) order by a.grave desc, a.id), '[]') from public.segnalazioni a where a.chiusa is null),
      'C', (select coalesce(jsonb_agg(public.caso(c) order by c.chiusa desc), '[]') from (select * from public.segnalazioni where chiusa is not null order by chiusa desc limit 60) c));
  elsif fa = 'cerca' then
    q := x->>'q';
    return jsonb_build_object('L', (select coalesce(jsonb_agg(z.r), '[]') from (select public.ritratto(l.id, false) || jsonb_build_object('segnalata', (select count(*) from public.segnalazioni where contro = l.id), 'fermo', public.fermo(l.id)) as r from public.giocatori l
      where char_length(q) > 1 and (l.cerca like q || '%' or l.cerca like '% ' || q || '%' or lower(l.nome) like '%' || q || '%' or exists (select 1 from public.account c where c.chi = l.id and lower(c.nick) like q || '%')) order by l.visto desc limit 20) z));
  elsif fa = 'persona' then
    return coalesce(jsonb_build_object('g', public.cartella((x->>'g')::uuid)), '{}');
  elsif fa = 'provvedi' then
    return public.provvedi((x->>'g')::uuid, null, x->>'che', x->>'motivo', (x->>'giorni')::int, x->>'perche') || jsonb_build_object('chi', x->>'g');
  elsif fa = 'togli' then
    update public.provvedimenti set tolto = now() where id = (x->>'p')::bigint and tolto is null returning * into p;
    if not found then return '{"no":"sparito"}'; end if;
    return jsonb_build_object('fatto', true, 'chi', p.chi);
  elsif fa = 'avviso' then
    insert into public.giudici (indirizzo, p256dh, auth, accesso) values (x->>'indirizzo', x->>'p', x->>'a', impronta_) on conflict (indirizzo) do update set p256dh = excluded.p256dh, auth = excluded.auth, accesso = impronta_, nato = now();
    return '{"fatto":true}';
  end if;
  select * into s from public.segnalazioni where id = (x->>'s')::bigint;
  if not found then return '{"no":"sparito"}'; end if;
  if fa = 'apri' then
    return jsonb_build_object('s', public.caso(s) || jsonb_build_object('chi_da', s.chi_da - 'notifiche', 'chi_contro', s.chi_contro - 'notifiche'), 'contro', public.cartella(s.contro), 'da', public.cartella(s.da),
      'M', (select coalesce(jsonb_agg(jsonb_build_object('id', messaggio, 'mia', mia, 'testo', testo, 'quando', quando, 'voce', voce, 'vero', vero, 'scelta', scelta, 'audio', dati is not null) order by messaggio), '[]') from public.prove where segnalazione = s.id));
  elsif fa = 'voce' then
    return coalesce((select jsonb_build_object('d', dati) from public.prove where segnalazione = s.id and messaggio = (x->>'m')::bigint and dati is not null), '{"no":"sparito"}');
  elsif fa = 'fascicolo' then
    return jsonb_build_object('s', public.caso(s), 'chi_da', s.chi_da, 'chi_contro', s.chi_contro, 'P', (select coalesce(jsonb_agg(to_jsonb(v) - 'chi'), '[]') from public.provvedimenti v where v.segnalazione = s.id),
      'M', (select coalesce(jsonb_agg(jsonb_build_object('id', messaggio, 'mia', mia, 'testo', testo, 'quando', quando, 'voce', voce, 'vero', vero, 'scelta', scelta, 'audio', dati is not null) order by messaggio), '[]') from public.prove where segnalazione = s.id));
  elsif fa = 'tieni' then
    update public.segnalazioni set tieni = (x->>'si')::boolean where id = s.id;
    return '{"fatto":true}';
  elsif fa = 'decidi' then
    if s.chiusa is not null then return '{"no":"chiusa"}'; end if;
    r := '{"fatto":true}';
    if x->>'esito' <> 'niente' and s.contro is not null then r := public.provvedi(s.contro, s.id, x->>'esito', s.motivo, (x->>'giorni')::int, x->>'perche'); end if;
    update public.segnalazioni set esito = x->>'esito', perche = x->>'perche', chiusa = now() where id = s.id;
    return r || jsonb_build_object('chi', case when x->>'esito' <> 'niente' then s.contro end, 'da', s.da);
  end if;
  return '{"no":"richiesta"}';
end $$;
-- a chi bussare e su che canale, per dire a qualcuno che c'è una novità sul suo profilo
create function public.campana_di(g uuid) returns text language sql stable set search_path = '' as $$ select campana from public.giocatori where id = g; $$;
create function public.giudice_morto(indirizzo_ text) returns void language sql volatile set search_path = '' as $$
  delete from public.giudici where indirizzo = indirizzo_;
$$;
-- sei mesi dopo la decisione una segnalazione sparisce, con le sue prove. Quelle da tenere restano finché lo dice chi giudica
create function public.scadute() returns int language plpgsql volatile set search_path = '' as $$
declare n int;
begin
  delete from public.segnalazioni where chiusa < now() - interval '6 months' and not tieni;
  get diagnostics n = row_count;
  return n;
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('frena','persona','scheda','riconosci','in_linea','profilo','sfida','leggi','entra','prendi','scrivi','rivincita','mie','presente','trova','volto','dimentica','amicizia','raggio','cerca','smetti','messaggio','scrive','vocale','senti','ricevuti','parla','avviso','avvisi_per','avviso_morto','chiave','metti_account','entra_account','esci_account','ha_posta','nuovo_codice','codice_giusto','metti_posta','apri_codice','rimetti_account','zaino','cancella','pulizia','tipo','forza','passo','conta','punti','elo_di','livello','segna','conteggia','registra','statistiche','ms','fermo','ritratto','segnala','prova','reperto','giustizia','saputo','cartella','caso','provvedi','giudice','campana_di','giudice_morto','scadute') loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

-- tre volte al giorno il database chiede all'arbitro di buttare le cose vecchie
select cron.schedule('pulizia', '17 3,11,19 * * *', $$select net.http_post(url := 'https://sxuprfbdtvbcxigyeivj.supabase.co/functions/v1/gioco', body := '{"fa":"pulizia"}'::jsonb)$$);
