// node scripts/verify-data.mjs [YYYY-MM-DD]
// Recomputes what the site shows a second, independent way and walks the store action by action.
// Nothing here opens a browser: the modules are loaded through Vite so the TypeScript runs as written.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATE = process.argv[2] ?? '2026-11-20';
globalThis.window = { location: { search: `?demoDate=${DATE}` } };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };

const server = await createServer({ root, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' });
const load = (p) => server.ssrLoadModule(p);

let pass = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
}
const eq = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
const near = (name, got, want, tol = 1e-9) => check(name, Math.abs(got - want) <= tol, `got ${got}, want ${want}`);
const unique = (list) => new Set(list).size === list.length;
const sum = (list, f = (x) => x) => list.reduce((n, x) => n + f(x), 0);
const freeze = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(freeze);
  }
  return o;
};

try {
  const clock = await load('/src/lib/clock.ts');
  const fmt = await load('/src/lib/format.ts');
  const { GAMES, game, ACCENT, ACCENT_TEXT } = await load('/src/data/games.ts');
  const { TEAMS, team, FEATURED_TEAMS, winRate } = await load('/src/data/teams.ts');
  const { PLAYERS, player, roster, board, ROLES } = await load('/src/data/players.ts');
  const T = await load('/src/data/tournaments.ts');
  const me = await load('/src/data/me.ts');
  const { ACHIEVEMENTS, achievement, isComplete, PRE_CLAIMED, TIER_COLOR } = await load('/src/data/achievements.ts');
  const community = await load('/src/data/community.ts');
  const { PHOTO_CREDITS } = await load('/src/data/credits.ts');
  const { IMAGES } = await load('/src/data/images.gen.ts');
  const store = await load('/src/store/demo.tsx');
  const { validateJoin } = await load('/src/site/Join.tsx');

  const TODAY = clock.TODAY;
  const day = (n) => fmt.addDays(TODAY, n);

  /* ---------------------------------------------------------------- clock and formatting */
  eq('clock: pinned date', TODAY, DATE);
  eq('clock: pinned hour', clock.HOUR, 9);
  eq('format: addDays across a month', fmt.addDays('2026-01-30', 3), '2026-02-02');
  eq('format: addDays across a year', fmt.addDays('2026-12-31', 1), '2027-01-01');
  eq('format: diffDays', fmt.diffDays('2026-03-01', '2026-02-27'), 2);
  eq('format: number', fmt.number(5041), '5,041');
  eq('format: money', fmt.money(740000), '$740,000');
  eq('format: pct', fmt.pct(0.678), '67.8%');
  eq('format: pct rounded', fmt.pct(0.678, 0), '68%');
  eq('format: compact thousands', fmt.compact(1840), '1.8K');
  eq('format: compact small', fmt.compact(320), '320');
  eq('format: ordinal', [1, 2, 3, 4, 11, 12, 13, 21, 22, 23].map(fmt.ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd']);
  eq('format: time12', [fmt.time12('00:30'), fmt.time12('12:00'), fmt.time12('19:05')], ['12:30 am', '12:00 pm', '7:05 pm']);
  eq('format: pad2', fmt.pad2(7), '07');
  eq('format: clamp', [fmt.clamp(5, 0, 3), fmt.clamp(-1, 0, 3), fmt.clamp(2, 0, 3)], [3, 0, 2]);
  const r1 = fmt.mulberry32(42);
  const r2 = fmt.mulberry32(42);
  eq('format: seeded generator repeats', [r1(), r1(), r1()], [r2(), r2(), r2()]);
  check('format: hash01 stays in range', ['a', 'VANTA', 'oblivion', ''].every((s) => fmt.hash01(s) >= 0 && fmt.hash01(s) < 1));
  eq('format: hash01 is stable', fmt.hash01('VANTA'), fmt.hash01('VANTA'));

  /* ----------------------------------------------------------------------------- games */
  eq('games: six titles', GAMES.length, 6);
  eq('games: titles', GAMES.map((g) => g.title), ['Shadow Protocol', 'Neon Rift', 'Titanfront Zero', 'Void Racing', 'Eclipse Arena', 'Last Frontier']);
  eq('games: genres', GAMES.map((g) => g.genre), ['Tactical FPS', 'Cyberpunk Action', 'Sci-Fi Combat', 'Futuristic Racing', 'Multiplayer Battle Arena', 'Survival Adventure']);
  check('games: unique ids and indexes', unique(GAMES.map((g) => g.id)) && unique(GAMES.map((g) => g.index)));
  for (const g of GAMES) {
    check(`games: ${g.id} has a real description`, g.description.length > 60 && g.tagline.length > 8);
    check(`games: ${g.id} cover and wide art exist`, !!IMAGES[g.cover.replace('/images/', '')] && !!IMAGES[g.wide.replace('/images/', '')], `${g.cover} ${g.wide}`);
    check(`games: ${g.id} has an image description`, g.alt.length > 20);
    check(`games: ${g.id} simulation format`, g.target > 0 && ['rounds', 'maps', 'points', 'heats', 'zones'].includes(g.unit) && g.maps.length >= 3 && unique(g.maps));
    check(`games: ${g.id} features and modes`, g.features.length >= 3 && g.modes.length >= 2);
    check(`games: ${g.id} accent`, !!ACCENT[g.accent] && !!ACCENT_TEXT[g.accent]);
    eq(`games: lookup ${g.id}`, game(g.id).title, g.title);
  }

  /* ----------------------------------------------------------------------------- teams */
  eq('teams: eight', TEAMS.length, 8);
  eq('teams: four featured', FEATURED_TEAMS.map((t) => t.id), ['voidborn', 'crimson', 'acid', 'ghost']);
  check('teams: unique ids, names, tags and colours', unique(TEAMS.map((t) => t.id)) && unique(TEAMS.map((t) => t.name)) && unique(TEAMS.map((t) => t.tag)) && unique(TEAMS.map((t) => t.color)));
  for (const t of TEAMS) {
    check(`teams: ${t.id} shape`, t.tag.length === 3 && t.power > 0 && t.power < 1 && t.games.every((g) => GAMES.some((x) => x.id === g)) && t.motto.length > 4 && t.about.length > 40);
    near(`teams: ${t.id} win rate`, winRate(t), t.record.w / (t.record.w + t.record.l));
    eq(`teams: ${t.id} roster of four`, roster(t.id).length, 4);
  }

  /* --------------------------------------------------------------------------- players */
  eq('players: thirty-two', PLAYERS.length, 32);
  check('players: unique handles', unique(PLAYERS.map((p) => p.handle)) && unique(PLAYERS.map((p) => p.id)));
  eq('players: ranks run 1 to 32 in order', PLAYERS.map((p) => p.rank), Array.from({ length: 32 }, (_, i) => i + 1));
  check('players: ranked by points', PLAYERS.every((p, i) => i === 0 || PLAYERS[i - 1].points >= p.points));
  const before = PLAYERS.map((p) => p.rank + p.delta).sort((a, b) => a - b);
  eq("players: last week's ranks are a full reordering", before, Array.from({ length: 32 }, (_, i) => i + 1));
  eq('players: climbs and drops cancel out', sum(PLAYERS, (p) => p.delta), 0);
  check('players: nobody dropped from above first place', PLAYERS.every((p) => p.rank + p.delta >= 1 && p.rank + p.delta <= 32));
  for (const p of PLAYERS) {
    const t = team(p.teamId);
    check(`players: ${p.handle} shape`, !!t && t.games.includes(p.game) && ROLES.some((r) => r.id === p.role) && p.region === t.region && p.form.length === 5 && p.signature.length > 3);
    check(`players: ${p.handle} figures in range`, p.winRate >= 0.4 && p.winRate <= 0.75 && p.kd > 0.5 && p.kd < 2 && p.matches >= 180 && p.points > 1000 && p.streak !== 0 && p.rating > 0.7 && p.rating < 1.4, JSON.stringify({ wr: p.winRate, kd: p.kd, m: p.matches, pts: p.points }));
    eq(`players: lookup ${p.id}`, player(p.id)?.handle, p.handle);
  }
  // the leaderboard
  eq('board: default is rank order', board().map((p) => p.rank), PLAYERS.map((p) => p.rank));
  check('board: returns a copy', board() !== PLAYERS && PLAYERS[0].rank === 1);
  for (const g of GAMES) eq(`board: filter by ${g.id}`, board({ game: g.id }).map((p) => p.id), PLAYERS.filter((p) => p.game === g.id).map((p) => p.id));
  eq('board: every title is represented', GAMES.every((g) => board({ game: g.id }).length > 0), true);
  for (const t of TEAMS) eq(`board: filter by team ${t.id}`, board({ team: t.id }).length, 4);
  for (const r of ROLES) eq(`board: filter by role ${r.id}`, board({ role: r.id }).length, PLAYERS.filter((p) => p.role === r.id).length);
  eq('board: search is case-insensitive', board({ query: 'vAn' }).map((p) => p.handle), PLAYERS.filter((p) => p.handle.includes('VAN')).map((p) => p.handle));
  eq('board: search with no match', board({ query: 'zzzz' }).length, 0);
  eq('board: combined filters', board({ team: 'voidborn', role: 'Striker' }).map((p) => p.handle), ['VANTA']);
  eq('board: "all" means no filter', board({ game: 'all', team: 'all', role: 'all', query: '  ' }).length, 32);
  const sortedBy = (key, dir) => [...PLAYERS].sort((a, b) => (a[key] - b[key]) * dir || a.rank - b.rank).map((p) => p.id);
  for (const key of ['points', 'winRate', 'kd', 'matches']) {
    eq(`board: sort by ${key}, best first`, board({}, key).map((p) => p.id), sortedBy(key, -1));
    eq(`board: sort by ${key}, reversed`, board({}, key, true).map((p) => p.id), sortedBy(key, 1));
  }
  eq('board: rank reversed', board({}, 'rank', true).map((p) => p.rank), PLAYERS.map((p) => p.rank).reverse());

  /* ----------------------------------------------------------------------- tournaments */
  const { TOURNAMENTS, MATCHES } = T;
  eq('tournaments: eight', TOURNAMENTS.length, 8);
  check('tournaments: unique ids and names', unique(TOURNAMENTS.map((t) => t.id)) && unique(TOURNAMENTS.map((t) => t.name)));
  eq('tournaments: prize pools add up to the headline figure', sum(TOURNAMENTS, (t) => t.prize), 740000);
  for (const t of TOURNAMENTS) {
    check(`tournaments: ${t.id} dates in order`, t.closes <= t.start && t.start <= t.end, `${t.closes} ${t.start} ${t.end}`);
    check(`tournaments: ${t.id} field within capacity`, t.entered >= 0 && t.entered <= t.capacity);
    near(`tournaments: ${t.id} prize split is the whole pool`, sum(t.split), 1, 1e-9);
    check(`tournaments: ${t.id} split never rises`, t.split.every((s, i) => i === 0 || t.split[i - 1] >= s));
    check(`tournaments: ${t.id} copy`, !!game(t.game) && t.blurb.length > 30 && t.format.length > 5 && t.rules.length >= 3);
    eq(`tournaments: lookup ${t.id}`, T.tournament(t.id)?.name, t.name);
  }
  eq('tournaments: status of each', Object.fromEntries(TOURNAMENTS.map((t) => [t.id, T.statusOf(t)])), {
    'protocol-zero': 'live',
    'eclipse-crown': 'live',
    'rift-runners': 'open',
    'void-gp-7': 'closing',
    'titan-clash': 'full',
    'frontier-series': 'open',
    'midnight-12': 'closing',
    'neon-nights': 'completed',
  });
  eq('tournaments: only open and closing ones take entries', TOURNAMENTS.filter((t) => T.canRegister(t)).map((t) => t.id), ['rift-runners', 'void-gp-7', 'frontier-series', 'midnight-12']);
  eq('tournaments: the last place fills the field', T.statusOf(T.tournament('void-gp-7'), 1), 'full');
  eq('tournaments: one more entry leaves room', T.statusOf(T.tournament('rift-runners'), 1), 'open');
  check('tournaments: every status has a label', ['open', 'closing', 'full', 'live', 'completed'].every((s) => T.STATUS_LABEL[s]?.length > 3));
  check('tournaments: live status says it is simulated', /simulated/i.test(T.STATUS_LABEL.live));
  // status rules against synthetic dates
  const fake = (over) => ({ ...T.tournament('rift-runners'), ...over });
  eq('status rule: closes in 5 days is open', T.statusOf(fake({ closes: day(5) })), 'open');
  eq('status rule: closes in 4 days is closing', T.statusOf(fake({ closes: day(4) })), 'closing');
  eq('status rule: closes today is closing', T.statusOf(fake({ closes: day(0) })), 'closing');
  eq('status rule: closed yesterday is full', T.statusOf(fake({ closes: day(-1) })), 'full');
  eq('status rule: at capacity is full', T.statusOf(fake({ entered: 16 })), 'full');
  eq('status rule: live wins over dates', T.statusOf(fake({ phase: 'live' })), 'live');
  eq('status rule: done wins over everything', T.statusOf(fake({ phase: 'done', entered: 0 })), 'completed');

  /* --------------------------------------------------------------------------- matches */
  const CODES = ['QF1', 'QF2', 'QF3', 'QF4', 'SF1', 'SF2', 'F'];
  const bracketed = TOURNAMENTS.filter((t) => T.matchesOf(t.id).length > 0);
  eq('matches: four brackets are drawn', bracketed.map((t) => t.id), ['protocol-zero', 'eclipse-crown', 'titan-clash', 'neon-nights']);
  eq('matches: seven per bracket', MATCHES.length, 28);
  check('matches: unique ids', unique(MATCHES.map((m) => m.id)));
  const winnerId = (m) => (m.winner === 'a' ? m.a : m.winner === 'b' ? m.b : null);
  for (const t of bracketed) {
    const ms = T.matchesOf(t.id);
    eq(`bracket ${t.id}: codes`, ms.map((m) => m.code), CODES);
    eq(`bracket ${t.id}: eight different seeds`, new Set(t.seeds).size, 8);
    eq(`bracket ${t.id}: quarterfinal pairings`, ms.slice(0, 4).map((m) => [m.a, m.b]), [[t.seeds[0], t.seeds[7]], [t.seeds[3], t.seeds[4]], [t.seeds[1], t.seeds[6]], [t.seeds[2], t.seeds[5]]]);
    const by = Object.fromEntries(ms.map((m) => [m.code, m]));
    for (const [code, [fa, fb]] of Object.entries({ SF1: ['QF1', 'QF2'], SF2: ['QF3', 'QF4'], F: ['SF1', 'SF2'] })) {
      const m = by[code];
      const wantA = by[fa].status === 'final' ? winnerId(by[fa]) : null;
      const wantB = by[fb].status === 'final' ? winnerId(by[fb]) : null;
      eq(`bracket ${t.id}: ${code} is fed by ${fa} and ${fb}`, [m.a, m.b], [wantA, wantB]);
      check(`bracket ${t.id}: ${code} names its feeders while undecided`, m.a !== null && m.b !== null ? m.feeders === undefined : JSON.stringify(m.feeders) === JSON.stringify([fa, fb]));
    }
    check(`bracket ${t.id}: dates never run backwards`, ms.every((m, i) => i === 0 || `${ms[i - 1].date} ${ms[i - 1].time}` <= `${m.date} ${m.time}`));
    check(`bracket ${t.id}: inside the tournament dates`, ms.every((m) => m.date >= t.start && m.date <= t.end));
    check(`bracket ${t.id}: a later round is never decided before an earlier one`, ms.every((m) => m.status === 'upcoming' || !m.feeders));
  }
  for (const m of MATCHES) {
    const g = game(m.game);
    if (m.status === 'upcoming') {
      check(`match ${m.id}: not played yet`, m.ticks.length === 0 && m.scoreA === 0 && m.scoreB === 0 && m.winner === null && m.date >= TODAY);
      continue;
    }
    const last = m.ticks.at(-1);
    check(`match ${m.id}: scripted to a finish`, !!last && Math.max(last.a, last.b) === g.target && Math.min(last.a, last.b) < g.target);
    let a = 0;
    let b = 0;
    const consistent = m.ticks.every((k, i) => {
      if (k.winner === 'a') a += 1;
      else b += 1;
      return k.n === i + 1 && k.a === a && k.b === b && k.note.length > 8 && !/[{}]/.test(k.note);
    });
    check(`match ${m.id}: every round adds one point to one side`, consistent);
    check(`match ${m.id}: the deciding round is highlighted`, last.hot === true);
    eq(`match ${m.id}: same script every time`, T.playout(m.id, m.a, m.b, m.game), m.ticks);
    if (m.status === 'final') {
      check(`match ${m.id}: result`, m.scoreA === last.a && m.scoreB === last.b && m.winner === last.winner && m.joinAt === m.ticks.length && m.date < TODAY);
    } else {
      const at = m.ticks[m.joinAt - 1];
      check(`match ${m.id}: simulation joins part-way`, m.joinAt >= 1 && m.joinAt < m.ticks.length && m.scoreA === at.a && m.scoreB === at.b && m.winner === null && m.date === TODAY, `joinAt ${m.joinAt} of ${m.ticks.length}`);
      check(`match ${m.id}: simulation has not been decided where it joins`, Math.max(at.a, at.b) < g.target);
    }
  }
  eq('matches: two simulations', T.SIM_MATCHES.map((m) => m.id), ['protocol-zero-sf1', 'eclipse-crown-sf2']);
  const stamp = (m) => `${m.date} ${m.time}`;
  check('matches: upcoming list is soonest first', T.UPCOMING_MATCHES.every((m, i, l) => i === 0 || stamp(l[i - 1]) <= stamp(m)));
  check('matches: results list is newest first', T.RESULT_MATCHES.every((m, i, l) => i === 0 || stamp(l[i - 1]) >= stamp(m)));
  eq('matches: every match is in exactly one list', T.SIM_MATCHES.length + T.UPCOMING_MATCHES.length + T.RESULT_MATCHES.length, MATCHES.length);
  eq('matches: counts shown on the schedule tabs', [T.UPCOMING_MATCHES.length, T.RESULT_MATCHES.length], [MATCHES.filter((m) => m.status === 'upcoming').length, MATCHES.filter((m) => m.status === 'final').length]);
  eq('champion: finished cup', T.championOf('neon-nights'), winnerId(T.match('neon-nights-f')));
  check('champion: finished cup has one', TEAMS.some((t) => t.id === T.championOf('neon-nights')));
  eq('champion: unfinished brackets have none', [T.championOf('protocol-zero'), T.championOf('eclipse-crown'), T.championOf('titan-clash'), T.championOf('rift-runners')], [null, null, null, null]);
  for (const [x, y] of [['voidborn', 'ghost'], ['crimson', 'acid'], ['lotus', 'saints']]) {
    const [p, q] = T.headToHead(x, y);
    const [q2, p2] = T.headToHead(y, x);
    check(`head to head ${x}/${y}: same record from both sides`, p === p2 && q === q2 && p + q === 5 && p >= 0 && q >= 0);
  }
  // every game format finishes
  for (const g of GAMES) {
    const ticks = T.playout(`probe-${g.id}`, 'voidborn', 'saints', g.id);
    const last = ticks.at(-1);
    check(`playout ${g.id}: first to ${g.target}`, Math.max(last.a, last.b) === g.target && ticks.length >= g.target && ticks.length <= g.target * 2 - 1);
  }
  let strong = 0;
  for (let i = 0; i < 200; i++) if (T.playout(`fav-${i}`, 'voidborn', 'saints', 'shadow').at(-1).winner === 'a') strong += 1;
  check('playout: the stronger team wins more often, not always', strong > 120 && strong < 200, `${strong} of 200`);

  /* ------------------------------------------------------------------------ my season */
  const { MY_MATCHES } = me;
  eq('season: forty-eight matches', MY_MATCHES.length, 48);
  check('season: unique ids', unique(MY_MATCHES.map((m) => m.id)));
  check('season: newest first, none in the future', MY_MATCHES.every((m, i) => m.date <= TODAY && (i === 0 || MY_MATCHES[i - 1].date >= m.date)));
  check('season: scores agree with results', MY_MATCHES.every((m) => {
    const g = game(m.game);
    return m.win ? m.us === g.target && m.them < g.target : m.them === g.target && m.us < g.target;
  }));
  check('season: maps belong to their title', MY_MATCHES.every((m) => game(m.game).maps.includes(m.map)));
  check('season: scrims carry no ranking points', MY_MATCHES.every((m) => (m.mode === 'Scrim' ? m.points === 0 : m.win ? m.points > 0 : m.points < 0)));
  check('season: MVP only in wins', MY_MATCHES.every((m) => !m.mvp || (m.win && m.rating >= 1.3)));
  check('season: opponents are real tags', MY_MATCHES.every((m) => (m.mode === 'Ranked' ? m.versus === 'Ranked lobby' : TEAMS.some((t) => t.tag === m.versus))));
  const all = me.summarise(MY_MATCHES);
  const wins = MY_MATCHES.filter((m) => m.win).length;
  eq('summary: matches, wins, losses', [all.matches, all.wins, all.losses], [48, wins, 48 - wins]);
  near('summary: win rate', all.winRate, wins / 48);
  eq('summary: kills, deaths, assists', [all.kills, all.deaths, all.assists], [sum(MY_MATCHES, (m) => m.k), sum(MY_MATCHES, (m) => m.d), sum(MY_MATCHES, (m) => m.a)]);
  near('summary: K/D', all.kd, sum(MY_MATCHES, (m) => m.k) / sum(MY_MATCHES, (m) => m.d));
  near('summary: average rating', all.rating, sum(MY_MATCHES, (m) => m.rating) / 48);
  eq('summary: MVPs and minutes', [all.mvps, all.minutes], [MY_MATCHES.filter((m) => m.mvp).length, sum(MY_MATCHES, (m) => m.minutes)]);
  eq('summary: empty list', me.summarise([]), { matches: 0, wins: 0, losses: 0, winRate: 0, kd: 0, kills: 0, deaths: 0, assists: 0, rating: 0, mvps: 0, minutes: 0 });
  const titles = me.byGame();
  eq('by title: adds up to the season', [sum(titles, (t) => t.matches), sum(titles, (t) => t.wins)], [48, wins]);
  check('by title: no empty rows', titles.every((t) => t.matches > 0));
  for (const mode of me.MODES) {
    const list = MY_MATCHES.filter((m) => m.mode === mode);
    eq(`by mode: ${mode}`, me.summarise(list).matches, list.length);
  }
  eq('by mode: adds up', sum(me.MODES, (mode) => MY_MATCHES.filter((m) => m.mode === mode).length), 48);
  const curve = me.pointsCurve();
  eq('points: one step per match', curve.length, 48);
  eq('points: ends where the profile says', curve.at(-1).points, me.MY_POINTS);
  eq('points: start plus every match', me.MY_POINTS, me.START_POINTS + sum(MY_MATCHES, (m) => m.points));
  check('points: oldest first', curve.every((c, i) => i === 0 || curve[i - 1].date <= c.date));
  check('points: below the ladder so the "you" row is honest', me.MY_POINTS < PLAYERS.at(-1).points, `${me.MY_POINTS} vs ${PLAYERS.at(-1).points}`);
  let best = 0;
  let run = 0;
  for (const m of [...MY_MATCHES].reverse()) {
    run = m.win ? run + 1 : 0;
    best = Math.max(best, run);
  }
  const current = MY_MATCHES.findIndex((m) => !m.win);
  eq('streaks', me.streaks(), { best, current: current === -1 ? 48 : current });
  check('skills: six axes on a 0–100 scale', me.SKILLS.length === 6 && me.SKILLS.every((s) => s.value >= 0 && s.value <= 100) && unique(me.SKILLS.map((s) => s.label)));

  /* ---------------------------------------------------------------------- achievements */
  eq('achievements: twelve', ACHIEVEMENTS.length, 12);
  check('achievements: unique ids and names', unique(ACHIEVEMENTS.map((a) => a.id)) && unique(ACHIEVEMENTS.map((a) => a.name)));
  check('achievements: progress never exceeds the target', ACHIEVEMENTS.every((a) => a.value >= 0 && a.value <= a.target && a.xp > 0 && !!TIER_COLOR[a.tier]));
  const ach = (id) => achievement(id);
  eq('achievement: night shift counts matches', ach('night-shift').value, Math.min(40, 48));
  eq('achievement: unbroken follows the best streak', ach('unbroken').value, Math.min(5, best));
  eq('achievement: standout counts MVPs', ach('standout').value, Math.min(5, all.mvps));
  eq('achievement: six worlds counts titles played', ach('six-worlds').value, new Set(MY_MATCHES.map((m) => m.game)).size);
  eq('achievement: backbone counts assists', ach('backbone').value, Math.min(300, all.assists));
  eq('achievement: dead centre counts eliminations', ach('dead-centre').value, Math.min(600, all.kills));
  eq('achievement: bracket breaker counts tournament wins', ach('bracket-breaker').value, Math.min(10, MY_MATCHES.filter((m) => m.mode === 'Tournament' && m.win).length));
  eq('achievement: ice cold counts high ratings', ach('ice-cold').value, Math.min(8, MY_MATCHES.filter((m) => m.rating >= 1.3).length));
  eq('achievement: marathon counts hours', ach('marathon').value, Math.min(20, Math.floor(all.minutes / 60)));
  eq('achievement: the two Obsidian badges are locked', [ach('crowned').value, ach('ascendant').value], [0, 0]);
  const complete = ACHIEVEMENTS.filter(isComplete);
  eq('achievements: first three complete ones start claimed', PRE_CLAIMED, complete.slice(0, 3).map((a) => a.id));
  check('achievements: some are still to claim and some in progress', complete.length > 3 && complete.length < 12, `${complete.length} complete`);

  /* ------------------------------------------------------------------------- the store */
  const { reducer, initialState } = store;
  const s0 = freeze(initialState());
  eq('store: starting profile', s0.profile, { handle: 'NIGHTJAR', game: 'shadow', role: 'Tactician', tint: 0, registered: false });
  eq('store: starting entries and follows', [s0.entries, s0.following, s0.teamId], [['midnight-12'], ['voidborn'], null]);
  eq('store: starting badges', [s0.claimed, s0.pinned], [PRE_CLAIMED, PRE_CLAIMED.slice(0, 2)]);
  eq('store: three unread notices', store.unreadCount(s0), 3);
  eq('store: experience and level', [store.xpOf(s0), store.levelOf(store.xpOf(s0))], [me.BASE_XP, { level: 18, into: 640, toNext: 360, share: 0.64 }]);
  eq('store: level boundaries', [store.levelOf(0).level, store.levelOf(999).level, store.levelOf(1000).level, store.levelOf(1000).into], [1, 1, 2, 0]);
  eq('store: claimable badges', store.claimable(s0).map((a) => a.id), complete.slice(3).map((a) => a.id));
  check('store: the entered qualifier is open for entries in the data', T.canRegister(T.tournament('midnight-12')));
  check('store: no email anywhere in the state', !/@/.test(JSON.stringify(s0)));

  // registration
  let s = freeze(reducer(s0, { type: 'join', handle: '  riftwalker ', game: 'neon', role: 'Striker' }));
  eq('join: callsign is trimmed and upper-cased', s.profile, { handle: 'RIFTWALKER', game: 'neon', role: 'Striker', tint: 0, registered: true });
  eq('join: one new unread notice', [s.notices.length, store.unreadCount(s), s.notices[0].title], [6, 4, 'Callsign RIFTWALKER registered']);
  check('join: the notice says nothing was sent', /nothing was sent/i.test(s.notices[0].body));
  s = freeze(reducer(s, { type: 'profile', patch: { handle: 'ghostline', tint: 3 } }));
  eq('profile: edit handle and colour', [s.profile.handle, s.profile.tint, s.profile.game, s.profile.registered], ['GHOSTLINE', 3, 'neon', true]);
  s = freeze(reducer(s, { type: 'profile', patch: { role: 'Flex' } }));
  eq('profile: a partial edit keeps the rest', [s.profile.handle, s.profile.role], ['GHOSTLINE', 'Flex']);

  // tournaments
  let t1 = freeze(reducer(s0, { type: 'tournament/enter', id: 'rift-runners' }));
  eq('enter: open tournament', [t1.entries, t1.notices[0].title, store.isEntered(t1, 'rift-runners')], [['midnight-12', 'rift-runners'], 'Entered: Rift Runners Open', true]);
  check('enter: twice changes nothing', reducer(t1, { type: 'tournament/enter', id: 'rift-runners' }) === t1);
  for (const id of ['protocol-zero', 'eclipse-crown', 'titan-clash', 'neon-nights', 'no-such-cup']) check(`enter: ${id} is refused`, reducer(s0, { type: 'tournament/enter', id }) === s0);
  const t2 = freeze(reducer(t1, { type: 'tournament/leave', id: 'rift-runners' }));
  eq('leave: entry removed with a notice', [t2.entries, t2.notices[0].title], [['midnight-12'], 'Withdrawn: Rift Runners Open']);
  check('leave: a tournament you are not in changes nothing', reducer(s0, { type: 'tournament/leave', id: 'rift-runners' }) === s0);
  check('enter: notice ids stay unique', unique(t2.notices.map((n) => n.id)));
  const t3 = freeze(reducer(s0, { type: 'tournament/enter', id: 'void-gp-7' }));
  eq('enter: taking the last place', [T.statusOf(T.tournament('void-gp-7'), store.isEntered(t3, 'void-gp-7') ? 1 : 0)], ['full']);

  // toggles
  for (const [type, key, id] of [['team/follow', 'following', 'ghost'], ['thread/vote', 'votes', 'th-1'], ['event/rsvp', 'rsvps', 'ev-2']]) {
    const on = freeze(reducer(s0, { type, id }));
    const off = reducer(on, { type, id });
    check(`toggle ${type}: on then off`, on[key].includes(id) && !off[key].includes(id) && off[key].length === s0[key].length);
  }
  eq('follow: unfollow the starting team', reducer(s0, { type: 'team/follow', id: 'voidborn' }).following, []);

  // achievements
  const first = store.claimable(s0)[0];
  let a1 = freeze(reducer(s0, { type: 'achievement/claim', id: first.id }));
  eq('claim: badge moves to claimed and adds its XP', [a1.claimed.includes(first.id), store.xpOf(a1)], [true, me.BASE_XP + first.xp]);
  eq('claim: notice', a1.notices[0].title, `Claimed: ${first.name}`);
  check('claim: twice changes nothing', reducer(a1, { type: 'achievement/claim', id: first.id }) === a1);
  check('claim: an unfinished badge is refused', reducer(s0, { type: 'achievement/claim', id: 'crowned' }) === s0);
  check('claim: an unknown badge is refused', reducer(s0, { type: 'achievement/claim', id: 'nope' }) === s0);
  let everything = s0;
  for (const a of store.claimable(s0)) everything = reducer(everything, { type: 'achievement/claim', id: a.id });
  eq('claim all: experience is base plus every newly claimed badge', store.xpOf(everything), me.BASE_XP + sum(complete.slice(3), (a) => a.xp));
  eq('claim all: nothing left to claim', store.claimable(everything).length, 0);
  check('claim all: level went up', store.levelOf(store.xpOf(everything)).level > 18);
  check('pin: an unclaimed badge is refused', reducer(s0, { type: 'achievement/pin', id: first.id }) === s0);
  const p1 = freeze(reducer(s0, { type: 'achievement/pin', id: PRE_CLAIMED[2] }));
  eq('pin: third badge', p1.pinned, PRE_CLAIMED);
  eq('pin: limit', store.MAX_PINS, 3);
  const p2 = freeze(reducer(reducer(p1, { type: 'achievement/claim', id: first.id }), { type: 'achievement/pin', id: first.id }));
  eq('pin: a fourth is refused', p2.pinned, PRE_CLAIMED);
  eq('pin: unpin', reducer(p1, { type: 'achievement/pin', id: PRE_CLAIMED[0] }).pinned, PRE_CLAIMED.slice(1));

  // invite and notices
  const i1 = freeze(reducer(s0, { type: 'invite', id: 'n-1', accept: true }));
  eq('invite: accept joins the team on trial', [i1.teamId, i1.notices.find((n) => n.id === 'n-1').invite.state, i1.notices.find((n) => n.id === 'n-1').read, i1.notices[0].title], ['orchard', 'accepted', true, 'You joined Night Orchard on trial']);
  check('invite: answering twice changes nothing', reducer(i1, { type: 'invite', id: 'n-1', accept: false }) === i1);
  const i2 = freeze(reducer(s0, { type: 'invite', id: 'n-1', accept: false }));
  eq('invite: decline', [i2.teamId, i2.notices.find((n) => n.id === 'n-1').invite.state], [null, 'declined']);
  check('invite: a notice without an invite is ignored', reducer(s0, { type: 'invite', id: 'n-2', accept: true }) === s0);
  eq('notice: read one', store.unreadCount(reducer(s0, { type: 'notice/read', id: 'n-2' })), 2);
  eq('notice: read all', store.unreadCount(reducer(s0, { type: 'notice/readAll' })), 0);
  const d1 = reducer(s0, { type: 'notice/dismiss', id: 'n-3' });
  eq('notice: dismiss', [d1.notices.length, d1.notices.some((n) => n.id === 'n-3'), store.unreadCount(d1)], [4, false, 2]);
  check('notice: starting notices are newest first', s0.notices.every((n, i) => i === 0 || s0.notices[i - 1].at >= n.at));
  check('notice: every link is a hub page', s0.notices.every((n) => ['profile', 'stats', 'tournaments', 'matches', 'achievements', 'leaderboard', 'notifications'].includes(n.to)));

  // reset
  eq('reset: back to the start', reducer(everything, { type: 'reset' }), initialState());
  check('store: the reducer never mutates its input', true); // every state above was frozen; a mutation would have thrown

  /* ------------------------------------------------------------------------- community */
  const { THREADS, EVENTS, FEATS, RISING, STATS } = community;
  eq('community: six threads', THREADS.length, 6);
  check('community: thread authors are players on the ladder', THREADS.every((t) => PLAYERS.some((p) => p.handle === t.author)));
  check('community: thread titles point at real titles', THREADS.every((t) => t.game === 'general' || GAMES.some((g) => g.id === t.game)));
  check('community: unique thread ids', unique(THREADS.map((t) => t.id)));
  eq('community: four events', EVENTS.length, 4);
  check('community: events are ahead of today, soonest first', EVENTS.every((e, i) => e.date > TODAY && (i === 0 || EVENTS[i - 1].date <= e.date)));
  eq('community: five feats', FEATS.length, 5);
  check('community: feats are about different players on the ladder', unique(FEATS.map((f) => f.handle)) && FEATS.every((f) => PLAYERS.some((p) => p.handle === f.handle)));
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const streakFeat = FEATS.find((f) => f.kind === 'streak');
  const streakPlayer = PLAYERS.find((p) => p.handle === streakFeat.handle);
  check('community: the streak feat matches the ladder', streakPlayer.streak === Math.max(...PLAYERS.map((p) => p.streak)) && streakFeat.text.includes(` ${words[streakPlayer.streak]} `), `${streakFeat.handle} ${streakPlayer.streak}: ${streakFeat.text}`);
  const rankFeat = FEATS.find((f) => f.kind === 'rank');
  const rankPlayer = PLAYERS.find((p) => p.handle === rankFeat.handle);
  check('community: the climbing feat matches the ladder', rankPlayer.delta > 0 && rankFeat.text.includes(` ${words[rankPlayer.delta]} `), `${rankFeat.handle} ${rankPlayer.delta}: ${rankFeat.text}`);
  const titleFeat = FEATS.find((f) => f.kind === 'title');
  eq('community: the cup feat names a player from the winning team', PLAYERS.find((p) => p.handle === titleFeat.handle).teamId, T.championOf('neon-nights'));
  eq('champion: the Neon Rift cup went to a Neon Rift team', team(T.championOf('neon-nights')).games.includes('neon'), true);
  eq('community: the cup feat is about someone who plays that title', PLAYERS.find((p) => p.handle === titleFeat.handle).game, 'neon');
  eq('community: the lap record belongs to a racer', PLAYERS.find((p) => p.handle === FEATS[1].handle).game, 'void');
  eq('community: rising list is the five biggest climbs', RISING.map((p) => p.id), [...PLAYERS].sort((a, b) => b.delta - a.delta || a.rank - b.rank).slice(0, 5).map((p) => p.id));
  check('community: everyone on the rising list actually climbed', RISING.every((p) => p.delta > 0));
  eq('statistics: the four headline figures', STATS.map((x) => `${x.value}${x.suffix} ${x.label}`), ['250K+ Community members', '120+ Competitive teams', '85+ Tournaments', '1M+ Matches played']);

  /* ---------------------------------------------------------------------- registration */
  const ok = { username: 'Riftwalker', email: 'player@example.com', game: 'neon', role: 'Striker' };
  eq('form: a complete entry passes', validateJoin(ok), {});
  eq('form: everything missing', Object.keys(validateJoin({ username: '', email: '', game: '', role: '' })).sort(), ['email', 'game', 'role', 'username']);
  check('form: too short', !!validateJoin({ ...ok, username: 'ab' }).username);
  check('form: too long', !!validateJoin({ ...ok, username: 'a'.repeat(17) }).username);
  check('form: three and sixteen characters are fine', !validateJoin({ ...ok, username: 'abc' }).username && !validateJoin({ ...ok, username: 'a'.repeat(16) }).username);
  check('form: spaces and symbols are refused', !!validateJoin({ ...ok, username: 'rift walker' }).username && !!validateJoin({ ...ok, username: 'rift!' }).username);
  check('form: hyphen and underscore are allowed', !validateJoin({ ...ok, username: 'rift_walk-er' }).username);
  check('form: a callsign already on the ladder is refused', /already on the ladder/.test(validateJoin({ ...ok, username: 'vanta' }).username ?? ''));
  check('form: surrounding spaces are ignored', !validateJoin({ ...ok, username: '  Riftwalker  ' }).username);
  for (const bad of ['player', 'player@', '@example.com', 'player@example', 'pla yer@example.com', 'player@@example.com']) check(`form: "${bad}" is not an email`, !!validateJoin({ ...ok, email: bad }).email);
  for (const good of ['a@b.co', 'first.last+tag@sub.example.org']) check(`form: "${good}" is an email`, !validateJoin({ ...ok, email: good }).email);
  check('form: every message is a sentence', Object.values(validateJoin({ username: '', email: '', game: '', role: '' })).every((m) => /\.$/.test(m) && m.length > 10));

  /* ------------------------------------------------------------- images and fiction */
  eq('images: twenty-one processed', Object.keys(IMAGES).length, 21);
  check('images: every size is on disk', Object.entries(IMAGES).every(([name, info]) => info.widths.every((w) => existsSync(path.join(root, 'public/images', `${name}-${w}.webp`)))));
  check('credits: eleven photographers with links', PHOTO_CREDITS.length === 11 && PHOTO_CREDITS.every((c) => c.name && c.what && c.page.startsWith('https://unsplash.com/photos/')) && unique(PHOTO_CREDITS.map((c) => c.page)));
  const everything2 = JSON.stringify({ GAMES, TEAMS, PLAYERS, TOURNAMENTS, THREADS, EVENTS, FEATS, ACHIEVEMENTS });
  check('fiction: no existing game franchise named in the data', !/titanfall|valorant|counter-strike|overwatch|fortnite|apex legends|league of legends|dota|call of duty|cyberpunk 2077/i.test(everything2));
  check('fiction: nothing in the data claims to be live', !/\blive now\b|\bstreaming now\b|\bon air\b/i.test(everything2));
} catch (err) {
  failures.push(`crashed: ${err?.stack ?? err}`);
}

await server.close();
const total = pass + failures.length;
if (failures.length) {
  console.log(failures.map((f) => `  ✗ ${f}`).join('\n'));
  console.log(`\n${pass} / ${total} checks passed (demo date ${DATE})`);
  process.exit(1);
}
console.log(`✓ ${pass} / ${total} checks passed (demo date ${DATE})`);
