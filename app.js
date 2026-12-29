/* WM-Tippspiel · App-Logik (Vanilla JS, Supabase via RPC)
   Design „Bühne pur“ – Markup folgt dem Stil-Board (design/handoff.md). */
(() => {
  'use strict';

  const CFG = window.TIPPSPIEL_CONFIG || {};
  const TZ = 'Europe/Berlin';
  const SESSION_KEY = 'wm-tippspiel-session';
  const LASTNAME_KEY = 'wm-tippspiel-last-name';
  const CODE_KEY = 'wm-tippspiel-team-code';
  const view = document.getElementById('view');
  const tabs = document.getElementById('tabs');
  const foot = document.getElementById('foot');
  const who = document.getElementById('who');
  const toastEl = document.getElementById('toast');
  const liveEl = document.getElementById('live');

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ------------------------------------------------------------------
  // Zeichen
  // ------------------------------------------------------------------

  const ICON = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>',
    logout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4"/></svg>',
    rings: '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26"/><circle cx="28" cy="28" r="18"/><circle cx="28" cy="28" r="10"/><circle class="hit" cx="28" cy="28" r="4"/></svg>',
    timer: '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="30" r="20"/><path d="M28 18v12l8 5M22 6h12M28 6v4"/></svg>',
    bracket: '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M6 10h12v12H6M6 34h12v12H6M18 16h8v24h-8M26 28h10M36 22h14v12H36"/></svg>',
    offline: '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M8 22a30 30 0 0 1 40 0M15 30a20 20 0 0 1 26 0M22 38a10 10 0 0 1 12 0"/><circle class="hit" cx="28" cy="45" r="3"/><path d="M10 10l36 36"/></svg>',
    terminal: '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="8" y="12" width="40" height="32" rx="4"/><path d="M8 20h40M16 30l5 4-5 4M26 38h12"/></svg>'
  };
  const STAGE_BOARD = `<svg class="stage-board" viewBox="-104 -104 208 208" aria-hidden="true"><path d="M-8.60 -54.32A55 55 0 0 1 8.60 -54.32L1.25 -7.90A8 8 0 0 0 -1.25 -7.90Z" fill="#1b1916"/><path d="M-9.70 -61.24A62 62 0 0 1 9.70 -61.24L8.60 -54.32A55 55 0 0 0 -8.60 -54.32Z" fill="rgba(200,53,46,.42)"/><path d="M-14.08 -88.89A90 90 0 0 1 14.08 -88.89L9.70 -61.24A62 62 0 0 0 -9.70 -61.24Z" fill="#1b1916"/><path d="M-15.64 -98.77A100 100 0 0 1 15.64 -98.77L14.08 -88.89A90 90 0 0 0 -14.08 -88.89Z" fill="rgba(200,53,46,.42)"/><path d="M8.60 -54.32A55 55 0 0 1 24.97 -49.01L3.63 -7.13A8 8 0 0 0 1.25 -7.90Z" fill="#24211d"/><path d="M9.70 -61.24A62 62 0 0 1 28.15 -55.24L24.97 -49.01A55 55 0 0 0 8.60 -54.32Z" fill="rgba(34,166,93,.45)"/><path d="M14.08 -88.89A90 90 0 0 1 40.86 -80.19L28.15 -55.24A62 62 0 0 0 9.70 -61.24Z" fill="#24211d"/><path d="M15.64 -98.77A100 100 0 0 1 45.40 -89.10L40.86 -80.19A90 90 0 0 0 14.08 -88.89Z" fill="rgba(34,166,93,.45)"/><path d="M24.97 -49.01A55 55 0 0 1 38.89 -38.89L5.66 -5.66A8 8 0 0 0 3.63 -7.13Z" fill="#1b1916"/><path d="M28.15 -55.24A62 62 0 0 1 43.84 -43.84L38.89 -38.89A55 55 0 0 0 24.97 -49.01Z" fill="rgba(200,53,46,.42)"/><path d="M40.86 -80.19A90 90 0 0 1 63.64 -63.64L43.84 -43.84A62 62 0 0 0 28.15 -55.24Z" fill="#1b1916"/><path d="M45.40 -89.10A100 100 0 0 1 70.71 -70.71L63.64 -63.64A90 90 0 0 0 40.86 -80.19Z" fill="rgba(200,53,46,.42)"/><path d="M38.89 -38.89A55 55 0 0 1 49.01 -24.97L7.13 -3.63A8 8 0 0 0 5.66 -5.66Z" fill="#24211d"/><path d="M43.84 -43.84A62 62 0 0 1 55.24 -28.15L49.01 -24.97A55 55 0 0 0 38.89 -38.89Z" fill="rgba(34,166,93,.45)"/><path d="M63.64 -63.64A90 90 0 0 1 80.19 -40.86L55.24 -28.15A62 62 0 0 0 43.84 -43.84Z" fill="#24211d"/><path d="M70.71 -70.71A100 100 0 0 1 89.10 -45.40L80.19 -40.86A90 90 0 0 0 63.64 -63.64Z" fill="rgba(34,166,93,.45)"/><path d="M49.01 -24.97A55 55 0 0 1 54.32 -8.60L7.90 -1.25A8 8 0 0 0 7.13 -3.63Z" fill="#1b1916"/><path d="M55.24 -28.15A62 62 0 0 1 61.24 -9.70L54.32 -8.60A55 55 0 0 0 49.01 -24.97Z" fill="rgba(200,53,46,.42)"/><path d="M80.19 -40.86A90 90 0 0 1 88.89 -14.08L61.24 -9.70A62 62 0 0 0 55.24 -28.15Z" fill="#1b1916"/><path d="M89.10 -45.40A100 100 0 0 1 98.77 -15.64L88.89 -14.08A90 90 0 0 0 80.19 -40.86Z" fill="rgba(200,53,46,.42)"/><path d="M54.32 -8.60A55 55 0 0 1 54.32 8.60L7.90 1.25A8 8 0 0 0 7.90 -1.25Z" fill="#24211d"/><path d="M61.24 -9.70A62 62 0 0 1 61.24 9.70L54.32 8.60A55 55 0 0 0 54.32 -8.60Z" fill="rgba(34,166,93,.45)"/><path d="M88.89 -14.08A90 90 0 0 1 88.89 14.08L61.24 9.70A62 62 0 0 0 61.24 -9.70Z" fill="#24211d"/><path d="M98.77 -15.64A100 100 0 0 1 98.77 15.64L88.89 14.08A90 90 0 0 0 88.89 -14.08Z" fill="rgba(34,166,93,.45)"/><path d="M54.32 8.60A55 55 0 0 1 49.01 24.97L7.13 3.63A8 8 0 0 0 7.90 1.25Z" fill="#1b1916"/><path d="M61.24 9.70A62 62 0 0 1 55.24 28.15L49.01 24.97A55 55 0 0 0 54.32 8.60Z" fill="rgba(200,53,46,.42)"/><path d="M88.89 14.08A90 90 0 0 1 80.19 40.86L55.24 28.15A62 62 0 0 0 61.24 9.70Z" fill="#1b1916"/><path d="M98.77 15.64A100 100 0 0 1 89.10 45.40L80.19 40.86A90 90 0 0 0 88.89 14.08Z" fill="rgba(200,53,46,.42)"/><path d="M49.01 24.97A55 55 0 0 1 38.89 38.89L5.66 5.66A8 8 0 0 0 7.13 3.63Z" fill="#24211d"/><path d="M55.24 28.15A62 62 0 0 1 43.84 43.84L38.89 38.89A55 55 0 0 0 49.01 24.97Z" fill="rgba(34,166,93,.45)"/><path d="M80.19 40.86A90 90 0 0 1 63.64 63.64L43.84 43.84A62 62 0 0 0 55.24 28.15Z" fill="#24211d"/><path d="M89.10 45.40A100 100 0 0 1 70.71 70.71L63.64 63.64A90 90 0 0 0 80.19 40.86Z" fill="rgba(34,166,93,.45)"/><path d="M38.89 38.89A55 55 0 0 1 24.97 49.01L3.63 7.13A8 8 0 0 0 5.66 5.66Z" fill="#1b1916"/><path d="M43.84 43.84A62 62 0 0 1 28.15 55.24L24.97 49.01A55 55 0 0 0 38.89 38.89Z" fill="rgba(200,53,46,.42)"/><path d="M63.64 63.64A90 90 0 0 1 40.86 80.19L28.15 55.24A62 62 0 0 0 43.84 43.84Z" fill="#1b1916"/><path d="M70.71 70.71A100 100 0 0 1 45.40 89.10L40.86 80.19A90 90 0 0 0 63.64 63.64Z" fill="rgba(200,53,46,.42)"/><path d="M24.97 49.01A55 55 0 0 1 8.60 54.32L1.25 7.90A8 8 0 0 0 3.63 7.13Z" fill="#24211d"/><path d="M28.15 55.24A62 62 0 0 1 9.70 61.24L8.60 54.32A55 55 0 0 0 24.97 49.01Z" fill="rgba(34,166,93,.45)"/><path d="M40.86 80.19A90 90 0 0 1 14.08 88.89L9.70 61.24A62 62 0 0 0 28.15 55.24Z" fill="#24211d"/><path d="M45.40 89.10A100 100 0 0 1 15.64 98.77L14.08 88.89A90 90 0 0 0 40.86 80.19Z" fill="rgba(34,166,93,.45)"/><path d="M8.60 54.32A55 55 0 0 1 -8.60 54.32L-1.25 7.90A8 8 0 0 0 1.25 7.90Z" fill="#1b1916"/><path d="M9.70 61.24A62 62 0 0 1 -9.70 61.24L-8.60 54.32A55 55 0 0 0 8.60 54.32Z" fill="rgba(200,53,46,.42)"/><path d="M14.08 88.89A90 90 0 0 1 -14.08 88.89L-9.70 61.24A62 62 0 0 0 9.70 61.24Z" fill="#1b1916"/><path d="M15.64 98.77A100 100 0 0 1 -15.64 98.77L-14.08 88.89A90 90 0 0 0 14.08 88.89Z" fill="rgba(200,53,46,.42)"/><path d="M-8.60 54.32A55 55 0 0 1 -24.97 49.01L-3.63 7.13A8 8 0 0 0 -1.25 7.90Z" fill="#24211d"/><path d="M-9.70 61.24A62 62 0 0 1 -28.15 55.24L-24.97 49.01A55 55 0 0 0 -8.60 54.32Z" fill="rgba(34,166,93,.45)"/><path d="M-14.08 88.89A90 90 0 0 1 -40.86 80.19L-28.15 55.24A62 62 0 0 0 -9.70 61.24Z" fill="#24211d"/><path d="M-15.64 98.77A100 100 0 0 1 -45.40 89.10L-40.86 80.19A90 90 0 0 0 -14.08 88.89Z" fill="rgba(34,166,93,.45)"/><path d="M-24.97 49.01A55 55 0 0 1 -38.89 38.89L-5.66 5.66A8 8 0 0 0 -3.63 7.13Z" fill="#1b1916"/><path d="M-28.15 55.24A62 62 0 0 1 -43.84 43.84L-38.89 38.89A55 55 0 0 0 -24.97 49.01Z" fill="rgba(200,53,46,.42)"/><path d="M-40.86 80.19A90 90 0 0 1 -63.64 63.64L-43.84 43.84A62 62 0 0 0 -28.15 55.24Z" fill="#1b1916"/><path d="M-45.40 89.10A100 100 0 0 1 -70.71 70.71L-63.64 63.64A90 90 0 0 0 -40.86 80.19Z" fill="rgba(200,53,46,.42)"/><path d="M-38.89 38.89A55 55 0 0 1 -49.01 24.97L-7.13 3.63A8 8 0 0 0 -5.66 5.66Z" fill="#24211d"/><path d="M-43.84 43.84A62 62 0 0 1 -55.24 28.15L-49.01 24.97A55 55 0 0 0 -38.89 38.89Z" fill="rgba(34,166,93,.45)"/><path d="M-63.64 63.64A90 90 0 0 1 -80.19 40.86L-55.24 28.15A62 62 0 0 0 -43.84 43.84Z" fill="#24211d"/><path d="M-70.71 70.71A100 100 0 0 1 -89.10 45.40L-80.19 40.86A90 90 0 0 0 -63.64 63.64Z" fill="rgba(34,166,93,.45)"/><path d="M-49.01 24.97A55 55 0 0 1 -54.32 8.60L-7.90 1.25A8 8 0 0 0 -7.13 3.63Z" fill="#1b1916"/><path d="M-55.24 28.15A62 62 0 0 1 -61.24 9.70L-54.32 8.60A55 55 0 0 0 -49.01 24.97Z" fill="rgba(200,53,46,.42)"/><path d="M-80.19 40.86A90 90 0 0 1 -88.89 14.08L-61.24 9.70A62 62 0 0 0 -55.24 28.15Z" fill="#1b1916"/><path d="M-89.10 45.40A100 100 0 0 1 -98.77 15.64L-88.89 14.08A90 90 0 0 0 -80.19 40.86Z" fill="rgba(200,53,46,.42)"/><path d="M-54.32 8.60A55 55 0 0 1 -54.32 -8.60L-7.90 -1.25A8 8 0 0 0 -7.90 1.25Z" fill="#24211d"/><path d="M-61.24 9.70A62 62 0 0 1 -61.24 -9.70L-54.32 -8.60A55 55 0 0 0 -54.32 8.60Z" fill="rgba(34,166,93,.45)"/><path d="M-88.89 14.08A90 90 0 0 1 -88.89 -14.08L-61.24 -9.70A62 62 0 0 0 -61.24 9.70Z" fill="#24211d"/><path d="M-98.77 15.64A100 100 0 0 1 -98.77 -15.64L-88.89 -14.08A90 90 0 0 0 -88.89 14.08Z" fill="rgba(34,166,93,.45)"/><path d="M-54.32 -8.60A55 55 0 0 1 -49.01 -24.97L-7.13 -3.63A8 8 0 0 0 -7.90 -1.25Z" fill="#1b1916"/><path d="M-61.24 -9.70A62 62 0 0 1 -55.24 -28.15L-49.01 -24.97A55 55 0 0 0 -54.32 -8.60Z" fill="rgba(200,53,46,.42)"/><path d="M-88.89 -14.08A90 90 0 0 1 -80.19 -40.86L-55.24 -28.15A62 62 0 0 0 -61.24 -9.70Z" fill="#1b1916"/><path d="M-98.77 -15.64A100 100 0 0 1 -89.10 -45.40L-80.19 -40.86A90 90 0 0 0 -88.89 -14.08Z" fill="rgba(200,53,46,.42)"/><path d="M-49.01 -24.97A55 55 0 0 1 -38.89 -38.89L-5.66 -5.66A8 8 0 0 0 -7.13 -3.63Z" fill="#24211d"/><path d="M-55.24 -28.15A62 62 0 0 1 -43.84 -43.84L-38.89 -38.89A55 55 0 0 0 -49.01 -24.97Z" fill="rgba(34,166,93,.45)"/><path d="M-80.19 -40.86A90 90 0 0 1 -63.64 -63.64L-43.84 -43.84A62 62 0 0 0 -55.24 -28.15Z" fill="#24211d"/><path d="M-89.10 -45.40A100 100 0 0 1 -70.71 -70.71L-63.64 -63.64A90 90 0 0 0 -80.19 -40.86Z" fill="rgba(34,166,93,.45)"/><path d="M-38.89 -38.89A55 55 0 0 1 -24.97 -49.01L-3.63 -7.13A8 8 0 0 0 -5.66 -5.66Z" fill="#1b1916"/><path d="M-43.84 -43.84A62 62 0 0 1 -28.15 -55.24L-24.97 -49.01A55 55 0 0 0 -38.89 -38.89Z" fill="rgba(200,53,46,.42)"/><path d="M-63.64 -63.64A90 90 0 0 1 -40.86 -80.19L-28.15 -55.24A62 62 0 0 0 -43.84 -43.84Z" fill="#1b1916"/><path d="M-70.71 -70.71A100 100 0 0 1 -45.40 -89.10L-40.86 -80.19A90 90 0 0 0 -63.64 -63.64Z" fill="rgba(200,53,46,.42)"/><path d="M-24.97 -49.01A55 55 0 0 1 -8.60 -54.32L-1.25 -7.90A8 8 0 0 0 -3.63 -7.13Z" fill="#24211d"/><path d="M-28.15 -55.24A62 62 0 0 1 -9.70 -61.24L-8.60 -54.32A55 55 0 0 0 -24.97 -49.01Z" fill="rgba(34,166,93,.45)"/><path d="M-40.86 -80.19A90 90 0 0 1 -14.08 -88.89L-9.70 -61.24A62 62 0 0 0 -28.15 -55.24Z" fill="#24211d"/><path d="M-45.40 -89.10A100 100 0 0 1 -15.64 -98.77L-14.08 -88.89A90 90 0 0 0 -40.86 -80.19Z" fill="rgba(34,166,93,.45)"/><circle r="8" fill="rgba(34,166,93,.5)"/><circle r="3.6" fill="rgba(200,53,46,.55)"/><circle r="100" fill="none" stroke="rgba(255,236,200,.10)" stroke-width=".6"/></svg>`;

  // ------------------------------------------------------------------
  // Texte
  // ------------------------------------------------------------------

  const ERRORS = {
    wrong: 'Die PIN stimmt nicht.',
    locked: 'Zu viele Fehlversuche. Das Profil ist 15 Minuten gesperrt.',
    unknown: 'Dieses Profil gibt es nicht.',
    name_taken: 'Diesen Namen gibt es schon. Melde dich an oder wähle einen anderen.',
    name_invalid: 'Der Name braucht 2 bis 24 Zeichen.',
    pin_invalid: 'Die PIN muss aus genau 4 Ziffern bestehen.',
    locked_match: 'Tippschluss erreicht: Für dieses Spiel kann nicht mehr getippt werden.',
    match_not_ready: 'Für dieses Spiel fehlen noch Paarung oder Beginn.',
    match_unknown: 'Dieses Spiel gibt es nicht mehr.',
    sets_invalid: 'Dieses Satzergebnis ist nicht möglich.',
    pick_invalid: 'Ungültiger Tipp.',
    not_admin: 'Dafür brauchst du Admin-Rechte.',
    next_match_played: 'Das Folgespiel hat schon ein Ergebnis. Lösche zuerst das Ergebnis dort.',
    round_unknown: 'Diese Runde gibt es nicht.',
    import_format: 'Der Import muss eine JSON-Liste sein.',
    self_delete: 'Du kannst dein eigenes Profil nicht löschen.',
    bonus_locked: 'Tippschluss: Die Sondertipps sind seit WM-Beginn gesperrt.',
    bonus_invalid: 'Diese Antwort ist nicht möglich.',
    bonus_unknown: 'Diese Frage gibt es nicht.',
    team_code: 'Dieser Code stimmt nicht.'
  };
  const isNetwork = (e) => !e?.code && /fetch|network|load failed|netzwerk/i.test(e?.message || '');
  const errText = (e) => {
    if (e?.code === 'result_invalid') return `Ergebnis ungültig: Eine Seite braucht genau ${e.data.first_to} Sätze, die andere weniger.`;
    if (isNetwork(e)) return 'Keine Verbindung.';
    return ERRORS[e?.code] || e?.message || 'Unbekannter Fehler.';
  };
  // Alte Protokolltexte der Automatik nutzen noch „Anstoß“.
  const darts = (s) => String(s ?? '').replace(/Anstoß/g, 'Beginn').replace(/Anpfiff/g, 'Spielbeginn');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // ------------------------------------------------------------------
  // Zustand
  // ------------------------------------------------------------------

  const state = {
    session: readSession(),
    teamCode: readCode(),
    codeError: null,       // 'changed', wenn ein gespeicherter Code nicht mehr gilt
    rounds: {},
    matches: [],
    countries: {},         // Spielername (normalisiert) → Flaggen-Code, aus data/wm.json
    expected: {},          // "runde-pos" → voraussichtlicher Matchbeginn (sport1), nur zur Anzeige
    bonus: null,           // Sondertipps: { deadline, locked, questions, tips }
    myBonus: {},           // question_id → { answer, correct, points }
    bonusOpen: null,       // Frage, deren Spielerauswahl gerade offen ist
    bonusSearch: '',
    myTips: {},
    publicTips: [],
    board: [],
    players: [],
    loaded: false,
    loadError: null,
    filter: 'alle',
    filterIds: null,       // „Ohne Tipp“: Karten bleiben bis zum nächsten Laden stehen
    lockedErr: {},         // Karten mit abgelehntem Tipp (Tippschluss)
    savePhase: {},         // id -> 'saving' | 'saved'
    resultOpen: {},        // vom Nutzer auf- oder zugeklappte Ergebnisse
    resultMode: 'tage',    // „Ergebnisse“: 'tage' (Spieltage) oder 'baum' (Turnierbaum)
    bracketPlayer: null,   // Spieler, dessen Weg im Baum hervorgehoben ist
    bracketView: null,     // Ausschnitt der Baum-Karte { s, x, y }, bleibt beim Nachladen erhalten
    resultDay: null,       // gewählte Seite unter „Ergebnisse“ (Tag); null = neuester Tag (ganz links)
    dayAnim: null,         // 'prev' | 'next': Richtung des letzten Seitenwechsels
    adminDay: null,
    authMode: 'login',
    hit: null,             // Button, der beim nächsten Rendern der Karte „einschlägt“
    enter: false,          // true nur beim Betreten eines Screens (Auftritts-Animationen)
    renderedOnce: false
  };

  function readSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; } catch { return null; }
  }
  function writeSession(s) {
    state.session = s;
    try { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); } catch { /* privat */ }
  }
  function readCode() {
    try { return localStorage.getItem(CODE_KEY) || ''; } catch { return ''; }
  }
  function writeCode(c) {
    state.teamCode = c || '';
    try { c ? localStorage.setItem(CODE_KEY, c) : localStorage.removeItem(CODE_KEY); } catch { /* privat */ }
  }
  // Gespeicherter Code gilt nicht mehr (z. B. vom Admin geändert): zurück zur Code-Eingabe.
  function forgetCode() {
    writeCode('');
    state.codeError = 'changed';
    state.loaded = false;
    state.loadError = null;
    state.players = []; state.board = []; state.publicTips = [];
  }
  const lastName = {
    get() { try { return localStorage.getItem(LASTNAME_KEY) || ''; } catch { return ''; } },
    set(v) { try { localStorage.setItem(LASTNAME_KEY, v); } catch { /* privat */ } }
  };

  // ------------------------------------------------------------------
  // Backend
  // ------------------------------------------------------------------

  const configured = !!(CFG.supabaseUrl && CFG.supabaseKey && !CFG.supabaseUrl.includes('DEIN-PROJEKT'));
  const db = configured && window.supabase ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey) : null;

  async function rpc(fn, args = {}) {
    const { data, error } = await db.rpc(fn, args);
    if (error) {
      const e = new Error(error.message);
      if (error.message === 'team_code') e.code = 'team_code';
      throw e;
    }
    if (data && data.ok === false) {
      const e = new Error(data.error); e.code = data.error; e.data = data;
      if (['wrong', 'unknown'].includes(e.code) && fn !== 'login' && fn !== 'register_player' && state.session) {
        writeSession(null);
        toast('Bitte melde dich neu an.', true);
        setTimeout(route, 0);
      }
      throw e;
    }
    return data;
  }
  // Funktionen, die Zeilen liefern, kappt Supabase bei max_rows (Standard 1000).
  // get_public_tips liegt seit dem 23.12. darüber, dann fehlten die Tipps der
  // Spiele mit den höchsten IDs. Deshalb seitenweise holen, bis nichts mehr kommt.
  // Sortiert nach match_id und player_id, damit sich die Seiten nicht überschneiden.
  async function rpcAll(fn, args = {}) {
    const PAGE = 1000;
    const out = [];
    for (let from = 0, n = 0; n < 100; n++) {
      const { data, error } = await db.rpc(fn, args)
        .order('match_id', { ascending: true }).order('player_id', { ascending: true })
        .range(from, from + PAGE - 1);
      if (error) {
        const e = new Error(error.message);
        if (error.message === 'team_code') e.code = 'team_code';
        throw e;
      }
      const rows = Array.isArray(data) ? data : [];
      if (!rows.length) break;
      out.push(...rows);
      from += rows.length;
    }
    return out;
  }
  const auth = () => ({ p_player: state.session.id, p_pin: state.session.pin });
  const team = () => ({ p_code: state.teamCode });

  function enrich(m) {
    const r = state.rounds[m.round_id] || { name: `Runde ${m.round_id}`, best_of: 5, multiplier: 1 };
    const start = m.starts_at ? new Date(m.starts_at) : null;
    const ft = (r.best_of + 1) / 2;
    const finished = m.sets1 != null && m.sets2 != null;
    const ca = state.expected[`${m.round_id}-${m.pos}`] || null;
    return {
      ...m, round: r, start, ft, finished,
      // Voraussichtlicher Beginn zur Anzeige; nur wenn er nach dem Tippschluss liegt.
      ca: ca && start && ca.getTime() > start.getTime() ? ca : null,
      started: !!start && start.getTime() <= Date.now(),
      // Tippbar, sobald beide Spieler feststehen; die Beginnzeit kann nachkommen.
      ready: !!(m.player1 && m.player2),
      winner: finished ? (m.sets1 === ft ? 1 : 2) : null
    };
  }

  // Nationalitäten stehen in data/wm.json („spieler“), gepflegt von der Automatik.
  // Fehlt die Datei oder ein Eintrag, gibt es einfach keine Flagge.
  const normName = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  // Aus data/wm.json: Flaggen („spieler“) und der voraussichtliche Matchbeginn („ca“).
  // Der Tippschluss bleibt starts_at aus der Datenbank (ab Achtelfinale 30.12. pro Spiel, siehe automation/aufgabe.md).
  async function loadFileData() {
    try {
      const res = await fetch('data/wm.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      const d = await res.json();
      const countries = Object.fromEntries(Object.entries(d.spieler || {})
        .filter(([, c]) => /^[a-z]{2}(-[a-z]{3})?$/.test(String(c)))
        .map(([n, c]) => [normName(n), c]));
      const expected = {};
      for (const m of d.matches || []) {
        const t = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(String(m.ca || ''));
        if (t) expected[`${m.round}-${m.pos}`] = new Date(`${t[1]}T${t[2]}:00+01:00`);
      }
      return { countries, expected };
    } catch { return null; }
  }
  function flag(name) {
    const c = name && state.countries[normName(name)];
    return c ? `<img class="flag" src="flags/${c}.svg" alt="" width="20" height="15" decoding="async">` : '';
  }

  async function loadAll() {
    const [r, m, board, pub, players, file, bonus] = await Promise.all([
      db.from('rounds').select('*'),
      db.from('matches').select('*'),
      rpc('leaderboard', team()),
      rpcAll('get_public_tips', team()),
      rpc('list_players', team()),
      loadFileData(),
      rpc('get_bonus', team()).catch(() => null)
    ]);
    if (file) { state.countries = file.countries; state.expected = file.expected; }
    state.bonus = bonus;
    if (r.error) throw new Error(r.error.message);
    if (m.error) throw new Error(m.error.message);
    state.rounds = Object.fromEntries(r.data.map((x) => [x.id, x]));
    state.matches = m.data.map(enrich).sort(byStart);
    state.board = board || [];
    state.publicTips = pub || [];
    state.players = players || [];
    if (state.session) {
      const t = await rpc('get_my_tips', auth());
      state.myTips = Object.fromEntries(t.tips.map((x) => [x.match_id, x]));
      if (state.bonus) {
        const b = await rpc('get_my_bonus', auth()).catch(() => null);
        state.myBonus = b ? Object.fromEntries(b.tips.map((x) => [x.question_id, x])) : {};
      }
    }
    state.loaded = true;
    state.loadError = null;
    state.lockedErr = {};
    if (state.filter === 'offen') state.filterIds = untippedIds();
  }

  // Mit Beginnzeit nach Zeit, ohne Beginnzeit dahinter nach Runde und Baumposition.
  function byStart(a, b) {
    const t = (m) => (m.start ? m.start.getTime() : Infinity);
    const c = (m) => (m.ca || m.start ? (m.ca || m.start).getTime() : Infinity);
    return t(a) - t(b) || c(a) - c(b) || a.round_id - b.round_id || a.pos - b.pos;
  }
  const refreshStatus = () => { state.matches = state.matches.map(enrich); };
  const openMatches = () => state.matches.filter((m) => m.ready && !m.started && !m.finished);
  const untippedIds = () => new Set(openMatches().filter((m) => !state.myTips[m.id]).map((m) => m.id));

  // ------------------------------------------------------------------
  // Formatierung
  // ------------------------------------------------------------------

  const fmtTime = new Intl.DateTimeFormat('de-DE', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const fmtDay = new Intl.DateTimeFormat('de-DE', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  const fmtDayLong = new Intl.DateTimeFormat('de-DE', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
  const fmtStamp = new Intl.DateTimeFormat('de-DE', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const dayKey = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(d); // YYYY-MM-DD

  function toLocalInput(d) {
    if (!d) return '';
    const p = Object.fromEntries(new Intl.DateTimeFormat('sv-SE', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(d).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  }

  // Tippschluss-Hinweis: > 24 Std keiner · bis 24 Std Text · < 3 Std Umriss · < 60 Min kräftig
  // Mit abweichendem voraussichtlichem Beginn steht die Uhrzeit des Tippschlusses dabei.
  function deadline(m) {
    if (!m.start) return '';
    const at = m.ca ? ` · ${fmtTime.format(m.start)}` : '';
    const min = (m.start.getTime() - Date.now()) / 60000;
    if (min > 24 * 60) return m.ca ? `<span class="deadline">Tippschluss ${fmtTime.format(m.start)}</span>` : '';
    if (min < 60) return `<span class="deadline now">${ICON.clock}Tippschluss in ${Math.max(1, Math.round(min))} Min${at}</span>`;
    const h = Math.round(min / 60);
    return min < 180
      ? `<span class="deadline soon">${ICON.clock}Tippschluss in ${h} Std${at}</span>`
      : `<span class="deadline">Tippschluss in ${h} Std${at}</span>`;
  }
  // Angezeigte Uhrzeit eines Spiels: voraussichtlicher Beginn („ca.“), sonst starts_at.
  const shownTime = (m) => (m.ca ? `ca. ${fmtTime.format(m.ca)}` : m.start ? fmtTime.format(m.start) : 'Beginn folgt');

  const PARTICLES = new Set(['van', 'von', 'de', 'den', 'der', 'da', 'di', 'du', 'le', 'la', 'mac', 'mc']);
  // „Michael van Gerwen“ → „van Gerwen“, „Dimitri Van den Bergh“ → „Van den Bergh“
  function shortName(full) {
    const w = String(full || '').trim().split(/\s+/);
    if (w.length < 2) return w[0] || 'offen';
    const i = w.findIndex((x, k) => k > 0 && PARTICLES.has(x.toLowerCase()));
    return i > 0 ? w.slice(i).join(' ') : w[w.length - 1];
  }
  const pName = (m, side) => (side === 1 ? m.player1 : m.player2) || 'offen';
  const tipLabel = (m, t) => {
    if (!t) return 'kein Tipp';
    const n = shortName(pName(m, t.pick));
    return t.loser_sets != null ? `${n} ${m.ft}:${t.loser_sets}` : n;
  };
  const ptsText = (p) => (p > 0 ? `+${p}` : String(p));

  // Gruppen im Tippen-Bereich: Spieltag, bei Spielen ohne Beginnzeit die Runde.
  const groupKey = (m) => (m.start ? dayKey(m.start) : `r${m.round_id}`);
  const groupLabel = (m) => (m.start ? fmtDay.format(m.start) : m.round.name);

  // Offener Platz einer Paarung: „Sieger Littler/Kist“ aus dem Vorrunden-Spiel.
  function slotLabel(m, side) {
    const name = side === 1 ? m.player1 : m.player2;
    if (name) return { text: name, open: false };
    const f = state.matches.find((x) => x.round_id === m.round_id - 1 && x.pos === 2 * m.pos - (side === 1 ? 1 : 0));
    if (f && f.player1 && f.player2) return { text: `Sieger ${shortName(f.player1)}/${shortName(f.player2)}`, open: true };
    return { text: 'steht noch nicht fest', open: true };
  }

  function groupByDay(list) {
    const groups = new Map();
    for (const m of list) {
      const k = m.start ? dayKey(m.start) : 'offen';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(m);
    }
    return groups;
  }

  // ------------------------------------------------------------------
  // Tippen
  // ------------------------------------------------------------------

  function matchCard(m) {
    const t = state.myTips[m.id];
    const err = state.lockedErr[m.id];
    const locked = !!err || m.started;
    const mult = m.round.multiplier || 1;
    const phase = state.savePhase[m.id];
    const winner = t ? pName(m, t.pick) : '';
    const cls = ['match', t && 'tipped', locked && 'locked'].filter(Boolean).join(' ');

    const side = (s) => `<button type="button" class="side${t && t.pick !== s ? ' other' : ''}" data-action="pick" data-id="${m.id}" data-pick="${s}" aria-pressed="${t?.pick === s}"${locked ? ' disabled' : ''}>${flag(s === 1 ? m.player1 : m.player2)}${esc(pName(m, s))}</button>`;

    let label;
    if (locked) label = t ? `Dein Tipp: <b>${esc(winner)}</b>` : 'Kein Tipp abgegeben';
    else label = t ? `Wie gewinnt <b>${esc(winner)}?</b>` : 'Erst Sieger wählen';

    const off = !t || locked;
    const scores = Array.from({ length: m.ft }, (_, l) => {
      const aria = t ? `${winner} gewinnt ${m.ft} zu ${l}` : `Erst Sieger wählen: ${m.ft} zu ${l}`;
      return `<button type="button" class="score" data-action="exact" data-id="${m.id}" data-l="${l}" aria-pressed="${t?.loser_sets === l}"${off ? ' aria-disabled="true" tabindex="-1"' : ''} aria-label="${esc(aria)}">${m.ft}:${l}</button>`;
    }).join('');
    const bonus = locked ? '' : `<span class="bonus"><span aria-hidden="true">exakt +${2 * mult}</span><span class="sr-only">Exaktes Ergebnis bringt ${2 * mult} Zusatzpunkte</span></span>`;
    const groupLabel = t ? `Exaktes Ergebnis für ${winner}` : 'Exaktes Ergebnis, erst Sieger wählen';

    const when = shownTime(m);
    const meta = `<div class="meta"><span class="time${m.start ? '' : ' tbd'}">${when}</span><span>${esc(m.round.name)}</span><span>Best of ${m.round.best_of}</span>${mult > 1 ? '<span class="badge x2">Punkte ×2</span>' : ''}${locked ? `<span class="deadline locked">${ICON.lock}Tippschluss</span>` : deadline(m)}</div>`;

    const errBlock = err ? `<div class="card-error" role="alert" tabindex="-1">${ICON.warn}<div><p>${esc(err)}</p><a href="#live">Tipps der anderen ansehen</a></div></div>` : '';

    return `<article class="${cls}" data-card="${m.id}" aria-label="${esc(`${pName(m, 1)} gegen ${pName(m, 2)}, ${shownTime(m)}${m.ca ? `, Tippschluss ${fmtTime.format(m.start)}` : ''}`)}">${meta}<div class="pick">${side(1)}<span class="vs">vs</span>${side(2)}</div><div class="exact" role="group" aria-label="${esc(groupLabel)}"><span class="label">${label}</span>${bonus}${scores}<span class="saving"${phase === 'saving' ? '' : ' hidden'}>speichert …</span><span class="saved"${phase === 'saved' ? '' : ' hidden'}>gespeichert</span></div>${errBlock}</article>`;
  }

  // Bezug der Statusleiste: der nächste Spieltag mit offenen Spielen.
  function nextDayInfo() {
    const open = openMatches();
    if (!open.length) return null;
    const key = groupKey(open[0]);
    const list = open.filter((m) => groupKey(m) === key);
    const tipped = list.filter((m) => state.myTips[m.id]).length;
    return { key, label: groupLabel(open[0]), list, tipped, left: list.length - tipped };
  }

  function statusbar(info) {
    const score = info.left > 0
      ? `<span class="sb-num">${info.left}</span><span class="sb-lbl">offen</span>`
      : '<span class="sb-done">alle getippt</span>';
    return `<div class="statusbar"><div class="status-row"><div class="sb-bug"><span class="status-day">${esc(info.label)}</span><span class="sb-score">${score}<span class="sr-only">, ${info.tipped} von ${info.list.length} getippt</span></span></div><div class="chips" role="group" aria-label="Filter"><button type="button" class="chip" data-action="filter" data-f="alle" aria-pressed="${state.filter === 'alle'}">Alle</button><button type="button" class="chip" data-action="filter" data-f="offen" aria-pressed="${state.filter === 'offen'}">Ohne Tipp</button></div></div><div class="progress" aria-hidden="true">${info.list.map((m) => `<i class="${state.myTips[m.id] ? 'on' : ''}"></i>`).join('')}</div></div>`;
  }

  function dayStatus(key) {
    const list = openMatches().filter((m) => groupKey(m) === key);
    const left = list.filter((m) => !state.myTips[m.id]).length;
    return left > 0 ? `<span class="day-status"><b>${left}</b> offen</span>` : '<span class="day-status done">alle getippt</span>';
  }

  // Kommende Paarungen, bei denen noch ein Spieler fehlt: sichtbar, aber nicht tippbar.
  function upcomingCard(m) {
    const a = slotLabel(m, 1), b = slotLabel(m, 2);
    const slot = (x) => `<span class="slot${x.open ? ' tbd' : ''}">${x.open ? '' : flag(x.text)}${esc(x.text)}</span>`;
    const when = m.start ? `${fmtDay.format(m.start)}, ${shownTime(m)}` : 'Beginn folgt';
    return `<article class="match upcoming" aria-label="${esc(`${a.text} gegen ${b.text}, ${when}`)}"><div class="meta"><span>${esc(when)}</span><span>Best of ${m.round.best_of}</span></div><div class="pick">${slot(a)}<span class="vs">vs</span>${slot(b)}</div></article>`;
  }

  function upcomingSection() {
    const list = state.matches.filter((m) => !m.ready && !m.finished)
      .sort((a, b) => a.round_id - b.round_id || a.pos - b.pos);
    if (!list.length) return '';
    let html = '<section class="upcoming-sec" aria-labelledby="upcomingH"><h2 class="day" id="upcomingH"><span>Kommende Paarungen</span></h2>'
      + '<p class="sub">Tippbar, sobald beide Spieler feststehen.</p>';
    const byRound = new Map();
    for (const m of list) {
      if (!byRound.has(m.round_id)) byRound.set(m.round_id, []);
      byRound.get(m.round_id).push(m);
    }
    for (const ms of byRound.values()) {
      html += `<h3 class="round-h">${esc(ms[0].round.name)}</h3><div class="stack">${ms.map(upcomingCard).join('')}</div>`;
    }
    return html + '</section>';
  }

  function renderTippen() {
    const h1 = '<h1 class="sr-only">Tippen</h1>';
    if (!state.matches.length) {
      view.innerHTML = `${h1}<div class="empty">${ICON.bracket}<h2>Noch keine Spiele</h2><p>Sobald die Auslosung feststeht, erscheinen die Paarungen hier. Die Uhrzeiten kommen nach und nach dazu.</p></div>`;
      return;
    }
    const info = nextDayInfo();
    const extra = state.matches.filter((m) => state.lockedErr[m.id] && !(m.ready && !m.started && !m.finished));
    if (!info && !extra.length) {
      view.innerHTML = `${h1}${bonusTeaser()}<div class="empty">${ICON.timer}<h2>Gerade nichts zu tippen</h2><p>Im Moment ist kein Spiel offen.</p><a class="btn" href="#ergebnisse">Zu den Ergebnissen</a></div>${upcomingSection()}`;
      return;
    }
    let base = openMatches();
    if (state.filter === 'offen') {
      if (!state.filterIds) state.filterIds = untippedIds();
      base = base.filter((m) => state.filterIds.has(m.id));
    }
    const shown = [...base, ...extra].sort(byStart);

    let html = h1 + bonusTeaser() + (info ? statusbar(info) : '');
    if (!shown.length) {
      html += `<div class="empty">${ICON.rings}<h2>Alles getippt</h2><p>Du hast auf alle offenen Spiele getippt. Ändern geht bis zum Spielbeginn.</p><button type="button" class="btn" data-action="filter" data-f="alle">Alle anzeigen</button></div>`;
    } else {
      const groups = new Map();
      for (const m of shown) {
        const k = groupKey(m);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(m);
      }
      for (const [key, list] of groups) {
        const label = esc(list[0].start ? fmtDay.format(list[0].start) : `${list[0].round.name} · Beginn folgt`);
        html += info && key === info.key
          ? `<h2 class="sr-only"><span>${label}</span></h2>`
          : `<h2 class="day" data-day="${key}"><span>${label}</span>${dayStatus(key)}</h2>`;
        html += `<div class="stack">${list.map(matchCard).join('')}</div>`;
      }
    }
    view.innerHTML = html + upcomingSection();
  }

  // Nach dem Tippen: Karte, Statusleiste und Tagesstatus mitziehen, Fokus halten.
  function rerenderCard(id, focus) {
    const m = state.matches.find((x) => x.id === id);
    const el = view.querySelector(`[data-card="${id}"]`);
    if (!m || !el) return;
    const active = el.contains(document.activeElement) ? document.activeElement : null;
    const key = focus || (active && active.dataset.action
      ? `[data-action="${active.dataset.action}"]${active.dataset.pick ? `[data-pick="${active.dataset.pick}"]` : ''}${active.dataset.l ? `[data-l="${active.dataset.l}"]` : ''}`
      : null);
    el.outerHTML = matchCard(m);
    const fresh = view.querySelector(`[data-card="${id}"]`);
    if (key && fresh) fresh.querySelector(key)?.focus({ preventScroll: true });
    if (fresh && state.hit?.id === id) {
      const btn = fresh.querySelector(state.hit.sel);
      if (btn?.getAttribute('aria-pressed') === 'true') {
        btn.classList.add('hit');
        btn.addEventListener('animationend', () => btn.classList.remove('hit'), { once: true });
      }
      state.hit = null;
    }

    const info = nextDayInfo();
    const bar = view.querySelector('.statusbar');
    if (bar && info) { bar.outerHTML = statusbar(info); syncSticky(); }
    for (const h of view.querySelectorAll('h2.day[data-day]')) {
      h.querySelector('.day-status')?.remove();
      h.insertAdjacentHTML('beforeend', dayStatus(h.dataset.day));
    }
  }

  // Nur den Speicherstatus umschalten, ohne die Karte neu zu zeichnen
  // (sonst bricht der „Einschlag“ ab und der Fokus springt).
  function setPhase(id) {
    const card = view.querySelector(`[data-card="${id}"]`);
    if (!card) return;
    const phase = state.savePhase[id];
    card.querySelector('.saving')?.toggleAttribute('hidden', phase !== 'saving');
    card.querySelector('.saved')?.toggleAttribute('hidden', phase !== 'saved');
  }

  const savedTimers = {};
  async function saveTip(id, pick, loserSets) {
    const m = state.matches.find((x) => x.id === id);
    if (!m) return;
    const before = state.myTips[id] ? { ...state.myTips[id] } : null;
    if (pick == null) delete state.myTips[id];
    else state.myTips[id] = { ...(before || {}), match_id: id, pick, loser_sets: loserSets };
    clearTimeout(savedTimers[id]);
    state.savePhase[id] = 'saving';
    rerenderCard(id);
    try {
      await rpc('save_tip', { ...auth(), p_match: id, p_pick: pick, p_loser_sets: loserSets });
      if (pick == null) {
        delete state.savePhase[id];
        setPhase(id);
        const label = tipLabel(m, before);
        // Der Toast ist selbst eine Live-Region; keine zweite Ansage.
        toast(`Tipp ${label} entfernt`, false, { label: 'Rückgängig', fn: () => saveTip(id, before.pick, before.loser_sets ?? null) });
      } else {
        state.savePhase[id] = 'saved';
        setPhase(id);
        announce(`${tipLabel(m, state.myTips[id])} gespeichert`);
        savedTimers[id] = setTimeout(() => { delete state.savePhase[id]; setPhase(id); }, 1200);
      }
    } catch (e) {
      delete state.savePhase[id];
      if (before) state.myTips[id] = before; else delete state.myTips[id];
      if (e.code === 'locked_match') {
        state.lockedErr[id] = before
          ? `Zu spät, das Spiel hat begonnen. Deine Änderung wurde nicht gespeichert, es bleibt bei ${tipLabel(m, before)}.`
          : 'Zu spät, das Spiel hat begonnen. Dein Tipp wurde nicht gespeichert.';
        rerenderCard(id, '.card-error');
        return;
      }
      rerenderCard(id);
      const what = pick == null ? `Tipp ${tipLabel(m, before)} nicht entfernt.` : `Tipp auf ${shortName(pName(m, pick))} nicht gespeichert.`;
      toast(isNetwork(e) ? `Keine Verbindung. ${what}` : `${errText(e)} ${what}`, true,
        { label: 'Erneut versuchen', fn: () => saveTip(id, pick, loserSets) });
    }
  }

  function nudge(id) {
    const el = view.querySelector(`[data-card="${id}"]`);
    if (!el) return;
    el.classList.remove('nudge');
    void el.offsetWidth;
    el.classList.add('nudge');
    setTimeout(() => el.classList.remove('nudge'), 600);
  }

  // ------------------------------------------------------------------
  // Ergebnisse
  // ------------------------------------------------------------------

  function resultBlock(m, tips, isOpen, reveal) {
    const mine = tips.find((t) => t.player_id === state.session?.id);
    const mult = m.round.multiplier || 1;
    const cls = (s) => (m.finished ? (m.winner === s ? ' win' : ' lose') : '');
    const sets = m.finished
      ? `<span class="sets"><span aria-hidden="true">${m.sets1}:${m.sets2}</span><span class="sr-only">${m.sets1} zu ${m.sets2} Sätze</span></span>`
      : '<span class="sets open"><span aria-hidden="true">–:–</span><span class="sr-only">noch kein Ergebnis</span></span>';

    let calc = ''; let big = '';
    if (m.finished && mine) {
      if (mine.exact) {
        calc = mult > 1 ? '(1 + 2) × 2' : '1 Sieger + 2 exakt';
        big = `<span class="pts big exact"><span class="v">${ptsText(mine.points)}</span><span class="w">exakt${mult > 1 ? ' ×2' : ''}</span></span>`;
      } else if (mine.hit) {
        calc = mult > 1 ? '1 Sieger × 2' : '1 Sieger';
        big = `<span class="pts big plus"><span class="v">${ptsText(mine.points)}</span><span class="w">Treffer${mult > 1 ? ' ×2' : ''}</span></span>`;
      } else {
        calc = 'falscher Sieger';
        big = '<span class="pts big"><span class="v">0</span><span class="w">daneben</span></span>';
      }
    } else if (m.finished) {
      calc = 'nicht getippt';
    }

    // Tippliste: nach Punkten, dann alphabetisch; wer nicht getippt hat, am Ende.
    const rows = [...tips].sort((a, b) => (m.finished ? (b.points - a.points) : 0) || a.name.localeCompare(b.name, 'de'));
    const tipped = new Set(tips.map((t) => t.player_id));
    const missing = state.players.filter((p) => !tipped.has(p.id)).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    // Der Tipp steht auf der Seite des getippten Spielers, das Ergebnis in derselben
    // Reihenfolge wie oben (links:rechts), damit man nicht umdenken muss.
    const mirrored = (t) => {
      const score = t.loser_sets == null ? '' : t.pick === 1 ? `${m.ft}:${t.loser_sets}` : `${t.loser_sets}:${m.ft}`;
      const side = (s) => (t.pick === s ? `<span class="w">${esc(shortName(pName(m, s)))}</span>` : '');
      return `<span class="t mirror"><span class="sr-only">${esc(tipLabel(m, t))}</span><span class="l" aria-hidden="true">${side(1)}</span><span class="c" aria-hidden="true">${score}</span><span class="r" aria-hidden="true">${side(2)}</span></span>`;
    };
    const li = (id, name, cell, pts) => `<li class="${id === state.session?.id ? 'me' : ''}"><span class="n">${esc(name)}</span>${cell}${pts}</li>`;
    const list = [
      ...rows.map((t) => li(t.player_id, t.name, mirrored(t),
        m.finished ? `<span class="pts ${t.exact ? 'exact' : t.points > 0 ? 'plus' : ''}">${ptsText(t.points)}</span>` : '')),
      ...missing.map((p) => li(p.id, p.name, '<span class="t">kein Tipp</span>', ''))
    ].join('');

    const short1 = shortName(pName(m, 1)); const short2 = shortName(pName(m, 2));
    const summaryLabel = m.finished
      ? `${short1} ${m.sets1}:${m.sets2} ${short2}, dein Tipp ${mine ? ptsText(mine.points) : 'fehlt'}`
      : `${short1} gegen ${short2}, ${isRunning(m) ? 'läuft' : 'folgt'}, dein Tipp ${tipLabel(m, mine)}`;

    return `<details class="result${reveal ? ' reveal' : ''}" data-result="${m.id}"${isOpen ? ' open' : ''}><summary aria-label="${esc(summaryLabel)}"><div class="meta">${m.start ? `<span class="time">${shownTime(m)}</span>` : ''}<span>${esc(m.round.name)}</span><span>Best of ${m.round.best_of}</span>${m.finished ? '' : isRunning(m) ? '<span class="badge live">läuft</span>' : '<span class="badge next">folgt</span>'}${mult > 1 ? '<span class="badge x2">×2<span class="sr-only"> Punkte doppelt</span></span>' : ''}</div><div class="scoreline"><span class="p${cls(1)}">${flag(m.player1)}${esc(pName(m, 1))}</span>${sets}<span class="p r${cls(2)}">${flag(m.player2)}${esc(pName(m, 2))}</span></div><div class="mytip"><span class="tip"><span class="k">Dein Tipp</span><b>${esc(tipLabel(m, mine))}</b>${calc ? `<span class="calc">${calc}</span>` : ''}</span>${big}${ICON.chev}</div></summary><ul class="tiplist">${list || '<li><span class="t">Noch keine Profile.</span></li>'}</ul></details>`;
  }

  // Tipps je Spiel aus den öffentlichen Tipps (erst ab Tippschluss sichtbar).
  function tipsByMatch() {
    const byMatch = new Map();
    for (const t of state.publicTips) {
      if (!byMatch.has(t.match_id)) byMatch.set(t.match_id, []);
      byMatch.get(t.match_id).push(t);
    }
    return byMatch;
  }
  // Voraussichtlicher Beginn („ca.“), sonst Tippschluss. Sessions haben denselben Tippschluss.
  const playTime = (m) => (m.ca || m.start)?.getTime() || 0;
  // Läuft vermutlich gerade (statt nur „Tippschluss vorbei, wartet in der Session“).
  const isRunning = (m) => !m.finished && playTime(m) <= Date.now();
  const liveMatches = () => state.matches.filter((m) => m.started && !m.finished)
    .sort((a, b) => playTime(a) - playTime(b) || a.round_id - b.round_id || a.pos - b.pos);

  // ------------------------------------------------------------------
  // Live: Tippschluss vorbei, Ergebnis steht noch aus
  // ------------------------------------------------------------------

  function renderLive() {
    const list = liveMatches();
    const title = '<h1 class="page">Live</h1>';
    if (!list.length) {
      const next = openMatches().find((m) => m.start);
      const when = next ? `<p>Nächster Tippschluss: <b>${esc(fmtDay.format(next.start))}, ${fmtTime.format(next.start)} Uhr</b></p>` : '';
      view.innerHTML = `${title}<div class="empty">${ICON.timer}<h2>Gerade läuft nichts</h2><p>Ab dem Tippschluss siehst du hier, wie alle getippt haben.</p>${when}<a class="btn" href="#${next ? 'tippen' : 'ergebnisse'}">${next ? 'Zum Tippen' : 'Zu den Ergebnissen'}</a></div>`;
      return;
    }
    const byMatch = tipsByMatch();
    // Aufgeklappt: das Spiel, das gerade dran ist (letztes mit erreichtem Beginn).
    const current = [...list].reverse().find(isRunning)?.id ?? list[0].id;
    let html = `${title}<p class="page-sub">Tipps sind gesperrt. Das Ergebnis folgt etwa eine Stunde nach Matchende unter „Ergebnisse“.</p>`;
    for (const [, ms] of groupByDay(list)) {
      html += `<h2 class="day"><span>${ms[0].start ? esc(fmtDay.format(ms[0].start)) : 'Ohne Termin'}</span></h2><div class="stack">`;
      html += ms.map((m) => resultBlock(m, byMatch.get(m.id) || [], state.resultOpen[m.id] ?? m.id === current, state.enter && m.id === current && state.resultOpen[m.id] !== false)).join('');
      html += '</div>';
    }
    view.innerHTML = html;
  }

  // ------------------------------------------------------------------
  // Ergebnisse: ausgewertete Spiele, eine Seite pro Spieltag
  // ------------------------------------------------------------------

  // Alle Spieltage der WM (Tage mit angesetzten Spielen) für die Nummerierung „Tag 3“.
  const allDays = () => [...new Set(state.matches.filter((m) => m.start).map((m) => dayKey(m.start)))].sort();

  // Seiten: nur Tage, an denen schon etwas ausgewertet ist, in zeitlicher Reihenfolge.
  function resultPages() {
    const pages = new Map();
    for (const m of state.matches.filter((x) => x.finished)) {
      const k = m.start ? dayKey(m.start) : 'offen';
      if (!pages.has(k)) pages.set(k, []);
      pages.get(k).push(m);
    }
    const days = allDays();
    return [...pages.entries()]
      // Karteikarten: links (Index 0) der neueste Spieltag, nach rechts geht es zurück.
      .sort(([a], [b]) => (a === 'offen') - (b === 'offen') || b.localeCompare(a))
      .map(([key, ms]) => {
        // Auf der Seite: das zuletzt gespielte Spiel oben.
        ms.sort((a, b) => playTime(b) - playTime(a) || b.round_id - a.round_id || b.pos - a.pos);
        const rounds = [...new Map(ms.map((m) => [m.round_id, m.round.name])).entries()].sort(([a], [b]) => a - b).map(([, n]) => n);
        const n = days.indexOf(key) + 1;
        return {
          key, matches: ms,
          title: rounds.length > 2 ? `${rounds[0]} bis ${rounds[rounds.length - 1]}` : rounds.join(' & '),
          kicker: key === 'offen' ? 'Ohne Termin' : `${n ? `Tag ${n} · ` : ''}${fmtDay.format(ms[0].start)}`,
          dateLong: key === 'offen' ? 'ohne Termin' : fmtDayLong.format(ms[0].start)
        };
      });
  }

  function currentPage(pages) {
    const i = state.resultDay ? pages.findIndex((p) => p.key === state.resultDay) : -1;
    return i >= 0 ? i : 0;
  }

  const CHEV_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  function dayNav(pages, i) {
    const p = pages[i];
    const prev = pages[i - 1]; const next = pages[i + 1];
    const mine = p.matches.map((m) => state.myTips[m.id]).filter(Boolean);
    const pts = p.matches.reduce((sum, m) => sum + (state.publicTips.find((t) => t.match_id === m.id && t.player_id === state.session?.id)?.points || 0), 0);
    const meta = `${plural(p.matches.length, 'Spiel', 'Spiele')}${mine.length ? ` · du <b>${ptsText(pts)}</b>` : ''}`;
    const btn = (dir, target, icon) => target
      ? `<button type="button" class="dn-btn" data-action="day-${dir}" aria-label="${dir === 'prev' ? 'Neuerer' : 'Älterer'} Spieltag: ${esc(target.kicker)}">${icon}</button>`
      : `<button type="button" class="dn-btn" aria-disabled="true" aria-label="${dir === 'prev' ? 'Kein neuerer Spieltag' : 'Kein älterer Spieltag'}">${icon}</button>`;
    return `<div class="daynav" role="group" aria-label="Spieltag wählen">${btn('prev', prev, CHEV_L)}<div class="dn-label"><span class="dn-kicker">${esc(p.kicker)}</span><span class="dn-title">${esc(p.title)}</span><span class="dn-meta">${meta}<span class="sr-only">, Seite ${i + 1} von ${pages.length}</span></span></div>${btn('next', next, CHEV_R)}<div class="dn-pips" aria-hidden="true">${pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></div>`;
  }

  const resultModeSeg = () => `<div class="seg result-mode" role="group" aria-label="Ansicht"><button type="button" data-action="result-mode" data-mode="tage" aria-pressed="${state.resultMode === 'tage'}">Spieltage</button><button type="button" data-action="result-mode" data-mode="baum" aria-pressed="${state.resultMode === 'baum'}">Turnierbaum</button></div>`;

  // ------------------------------------------------------------------
  // Turnierbaum: Runde r hat 64 / 2^(r-1) Spiele; Sieger aus pos 2p-1 und 2p treffen in pos p.
  // ------------------------------------------------------------------

  const ROUNDS = 7;
  const roundSize = (r) => 64 >> (r - 1);
  const roundName = (r) => state.rounds[r]?.name || `Runde ${r}`;
  function roundShort(r) {
    const n = roundName(r);
    const m = /^(\d+)\. Runde/.exec(n);
    if (m) return `${m[1]}. R`;
    return { Achtelfinale: 'AF', Viertelfinale: 'VF', Halbfinale: 'HF', Finale: 'F' }[n] || n;
  }
  function bracketIndex() {
    const idx = new Map();
    for (const m of state.matches) idx.set(`${m.round_id}-${m.pos}`, m);
    return idx;
  }
  const winnerOf = (m) => (m && m.finished ? (m.sets1 > m.sets2 ? m.player1 : m.player2) : null);

  // Wer kann das Spiel (r, p) noch gewinnen? Ausgeschiedene fallen weg.
  function candidates(idx, r, p, memo = new Map()) {
    const k = `${r}-${p}`;
    if (memo.has(k)) return memo.get(k);
    const m = idx.get(k);
    let out;
    if (m && m.finished) out = [winnerOf(m)];
    else if (r === 1) out = m ? [m.player1, m.player2].filter(Boolean) : [];
    else out = [...candidates(idx, r - 1, 2 * p - 1, memo), ...candidates(idx, r - 1, 2 * p, memo)];
    memo.set(k, out);
    return out;
  }
  // Ein Platz im Spiel (r, p): Seite 1 kommt aus 2p-1, Seite 2 aus 2p der Vorrunde.
  function sideOf(idx, r, p, side) {
    const m = idx.get(`${r}-${p}`);
    const name = m && (side === 1 ? m.player1 : m.player2);
    if (name || r === 1) return { name: name || null, cands: name ? [name] : [] };
    const c = candidates(idx, r - 1, 2 * p - (side === 1 ? 1 : 0));
    return { name: c.length === 1 ? c[0] : null, cands: c };
  }
  function currentRound(idx) {
    for (let r = 1; r <= ROUNDS; r++) {
      for (let p = 1; p <= roundSize(r); p++) if (!idx.get(`${r}-${p}`)?.finished) return r;
    }
    return ROUNDS;
  }

  // Karte: feste Geometrie bei Maßstab 1. Runde 1 hat 64 Spiele untereinander,
  // jedes spätere Spiel sitzt mittig zwischen seinen beiden Zubringern.
  const BK = { w: 192, h: 78, meta: 18, row: 30, gap: 44, slot: 90, padX: 16, padTop: 48, padBottom: 24 };
  BK.cw = 2 * BK.padX + ROUNDS * BK.w + (ROUNDS - 1) * BK.gap;
  BK.ch = BK.padTop + roundSize(1) * BK.slot + BK.padBottom;
  const bkX = (r) => BK.padX + (r - 1) * (BK.w + BK.gap);
  const bkY = (r, p) => BK.padTop + (p - 0.5) * BK.slot * 2 ** (r - 1) - BK.h / 2;
  const bkJoin = (r, p) => bkY(r, p) + BK.meta + BK.row;   // Linie trifft zwischen die beiden Namen

  // Alle Spiele auf dem Weg eines Spielers – bis zum Finale oder bis zu seinem Aus.
  function bracketRoute(idx, name) {
    const first = [...idx.values()].find((m) => m.round_id === 1 && (m.player1 === name || m.player2 === name));
    if (!first) return null;
    const keys = new Set();
    for (let r = 1; r <= ROUNDS; r++) {
      const k = `${r}-${Math.ceil(first.pos / 2 ** (r - 1))}`;
      keys.add(k);
      const m = idx.get(k);
      if (m && m.finished && winnerOf(m) !== name) break;
    }
    return keys;
  }

  function bracketBox(idx, r, p, route, me) {
    const m = idx.get(`${r}-${p}`);
    const w = winnerOf(m);
    const live = !!(m && m.started && !m.finished);
    let meta = '';
    if (live) meta = '<span class="bk-live">Läuft</span>';
    else if (m && m.start && m.finished) meta = esc(fmtDay.format(m.start));
    else if (m && m.start) meta = `${esc(fmtDay.format(m.start))} · ${esc(shownTime(m))}`;
    const row = (side) => {
      const sd = sideOf(idx, r, p, side);
      const sets = m && m.finished ? (side === 1 ? m.sets1 : m.sets2) : '';
      const cls = (w ? (sd.name === w ? ' win' : ' out') : '') + (sd.name && sd.name === me ? ' me' : '');
      const label = sd.name
        ? `<button type="button" class="bk-name" data-action="bracket-player" data-name="${esc(sd.name)}" aria-pressed="${sd.name === me}">${flag(sd.name)}<span>${esc(sd.name)}</span></button>`
        : `<span class="bk-open">${sd.cands.length === 2 ? `${esc(shortName(sd.cands[0]))} / ${esc(shortName(sd.cands[1]))}` : 'offen'}</span>`;
      return `<div class="bk-row${cls}">${label}<span class="bk-sets">${sets}</span></div>`;
    };
    const on = route && route.has(`${r}-${p}`);
    return `<div class="bk-box${on ? ' on' : ''}${live ? ' live' : ''}" role="group" aria-label="${esc(roundName(r))}, Spiel ${p}" data-k="${r}-${p}" style="left:${bkX(r)}px;top:${bkY(r, p)}px"><div class="bk-meta">${meta}</div>${row(1)}${row(2)}</div>`;
  }

  function bracketLines(idx, route) {
    const d = { base: '', done: '', on: '' };
    for (let r = 1; r < ROUNDS; r++) {
      for (let p = 1; p <= roundSize(r); p++) {
        const np = Math.ceil(p / 2);
        const x1 = bkX(r) + BK.w; const x2 = bkX(r + 1); const xm = x1 + BK.gap / 2;
        const seg = `M${x1} ${bkJoin(r, p)}H${xm}V${bkJoin(r + 1, np)}H${x2}`;
        if (route && route.has(`${r}-${p}`) && route.has(`${r + 1}-${np}`)) d.on += seg;
        else if (idx.get(`${r}-${p}`)?.finished) d.done += seg;
        else d.base += seg;
      }
    }
    return `<svg class="bk-lines" width="${BK.cw}" height="${BK.ch}" aria-hidden="true"><path class="base" d="${d.base}"/><path class="done" d="${d.done}"/><path class="on" d="${d.on}"/></svg>`;
  }

  // Welches Spiel zeigt die Karte beim ersten Öffnen und bei „Aktuell“?
  function bracketFocus(idx) {
    const live = liveMatches()[0];
    if (live) return [live.round_id, live.pos];
    const r = currentRound(idx);
    const open = state.matches.filter((m) => m.round_id === r && !m.finished)
      .sort((a, b) => (a.start ? playTime(a) : Infinity) - (b.start ? playTime(b) : Infinity) || a.pos - b.pos);
    if (open[0]) return [r, open[0].pos];
    for (let p = 1; p <= roundSize(r); p++) if (!idx.get(`${r}-${p}`)?.finished) return [r, p];
    return [r, 1];
  }

  const BK_ICON = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    fit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
    here: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  function renderBracket() {
    const idx = bracketIndex();
    const cur = currentRound(idx);
    const me = state.bracketPlayer;
    const route = me ? bracketRoute(idx, me) : null;
    let boxes = '';
    for (let r = 1; r <= ROUNDS; r++) for (let p = 1; p <= roundSize(r); p++) boxes += bracketBox(idx, r, p, route, me);
    const heads = Array.from({ length: ROUNDS }, (_, i) => i + 1)
      .map((r) => `<span class="bk-head${r === cur ? ' cur' : ''}" data-r="${r}" data-long="${esc(roundName(r))}" data-short="${esc(roundShort(r))}">${esc(roundName(r))}</span>`).join('');
    const sel = me
      ? `<div class="bk-pill">${flag(me)}<span>Weg von ${esc(me)}</span><button type="button" data-bk="clear" aria-label="Hervorhebung von ${esc(me)} aufheben">${BK_ICON.close}</button></div>`
      : '<div class="bk-pill hint" aria-hidden="true"><span>Spieler antippen zeigt seinen Weg</span></div>';
    view.innerHTML = `<h1 class="sr-only">Ergebnisse</h1>${resultModeSeg()}
      <div class="bkmap${me ? ' sel' : ''}" role="region" aria-label="Turnierbaum" aria-describedby="bkHelp" tabindex="0">
        <p class="sr-only" id="bkHelp">Karte mit allen Spielen von der 1. Runde bis zum Finale. Mit einem Finger verschieben, mit zwei Fingern zoomen, doppelt tippen zum Vergrößern. Tastatur: Pfeiltasten verschieben, Plus und Minus zoomen, Null zeigt den ganzen Baum. Einen Spieler antippen hebt seinen Weg hervor.</p>
        <div class="bk-canvas">${bracketLines(idx, route)}${boxes}</div>
        <div class="bk-heads" aria-hidden="true">${heads}</div>
        <div class="bk-sel">${sel}</div>
        <div class="bk-ctl" role="group" aria-label="Kartenansicht">
          <button type="button" data-bk="in" aria-label="Vergrößern" title="Vergrößern">${BK_ICON.plus}</button>
          <button type="button" data-bk="out" aria-label="Verkleinern" title="Verkleinern">${BK_ICON.minus}</button>
          <button type="button" data-bk="fit" aria-label="Ganzen Baum zeigen" title="Ganzen Baum zeigen">${BK_ICON.fit}</button>
          <button type="button" data-bk="here" aria-label="Zum aktuellen Spiel" title="Zum aktuellen Spiel">${BK_ICON.here}</button>
        </div>
      </div>`;
    document.documentElement.classList.add('bk-mode');
    initBracketMap(idx);
  }

  // Verschieben mit Schwung, Pinch- und Mausrad-Zoom – wie eine Karte.
  let bkAbort = null;
  function bracketTeardown() {
    bkAbort?.abort(); bkAbort = null;
    document.documentElement.classList.remove('bk-mode');
  }
  function initBracketMap(idx) {
    bkAbort?.abort();
    bkAbort = new AbortController();
    const sig = { signal: bkAbort.signal };
    const map = view.querySelector('.bkmap');
    const cv = map.querySelector('.bk-canvas');
    const headBar = map.querySelector('.bk-heads');
    const heads = [...headBar.children];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let vw = 0; let vh = 0; let raf = 0;
    let { s, x, y } = state.bracketView || { s: 0, x: 0, y: 0 };

    const minS = () => Math.max(0.06, Math.min(vw / BK.cw, vh / BK.ch));
    const maxS = 1.8;
    const lim = (v) => Math.min(maxS, Math.max(minS(), v));
    function size() {
      const top = map.getBoundingClientRect().top;
      const bottom = tabs.hidden ? innerHeight : tabs.getBoundingClientRect().top;
      map.style.height = `${Math.max(280, Math.floor(bottom - top))}px`;
      vw = map.clientWidth; vh = map.clientHeight;
    }
    function clamp() {
      const w = BK.cw * s; const h = BK.ch * s;
      x = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, x));
      y = h <= vh ? (vh - h) / 2 : Math.min(0, Math.max(vh - h, y));
    }
    function apply() {
      cv.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`;
      const narrow = (BK.w + BK.gap) * s < 120;
      headBar.classList.toggle('narrow', narrow);
      for (const hd of heads) {
        const r = Number(hd.dataset.r);
        hd.textContent = narrow ? hd.dataset.short : hd.dataset.long;
        hd.style.transform = `translateX(${x + (bkX(r) + BK.w / 2) * s}px) translateX(-50%)`;
      }
      state.bracketView = { s, x, y };
    }
    function zoomAt(ns, px, py) {
      ns = lim(ns);
      const cx = (px - x) / s; const cy = (py - y) / s;
      s = ns; x = px - cx * s; y = py - cy * s;
      clamp(); apply();
    }
    // Sanfte Fahrt zu Maßstab ns, sodass Inhaltspunkt (cx, cy) in der Mitte landet.
    function flyTo(ns, cx, cy) {
      cancelAnimationFrame(raf);
      const s0 = s; const x0 = x; const y0 = y;
      ns = lim(ns);
      s = ns; x = vw / 2 - cx * ns; y = vh / 2 - cy * ns; clamp();
      const s1 = s; const x1 = x; const y1 = y;
      if (reduce) { apply(); return; }
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 320); const e = 1 - (1 - k) ** 3;
        s = s0 + (s1 - s0) * e; x = x0 + (x1 - x0) * e; y = y0 + (y1 - y0) * e;
        apply();
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    const centerOf = () => [(vw / 2 - x) / s, (vh / 2 - y) / s];
    function showMatch(r, p, ns = Math.max(s, Math.min(1, vw / (2 * BK.w + BK.gap + 40)))) {
      // Vorrunde links mit im Bild lassen, damit die Linien lesbar bleiben.
      const cx = r > 1 && vw / ns > 2 * BK.w + BK.gap ? bkX(r) - BK.gap / 2 : bkX(r) + BK.w / 2;
      flyTo(ns, cx, bkY(r, p) + BK.h / 2);
    }

    size();
    if (!s) {
      s = Math.min(1, vw / (2 * BK.w + BK.gap + 40));
      const [r, p] = bracketFocus(idx);
      const left = r > 1 ? bkX(r - 1) : bkX(1);
      x = 10 - left * s; y = vh / 2 - (bkY(r, p) + BK.h / 2) * s;
    }
    s = lim(s); clamp(); apply();

    // Zeiger: ein Finger verschiebt, zwei Finger zoomen um ihre Mitte.
    const pts = new Map();
    let start = null; let last = null; let vel = { x: 0, y: 0 }; let moved = false; let pinch = null; let lastTap = null; let dragged = false;
    const local = (cx, cy) => { const b = map.getBoundingClientRect(); return [cx - b.left, cy - b.top]; };
    function beginPinch() {
      const [a, b] = [...pts.values()];
      const [mx, my] = local((a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s, cx: (mx - x) / s, cy: (my - y) / s };
    }
    map.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('.bk-ctl, .bk-sel')) return;
      cancelAnimationFrame(raf);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = false; start = { x: e.clientX, y: e.clientY }; last = { x: e.clientX, y: e.clientY, t: e.timeStamp }; vel = { x: 0, y: 0 }; }
      if (pts.size === 2) { beginPinch(); moved = true; }
      cv.classList.add('moving');
    }, sig);
    window.addEventListener('pointermove', (e) => {
      const pt = pts.get(e.pointerId);
      if (!pt) return;
      pt.x = e.clientX; pt.y = e.clientY;
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()];
        const [mx, my] = local((a.x + b.x) / 2, (a.y + b.y) / 2);
        s = lim(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
        x = mx - pinch.cx * s; y = my - pinch.cy * s;
        clamp(); apply();
        return;
      }
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
      if (!moved) { moved = true; map.classList.add('grabbing'); }
      const dt = Math.max(1, e.timeStamp - last.t);
      const dx = e.clientX - last.x; const dy = e.clientY - last.y;
      x += dx; y += dy; clamp(); apply();
      vel = { x: 0.6 * dx / dt + 0.4 * vel.x, y: 0.6 * dy / dt + 0.4 * vel.y };
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    }, sig);
    function release(e) {
      if (!pts.delete(e.pointerId)) return;
      if (pts.size === 1) {           // von zwei auf einen Finger: ohne Sprung weiter verschieben
        pinch = null;
        const [rest] = [...pts.values()];
        last = { x: rest.x, y: rest.y, t: e.timeStamp }; vel = { x: 0, y: 0 };
        return;
      }
      if (pts.size) return;
      pinch = null;
      map.classList.remove('grabbing');
      if (moved) {
        dragged = true; setTimeout(() => { dragged = false; }, 0);
        if (e.timeStamp - last.t > 80) vel = { x: 0, y: 0 };
        if (!reduce && Math.hypot(vel.x, vel.y) > 0.15) return fling();
        cv.classList.remove('moving');
        return;
      }
      cv.classList.remove('moving');
      // Doppeltippen vergrößert an der Stelle (nicht auf Namen – die sind zum Antippen da).
      if (e.target.closest?.('button')) { lastTap = null; return; }
      const [px, py] = local(e.clientX, e.clientY);
      if (lastTap && e.timeStamp - lastTap.t < 320 && Math.hypot(px - lastTap.x, py - lastTap.y) < 30) {
        lastTap = null;
        const ns = s >= maxS * 0.95 ? minS() : s * 2;
        flyTo(ns, (px - x) / s, (py - y) / s);
      } else lastTap = { t: e.timeStamp, x: px, y: py };
    }
    window.addEventListener('pointerup', release, sig);
    window.addEventListener('pointercancel', release, sig);
    function fling() {
      let vx = vel.x; let vy = vel.y; let t0 = performance.now();
      const step = (t) => {
        const dt = Math.min(32, t - t0); t0 = t;
        const ox = x + vx * dt; const oy = y + vy * dt;
        x = ox; y = oy; clamp();
        if (x !== ox) vx = 0;
        if (y !== oy) vy = 0;
        apply();
        const f = 0.995 ** dt; vx *= f; vy *= f;
        if (Math.hypot(vx, vy) > 0.02) raf = requestAnimationFrame(step);
        else cv.classList.remove('moving');
      };
      raf = requestAnimationFrame(step);
    }
    // Nach einem Wisch über einen Namen kein versehentliches Antippen.
    map.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, signal: bkAbort.signal });

    map.addEventListener('wheel', (e) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1;
      if (e.ctrlKey) { const [px, py] = local(e.clientX, e.clientY); zoomAt(s * Math.exp(-Math.max(-50, Math.min(50, e.deltaY * k)) * 0.006), px, py); return; }
      x -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k;
      y -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k;
      clamp(); apply();
    }, { passive: false, signal: bkAbort.signal });

    map.addEventListener('keydown', (e) => {
      if (e.target.closest('.bk-ctl, .bk-sel') || e.altKey || e.ctrlKey || e.metaKey) return;
      const step = 90;
      const pan = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
      if (pan) { e.preventDefault(); x += pan[0]; y += pan[1]; clamp(); apply(); return; }
      if (e.key === '+' || e.key === '=') { e.preventDefault(); flyTo(s * 1.5, ...centerOf()); }
      else if (e.key === '-') { e.preventDefault(); flyTo(s / 1.5, ...centerOf()); }
      else if (e.key === '0') { e.preventDefault(); flyTo(minS(), BK.cw / 2, BK.ch / 2); }
    }, sig);

    // Mit der Tastatur angesprungene Namen ins Bild holen.
    map.addEventListener('focusin', (e) => {
      const box = e.target.closest('.bk-box');
      if (!box) return;
      map.scrollTop = 0; map.scrollLeft = 0;   // Browser-Autoscroll im überlaufenden Rahmen zurücknehmen
      const bx = parseFloat(box.style.left); const by = parseFloat(box.style.top);
      const l = x + bx * s; const t = y + by * s;
      if (l < 0 || t < 40 || l + BK.w * s > vw || t + BK.h * s > vh - 64) flyTo(Math.max(s, 0.8), bx + BK.w / 2, by + BK.h / 2);
    }, sig);

    map.querySelector('.bk-ctl').addEventListener('click', (e) => {
      const b = e.target.closest('[data-bk]');
      if (!b) return;
      const a = b.dataset.bk;
      if (a === 'in') flyTo(s * 1.5, ...centerOf());
      else if (a === 'out') flyTo(s / 1.5, ...centerOf());
      else if (a === 'fit') flyTo(minS(), BK.cw / 2, BK.ch / 2);
      else if (a === 'here') showMatch(...bracketFocus(idx));
    }, sig);
    map.querySelector('[data-bk="clear"]')?.addEventListener('click', () => {
      state.bracketPlayer = null;
      renderBracket();
      view.querySelector('.bkmap')?.focus({ preventScroll: true });
    }, sig);

    window.addEventListener('resize', () => { size(); s = lim(s); clamp(); apply(); }, sig);
  }

  function renderErgebnisse() {
    if (state.resultMode === 'baum') return renderBracket();
    const pages = resultPages();
    const title = `<h1 class="sr-only">Ergebnisse</h1>${resultModeSeg()}`;
    if (!pages.length) {
      const live = liveMatches().length;
      view.innerHTML = `<h1 class="page">Ergebnisse</h1>${resultModeSeg()}<div class="empty">${ICON.timer}<h2>Noch nichts ausgewertet</h2><p>Sobald ein Spiel ein Ergebnis hat, steht es hier, eine Seite pro Spieltag.</p>${live ? '<a class="btn" href="#live">Zu den laufenden Spielen</a>' : ''}</div>`;
      return;
    }
    const i = currentPage(pages);
    const p = pages[i];
    const byMatch = tipsByMatch();
    const isLatest = i === 0;
    // Aufgeklappt beim Betreten: auf dem neuesten Tag das zuletzt ausgewertete Spiel.
    const newest = isLatest ? p.matches[0].id : null;
    const anim = state.dayAnim ? ` slide-${state.dayAnim}` : '';
    state.dayAnim = null;
    let html = `${title}${dayNav(pages, i)}<h2 class="sr-only">${esc(p.title)}, ${esc(p.dateLong)}</h2><div class="stack day-page${anim}">`;
    html += p.matches.map((m) => resultBlock(m, byMatch.get(m.id) || [], state.resultOpen[m.id] ?? m.id === newest, state.enter && m.id === newest && state.resultOpen[m.id] !== false)).join('');
    html += '</div>';
    if (!isLatest) html += `<div class="day-foot"><button type="button" class="btn-text" data-action="day-latest">Zum neuesten Spieltag</button></div>`;
    view.innerHTML = html;
  }

  // Seitenwechsel: Pfeile, Wischen oder „Zum neuesten Spieltag“.
  function goDay(step, focusSel) {
    const pages = resultPages();
    if (!pages.length) return;
    const i = currentPage(pages);
    const j = step === 'latest' ? 0 : i + step;
    if (j < 0 || j >= pages.length || j === i) return;
    state.resultDay = j === 0 ? null : pages[j].key;
    state.dayAnim = j < i ? 'prev' : 'next';
    renderErgebnisse(); syncSticky();
    window.scrollTo(0, 0);
    const keep = focusSel && view.querySelector(focusSel);
    (keep && keep.getAttribute('aria-disabled') !== 'true' ? keep : view.querySelector('.dn-btn:not([aria-disabled])'))?.focus({ preventScroll: true });
    const p = pages[j];
    announce(`${p.kicker}, ${p.title}, ${plural(p.matches.length, 'Spiel', 'Spiele')}`);
  }

  // ------------------------------------------------------------------
  // Rangliste
  // ------------------------------------------------------------------

  // ------------------------------------------------------------------
  // Sondertipps
  // ------------------------------------------------------------------

  const fieldPlayers = () => [...new Set(state.matches.filter((m) => m.round_id === 1)
    .flatMap((m) => [m.player1, m.player2]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
  const bonusWhen = () => {
    const d = new Date(state.bonus.deadline);
    return `${fmtDay.format(d)}, ${fmtTime.format(d)} Uhr`;
  };
  const answerLabel = (q, v) => (v === 'keiner' ? (q.id === 'neun_darter' ? 'Keiner wirft einen' : 'Keiner checkt sie') : v);

  function bonusTeaser() {
    const b = state.bonus;
    if (!b || !b.questions.length) return '';
    const n = b.questions.length;
    const done = b.questions.filter((q) => state.myBonus[q.id]).length;
    if (b.locked) {
      return `<a class="bonus-teaser locked" href="#sondertipps"><span class="bt-k">Sondertipps</span><span class="bt-t">Gesperrt seit WM-Beginn · Tipps aller ansehen</span><span class="bt-go" aria-hidden="true"></span></a>`;
    }
    return `<a class="bonus-teaser${done < n ? ' todo' : ''}" href="#sondertipps"><span class="bt-k">Sondertipps</span><span class="bt-t">${done} von ${n} getippt · bis ${esc(bonusWhen())}</span><span class="bt-go" aria-hidden="true"></span></a>`;
  }

  function bonusOptions(q) {
    if (q.kind === 'german') return fieldPlayers().filter((n) => state.countries[normName(n)] === 'de');
    const term = normName(state.bonusSearch);
    const list = fieldPlayers().filter((n) => !term || normName(n).includes(term));
    return q.kind === 'player_or_none' && (!term || 'keiner'.includes(term)) ? ['keiner', ...list] : list;
  }

  function bonusList(q) {
    const cur = state.myBonus[q.id]?.answer;
    const opts = bonusOptions(q);
    if (!opts.length) return '<p class="bq-none">Kein Spieler gefunden.</p>';
    return `<ul class="bq-list" role="list">${opts.map((v) => `<li><button type="button" class="bq-opt" data-action="bq-pick" data-q="${q.id}" data-v="${esc(v)}" aria-pressed="${cur === v}">${v === 'keiner' ? '' : flag(v)}${esc(answerLabel(q, v))}</button></li>`).join('')}</ul>`;
  }

  function bonusQuestion(q) {
    const b = state.bonus;
    const mine = state.myBonus[q.id];
    const head = `<div class="bq-head"><h2>${esc(q.title)}</h2><span class="bq-pts">${q.points} Pkt</span></div>${q.hint ? `<p class="bq-hint">${esc(q.hint)}</p>` : ''}`;
    const show = (v) => (q.kind === 'number' ? esc(v) : `${v === 'keiner' ? '' : flag(v)}${esc(answerLabel(q, v))}`);
    const resolved = q.kind === 'number' ? q.number != null : q.answers.length > 0;

    if (b.locked) {
      const res = resolved
        ? `<p class="bq-res"><span class="k">Auflösung</span>${q.kind === 'number' ? esc(String(q.number)) : q.answers.map(show).join(', ')}</p>`
        : '<p class="bq-res open"><span class="k">Auflösung</span>steht noch aus</p>';
      const my = mine
        ? `<p class="bq-mine${resolved ? (mine.correct ? ' hit' : ' miss') : ''}"><span class="k">Dein Tipp</span>${show(mine.answer)}${resolved && mine.correct ? ` <b>+${mine.points}</b>` : ''}</p>`
        : '<p class="bq-mine none"><span class="k">Dein Tipp</span>kein Tipp</p>';
      const all = b.tips.filter((t) => t.question_id === q.id);
      const list = all.length
        ? `<details class="reveal"><summary>Tipps aller (${all.length})</summary><ul class="tiplist">${all.map((t) => `<li${t.player_id === state.session.id ? ' class="me"' : ''}><span class="n">${esc(t.name)}</span><span class="t">${show(t.answer)}</span>${resolved && t.correct ? `<span class="pts">+${t.points}</span>` : ''}</li>`).join('')}</ul></details>`
        : '';
      return `<section class="bq" id="bq-${q.id}">${head}${res}${my}${list}</section>`;
    }

    if (q.kind === 'number') {
      return `<section class="bq" id="bq-${q.id}">${head}<form class="bq-num" data-q="${q.id}" novalidate><label class="f">Deine Schätzung<input name="n" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" value="${esc(mine?.answer || '')}"></label><button type="submit" class="btn">Speichern</button></form>${mine ? `<p class="bq-saved">Gespeichert: ${esc(mine.answer)}</p>` : ''}</section>`;
    }

    const open = state.bonusOpen === q.id;
    const current = mine ? `<span class="bq-cur">${show(mine.answer)}</span>` : '<span class="bq-cur none">Noch kein Tipp</span>';
    const toggle = `<button type="button" class="btn small" data-action="bq-open" data-q="${q.id}" aria-expanded="${open}" aria-controls="bqp-${q.id}">${open ? 'Schließen' : mine ? 'Ändern' : 'Wählen'}</button>`;
    const search = q.kind === 'german' ? '' : `<label class="f bq-search">Spieler suchen<input type="search" data-action="bq-search" data-q="${q.id}" value="${esc(state.bonusSearch)}" autocomplete="off" enterkeyhint="search"></label>`;
    const panel = open ? `<div class="bq-panel" id="bqp-${q.id}">${search}<div class="bq-scroll" data-list="${q.id}">${bonusList(q)}</div>${mine ? `<button type="button" class="btn-text" data-action="bq-clear" data-q="${q.id}">Tipp löschen</button>` : ''}</div>` : '';
    return `<section class="bq" id="bq-${q.id}">${head}<div class="bq-row">${current}${toggle}</div>${panel}</section>`;
  }

  function renderBonus() {
    const b = state.bonus;
    if (!b) {
      view.innerHTML = `<a class="back-link" href="#tippen">Zurück zum Tippen</a><div class="empty">${ICON.timer}<h2>Sondertipps kommen gleich</h2><p>Die Sondertipps sind noch nicht freigeschaltet.</p><a class="btn" href="#tippen">Zurück zum Tippen</a></div>`;
      return;
    }
    const done = b.questions.filter((q) => state.myBonus[q.id]).length;
    const sub = b.locked ? `Gesperrt seit ${esc(bonusWhen())}` : `${done} von ${b.questions.length} getippt · tippbar bis ${esc(bonusWhen())}`;
    view.innerHTML = `<a class="back-link" href="#tippen">Zurück zum Tippen</a><div class="rank-head"><h1>Sondertipps</h1><p class="sub">${sub}</p></div>`
      + `<p class="bq-intro">${b.locked ? 'Die Punkte kommen dazu, sobald eine Frage aufgelöst ist.' : 'Einmal vor WM-Beginn tippen. Die Punkte zählen zur Rangliste; die Tipps der anderen siehst du ab WM-Beginn.'}</p>`
      + `<div class="bq-stack">${b.questions.map(bonusQuestion).join('')}</div>`;
  }

  async function saveBonus(qid, value) {
    try {
      await rpc('save_bonus_tip', { ...auth(), p_question: qid, p_answer: value ?? '' });
      if (value == null || value === '') delete state.myBonus[qid];
      else state.myBonus[qid] = { question_id: qid, answer: String(value), correct: false, points: 0 };
      const q = state.bonus.questions.find((x) => x.id === qid);
      state.bonusOpen = null; state.bonusSearch = '';
      renderBonus();
      view.querySelector(`#bq-${qid} [data-action="bq-open"], #bq-${qid} input[name="n"]`)?.focus();
      announce(value ? `${q.title} Gespeichert: ${answerLabel(q, String(value))}` : `${q.title} Tipp gelöscht`);
    } catch (e) {
      toast(errText(e), true);
      if (e.code === 'bonus_locked') reload(true);
    }
  }

  function renderRangliste() {
    const meId = state.session?.id;
    const finishedCount = state.matches.filter((m) => m.finished).length;
    // Wie in der Datenbank: Punkte, dann Abstand bei der 180er-Schätzfrage, dann exakte Tipps.
    const est = (r) => (r.est_diff == null ? Infinity : r.est_diff);
    const rows = [...state.board].sort((a, b) => b.points - a.points || est(a) - est(b) || b.exacts - a.exacts || a.name.localeCompare(b.name, 'de'));
    let rank = 0; let prev = null;
    rows.forEach((r, i) => { const k = `${r.points}|${est(r)}|${r.exacts}`; if (k !== prev) { rank = i + 1; prev = k; } r.rank = rank; });

    const du = '<span class="du"><span class="sr-only">, </span>du</span>';
    const sub = `${plural(rows.length, 'Tipper', 'Tipper')} · ${finishedCount ? `nach ${plural(finishedCount, 'Spiel', 'Spielen')}` : 'noch kein Ergebnis'}`;
    let html = `<div class="rank-head"><h1>Rangliste</h1><p class="sub">${sub}</p></div>`;

    const groups = [];
    if (finishedCount) {
      for (const r of rows) {
        if (r.rank > 3 || r.points <= 0) continue;
        const g = groups.find((x) => x.rank === r.rank);
        g ? g.people.push(r) : groups.push({ rank: r.rank, people: [r] });
      }
    }
    const podIds = new Set(groups.flatMap((g) => g.people.map((p) => p.player_id)));

    if (groups.length) {
      html += `<section class="podium n${groups.length}${state.enter ? ' enter' : ''}" aria-label="Podium">${groups.map((g, i) => `<div class="pod p${i + 1}"><div class="pod-people">${g.people.map((p) => `<div class="pod-person${p.player_id === meId ? ' me' : ''}"><span class="pod-name">${esc(p.name)}${p.player_id === meId ? du : ''}</span><span class="pod-pts">${p.points}<small>Pkt</small></span><span class="pod-stats">${p.exacts} exakt</span></div>`).join('')}</div><div class="pod-step"><span>${g.rank}</span>${g.people.length > 1 ? '<span class="pod-shared">geteilt</span>' : ''}</div></div>`).join('')}</section>`;
    } else if (rows.length) {
      const wait = finishedCount ? 'Noch hat niemand gepunktet.' : 'Das Podium wird nach dem ersten Ergebnis besetzt.';
      html += `<section class="podium is-empty" aria-label="Podium">${[1, 2, 3].map((n) => `<div class="pod p${n}"><div class="pod-people"></div><div class="pod-step"><span>${n}</span></div></div>`).join('')}<p class="pod-wait">${wait}</p></section>`;
    }

    const rest = finishedCount
      ? rows.filter((r) => !podIds.has(r.player_id))
      : [...rows].sort((a, b) => a.name.localeCompare(b.name, 'de'));
    if (rows.length === 1) {
      html += '<p class="alone">Noch bist du allein in der Wertung. Sobald weitere aus der Mannschaft ein Profil anlegen, erscheinen sie hier.</p>';
    } else if (rest.length) {
      html += `<ol class="board-list">${rest.map((r) => {
        const me = r.player_id === meId;
        return `<li${me ? ' class="me" id="me"' : ''}><span class="rank">${finishedCount ? r.rank : '–'}</span><div><div class="pname">${esc(r.name)}${me ? ` ${du}` : ''}</div><div class="pstats">${finishedCount ? `${r.hits} Treffer · ${r.exacts} exakt · ${r.tipped} gewertet${r.bonus ? ` · ${r.bonus} Sonder` : ''}` : 'noch nichts gewertet'}</div></div><div class="ppoints">${r.points}<small>Pkt</small></div></li>`;
      }).join('')}</ol>`;
    }

    const firstMult = Object.values(state.rounds).sort((a, b) => a.id - b.id).find((r) => r.multiplier > 1);
    html += `<section class="rules"><h2>So wird gezählt</h2><div class="rule-tiles"><div class="rt"><b>1</b><span>Punkt für den richtigen Sieger</span></div><div class="rt ex"><b>+2</b><span>dazu für das exakte Satzergebnis</span></div>${firstMult ? `<div class="rt"><b>×${firstMult.multiplier}</b><span>ab ${esc(firstMult.name)} zählen alle Punkte ${firstMult.multiplier === 2 ? 'doppelt' : `${firstMult.multiplier}-fach`}</span></div>` : ''}</div><ul><li>Tippschluss ist der Spielbeginn. Danach sind alle Tipps sichtbar.</li><li>Bei Punktgleichheit entscheiden die exakten Tipps. Ist auch das gleich, teilt ihr euch den Platz.</li></ul></section>`;
    view.innerHTML = html;
  }

  // ------------------------------------------------------------------
  // Anmelden
  // ------------------------------------------------------------------

  function renderAuth() {
    tabs.hidden = true; who.innerHTML = '';
    document.body.classList.add('auth-shell');
    view.className = 'view auth';
    const first = state.players.length === 0;
    const mode = first ? 'register' : state.authMode;
    const remembered = lastName.get();
    const subText = first
      ? 'Noch hat niemand ein Profil. Leg deins an, dann können die anderen nachziehen.'
      : 'Tippe auf jedes WM-Spiel den Sieger. Für das exakte Satzergebnis gibt es Extrapunkte.';
    const pin = (name, label, ac) => `<label class="f">${label}<input name="${name}" class="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="${ac}" placeholder="• • • •"></label>`;
    const fields = mode === 'login'
      ? `<label class="f">Name<span class="select"><select name="name" required><option value="">Bitte wählen</option>${state.players.map((p) => `<option${p.name === remembered ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></span></label>${pin('pin', 'PIN', 'current-password')}`
      : `<label class="f">Dein Name, wie ihn das Team kennt<input name="name" maxlength="24" autocomplete="nickname"></label><div class="pin-row">${pin('pin', 'PIN (4 Ziffern)', 'new-password')}${pin('pin2', 'PIN wiederholen', 'new-password')}</div>`;
    view.innerHTML = `<div class="auth-hero">${STAGE_BOARD}<h1>Wer tippt mit?</h1><p class="sub">${subText}</p></div>${first ? '' : `<div class="seg" role="group" aria-label="Anmelden oder neues Profil"><button type="button" data-action="authmode" data-mode="login" aria-pressed="${mode === 'login'}">Anmelden</button><button type="button" data-action="authmode" data-mode="register" aria-pressed="${mode === 'register'}">Neues Profil</button></div>`}<form class="form" id="authForm" novalidate>${fields}<p class="form-err" id="authErr" role="alert" hidden>${ICON.warn}<span></span></p><button type="submit" class="btn-primary">${mode === 'login' ? 'Anmelden' : 'Profil anlegen'}</button></form><p class="auth-note">Die PIN schützt dein Profil, damit niemand für dich tippt. Sie wird verschlüsselt gespeichert. ${mode === 'login' ? `PIN vergessen? ${esc(CFG.admin || 'Der Admin')} kann sie zurücksetzen.` : 'Merk sie dir gut.'}</p>`;
  }

  function authError(form, msg, field) {
    const p = form.querySelector('#authErr');
    p.querySelector('span').textContent = msg;
    p.hidden = false;
    form.setAttribute('aria-describedby', 'authErr');
    for (const el of form.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
    const target = field && form.querySelector(`[name="${field}"]`);
    if (target) { target.setAttribute('aria-invalid', 'true'); target.focus(); }
  }

  // ------------------------------------------------------------------
  // Mannschaftscode
  // ------------------------------------------------------------------

  function renderCode() {
    tabs.hidden = true; who.innerHTML = '';
    document.body.classList.add('auth-shell');
    view.className = 'view auth';
    view.removeAttribute('aria-busy');
    const admin = esc(CFG.admin || 'dem Admin');
    const changed = state.codeError === 'changed';
    view.innerHTML = `<div class="auth-hero">${STAGE_BOARD}<h1>Nur für die Mannschaft</h1><p class="sub">Gib den Mannschaftscode ein. Du bekommst ihn von ${admin}.</p></div><form class="form" id="codeForm" novalidate><label class="f">Mannschaftscode<input name="code" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"${changed ? ' aria-invalid="true" aria-describedby="codeErr"' : ''}></label><p class="form-err" id="codeErr" role="alert"${changed ? '' : ' hidden'}>${ICON.warn}<span>${changed ? `Der Code stimmt nicht oder hat sich geändert. Frag ${admin} nach dem aktuellen.` : ''}</span></p><button type="submit" class="btn-primary">Weiter</button></form><p class="auth-note">Der Code wird nur auf diesem Gerät gespeichert. Groß- und Kleinschreibung und Leerzeichen spielen keine Rolle.</p>`;
  }

  // Link mit Code (…/#code=xyz): Code übernehmen und aus der Adresse entfernen.
  function takeCodeFromHash() {
    const m = location.hash.match(/^#code=(.+)$/);
    if (!m) return false;
    let c = '';
    try { c = decodeURIComponent(m[1]).trim(); } catch { /* kaputter Link */ }
    history.replaceState(null, '', location.pathname + location.search);
    if (c) { writeCode(c); state.codeError = null; }
    return true;
  }

  // ------------------------------------------------------------------
  // Über das Tippspiel
  // ------------------------------------------------------------------

  function renderInfo() {
    const admin = esc(CFG.admin || 'Der Admin');
    document.body.classList.remove('auth-shell');
    // Navigation und Anmeldezeile nur, wenn man wirklich drin ist (angemeldet und mit Code).
    const inside = !!(state.session && state.teamCode);
    tabs.hidden = !inside;
    if (!inside) who.innerHTML = '';
    for (const a of tabs.querySelectorAll('a')) a.setAttribute('aria-current', 'false');
    view.className = 'view info';
    view.removeAttribute('aria-busy');
    view.innerHTML = `<div class="rank-head"><h1>Über das Tippspiel</h1><p class="sub">Privat, ohne Geld, ohne Werbung</p></div>`
      + `<section class="info-sec first"><h2>Wer steckt dahinter</h2><p>Ein privates Tippspiel unserer Dartmannschaft zur PDC Darts-WM 2026/27. Es gibt keinen Einsatz und keine Preise, nur die Ehre. Betrieben wird es von ${admin}. Fragen, Auskunft über deine Daten oder Löschen deines Profils: sprich ${admin} an.</p></section>`
      + `<section class="info-sec"><h2>Was gespeichert wird</h2><ul><li>Dein Name, so wie du ihn eingibst. Vorname oder Spitzname reicht.</li><li>Deine PIN, aber nur verschlüsselt. Niemand kann sie lesen, auch der Admin nicht.</li><li>Deine Tipps und wann du sie zuletzt geändert hast.</li><li>Auf deinem Gerät: Anmeldung und Mannschaftscode im Browser-Speicher, damit du angemeldet bleibst.</li></ul><p>Keine Cookies, kein Tracking, keine Statistik über dein Verhalten.</p></section>`
      + `<section class="info-sec"><h2>Wer was sieht</h2><p>Namen, Rangliste und Tipps sieht nur, wer den Mannschaftscode kennt. Die Tipps der anderen werden erst ab Spielbeginn sichtbar. Paarungen und Ergebnisse der WM sind öffentlich.</p></section>`
      + `<section class="info-sec"><h2>Wo die Daten liegen</h2><ul><li>Die Datenbank liegt bei Supabase im Rechenzentrum Frankfurt.</li><li>Die App selbst liegt bei GitHub Pages (GitHub Inc., USA). Beim Aufruf verarbeitet GitHub technisch deine IP-Adresse.</li><li>Schriften und Programmteile kommen von derselben Adresse. Es werden keine weiteren Dienste geladen.</li></ul></section>`
      + `<section class="info-sec"><h2>Löschen</h2><p>Dein Profil samt Tipps kann ${admin} jederzeit löschen. Nach der WM, spätestens Ende Januar 2027, wird die ganze Datenbank gelöscht.</p></section>`
      + `<div class="info-back"><a class="btn" href="#tippen">Zurück zum Tippspiel</a></div>`;
  }

  // ------------------------------------------------------------------
  // Systemzustände
  // ------------------------------------------------------------------

  function renderSetup() {
    tabs.hidden = true; who.innerHTML = ''; foot.hidden = true;
    view.className = 'view';
    view.innerHTML = `<div class="empty sys">${ICON.terminal}<h2>Fast fertig</h2><p>Die App ist noch nicht mit der Datenbank verbunden.</p><ol class="steps"><li>In <code>config.js</code> die URL und den anon key des Supabase-Projekts eintragen.</li><li>Die Seite neu laden.</li></ol><p class="tech">Die einzelnen Schritte stehen in der README.</p></div>`;
  }

  const SKEL_CARD = '<div class="skel-card" aria-hidden="true"><div class="skel-row"><i class="skel w40"></i><i class="skel w30 r"></i></div><i class="skel w50 sm"></i><div class="skel-pick"><i class="skel blk"></i><i class="skel blk"></i></div><i class="skel w45 sm"></i><div class="skel-pick three"><i class="skel blk sm"></i><i class="skel blk sm"></i><i class="skel blk sm"></i></div></div>';
  function renderLoading() {
    view.className = 'view';
    view.setAttribute('aria-busy', 'true');
    view.innerHTML = `<div class="skel-bar" aria-hidden="true"><i class="skel-bug"></i><i class="skel pill"></i></div><div class="stack" style="margin-top:14px">${SKEL_CARD}${SKEL_CARD}</div><p class="sr-only" role="status">Lädt …</p>`;
  }

  function renderOffline(e) {
    view.className = 'view';
    view.removeAttribute('aria-busy');
    view.innerHTML = `<div class="empty sys">${ICON.offline}<h2>Keine Verbindung</h2><p>Die Daten konnten nicht geladen werden. Prüfe dein Netz und versuch es noch einmal.</p><button type="button" class="btn-primary" data-action="retry">Erneut versuchen</button><p class="tech">Technisch: ${esc(e?.message || 'unbekannt')}</p></div>`;
  }

  // ------------------------------------------------------------------
  // Admin
  // ------------------------------------------------------------------

  const matchDay = (m) => (m.start ? dayKey(m.start) : 'offen');

  function adminRow(m) {
    const meta = `am-${m.id}`;
    const pl = (s) => {
      const name = s === 1 ? m.player1 : m.player2;
      const sets = s === 1 ? m.sets1 : m.sets2;
      return `<div class="pl-row"><input name="player${s}" value="${esc(name || '')}" placeholder="offen" autocomplete="off" aria-label="Spieler ${s}"><input class="set-in" name="sets${s}" type="number" min="0" max="${m.ft}" inputmode="numeric" value="${sets ?? ''}" aria-label="Sätze ${esc(name || `Spieler ${s}`)}"></div>`;
    };
    return `<form class="arow" data-admin-match="${m.id}"><p class="arow-meta" id="${meta}">${esc(m.round.name)} · Position ${m.pos} · Best of ${m.round.best_of}${m.player1 || m.player2 ? `<span class="sr-only">: ${esc(pName(m, 1))} gegen ${esc(pName(m, 2))}</span>` : ''}</p><div class="duel"><div class="duel-head" aria-hidden="true"><span>Spieler</span><span>Sätze</span></div>${pl(1)}${pl(2)}</div><label class="f">Beginn (deutsche Zeit)<input name="starts_at" type="datetime-local" value="${toLocalInput(m.start)}"></label><div class="actions"><button type="button" class="btn-text danger" data-action="admin-delete-match" data-id="${m.id}" aria-describedby="${meta}">Löschen</button><button type="submit" class="btn" aria-describedby="${meta}">Speichern</button></div></form>`;
  }

  function renderAdmin() {
    if (!state.session?.is_admin) { location.hash = '#tippen'; return; }
    view.className = 'view adm';
    const days = [...new Set(state.matches.map(matchDay))];
    if (!state.adminDay || !days.includes(state.adminDay)) {
      const today = dayKey(new Date());
      state.adminDay = days.includes(today) ? today
        : days.find((d) => d !== 'offen' && d >= today) || days[0] || null;
    }
    const dayMatches = state.matches.filter((m) => matchDay(m) === state.adminDay);
    const rounds = Object.values(state.rounds).sort((a, b) => a.id - b.id);
    const dayLabel = (d) => `${d === 'offen' ? 'Ohne Termin' : fmtDayLong.format(new Date(`${d}T12:00:00`))} · ${plural(state.matches.filter((m) => matchDay(m) === d).length, 'Spiel', 'Spiele')}`;

    view.innerHTML = `<div class="rank-head adm-head"><h1>Admin</h1><p class="sub">Spiele, Ergebnisse und Profile verwalten</p></div>`
      + `<section class="adm-sec first"><h2>Automatik</h2><p class="sub">Was der automatische Abgleich zuletzt eingetragen hat. Konflikte werden nie überschrieben.</p><div id="botlog"><ul class="loglist is-loading">${'<li aria-hidden="true"><i class="skel w30"></i><i class="skel w20 r"></i><i class="skel w70 sm"></i></li>'.repeat(3)}</ul><p class="sr-only" role="status">Protokoll lädt …</p></div></section>`
      + `<section class="adm-sec"><h2>Spieltag</h2><p class="sub">Nur nötig, wenn die Automatik etwas nicht schafft. Der Sieger rückt automatisch in die nächste Runde.</p>${days.length
        ? `<label class="f">Spieltag<span class="select"><select name="day" data-action="admin-day">${days.map((d) => `<option value="${d}"${d === state.adminDay ? ' selected' : ''}>${esc(dayLabel(d))}</option>`).join('')}</select></span></label><div class="stack">${dayMatches.map(adminRow).join('')}</div>`
        : '<p class="adm-empty">Noch keine Spiele. Lege unten welche an oder importiere sie.</p>'}</section>`
      + `<section class="adm-sec"><h2>Spiel anlegen</h2><p class="sub">Gibt es Runde und Position schon, wird das Spiel aktualisiert.</p><form class="arow" id="newMatch"><div class="grid2"><label class="f">Runde<span class="select"><select name="round">${rounds.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></span></label><label class="f">Position im Baum<input name="pos" type="number" min="1" inputmode="numeric" required></label></div><div class="grid2"><label class="f">Spieler 1<input name="player1" placeholder="offen"></label><label class="f">Spieler 2<input name="player2" placeholder="offen"></label></div><label class="f">Beginn (deutsche Zeit)<input name="starts_at" type="datetime-local"></label><div class="actions"><button class="btn" type="submit">Anlegen</button></div></form></section>`
      + `<section class="adm-sec"><h2>Import</h2><p class="sub">JSON-Liste mit round, pos, player1, player2, starts_at (deutsche Zeit). Leere Felder bleiben unverändert.</p><form class="arow" id="importForm"><label class="f">JSON<textarea name="json" spellcheck="false" placeholder='[{"round":1,"pos":1,"player1":"…","player2":"…","starts_at":"2026-12-11 20:00"}]'></textarea></label><div class="actions"><button class="btn" type="submit">Importieren</button></div></form></section>`
      + `<section class="adm-sec"><h2>Profile</h2><p class="sub">PIN zurücksetzen oder Profile entfernen. Beim Löschen verschwinden auch die Tipps.</p><ul class="plist">${state.players.map((p) => {
        const me = p.id === state.session.id;
        return `<li><span class="pname">${esc(p.name)}${me ? '<span class="du"><span class="sr-only">, </span>du</span>' : ''}</span><button type="button" class="btn small" data-action="admin-reset" data-id="${p.id}" data-name="${esc(p.name)}" aria-label="PIN neu für ${esc(p.name)}">PIN neu</button>${me ? '<span aria-hidden="true"></span>' : `<button type="button" class="btn-text danger" data-action="admin-del-player" data-id="${p.id}" data-name="${esc(p.name)}" aria-label="${esc(p.name)} löschen">Löschen</button>`}</li>`;
      }).join('')}</ul></section>`
      + `<section class="adm-sec"><h2>Runden</h2><p class="sub">Ändern im Supabase Table Editor (Tabelle rounds).</p><table class="rounds"><thead><tr><th scope="col">Runde</th><th scope="col">Best of</th><th scope="col">Faktor</th></tr></thead><tbody>${rounds.map((r) => `<tr><th scope="row">${esc(r.name)}</th><td>${r.best_of}</td><td><span class="mult${r.multiplier > 1 ? ' x2' : ''}">×${r.multiplier}</span></td></tr>`).join('')}</tbody></table></section>`;
    loadBotLog();
  }

  const BOT_KIND = { neu: 'Neu', update: 'Update', ergebnis: 'Ergebnis', korrektur: 'Korrektur', konflikt: 'Konflikt', fehler: 'Fehler', sonder: 'Sondertipp' };

  async function loadBotLog() {
    if (!document.getElementById('botlog')) return;
    let html;
    try {
      const r = await rpc('admin_bot_log', { ...auth(), p_limit: 60 });
      const item = (x) => `<li class="k-${esc(x.kind)}"><span class="kind">${x.kind === 'konflikt' || x.kind === 'fehler' ? ICON.warn : ''}${esc(BOT_KIND[x.kind] || x.kind)}</span><span class="when">${fmtStamp.format(new Date(x.at))}</span><span class="what">${esc(darts(x.label))}${x.detail ? `<small>${esc(darts(x.detail))}</small>` : ''}</span></li>`;
      const head = r.log.slice(0, 5); const more = r.log.slice(5);
      html = r.log.length
        ? `<ul class="loglist" aria-label="Protokoll der Automatik">${head.map(item).join('')}</ul>${more.length ? `<details class="log-more"><summary>Ältere Einträge (${more.length})</summary><ul class="loglist" aria-label="Ältere Einträge">${more.map(item).join('')}</ul></details>` : ''}`
        : '<p class="adm-empty">Noch keine automatischen Einträge.</p>';
    } catch (e) {
      html = `<p class="adm-err" role="alert">${ICON.warn}<span>${isNetwork(e) ? 'Keine Verbindung. Das Protokoll konnte nicht geladen werden.' : esc(errText(e))}</span></p>`;
    }
    const el = document.getElementById('botlog');
    if (el) el.innerHTML = html;
  }

  // ------------------------------------------------------------------
  // Rahmen, Routing, Laden
  // ------------------------------------------------------------------

  // Klebende Ebenen: Höhen messen statt fester Pixelwerte, damit größere
  // Systemschrift Kopfzeile und Statusleiste nicht übereinanderschiebt.
  const topbar = document.querySelector('.topbar');
  function syncSticky() {
    document.body.style.setProperty('--tb-h', `${topbar.offsetHeight}px`);
    document.body.style.setProperty('--tabs-h', `${tabs.hidden ? 0 : tabs.offsetHeight}px`);
    markStuck();
    const sb = view.querySelector('.statusbar');
    if (sb) view.style.setProperty('--sb-h', `${sb.offsetHeight}px`);
  }
  // Die eigene Zeile in der Rangliste klebt oben oder unten, solange sie nicht an
  // ihrem Platz im Bild ist; dann bekommt sie einen Schatten, damit sie sich abhebt.
  function markStuck() {
    const me = view.querySelector('.board-list li.me');
    if (!me) return;
    const prev = me.previousElementSibling; const next = me.nextElementSibling;
    const r = me.getBoundingClientRect();
    const off = prev ? Math.abs(r.top - prev.getBoundingClientRect().bottom) > 1
      : next ? Math.abs(r.bottom - next.getBoundingClientRect().top) > 1 : false;
    me.classList.toggle('stuck', off);
  }
  let stuckRaf = 0;
  window.addEventListener('scroll', () => { if (!stuckRaf) stuckRaf = requestAnimationFrame(() => { stuckRaf = 0; markStuck(); }); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(syncSticky).observe(topbar);
  window.addEventListener('resize', syncSticky);

  const VIEWS = { tippen: renderTippen, live: renderLive, ergebnisse: renderErgebnisse, rangliste: renderRangliste, admin: renderAdmin, sondertipps: renderBonus };

  function renderFrame() {
    document.getElementById('brandTitle').textContent = CFG.title || 'WM-Tippspiel';
    document.getElementById('brandSub').textContent = CFG.subtitle || '';
    document.title = CFG.title || 'WM-Tippspiel';
    if (!state.session) return;
    document.body.classList.remove('auth-shell');
    tabs.hidden = false;
    document.getElementById('adminTab').hidden = !state.session.is_admin;
    if (!who.querySelector('[data-action="refresh"]')) {
      who.innerHTML = `<span class="me">${esc(state.session.name)}</span><button type="button" class="icon-btn" data-action="refresh" aria-label="Aktualisieren">${ICON.refresh}</button><button type="button" class="icon-btn" data-action="logout" aria-label="Abmelden">${ICON.logout}</button>`;
    } else {
      who.querySelector('.me').textContent = state.session.name;
    }
  }

  function currentView() {
    const v = location.hash.replace('#', '');
    return VIEWS[v] || v === 'info' ? v : 'tippen';
  }

  function route(enter = false) {
    state.enter = enter;
    if (!configured) return renderSetup();
    renderFrame();
    const info = location.hash === '#info';
    foot.hidden = info;
    if (info) return renderInfo();
    if (!state.teamCode) return renderCode();
    if (!state.loaded) return state.loadError ? renderOffline(state.loadError) : renderLoading();
    view.removeAttribute('aria-busy');
    if (!state.session) return renderAuth();
    const v = currentView();
    const tab = v;
    for (const a of tabs.querySelectorAll('a')) a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false');
    liveIndicator();
    view.className = 'view';
    bracketTeardown();
    VIEWS[v]();
    syncSticky();
  }

  // Punkt am Live-Tab, solange Spiele laufen oder auf ihr Ergebnis warten.
  function liveIndicator() {
    const n = liveMatches().length;
    const a = tabs.querySelector('[data-tab="live"]');
    if (!a) return;
    a.classList.toggle('has-live', n > 0);
    a.querySelector('.sr-only').textContent = n ? `, ${plural(n, 'Spiel', 'Spiele')} ohne Ergebnis` : '';
  }

  function setBusy(on) {
    const b = who.querySelector('[data-action="refresh"]');
    if (!b) return;
    b.classList.toggle('is-busy', on);
    b.setAttribute('aria-label', on ? 'Wird aktualisiert' : 'Aktualisieren');
    on ? b.setAttribute('aria-busy', 'true') : b.removeAttribute('aria-busy');
  }

  let loading = null;
  async function reload(silent) {
    if (loading) return loading;
    if (!state.teamCode) { route(); return false; }
    setBusy(true);
    loading = (async () => {
      try {
        await loadAll();
      } catch (e) {
        if (e.code === 'team_code') { forgetCode(); route(); return false; }
        if (!state.loaded) { state.loadError = e; route(); return false; }
        if (!silent) toast('Keine Verbindung. Die Daten sind vom letzten Laden.', true, { label: 'Erneut versuchen', fn: () => reload() });
        return false;
      } finally {
        setBusy(false);
        loading = null;
      }
      const y = window.scrollY;
      route(!state.renderedOnce);
      state.renderedOnce = true;
      window.scrollTo(0, y);
      return true;
    })();
    return loading;
  }

  const isEditing = () => view.contains(document.activeElement) &&
    /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const isSaving = () => Object.keys(state.savePhase).length > 0;

  // ------------------------------------------------------------------
  // Rückmeldungen
  // ------------------------------------------------------------------

  let toastTimer; let toastAction = null;
  function toast(msg, isErr, action) {
    clearTimeout(toastTimer);
    toastAction = action?.fn || null;
    toastEl.innerHTML = `${isErr ? ICON.warn : ''}<span>${esc(msg)}</span>${action ? `<button type="button" class="toast-action">${esc(action.label)}</button>` : ''}`;
    toastEl.className = `toast show${isErr ? ' err' : ''}`;
    toastTimer = setTimeout(hideToast, action ? 5000 : isErr ? 4200 : 1800);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    toastEl.classList.remove('show');
    toastAction = null;
    toastTimer = setTimeout(() => { if (!toastEl.classList.contains('show')) toastEl.innerHTML = ''; }, 260);
  }
  toastEl.addEventListener('click', (ev) => {
    if (!ev.target.closest('.toast-action')) return;
    const fn = toastAction;
    hideToast();
    fn?.();
  });

  function announce(msg) {
    liveEl.textContent = '';
    setTimeout(() => { liveEl.textContent = msg; }, 30);
  }

  function setButtonBusy(btn, text) {
    btn.dataset.label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="btn-spin" aria-hidden="true"></span>${text}`;
  }
  function resetButton(btn) {
    if (btn.dataset.label != null) btn.innerHTML = btn.dataset.label;
    btn.disabled = false;
  }

  // ------------------------------------------------------------------
  // Aktionen
  // ------------------------------------------------------------------

  view.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-action]');
    if (!b || b.tagName === 'SELECT') return;
    const a = b.dataset.action;
    const id = b.dataset.id ? Number(b.dataset.id) : null;

    if (a === 'authmode') { state.authMode = b.dataset.mode; renderAuth(); view.querySelector(`[data-mode="${b.dataset.mode}"]`)?.focus(); return; }
    if (a === 'filter') {
      state.filter = b.dataset.f;
      state.filterIds = state.filter === 'offen' ? untippedIds() : null;
      renderTippen(); syncSticky();
      view.querySelector(`.chip[data-f="${state.filter}"]`)?.focus();
      return;
    }
    if (a === 'result-mode') {
      state.resultMode = b.dataset.mode;
      bracketTeardown();
      renderErgebnisse(); syncSticky();
      view.querySelector(`[data-action="result-mode"][data-mode="${state.resultMode}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (a === 'bracket-player') {
      const k = b.closest('.bk-box')?.dataset.k;
      const name = b.dataset.name;
      state.bracketPlayer = state.bracketPlayer === name ? null : name;
      renderBracket();
      view.querySelector(`.bk-box[data-k="${k}"] [data-name="${CSS.escape(name)}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (a === 'day-prev') return goDay(-1, '[data-action="day-prev"]');
    if (a === 'day-next') return goDay(1, '[data-action="day-next"]');
    if (a === 'day-latest') return goDay('latest');
    if (a === 'retry') {
      b.disabled = true;
      const ok = await reload();
      if (ok) view.querySelector('h1, [tabindex="-1"], button')?.focus();
      else view.querySelector('[data-action="retry"]')?.focus();
      return;
    }
    if (a === 'bq-open') {
      const q = b.dataset.q;
      state.bonusOpen = state.bonusOpen === q ? null : q;
      state.bonusSearch = '';
      renderBonus();
      const sec = view.querySelector(`#bq-${q}`);
      (state.bonusOpen ? sec?.querySelector('[data-action="bq-search"], .bq-opt') : sec?.querySelector('[data-action="bq-open"]'))?.focus();
      return;
    }
    if (a === 'bq-pick') {
      const q = b.dataset.q; const v = b.dataset.v;
      if (state.myBonus[q]?.answer === v) { state.bonusOpen = null; renderBonus(); view.querySelector(`#bq-${q} [data-action="bq-open"]`)?.focus(); return; }
      return saveBonus(q, v);
    }
    if (a === 'bq-clear') return saveBonus(b.dataset.q, null);

    if (a === 'pick') {
      const m = state.matches.find((x) => x.id === id);
      if (!m) return;
      const t = state.myTips[id];
      const pick = Number(b.dataset.pick);
      if (t?.pick === pick) return saveTip(id, null, null);
      state.hit = { id, sel: `[data-action="pick"][data-pick="${pick}"]` };
      // Entschieden: Beim Wechsel des Siegers wird das exakte Ergebnis zurückgesetzt.
      return saveTip(id, pick, null);
    }
    if (a === 'exact') {
      const t = state.myTips[id];
      const card = b.closest('.match');
      if (card?.classList.contains('locked')) return;
      if (!t) { nudge(id); return; }
      const l = Number(b.dataset.l);
      if (t.loser_sets !== l) state.hit = { id, sel: `[data-action="exact"][data-l="${l}"]` };
      return saveTip(id, t.pick, t.loser_sets === l ? null : l);
    }

    if (a === 'admin-delete-match') {
      if (!confirm('Spiel samt aller Tipps löschen?')) return;
      try { await rpc('admin_delete_match', { ...auth(), p_match: id }); toast('Spiel gelöscht'); reload(true); }
      catch (e) { toast(errText(e), true); }
      return;
    }
    if (a === 'admin-reset') {
      const pin = prompt(`Neue 4-stellige PIN für ${b.dataset.name}:`);
      if (pin == null) return;
      try {
        await rpc('admin_reset_pin', { ...auth(), p_target: id, p_new_pin: pin.trim() });
        if (id === state.session.id) writeSession({ ...state.session, pin: pin.trim() });
        toast('PIN zurückgesetzt');
      } catch (e) { toast(errText(e), true); }
      return;
    }
    if (a === 'admin-del-player') {
      if (!confirm(`${b.dataset.name} und alle Tipps löschen? Das lässt sich nicht rückgängig machen.`)) return;
      try { await rpc('admin_delete_player', { ...auth(), p_target: id }); toast('Profil gelöscht'); reload(true); }
      catch (e) { toast(errText(e), true); }
    }
  });

  // Spielersuche in den Sondertipps: nur die Liste neu zeichnen, damit der Fokus im Feld bleibt.
  view.addEventListener('input', (ev) => {
    const inp = ev.target.closest('[data-action="bq-search"]');
    if (!inp) return;
    state.bonusSearch = inp.value;
    const q = state.bonus?.questions.find((x) => x.id === inp.dataset.q);
    const box = view.querySelector(`[data-list="${inp.dataset.q}"]`);
    if (q && box) box.innerHTML = bonusList(q);
  });

  view.addEventListener('change', (ev) => {
    if (ev.target.matches('[data-action="admin-day"]')) {
      state.adminDay = ev.target.value;
      renderAdmin();
      view.querySelector('[data-action="admin-day"]')?.focus();
    }
  });

  // Wischen auf der Ergebnis-Seite blättert zwischen den Spieltagen.
  let swipe = null;
  view.addEventListener('touchstart', (ev) => {
    swipe = currentView() === 'ergebnisse' && state.resultMode === 'tage' && ev.touches.length === 1
      ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() } : null;
  }, { passive: true });
  view.addEventListener('touchend', (ev) => {
    if (!swipe) return;
    const dx = ev.changedTouches[0].clientX - swipe.x;
    const dy = ev.changedTouches[0].clientY - swipe.y;
    const fast = Date.now() - swipe.t < 600;
    swipe = null;
    if (fast && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) goDay(dx < 0 ? 1 : -1);
  }, { passive: true });

  // Auf- und Zuklappen der Ergebnisse merken; beim Öffnen fährt die Tippliste herein.
  view.addEventListener('click', (ev) => {
    const sum = ev.target.closest('details[data-result] > summary');
    if (!sum) return;
    const d = sum.parentElement;
    const opening = !d.open;
    state.resultOpen[d.dataset.result] = opening;
    d.classList.toggle('reveal', opening);
  });

  who.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-action]');
    if (!b) return;
    if (b.dataset.action === 'logout') {
      if (!confirm('Abmelden? Zum Wiederkommen brauchst du deine PIN.')) return;
      writeSession(null); state.myTips = {}; state.resultOpen = {}; state.resultDay = null;
      who.innerHTML = ''; location.hash = ''; route();
    }
    if (b.dataset.action === 'refresh') reload();
  });

  view.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const fd = Object.fromEntries(new FormData(f));
    const btn = f.querySelector('[type="submit"]');

    if (f.classList.contains('bq-num')) {
      const v = String(fd.n || '').trim();
      if (v && !/^[0-9]{1,6}$/.test(v)) { toast('Bitte nur eine ganze Zahl eingeben.', true); f.querySelector('input')?.focus(); return; }
      return saveBonus(f.dataset.q, v || null);
    }

    if (f.id === 'codeForm') {
      const code = (fd.code || '').trim();
      const input = f.querySelector('[name="code"]');
      const fail = (msg) => {
        const p = f.querySelector('#codeErr');
        p.querySelector('span').textContent = msg;
        p.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'codeErr');
        input.focus();
      };
      if (!code) return fail('Bitte gib den Code ein.');
      setButtonBusy(btn, 'Prüft …');
      try {
        await rpc('list_players', { p_code: code });
        writeCode(code);
        state.codeError = null;
        state.loaded = false; state.loadError = null; state.renderedOnce = false;
        renderLoading();
        await reload(true);
        window.scrollTo(0, 0);
      } catch (e) {
        resetButton(btn);
        fail(e.code === 'team_code' ? ERRORS.team_code : errText(e));
      }
      return;
    }

    if (f.id === 'authForm') {
      const mode = state.players.length ? state.authMode : 'register';
      const name = (fd.name || '').trim();
      if (!name) return authError(f, mode === 'login' ? 'Bitte wähle deinen Namen.' : ERRORS.name_invalid, 'name');
      if (!/^\d{4}$/.test(fd.pin || '')) return authError(f, ERRORS.pin_invalid, 'pin');
      if (mode === 'register' && fd.pin !== fd.pin2) return authError(f, 'Die beiden PINs stimmen nicht überein.', 'pin2');
      setButtonBusy(btn, mode === 'login' ? 'Anmelden …' : 'Profil anlegen …');
      try {
        const r = await rpc(mode === 'login' ? 'login' : 'register_player', { p_name: name, p_pin: fd.pin, ...team() });
        writeSession({ id: r.player_id, name: r.name, pin: fd.pin, is_admin: r.is_admin });
        lastName.set(r.name);
        state.renderedOnce = false;
        location.hash = '#tippen';
        await reload(true);
        window.scrollTo(0, 0);
      } catch (e) {
        if (e.code === 'team_code') { forgetCode(); route(); return; }
        resetButton(btn);
        const field = e.code === 'name_taken' || e.code === 'name_invalid' || e.code === 'unknown' ? 'name' : 'pin';
        authError(f, errText(e), field);
      }
      return;
    }

    if (!state.session?.is_admin) return;
    setButtonBusy(btn, 'Speichert …');
    try {
      if (f.id === 'newMatch') {
        await rpc('admin_save_match', {
          ...auth(), p_round: Number(fd.round), p_pos: Number(fd.pos),
          p_player1: fd.player1 || null, p_player2: fd.player2 || null, p_starts_at: fd.starts_at || null
        });
        toast('Gespeichert');
      } else if (f.id === 'importForm') {
        let list;
        try { list = JSON.parse(fd.json); } catch { throw Object.assign(new Error('Das ist kein gültiges JSON.'), { code: '' }); }
        const r = await rpc('admin_import', { ...auth(), p_matches: list });
        toast(`${plural(r.count, 'Spiel', 'Spiele')} importiert`);
      } else if (f.dataset.adminMatch) {
        const m = state.matches.find((x) => x.id === Number(f.dataset.adminMatch));
        const changedMeta = (fd.player1 || '') !== (m.player1 || '') || (fd.player2 || '') !== (m.player2 || '') ||
          fd.starts_at !== toLocalInput(m.start);
        if (changedMeta) {
          await rpc('admin_save_match', {
            ...auth(), p_round: m.round_id, p_pos: m.pos,
            p_player1: fd.player1 || null, p_player2: fd.player2 || null, p_starts_at: fd.starts_at || null
          });
        }
        const s1 = fd.sets1 === '' ? null : Number(fd.sets1);
        const s2 = fd.sets2 === '' ? null : Number(fd.sets2);
        const changedRes = s1 !== m.sets1 || s2 !== m.sets2;
        if (changedRes) await rpc('admin_set_result', { ...auth(), p_match: m.id, p_sets1: s1, p_sets2: s2 });
        toast(changedMeta || changedRes ? 'Gespeichert' : 'Keine Änderung');
      }
      await reload(true);
    } catch (e) {
      resetButton(btn);
      toast(errText(e), true);
    }
  });

  window.addEventListener('hashchange', () => {
    if (location.hash === '#me') return;
    if (takeCodeFromHash()) { state.loaded = false; state.loadError = null; route(); if (configured) reload(true); return; }
    route(true);
    window.scrollTo(0, 0);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && configured && state.loaded && !isEditing() && !isSaving()) reload(true);
  });

  // Countdown und Tippschluss aktuell halten, Daten regelmäßig nachladen.
  setInterval(() => {
    if (!state.loaded || document.hidden || !state.session) return;
    const wasOpen = openMatches().length;
    refreshStatus();
    if (isEditing() || isSaving()) return;
    if (wasOpen !== openMatches().length) reload(true);
    else if (currentView() === 'tippen' && !view.contains(document.activeElement)) {
      const y = window.scrollY; renderTippen(); syncSticky(); window.scrollTo(0, y);
    }
  }, 60000);
  setInterval(() => { if (state.loaded && !document.hidden && !isEditing() && !isSaving()) reload(true); }, 180000);

  takeCodeFromHash();
  route();
  if (configured) reload(true);
})();
