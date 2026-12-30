(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const PREVIEWS = window.PULCINELLA_RECIPE_PREVIEWS || {};
  const asset = (file) => `../componi/assets/${file}`;
  const hdPizzaSrc = (id) => `pizzas/${id}.webp`;
  let introOpen = true;

  const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>';
  const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>';
  const SOUND_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const SOUND_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6m0-6 6 6"/></svg>';
  const MUSIC_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
  const MUSIC_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>';
  const MODE_ENDLESS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8Z"/></svg>';
  const MODE_DAILY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 9.5h17"/><path d="m12 12.4.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3Z"/></svg>';
  const CROWN_MAESTRO_SVG = '<svg viewBox="0 0 68 44" aria-hidden="true"><path d="M10 34 6 12l15 10L34 6l13 16 15-10-4 22Z" fill="#ffd233" stroke="#164e24" stroke-width="2.8" stroke-linejoin="round"/><rect x="10" y="34" width="48" height="6" rx="3" fill="#1a6b2a" stroke="#164e24" stroke-width="2.2"/><circle cx="34" cy="24" r="3.4" fill="#1ebe4a" stroke="#164e24" stroke-width="1.4"/><circle cx="20" cy="26" r="2.4" fill="#fffdf6" stroke="#164e24" stroke-width="1.2"/><circle cx="48" cy="26" r="2.4" fill="#fffdf6" stroke="#164e24" stroke-width="1.2"/></svg>';
  const CROWN_LEGGENDA_SVG = '<svg viewBox="0 0 68 44" aria-hidden="true"><path d="M9 34 5 11l16 11L34 4l13 18 16-11-4 23Z" fill="#ffe259" stroke="#3a2208" stroke-width="2.8" stroke-linejoin="round"/><rect x="9" y="33" width="50" height="7" rx="3.5" fill="#cc1515" stroke="#3a2208" stroke-width="2.2"/><circle cx="34" cy="22" r="4" fill="#cc1515" stroke="#3a2208" stroke-width="1.5"/><circle cx="19" cy="25" r="2.8" fill="#1ebe4a" stroke="#3a2208" stroke-width="1.3"/><circle cx="49" cy="25" r="2.8" fill="#1ebe4a" stroke="#3a2208" stroke-width="1.3"/><circle cx="34" cy="5" r="3" fill="#fff8c4" stroke="#3a2208" stroke-width="1.3"/></svg>';
  const STAR_SVG = (posCls = '', idx = 0, lit = false) => {
    const gid = `starGrad${idx}`;
    return `<svg class="${posCls}" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff4a3"/>
          <stop offset="52%" stop-color="#ffd233"/>
          <stop offset="100%" stop-color="#e88900"/>
        </linearGradient>
      </defs>
      <path class="star-base" d="M20 3.2 25.1 13.6 36.6 15.2 28.3 23.3 30.3 34.7 20 29.3 9.7 34.7 11.7 23.3 3.4 15.2 14.9 13.6Z" fill="${lit ? `url(#${gid})` : '#e6dfd2'}" stroke="${lit ? '#3a2208' : '#786e63'}" stroke-width="2.4" stroke-linejoin="round"/>
      ${lit ? '<path d="M20 7.4 23.4 14.5 31.1 15.6 25.5 21 20 18.2Z" fill="#ffffff" opacity="0.46"/>' : ''}
    </svg>`;
  };

  // Tutte le 40 pizze ufficiali del menu Pulcinella (caricate on-demand per fluidità massima)
  const PIZZAS = [
    { id: 'marinara', name: 'Marinara' },
    { id: 'margherita', name: 'Margherita' },
    { id: 'funghi', name: 'Funghi freschi' },
    { id: 'wurstel', name: 'Würstel' },
    { id: 'primavera', name: 'Primavera' },
    { id: 'bufalona', name: 'Bufalona', vip: true },
    { id: 'chips', name: 'Chips' },
    { id: 'salsiccia', name: 'Salsiccia' },
    { id: 'napoli', name: 'Napoli' },
    { id: 'diavola', name: 'Diavola' },
    { id: 'prosciutella', name: 'Prosciutella' },
    { id: 'verdure', name: 'Verdure' },
    { id: 'prosciutto-funghi', name: 'Prosciutto e funghi' },
    { id: 'tonno-cipolla', name: 'Tonno e cipolla' },
    { id: 'contadina', name: 'Contadina' },
    { id: 'quattro-formaggi', name: 'Quattro formaggi' },
    { id: 'america', name: 'America' },
    { id: 'quattro-stagioni', name: 'Quattro stagioni' },
    { id: 'prelibatezza', name: 'Prelibatezza', vip: true },
    { id: 'capricciosa', name: 'Capricciosa', vip: true },
    { id: 'caprese', name: 'Caprese' },
    { id: 'anima-core', name: 'Anima e core', vip: true },
    { id: 'calabrese', name: 'Calabrese' },
    { id: 'dolcepiccante', name: 'Dolcepiccante' },
    { id: 'guancia', name: 'Guancia a guancia', vip: true },
    { id: 'bomba', name: 'Bomba' },
    { id: 'tirolese', name: 'Tirolese' },
    { id: 'campagnola', name: 'Campagnola' },
    { id: 'pulcinella', name: 'Pulcinella', vip: true },
    { id: 'pepper-dry', name: 'Pepper dry' },
    { id: 'ghiottona', name: 'Ghiottona' },
    { id: 'fume', name: 'Fumè' },
    { id: 'golosa', name: 'Golosa' },
    { id: 'fuoco', name: 'Fuoco' },
    { id: 'brooklyn', name: 'Brooklyn' },
    { id: 'friarelli', name: 'Friarelli' },
    { id: 'sottobosco', name: 'Sottobosco', vip: true },
    { id: 'bresaola', name: 'Bresaola', vip: true },
    { id: 'consigliata', name: 'Consigliata', vip: true },
    { id: 'porcina', name: 'Porcina', vip: true }
  ];
  const VIP_PIZZAS = PIZZAS.filter((p) => p.vip);

  const RANKS = [
    { min: 0, name: 'Apprendista' },
    { min: 1400, name: 'Aiuto Pizzaiolo' },
    { min: 3800, name: 'Pizzaiolo Esperto' },
    { min: 7500, name: 'Capolavoro al Banco' },
    { min: 15000, name: 'Maestro di Patù' },
    { min: 28000, name: 'Leggenda di Patù' }
  ];
  const rankFor = (pts) => {
    let out = RANKS[0].name;
    for (const r of RANKS) if (pts >= r.min) out = r.name;
    return out;
  };

  // Micro-missions cycle
  const MISSIONS = [
    { id: 'two_perf', text: '2 Perfette di fila', target: 2, reward: 250 },
    { id: 'pend_out', text: 'Pendolo all’andata', target: 1, reward: 200 },
    { id: 'clean_3', text: '3 pizze senza errori', target: 3, reward: 220 },
    { id: 'turn_ok', text: 'Gira 1 pizza a 180°', target: 1, reward: 200 },
    { id: 'risk_hit', text: 'Prendi una Croccante ×2', target: 1, reward: 300 },
    { id: 'vip_ok', text: 'Sforna una Pizza VIP', target: 1, reward: 350 },
    { id: 'fever_on', text: 'Attiva Bonus ×2', target: 1, reward: 300 }
  ];

  // Deterministic PRNG for daily challenge
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Storage helpers
  const BEST_KEY = 'pulcinella-forno430-best';
  const ALBUM_KEY = 'pulcinella-forno430-album';
  const AUDIO_KEY = 'pulcinella-forno430-audio';
  const MUSIC_KEY = 'pulcinella-forno430-music';
  const LB_ENDPOINT = 'https://dbsqtfloikeobedbdgfy.supabase.co/functions/v1/sforna-leaderboard';
  const LB_PLAYER_KEY = 'pulcinella-sforna-player-id';
  const LB_NICK_KEY = 'pulcinella-sforna-nickname';
  const safeGet = (k, fb = '') => { try { const v = localStorage.getItem(k); return v === null ? fb : v; } catch { return fb; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  function generateUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getOrCreatePlayerId() {
    const existing = safeGet(LB_PLAYER_KEY, '');
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(existing)) {
      return existing.toLowerCase();
    }
    const created = generateUuid().toLowerCase();
    safeSet(LB_PLAYER_KEY, created);
    return created;
  }

  let lbPlayerId = getOrCreatePlayerId();
  let lbSavedNick = safeGet(LB_NICK_KEY, '').trim();
  let lbRunToken = '';
  let lbRunTokenPromise = null;
  let lbCutoff = 0;
  let lbTotalPlayers = 0;
  let lbLastResult = null;
  let lbRenameMode = false;
  let lbOffline = false;
  let lbBusy = false;
  let lbSummaryGen = 0;
  let lbMeLocked = false;
  let lbModalOpen = false;
  let lbPendingScore = 0;
  let lbPendingLevel = 1;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function lbFetch(path, options = {}, timeoutMs = 6500) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : 0;
    try {
      const res = await fetch(`${LB_ENDPOINT}${path}`, {
        ...options,
        signal: ctrl ? ctrl.signal : undefined,
        headers: {
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...(options.headers || {})
        }
      });
      let data = null;
      try { data = await res.json(); } catch {}
      return { ok: res.ok, status: res.status, data };
    } finally {
      if (tid) clearTimeout(tid);
    }
  }

  function startLeaderboardSession() {
    lbRunToken = '';
    if (mode !== 'endless') {
      lbRunTokenPromise = null;
      return;
    }
    const pid = lbPlayerId;
    lbRunTokenPromise = lbFetch('?action=start', {
      method: 'POST',
      body: JSON.stringify({ player_id: pid, mode: 'endless' })
    }, 6000).then((res) => {
      if (res.ok && res.data?.run_token) {
        lbRunToken = String(res.data.run_token);
        lbOffline = false;
        return lbRunToken;
      }
      return '';
    }).catch(() => {
      lbOffline = true;
      return '';
    });
  }

  function setLbSummaryError(msg) {
    const errEl = $('#lb-error');
    if (!errEl) return;
    if (!msg) {
      errEl.hidden = true;
      errEl.textContent = '';
    } else {
      errEl.textContent = msg;
      errEl.hidden = false;
    }
  }

  function showLbSavedView(statusText, canRename) {
    const box = $('#lb-summary-box');
    const line = $('#lb-status-line');
    const form = $('#lb-nick-form');
    const renameBtn = $('#lb-rename-btn');
    if (!box || !line || !form || !renameBtn) return;
    lbRenameMode = false;
    box.hidden = false;
    line.className = 'lb-status-line is-ok';
    line.textContent = statusText;
    form.hidden = true;
    setLbSummaryError('');
    renameBtn.hidden = !canRename;
  }

  function showLbNickForm(statusText, prefill, isRename = false) {
    const box = $('#lb-summary-box');
    const line = $('#lb-status-line');
    const form = $('#lb-nick-form');
    const input = $('#lb-nick-input');
    const btn = $('#lb-save-btn');
    const renameBtn = $('#lb-rename-btn');
    if (!box || !line || !form || !input || !btn || !renameBtn) return;
    lbRenameMode = isRename;
    box.hidden = false;
    line.className = 'lb-status-line';
    line.textContent = statusText;
    form.hidden = false;
    input.value = prefill || '';
    btn.textContent = isRename ? 'Aggiorna' : 'Salva';
    btn.disabled = false;
    renameBtn.hidden = true;
    setLbSummaryError('');
  }

  async function evaluateSummaryLeaderboard(runScore, runLevel) {
    const box = $('#lb-summary-box');
    const openBtn = $('#open-lb-btn');
    if (!box || !openBtn) return;
    const gen = ++lbSummaryGen;
    lbLastResult = null;
    lbPendingScore = runScore;
    lbPendingLevel = runLevel;
    box.hidden = true;
    setLbSummaryError('');

    if (mode !== 'endless') {
      openBtn.hidden = true;
      return;
    }
    openBtn.hidden = false;
    if (runScore < 50) return;

    if (!lbRunToken && lbRunTokenPromise) {
      await lbRunTokenPromise;
      if (gen !== lbSummaryGen || phase !== 'summary') return;
    }

    let topRes;
    try {
      topRes = await lbFetch(`?action=top&mode=endless&player_id=${encodeURIComponent(lbPlayerId)}`);
    } catch {
      lbOffline = true;
      box.hidden = true;
      return;
    }
    if (gen !== lbSummaryGen || phase !== 'summary') return;
    if (!topRes.ok || !topRes.data) {
      lbOffline = true;
      box.hidden = true;
      return;
    }

    lbOffline = false;
    lbCutoff = Number(topRes.data.cutoff_score) || 0;
    lbTotalPlayers = Number(topRes.data.total_players) || 0;
    const me = topRes.data.me || null;
    lbMeLocked = Boolean(me?.nickname_locked);

    // Below Top 100 cutoff: NO nickname input, nothing saved!
    if (lbTotalPlayers >= 100 && runScore <= lbCutoff) {
      const needed = lbCutoff + 1;
      const line = $('#lb-status-line');
      const form = $('#lb-nick-form');
      const renameBtn = $('#lb-rename-btn');
      if (line && form && renameBtn) {
        box.hidden = false;
        form.hidden = true;
        renameBtn.hidden = true;
        line.className = 'lb-status-line is-warn';
        line.textContent = `Per la Top 100 servono ${needed} pt (+${needed - runScore})`;
      }
      lbLastResult = { qualified: false, saved: false, cutoff_score: lbCutoff };
      return;
    }

    // Returning player did not beat existing personal best
    if (me && runScore <= Number(me.score)) {
      lbLastResult = { qualified: true, saved: false, rank: me.rank, nickname: me.nickname, nickname_locked: lbMeLocked };
      if (!lbMeLocked && me.nickname) {
        lbSavedNick = me.nickname;
        safeSet(LB_NICK_KEY, lbSavedNick);
      }
      showLbSavedView(`Record attuale: #${me.rank} · ${me.nickname}`, !lbMeLocked);
      return;
    }

    // Returning player with saved nickname OR moderation-locked nickname: auto-update silently!
    const canAutoSubmit = Boolean(lbRunToken && ((me && (me.nickname_locked || me.nickname)) || lbSavedNick));
    if (canAutoSubmit) {
      const payload = {
        run_token: lbRunToken,
        player_id: lbPlayerId,
        mode: 'endless',
        score: runScore,
        level: runLevel
      };
      if (!lbMeLocked) {
        payload.nickname = lbSavedNick || me?.nickname || '';
      }
      let subRes;
      try {
        subRes = await lbFetch('?action=submit', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch {
        lbOffline = true;
        box.hidden = true;
        return;
      }
      if (gen !== lbSummaryGen || phase !== 'summary') return;
      if (subRes.ok && subRes.data) {
        lbRunToken = '';
        lbLastResult = subRes.data;
        lbMeLocked = Boolean(subRes.data.nickname_locked);
        if (subRes.data.nickname && !lbMeLocked) {
          lbSavedNick = subRes.data.nickname;
          safeSet(LB_NICK_KEY, lbSavedNick);
        }
        if (subRes.data.qualified === false) {
          const needed = (Number(subRes.data.cutoff_score) || 0) + 1;
          const line = $('#lb-status-line');
          if (line) {
            box.hidden = false;
            $('#lb-nick-form').hidden = true;
            $('#lb-rename-btn').hidden = true;
            line.className = 'lb-status-line is-warn';
            line.textContent = `Per la Top 100 servono ${needed} pt (+${needed - runScore})`;
          }
          return;
        }
        const label = subRes.data.saved
          ? `In Top 100! #${subRes.data.rank} · ${subRes.data.nickname}`
          : `Record attuale: #${subRes.data.rank} · ${subRes.data.nickname}`;
        showLbSavedView(label, !lbMeLocked);
        return;
      }
      if (subRes.status === 422) {
        showLbNickForm('Scegli un nickname per la Top 100', lbSavedNick, false);
        setLbSummaryError(subRes.data?.message || 'Scegli un altro nickname.');
        return;
      }
      // Token missing/expired or anti-cheat rejected silently
      box.hidden = true;
      return;
    }

    // First-time qualifier: show nickname input form!
    if (!lbRunToken) {
      box.hidden = true;
      return;
    }
    showLbNickForm('Sei da Top 100! Entra in classifica', lbSavedNick, false);
  }

  async function handleLbFormSubmit(e) {
    e.preventDefault();
    if (lbBusy) return;
    const input = $('#lb-nick-input');
    const btn = $('#lb-save-btn');
    if (!input || !btn) return;
    const nick = input.value.trim().replace(/\s+/g, ' ');
    if (nick.length < 3 || nick.length > 14) {
      setLbSummaryError('Inserisci un nickname da 3 a 14 caratteri.');
      input.focus();
      return;
    }

    lbBusy = true;
    btn.disabled = true;
    setLbSummaryError('');

    try {
      if (lbRenameMode) {
        const res = await lbFetch('?action=rename', {
          method: 'POST',
          body: JSON.stringify({ player_id: lbPlayerId, mode: 'endless', nickname: nick })
        });
        if (!res.ok) {
          if (res.status === 403) {
            lbMeLocked = true;
            showLbSavedView('Nickname bloccato dalla moderazione', false);
            return;
          }
          setLbSummaryError(res.data?.message || 'Impossibile aggiornare il nickname.');
          return;
        }
        lbSavedNick = res.data.nickname;
        safeSet(LB_NICK_KEY, lbSavedNick);
        const rankTxt = lbLastResult?.rank ? `#${lbLastResult.rank} · ` : '';
        showLbSavedView(`Nome aggiornato: ${rankTxt}${lbSavedNick}`, true);
        return;
      }

      if (!lbRunToken && lbRunTokenPromise) {
        await lbRunTokenPromise;
      }
      if (!lbRunToken) {
        setLbSummaryError('Sessione non disponibile. Riprova in una nuova partita.');
        return;
      }

      const res = await lbFetch('?action=submit', {
        method: 'POST',
        body: JSON.stringify({
          run_token: lbRunToken,
          player_id: lbPlayerId,
          mode: 'endless',
          score: lbPendingScore,
          level: lbPendingLevel,
          nickname: nick
        })
      });

      if (res.status === 422) {
        setLbSummaryError(res.data?.message || 'Scegli un altro nickname.');
        input.focus();
        return;
      }
      if (!res.ok || !res.data) {
        setLbSummaryError(res.data?.message || 'Errore durante il salvataggio. Riprova.');
        return;
      }

      lbRunToken = '';
      lbLastResult = res.data;
      lbMeLocked = Boolean(res.data.nickname_locked);
      if (res.data.qualified === false) {
        const needed = (Number(res.data.cutoff_score) || 0) + 1;
        const line = $('#lb-status-line');
        if (line) {
          line.className = 'lb-status-line is-warn';
          line.textContent = `Per la Top 100 servono ${needed} pt`;
        }
        $('#lb-nick-form').hidden = true;
        return;
      }
      if (res.data.nickname && !lbMeLocked) {
        lbSavedNick = res.data.nickname;
        safeSet(LB_NICK_KEY, lbSavedNick);
      }
      showLbSavedView(`Salvato! #${res.data.rank} in Top 100 · ${res.data.nickname}`, !lbMeLocked);
    } catch {
      setLbSummaryError('Connessione assente. Riprova tra poco.');
    } finally {
      lbBusy = false;
      btn.disabled = false;
    }
  }

  async function openLeaderboard() {
    const ov = $('#leaderboard-overlay');
    const list = $('#lb-list');
    const meBar = $('#lb-me-bar');
    if (!ov || !list || !meBar) return;
    lbModalOpen = true;
    ov.hidden = false;
    meBar.hidden = true;
    list.innerHTML = '<div class="lb-empty">Caricamento classifica…</div>';

    try {
      const res = await lbFetch(`?action=top&mode=endless&player_id=${encodeURIComponent(lbPlayerId)}`);
      if (!res.ok || !res.data) throw new Error('bad_response');
      lbOffline = false;
      const entries = Array.isArray(res.data.entries) ? res.data.entries : [];
      lbCutoff = Number(res.data.cutoff_score) || 0;
      lbTotalPlayers = Number(res.data.total_players) || entries.length;
      const me = res.data.me || null;
      lbMeLocked = Boolean(me?.nickname_locked);

      if (!entries.length) {
        list.innerHTML = '<div class="lb-empty">Nessun punteggio ancora.<br>Sforna la prima pizza in classifica!</div>';
      } else {
        list.innerHTML = entries.map((row) => {
          const r = Number(row.rank);
          const podCls = r === 1 ? ' is-podium-1' : r === 2 ? ' is-podium-2' : r === 3 ? ' is-podium-3' : '';
          const meCls = row.is_me ? ' is-me' : '';
          const badge = row.is_me ? '<span class="lb-you-badge">Tu</span>' : '';
          return `<div class="lb-row${podCls}${meCls}" role="listitem"><span class="lb-pos">#${r}</span><span class="lb-nick"><span class="lb-nick-text">${escapeHtml(row.nickname)}</span>${badge}</span><span class="lb-lvl">${Number(row.level) || 1}</span><span class="lb-score">${Number(row.score)} pt</span></div>`;
        }).join('');
      }

      if (me && !me.in_top_100) {
        meBar.hidden = false;
        meBar.innerHTML = `<span class="lb-pos">#${Number(me.rank)}</span><span class="lb-nick"><span class="lb-nick-text">${escapeHtml(me.nickname)}</span><span class="lb-you-badge">Tu</span></span><span class="lb-lvl">${Number(me.level) || 1}</span><span class="lb-score">${Number(me.score)} pt</span>`;
      } else {
        meBar.hidden = true;
      }
    } catch {
      lbOffline = true;
      list.innerHTML = '<div class="lb-empty">Classifica non disponibile offline.<br>Controlla la connessione e riprova.</div>';
    }
  }

  function closeLeaderboard() {
    const ov = $('#leaderboard-overlay');
    if (ov) ov.hidden = true;
    lbModalOpen = false;
  }

  const loadAlbum = () => {
    try {
      const arr = JSON.parse(safeGet(ALBUM_KEY, '[]'));
      return new Set(Array.isArray(arr) ? arr.filter((id) => PIZZAS.some((p) => p.id === id)) : []);
    } catch { return new Set(); }
  };
  const saveAlbum = (set) => safeSet(ALBUM_KEY, JSON.stringify([...set]));

  // Mastered Web Audio Engine — 6/8 Salento Tarantella + Layered Dopamine SFX + Wood-Fire Crackle
  function createAudio() {
    const BASE_SFX_GAIN = 1.0;
    const BASE_MUSIC_GAIN = 0.50;
    const DUCK_MUSIC_GAIN = 0.24;
    const MOOD_BPM = { normal: 122, hot: 136, fever: 148 };
    const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    let ctx = null;
    let masterComp = null;
    let masterTone = null;
    let analyser = null;
    let analyserBuf = null;
    let sfxGain = null;
    let musicGain = null;
    let noiseBuf = null;

    let enabled = safeGet(AUDIO_KEY, 'on') !== 'off';
    let musicEnabled = safeGet(MUSIC_KEY, 'on') !== 'off';

    let musicPlaying = false;
    let musicMood = 'normal';
    let musicTimer = 0;
    let musicStep = 0;
    let nextNoteTime = 0;
    let duckTimer = 0;
    let duckTarget = BASE_MUSIC_GAIN;
    let peakRms = 0;
    let sampleTimer = 0;

    let ambFilter = null;
    let ambGain = null;
    let ambSrc = null;
    let crackleTimer = 0;

    function measurePeak() {
      if (!analyser || !analyserBuf || !ctx || ctx.state !== 'running') return 0;
      try {
        analyser.getFloatTimeDomainData(analyserBuf);
        let sum = 0;
        for (let i = 0; i < analyserBuf.length; i++) sum += analyserBuf[i] * analyserBuf[i];
        const rms = Math.sqrt(sum / analyserBuf.length);
        if (rms > peakRms) peakRms = rms;
        return rms;
      } catch { return 0; }
    }

    function applyMusicGain(level) {
      duckTarget = level;
      if (!ctx || !musicGain) return;
      try {
        musicGain.gain.cancelScheduledValues(ctx.currentTime);
        musicGain.gain.setTargetAtTime(musicEnabled && musicPlaying ? level : 0, ctx.currentTime, 0.04);
      } catch {}
    }

    function ensure() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        try {
          ctx = new AC();
          masterComp = ctx.createDynamicsCompressor();
          masterComp.threshold.setValueAtTime(-6, ctx.currentTime);
          masterComp.knee.setValueAtTime(8, ctx.currentTime);
          masterComp.ratio.setValueAtTime(8, ctx.currentTime);
          masterComp.attack.setValueAtTime(0.003, ctx.currentTime);
          masterComp.release.setValueAtTime(0.12, ctx.currentTime);

          masterTone = ctx.createBiquadFilter();
          masterTone.type = 'lowpass';
          masterTone.frequency.setValueAtTime(6800, ctx.currentTime);
          masterTone.Q.setValueAtTime(0.65, ctx.currentTime);

          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyserBuf = new Float32Array(analyser.fftSize);

          sfxGain = ctx.createGain();
          sfxGain.gain.setValueAtTime(enabled ? BASE_SFX_GAIN : 0, ctx.currentTime);

          musicGain = ctx.createGain();
          musicGain.gain.setValueAtTime(musicEnabled && musicPlaying ? duckTarget : 0, ctx.currentTime);

          sfxGain.connect(masterTone);
          musicGain.connect(masterTone);
          masterTone.connect(masterComp);
          masterComp.connect(analyser);
          analyser.connect(ctx.destination);

          const len = Math.max(1, Math.floor(ctx.sampleRate * 1.1));
          noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = noiseBuf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

          sampleTimer = setInterval(measurePeak, 80);
        } catch { return null; }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (musicPlaying && musicEnabled && ctx) {
            nextNoteTime = ctx.currentTime + 0.025;
            applyMusicGain(duckTarget);
            musicScheduler();
          }
          if (sfxGain && ctx) {
            sfxGain.gain.setTargetAtTime(enabled ? BASE_SFX_GAIN : 0, ctx.currentTime, 0.02);
          }
        }).catch(() => {});
      }
      return ctx;
    }

    // Global capture unlock so first user interaction resumes AudioContext reliably
    ['pointerdown', 'keydown', 'click'].forEach((ev) => {
      window.addEventListener(ev, () => {
        if (!ctx && !musicPlaying && !enabled && !musicEnabled) return;
        ensure();
      }, { capture: true, passive: true });
    });

    const destSfx = (c) => sfxGain || c.destination;
    const destMusic = (c) => musicGain || c.destination;

    function playTone({
      startFreq = 440, endFreq = startFreq, duration = 0.14, gain = 0.16,
      type = 'triangle', delay = 0, attack = 0.007, filterFreq = null, target = 'sfx'
    } = {}) {
      if (target === 'sfx' && !enabled) return;
      const c = ensure();
      if (!c) return;
      const t = c.currentTime + delay;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(35, startFreq), t);
      if (endFreq !== startFreq) o.frequency.exponentialRampToValueAtTime(Math.max(35, endFreq), t + duration);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + Math.min(attack, duration * 0.35));
      g.gain.exponentialRampToValueAtTime(0.0008, t + duration);
      if (filterFreq) {
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(filterFreq, t);
        lp.frequency.exponentialRampToValueAtTime(Math.max(260, filterFreq * 0.32), t + duration);
        o.connect(lp).connect(g).connect(target === 'music' ? destMusic(c) : destSfx(c));
      } else {
        o.connect(g).connect(target === 'music' ? destMusic(c) : destSfx(c));
      }
      o.start(t);
      o.stop(t + duration + 0.03);
    }

    function playNoise({
      duration = 0.08, freq = 1800, endFreq = null, q = 1.2, gain = 0.14,
      type = 'bandpass', delay = 0, target = 'sfx'
    } = {}) {
      if (target === 'sfx' && !enabled) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      const t = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const flt = c.createBiquadFilter();
      flt.type = type;
      flt.frequency.setValueAtTime(Math.max(60, freq), t);
      if (endFreq !== null) flt.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), t + duration);
      flt.Q.setValueAtTime(q, t);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + Math.min(0.006, duration * 0.22));
      g.gain.exponentialRampToValueAtTime(0.0008, t + duration);
      src.connect(flt).connect(g).connect(target === 'music' ? destMusic(c) : destSfx(c));
      src.start(t, Math.random() * 0.4, duration + 0.02);
      src.stop(t + duration + 0.03);
    }

    // Proven 8-bar 6/8 Salento Tarantella progression in F major (bass raised for phone speakers)
    const bars = [
      { root: 53, fifth: 60, chord: [65, 69, 72] },
      { root: 53, fifth: 60, chord: [65, 69, 72] },
      { root: 48, fifth: 55, chord: [64, 67, 70] },
      { root: 53, fifth: 60, chord: [65, 69, 72] },
      { root: 50, fifth: 57, chord: [65, 69, 74] },
      { root: 55, fifth: 50, chord: [67, 70, 74] },
      { root: 48, fifth: 55, chord: [64, 67, 70] },
      { root: 53, fifth: 60, chord: [65, 69, 72] }
    ];
    const melody = [
      72, 74, 77, 81, 0, 79,
      77, 0, 72, 74, 72, 69,
      70, 72, 74, 76, 0, 79,
      77, 0, 72, 77, 0, 0,
      81, 79, 77, 74, 0, 77,
      79, 77, 74, 70, 0, 74,
      76, 74, 72, 70, 67, 72,
      77, 0, 72, 69, 65, 0
    ];

    function scheduleMusicStep(stepIdx, time) {
      const c = ensure();
      if (!c) return;
      const delay = Math.max(0, time - c.currentTime);
      const barIdx = Math.floor(stepIdx / 6) % bars.length;
      const inBar = stepIdx % 6;
      const bar = bars[barIdx];
      const bpm = MOOD_BPM[musicMood] || 122;
      const eighth = 60 / (bpm * 3);

      // Upright bass audible on phone speakers
      if (inBar === 0 || inBar === 3) {
        const bassHz = midiToHz(inBar === 0 ? bar.root : bar.fifth);
        playTone({ startFreq: bassHz, endFreq: bassHz * 0.992, duration: eighth * 2.0, gain: 0.25, type: 'sine', delay, attack: 0.01, target: 'music' });
        playTone({ startFreq: bassHz * 2, endFreq: bassHz * 1.98, duration: eighth * 0.92, gain: 0.08, type: 'triangle', delay, attack: 0.008, filterFreq: 1200, target: 'music' });
      }

      // Warm accordion off-beat bounce
      if (inBar === 1 || inBar === 2 || inBar === 4 || inBar === 5) {
        const chordGain = inBar === 2 || inBar === 5 ? 0.092 : 0.072;
        for (const n of bar.chord) {
          playTone({ startFreq: midiToHz(n), duration: eighth * 0.85, gain: chordGain, type: 'triangle', delay, attack: 0.008, filterFreq: 1850, target: 'music' });
        }
      }

      // Mandolin lead
      const note = melody[stepIdx % melody.length];
      if (note > 0) {
        const hz = midiToHz(note);
        playTone({ startFreq: hz, duration: eighth * 1.4, gain: 0.22, type: 'triangle', delay, attack: 0.004, filterFreq: 3300, target: 'music' });
        playTone({ startFreq: hz, duration: eighth * 0.72, gain: 0.08, type: 'sawtooth', delay, attack: 0.004, filterFreq: 3100, target: 'music' });
      }

      // Crisp tamburello shaker
      const strong = inBar === 0 || inBar === 3;
      playNoise({
        duration: strong ? 0.052 : 0.034,
        freq: strong ? 4400 : 5200,
        q: strong ? 1.8 : 2.6,
        gain: strong ? (musicMood === 'fever' ? 0.16 : 0.12) : 0.075,
        type: 'highpass',
        delay,
        target: 'music'
      });

      // Sparkling glockenspiel / bell accents in Fever 430°
      if (musicMood === 'fever' && strong) {
        const bellHz = midiToHz(bar.chord[2] + 12);
        playTone({ startFreq: bellHz, duration: eighth * 1.7, gain: 0.11, type: 'sine', delay, attack: 0.004, target: 'music' });
        playTone({ startFreq: bellHz * 1.5, duration: eighth * 0.9, gain: 0.045, type: 'sine', delay: delay + 0.015, attack: 0.003, target: 'music' });
      }
    }

    function musicScheduler() {
      if (!musicPlaying || !musicEnabled) return;
      const c = ensure();
      if (!c) return;
      const bpm = MOOD_BPM[musicMood] || 122;
      const eighth = 60 / (bpm * 3);
      if (nextNoteTime < c.currentTime - 0.1) nextNoteTime = c.currentTime + 0.025;
      while (nextNoteTime < c.currentTime + 0.14) {
        scheduleMusicStep(musicStep, nextNoteTime);
        nextNoteTime += eighth;
        musicStep = (musicStep + 1) % melody.length;
      }
    }

    function duckMusic(level = DUCK_MUSIC_GAIN, holdMs = 0) {
      clearTimeout(duckTimer);
      applyMusicGain(level);
      if (holdMs > 0) {
        duckTimer = setTimeout(() => applyMusicGain(BASE_MUSIC_GAIN), holdMs);
      }
    }

    function startMusic(mood = musicMood) {
      if (MOOD_BPM[mood]) musicMood = mood;
      if (!musicEnabled) {
        musicPlaying = false;
        return;
      }
      musicPlaying = true;
      const c = ensure();
      if (c) nextNoteTime = c.currentTime + 0.025;
      clearInterval(musicTimer);
      applyMusicGain(duckTarget > 0 ? duckTarget : BASE_MUSIC_GAIN);
      musicScheduler();
      musicTimer = setInterval(musicScheduler, 45);
    }

    function stopMusic() {
      musicPlaying = false;
      clearInterval(musicTimer);
      musicTimer = 0;
      clearTimeout(duckTimer);
      duckTimer = 0;
      applyMusicGain(0);
    }

    function setMusicMood(mood) {
      if (MOOD_BPM[mood]) musicMood = mood;
    }

    // Preserved & warmed wood-fire oven crackle routed through sfxGain
    function stopAmbience() {
      clearInterval(crackleTimer);
      crackleTimer = 0;
      if (ambSrc) {
        try {
          if (ambGain && ctx) ambGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
          ambSrc.stop((ctx?.currentTime || 0) + 0.14);
        } catch {}
        ambSrc = null;
        ambGain = null;
        ambFilter = null;
      }
    }

    function startAmbience() {
      stopAmbience();
      if (!enabled) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      try {
        ambSrc = c.createBufferSource();
        ambSrc.buffer = noiseBuf;
        ambSrc.loop = true;
        ambFilter = c.createBiquadFilter();
        ambFilter.type = 'lowpass';
        ambFilter.frequency.setValueAtTime(260, c.currentTime);
        ambGain = c.createGain();
        ambGain.gain.setValueAtTime(0.0001, c.currentTime);
        ambGain.gain.setTargetAtTime(0.11, c.currentTime, 0.1);
        ambSrc.connect(ambFilter).connect(ambGain).connect(destSfx(c));
        ambSrc.start();
      } catch {}
      crackleTimer = setInterval(() => {
        if (!enabled) return;
        playNoise({ duration: 0.022 + Math.random() * 0.026, freq: 2100 + Math.random() * 2500, q: 3.1, gain: 0.055 + Math.random() * 0.025 });
      }, 150);
    }

    function setHeat(p) {
      if (!ctx || !ambFilter || !ambGain) return;
      try {
        const clamped = Math.max(0, Math.min(1, p));
        const freq = 240 + Math.pow(clamped, 1.45) * 1020;
        ambFilter.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
        ambGain.gain.setTargetAtTime(0.09 + clamped * 0.11, ctx.currentTime, 0.05);
      } catch {}
    }

    // Dopamine Candy-Crush / coin-chime SFX
    function coinCascade(steps = 5, startDelay = 0) {
      if (!enabled) return;
      const notes = [1567.98, 2093.0, 2637.02, 3135.96, 3520.0];
      for (let i = 0; i < Math.min(steps, notes.length); i++) {
        const f = notes[i];
        const d = startDelay + i * 0.048;
        playTone({ startFreq: f, duration: 0.2, gain: 0.11, type: 'sine', delay: d, attack: 0.003 });
        playTone({ startFreq: f * 1.5, duration: 0.12, gain: 0.045, type: 'triangle', delay: d + 0.01, attack: 0.003 });
      }
    }

    return {
      isOn: () => enabled,
      isMusicOn: () => musicEnabled,
      isMusicPlaying: () => musicPlaying,
      getMusicMood: () => musicMood,
      getMusicBpm: () => MOOD_BPM[musicMood] || 122,
      getContextState: () => (ctx ? ctx.state : 'none'),
      getPeakRms: () => Number(peakRms.toFixed(4)),
      unlock: ensure,
      toggle() {
        enabled = !enabled;
        safeSet(AUDIO_KEY, enabled ? 'on' : 'off');
        if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(enabled ? BASE_SFX_GAIN : 0, ctx.currentTime, 0.02);
        if (!enabled) stopAmbience();
        else {
          playTone({ startFreq: 523.25, duration: 0.1, gain: 0.13, type: 'triangle' });
          playTone({ startFreq: 783.99, duration: 0.14, gain: 0.11, type: 'sine', delay: 0.05 });
        }
        return enabled;
      },
      toggleMusic(shouldPlay = false) {
        musicEnabled = !musicEnabled;
        safeSet(MUSIC_KEY, musicEnabled ? 'on' : 'off');
        if (!musicEnabled) {
          stopMusic();
        } else if (shouldPlay) {
          startMusic(musicMood);
        } else {
          applyMusicGain(duckTarget);
        }
        return musicEnabled;
      },
      startMusic,
      stopMusic,
      setMusicMood,
      duckMusic,
      startAmbience,
      stopAmbience,
      setHeat,
      coinCascade,
      peelIn: () => {
        playNoise({ duration: 0.19, freq: 520, endFreq: 980, q: 1.0, gain: 0.17 });
        playTone({ startFreq: 145, endFreq: 218, duration: 0.17, gain: 0.12, type: 'triangle' });
      },
      goldenTick: () => {
        playTone({ startFreq: 1760, duration: 0.12, gain: 0.075, type: 'sine' });
        playTone({ startFreq: 2637.02, duration: 0.1, gain: 0.04, type: 'sine', delay: 0.02 });
      },
      turn180: () => {
        playNoise({ duration: 0.19, freq: 650, endFreq: 1750, q: 1.3, gain: 0.19 });
        playTone({ startFreq: 659.25, duration: 0.11, gain: 0.14, type: 'triangle', delay: 0.02 });
        playTone({ startFreq: 880, duration: 0.15, gain: 0.15, type: 'sine', delay: 0.07 });
      },
      bounce: () => {
        playTone({ startFreq: 580, endFreq: 310, duration: 0.1, gain: 0.19, type: 'triangle' });
        playNoise({ duration: 0.03, freq: 1400, q: 2.2, gain: 0.1 });
      },
      flareWarn: () => {
        playNoise({ duration: 0.26, freq: 860, endFreq: 1320, q: 0.85, gain: 0.2 });
        playTone({ startFreq: 280, endFreq: 460, duration: 0.19, gain: 0.11, type: 'triangle' });
      },
      shieldReady: () => {
        [659.25, 987.77, 1318.51, 1975.53].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.24, gain: 0.13, type: 'sine', delay: i * 0.045 });
        });
      },
      shieldSave: () => {
        playTone({ startFreq: 440, endFreq: 880, duration: 0.19, gain: 0.18, type: 'triangle' });
        playTone({ startFreq: 659.25, endFreq: 1318.51, duration: 0.24, gain: 0.15, type: 'sine', delay: 0.045 });
        coinCascade(3, 0.08);
      },
      feverOn: () => {
        duckMusic(0.22, 650);
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.26, gain: 0.14, type: 'triangle', delay: i * 0.035 });
          playTone({ startFreq: f * 2, duration: 0.16, gain: 0.06, type: 'sine', delay: i * 0.035 + 0.015 });
        });
      },
      missionDone: () => {
        duckMusic(0.24, 520);
        coinCascade(5, 0);
      },
      perfect: (combo, tier = 'perfect') => {
        duckMusic(0.26, 420);
        const base = 523.25 * Math.pow(1.05946, Math.min(6, combo - 1));
        [base, base * 1.25, base * 1.5, base * 2].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.28, gain: 0.16, type: 'triangle', delay: i * 0.035, filterFreq: 3800 });
          playTone({ startFreq: f * 2, duration: 0.18, gain: 0.065, type: 'sine', delay: i * 0.035 + 0.012 });
        });
        // Crystalline bell shimmer (2600–4200 Hz)
        const shimmer = 2637 + Math.min(4, combo - 1) * 340;
        playTone({ startFreq: shimmer, duration: 0.26, gain: 0.075, type: 'sine', delay: 0.09 });
        if (tier === 'deliziosa' || tier === 'maestro' || tier === 'divina' || tier === 'risk') {
          coinCascade(tier === 'divina' || tier === 'risk' ? 5 : 3, 0.11);
        }
      },
      good: () => {
        playTone({ startFreq: 523.25, duration: 0.15, gain: 0.14, type: 'triangle', delay: 0 });
        playTone({ startFreq: 659.25, duration: 0.22, gain: 0.14, type: 'triangle', delay: 0.055 });
        playTone({ startFreq: 1318.51, duration: 0.18, gain: 0.07, type: 'sine', delay: 0.09 });
      },
      miss: () => {
        playTone({ startFreq: 190, endFreq: 85, duration: 0.26, gain: 0.22, type: 'triangle', filterFreq: 600 });
        playNoise({ duration: 0.2, freq: 640, endFreq: 320, q: 1.0, gain: 0.12 });
      },
      starSlam: (idx = 0) => {
        const root = [659.25, 783.99, 1046.5][Math.min(2, idx)];
        playTone({ startFreq: root, duration: 0.26, gain: 0.17, type: 'triangle' });
        playTone({ startFreq: root * 2, duration: 0.24, gain: 0.09, type: 'sine', delay: 0.02 });
        playTone({ startFreq: root * 3, duration: 0.16, gain: 0.045, type: 'sine', delay: 0.04 });
      },
      fanfare: (tier = 2) => {
        duckMusic(0.18, tier >= 4 ? 1400 : 950);
        const seq = tier >= 5
          ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 1975.53, 2093.0, 2637.0]
          : tier === 4
            ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0]
            : tier === 3
              ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
              : [523.25, 659.25, 783.99, 1046.5, 1318.51];
        seq.forEach((f, i) => {
          playTone({ startFreq: f, duration: i === seq.length - 1 ? 0.65 : 0.22, gain: tier >= 4 ? 0.16 : 0.14, type: 'triangle', delay: i * 0.055 });
          if (tier >= 4 && i >= 3) {
            playTone({ startFreq: f * 1.5, duration: 0.22, gain: 0.055, type: 'sine', delay: i * 0.055 + 0.02 });
          }
        });
        if (tier >= 2) coinCascade(tier >= 5 ? 9 : tier === 4 ? 7 : 5, 0.24);
      }
    };
  }

  const audio = createAudio();
  const canvas = $('#oven-canvas');
  const ctx = canvas.getContext('2d');
  const confettiCanvas = $('#summary-confetti');
  const confCtx = confettiCanvas.getContext('2d');
  const imgCache = new Map();

  function loadImg(url) {
    if (imgCache.has(url)) return imgCache.get(url);
    const p = new Promise((resolve) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        if (im.decode) im.decode().then(() => resolve(im), () => resolve(im));
        else resolve(im);
      };
      im.onerror = () => resolve(null);
      im.src = url;
    });
    imgCache.set(url, p);
    return p;
  }

  // On-demand lazy image loading (avoids eagerly fetching all 40 pizzas at startup)
  const DAILY_TOTAL = 10;

  // Wave difficulty curve + VIP + Breather + Pendulum + Risk Choice
  function buildLevelSpec(lvl, mode, rng = Math.random) {
    const isVip = lvl % 5 === 0;
    const isBreather = !isVip && lvl > 5 && lvl % 5 === 1;
    const pizzaPool = isVip ? VIP_PIZZAS : PIZZAS;
    const pizza = pizzaPool[Math.floor(rng() * pizzaPool.length)];

    let mechanic = 'base';
    let mechLabel = 'Riscaldamento';
    let style = 'dorata';
    let baseWidth = Math.max(0.082, 0.22 - (lvl - 1) * 0.0085);
    let duration = Math.max(1.12, 2.42 - (lvl - 1) * 0.065);
    let zoneMin = 0.56;
    let zoneMax = zoneMin + baseWidth;
    let perfWidth = Math.max(0.036, 0.068 - (lvl - 1) * 0.0018);

    let hasFlare = false;
    let flareStart = 0.36;
    let flareEnd = 0.56;
    let isPendulum = false;
    let needsTurn = false;
    let turnMin = 0.36;
    let turnMax = 0.52;
    let hasRiskZone = false;
    let riskMin = 0.76;
    let riskMax = 0.84;
    let blindFadeStart = 2.0;

    if (mode === 'daily') {
      duration = Math.max(1.38, 2.35 - (lvl - 1) * 0.095);
      if (lvl <= 2) {
        mechanic = 'base'; mechLabel = 'Riscaldamento';
        zoneMin = 0.55; zoneMax = 0.77; perfWidth = 0.065;
      } else if (lvl === 3) {
        mechanic = 'flare'; mechLabel = 'Fiammata!';
        hasFlare = true; flareStart = 0.34; flareEnd = 0.56;
        zoneMin = 0.58; zoneMax = 0.77; perfWidth = 0.056;
      } else if (lvl === 4) {
        mechanic = 'pendulum'; mechLabel = 'Pendolo';
        isPendulum = true; zoneMin = 0.58; zoneMax = 0.76; perfWidth = 0.054;
      } else if (lvl === 5) {
        mechanic = 'pendulum'; mechLabel = 'VIP · Pendolo';
        isPendulum = true; hasFlare = true; flareStart = 0.32; flareEnd = 0.48;
        zoneMin = 0.62; zoneMax = 0.77; perfWidth = 0.05;
      } else if (lvl === 6) {
        mechanic = 'breather'; mechLabel = 'Respiro';
        duration = 2.15; zoneMin = 0.54; zoneMax = 0.76; perfWidth = 0.064;
      } else if (lvl === 7) {
        mechanic = 'turn'; mechLabel = 'Gira 180°';
        needsTurn = true; duration = 2.15; zoneMin = 0.64; zoneMax = 0.81; perfWidth = 0.052;
      } else if (lvl === 8) {
        mechanic = 'risk'; mechLabel = 'Scelta rischio';
        hasRiskZone = true; style = 'risk';
        zoneMin = 0.44; zoneMax = 0.60; riskMin = 0.76; riskMax = 0.84; perfWidth = 0.0;
      } else if (lvl === 9) {
        mechanic = 'blind'; mechLabel = 'Forno a occhio';
        blindFadeStart = 0.48; zoneMin = 0.60; zoneMax = 0.75; perfWidth = 0.048;
      } else {
        mechanic = 'blind'; mechLabel = 'VIP · Finale';
        blindFadeStart = 0.46; hasFlare = true; flareStart = 0.28; flareEnd = 0.46;
        style = 'bencotta'; zoneMin = 0.72; zoneMax = 0.85; perfWidth = 0.046;
      }
    } else {
      if (isBreather) {
        baseWidth = Math.min(0.22, baseWidth + 0.036);
        duration *= 1.14;
      }
      if (isVip) {
        if (lvl === 5) {
          mechanic = 'pendulum'; mechLabel = 'VIP · Pendolo';
          isPendulum = true; zoneMin = 0.60; zoneMax = zoneMin + baseWidth;
        } else if (lvl === 10) {
          mechanic = 'turn'; mechLabel = 'VIP · Gira 180°';
          needsTurn = true; duration *= 1.15; zoneMin = 0.65; zoneMax = Math.min(0.88, zoneMin + baseWidth);
        } else if (lvl === 15) {
          mechanic = 'risk'; mechLabel = 'VIP · Rischio ×2';
          hasRiskZone = true; style = 'risk'; zoneMin = 0.44; zoneMax = 0.60; riskMin = 0.77; riskMax = 0.84;
        } else {
          mechanic = 'blind'; mechLabel = 'VIP · A occhio';
          blindFadeStart = 0.46; hasFlare = true; style = 'bencotta';
          zoneMin = 0.72; zoneMax = Math.min(0.87, zoneMin + baseWidth);
        }
      } else if (isBreather) {
        mechanic = 'breather'; mechLabel = 'Respiro';
        style = 'dorata'; zoneMin = 0.54; zoneMax = zoneMin + baseWidth;
      } else if (lvl <= 3) {
        mechanic = 'base'; mechLabel = 'Riscaldamento';
        zoneMin = 0.56; zoneMax = zoneMin + baseWidth;
      } else if (lvl === 4) {
        mechanic = 'flare'; mechLabel = 'Fiammata!';
        hasFlare = true; zoneMin = 0.58; zoneMax = zoneMin + baseWidth;
      } else if (lvl === 7) {
        mechanic = 'turn'; mechLabel = 'Gira 180°';
        needsTurn = true; duration *= 1.14; zoneMin = 0.64; zoneMax = Math.min(0.86, zoneMin + baseWidth);
      } else if (lvl === 9) {
        mechanic = 'risk'; mechLabel = 'Scelta rischio';
        hasRiskZone = true; style = 'risk'; zoneMin = 0.44; zoneMax = 0.60; riskMin = 0.76; riskMax = 0.84;
      } else if (lvl === 12) {
        mechanic = 'custom'; style = 'bencotta'; mechLabel = 'Ben cotta';
        zoneMin = 0.74; zoneMax = Math.min(0.87, zoneMin + baseWidth);
      } else if (lvl >= 14 && (lvl % 4 === 0 || rng() < 0.32)) {
        mechanic = 'blind'; mechLabel = 'Forno a occhio';
        blindFadeStart = 0.48; hasFlare = rng() < 0.45;
        style = rng() < 0.4 ? 'bencotta' : 'dorata';
        zoneMin = style === 'bencotta' ? 0.72 : 0.60;
        zoneMax = Math.min(0.87, zoneMin + baseWidth);
      } else {
        const pool = ['flare', 'pendulum'];
        if (lvl >= 7) pool.push('turn');
        if (lvl >= 9) pool.push('risk');
        pool.push('custom');
        const pick = pool[Math.floor(rng() * pool.length)];
        if (pick === 'flare') {
          mechanic = 'flare'; mechLabel = 'Fiammata!';
          hasFlare = true; flareStart = 0.32 + rng() * 0.1; flareEnd = flareStart + 0.2;
          zoneMin = 0.58; zoneMax = Math.min(0.84, zoneMin + baseWidth);
        } else if (pick === 'pendulum') {
          mechanic = 'pendulum'; mechLabel = 'Pendolo';
          isPendulum = true; zoneMin = 0.58; zoneMax = Math.min(0.84, zoneMin + baseWidth);
        } else if (pick === 'turn') {
          mechanic = 'turn'; mechLabel = 'Gira 180°';
          needsTurn = true; duration *= 1.15; zoneMin = 0.64; zoneMax = Math.min(0.87, zoneMin + baseWidth);
        } else if (pick === 'risk') {
          mechanic = 'risk'; mechLabel = 'Scelta rischio';
          hasRiskZone = true; style = 'risk'; zoneMin = 0.44; zoneMax = 0.60; riskMin = 0.76; riskMax = 0.84;
        } else {
          mechanic = 'custom';
          style = rng() < 0.5 ? 'morbida' : 'bencotta';
          mechLabel = style === 'morbida' ? 'Morbida' : 'Ben cotta';
          zoneMin = style === 'morbida' ? 0.46 : 0.73;
          zoneMax = Math.min(0.87, zoneMin + baseWidth);
        }
      }
    }

    const perfCenter = (zoneMin + zoneMax) * 0.5;
    return {
      level: lvl,
      pizzaId: pizza.id,
      pizzaName: pizza.name,
      mechanic,
      mechLabel,
      style,
      isVip,
      isBreather,
      scoreMult: isVip ? 3 : 1,
      duration,
      zoneMin,
      zoneMax,
      perfMin: hasRiskZone ? riskMin : perfCenter - perfWidth * 0.5,
      perfMax: hasRiskZone ? riskMax : perfCenter + perfWidth * 0.5,
      hasFlare,
      flareStart,
      flareEnd,
      isPendulum,
      needsTurn,
      turnMin,
      turnMax,
      hasRiskZone,
      riskMin,
      riskMax,
      blindFadeStart
    };
  }

  // Arc math: 300-degree horseshoe
  const ARC_START = (120 * Math.PI) / 180;
  const ARC_SPAN = (300 * Math.PI) / 180;
  const pToAngle = (p) => ARC_START + Math.max(0, Math.min(1, p)) * ARC_SPAN;

  // State
  let mode = 'endless';
  let dateKey = todayKey();
  let bestEndless = Number(safeGet(BEST_KEY, '0')) || 0;
  let album = loadAlbum();
  let dailyDeck = [];
  let dailyLog = [];

  let phase = 'idle'; // idle | baking | resolve | summary
  let paused = false;
  let level = 1;
  let spec = null;
  let pizzaImg = null;
  let score = 0;
  let displayScore = 0;
  let lastRank = RANKS[0].name;
  let lives = 3;
  let combo = 1;
  let maxCombo = 1;
  let perfectStreak = 0;
  let totalPerfects = 0;
  let cleanStreak = 0;
  let fever = false;
  let shieldEarned = false;
  let shieldAvailable = false;
  let shieldUsed = false;
  let bestLevel = 1;
  let lastVerdict = '';
  let lastSub = '';
  let verdictTier = '';

  let missionIdx = 0;
  let missionProg = 0;
  let missionsDone = 0;

  let progress = 0;
  let pendulumDir = 1;
  let pendulumBounced = false;
  let turned = false;
  let turnAnim = 0;
  let flareWarned = false;
  let flareActive = false;
  let goldenTicked = false;
  let hitStop = 0;
  let entryAnim = 0;
  let exitAnim = 0;
  let shakeTime = 0;
  let ringAlpha = 1;
  let shockwave = null;
  let particles = [];
  let floatingTexts = [];
  let ambientMotes = [];
  let steamTimer = 0;
  let raf = 0;
  let lastTs = 0;
  let resolveTimer = 0;
  let starTimers = [];
  let scoreRollRaf = 0;
  let confettiRaf = 0;
  let confettiActive = false;
  let confettiPieces = [];
  let fireworkBursts = [];
  let fireworkTimers = [];
  let summaryTier = 0;
  let confLastTs = 0;
  let wasPlayingBeforeHide = false;

  // Faster, playable Day -> Dusk -> Night -> Dawn cycle (reaches full night by ~26s!)
  const DAY_TO_NIGHT_SEC = 26;
  const FULL_CYCLE_SEC = 68;
  let runElapsedSec = 0;
  let forcedDayNight = null;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const getDayNight = () => {
    if (forcedDayNight !== null) return forcedDayNight;
    const t = runElapsedSec % FULL_CYCLE_SEC;
    if (t <= 8) return 0;
    if (t <= 26) return (t - 8) / 18;
    if (t <= 50) return 1;
    return 1 - (t - 50) / 18;
  };
  const getTimeOfDay = (dn) => (dn < 0.34 ? 'giorno' : dn < 0.72 ? 'tramonto' : 'sera');

  function getStageGeom(w, h) {
    const cx = w * 0.5;
    const ringR = Math.min(w * 0.415, h * 0.375);
    const cy = Math.max(ringR + 18, h * 0.475);
    const pizzaR = ringR * 0.825;
    return { cx, cy, ringR, pizzaR };
  }

  const hexToRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const lerpHex = (c1, c2, t) => {
    const a = hexToRgb(c1), b = hexToRgb(c2), k = clamp01(t);
    const r = Math.round(a[0] + (b[0] - a[0]) * k);
    const g = Math.round(a[1] + (b[1] - a[1]) * k);
    const bl = Math.round(a[2] + (b[2] - a[2]) * k);
    return `rgb(${r},${g},${bl})`;
  };
  const mix3 = (dayH, duskH, nightH, dn) => (dn <= 0.5 ? lerpHex(dayH, duskH, dn * 2) : lerpHex(duskH, nightH, (dn - 0.5) * 2));

  const clouds = [
    { x: 0.14, y: 0.08, s: 0.78, spd: 0.011 },
    { x: 0.44, y: 0.12, s: 0.92, spd: 0.008 },
    { x: 0.63, y: 0.06, s: 0.66, spd: 0.013 }
  ];
  const stars = [
    [0.12, 0.08, 1.3], [0.24, 0.16, 1.0], [0.36, 0.06, 1.2], [0.46, 0.12, 1.4],
    [0.54, 0.05, 1.1], [0.64, 0.14, 1.0], [0.76, 0.07, 1.3], [0.87, 0.15, 1.2],
    [0.08, 0.24, 1.1], [0.92, 0.26, 1.2], [0.42, 0.20, 0.9], [0.58, 0.19, 1.0]
  ];

  const computeMusicMood = () => (fever ? 'fever' : (spec?.isVip || level >= 8) ? 'hot' : 'normal');
  const syncMusicMood = () => audio.setMusicMood(computeMusicMood());

  function vibrate(ms) {
    try { navigator.vibrate?.(ms); } catch {}
  }

  const staticCanvas = $('#oven-static');
  const staticCtx = staticCanvas ? staticCanvas.getContext('2d') : null;
  const pizzaWrap = $('#pizza-hero-wrap');
  const pizzaPlateDisc = $('#pizza-plate-disc');
  const pizzaHeroImg = $('#pizza-hero-img');
  const pizzaWarmVeil = $('#pizza-warm-veil');
  const pizzaBurnVeil = $('#pizza-burn-veil');
  const pizzaEmberGlow = $('#pizza-ember-glow');

  let stageW = 390, stageH = 500, stageDpr = 1, stageNeedsResize = true;
  let staticLayerKey = '';
  let lastStaticTx = '', lastPizzaWrapTx = '', lastPizzaRotTx = '';
  let lastPlateGold = null, lastPlateNight = null;
  let lastWarmOp = '', lastBurnOp = '', lastEmberOp = '', lastEmberFlare = null;

  const makeOffscreen = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const bulbSprite = (() => {
    const c = makeOffscreen(36, 36), o = c.getContext('2d');
    const g = o.createRadialGradient(18, 18, 1, 18, 18, 18);
    g.addColorStop(0, 'rgba(255, 244, 185, 0.92)');
    g.addColorStop(0.45, 'rgba(255, 190, 74, 0.44)');
    g.addColorStop(1, 'rgba(255, 190, 74, 0)');
    o.fillStyle = g;
    o.fillRect(0, 0, 36, 36);
    return c;
  })();

  function syncStaticLayer(w, h, cx, cy, ringR, dn) {
    if (!staticCtx) return;
    const arcW = Math.max(15, ringR * 0.115);
    const dnQ = Math.round(dn * 12);
    const isFever = fever ? 1 : 0;
    const specKey = spec
      ? `${level}|${spec.pizzaId}|${spec.style}|${spec.zoneMin}|${spec.zoneMax}|${spec.perfMin}|${spec.perfMax}|${spec.riskMin}|${spec.riskMax}|${spec.needsTurn ? 1 : 0}|${spec.hasRiskZone ? 1 : 0}|${spec.isPendulum ? 1 : 0}`
      : 'none';
    const key = `${Math.round(w)}x${Math.round(h)}|${stageDpr}|${dnQ}|${isFever}|${specKey}|${turned ? 1 : 0}`;
    if (key === staticLayerKey) return;
    staticLayerKey = key;

    const o = staticCtx;
    o.clearRect(0, 0, w, h);

    // 1. Soft atmospheric focus halo behind pizza plate (drawn once per round/resize!)
    const isNight = dn > 0.5;
    const spotAlpha = fever ? 0.36 : (0.28 - (isNight ? 0.02 : 0));
    const spot = o.createRadialGradient(cx, cy, ringR * 0.38, cx, cy, ringR * 1.24);
    spot.addColorStop(0, fever ? `rgba(255, 224, 110, ${spotAlpha.toFixed(3)})` : isNight ? `rgba(255, 236, 198, ${spotAlpha.toFixed(3)})` : `rgba(250, 248, 244, ${spotAlpha.toFixed(3)})`);
    spot.addColorStop(0.65, isNight ? 'rgba(255, 230, 185, 0.08)' : 'rgba(250, 248, 244, 0.10)');
    spot.addColorStop(1, 'rgba(250, 248, 244, 0)');
    o.save();
    o.fillStyle = spot;
    o.beginPath();
    o.arc(cx, cy, ringR * 1.24, 0, Math.PI * 2);
    o.fill();
    o.restore();

    // 2. Pure-white radial horseshoe timing gauge + static zones (drawn once per round/turn!)
    const INK = lerpHex('#3a332d', '#1e1916', dn);
    o.save();
    o.lineCap = 'round';
    o.shadowColor = isNight ? 'rgba(0, 0, 0, 0.45)' : 'rgba(58, 51, 45, 0.28)';
    o.shadowBlur = 9;
    o.shadowOffsetY = 3;
    o.lineWidth = arcW + 5;
    o.strokeStyle = INK;
    o.beginPath();
    o.arc(cx, cy, ringR, ARC_START, ARC_START + ARC_SPAN);
    o.stroke();

    o.shadowColor = 'transparent';
    o.lineWidth = arcW;
    o.strokeStyle = '#ffffff';
    o.beginPath();
    o.arc(cx, cy, ringR, ARC_START, ARC_START + ARC_SPAN);
    o.stroke();

    if (spec) {
      if (spec.needsTurn && !turned) {
        o.lineWidth = arcW - 3;
        o.strokeStyle = '#1c86ff';
        o.beginPath();
        o.arc(cx, cy, ringR, pToAngle(spec.turnMin), pToAngle(spec.turnMax));
        o.stroke();
      }
      o.lineWidth = arcW - 3;
      o.strokeStyle = spec.hasRiskZone
        ? '#22b14c'
        : spec.style === 'bencotta'
          ? '#e86b1a'
          : spec.style === 'morbida'
            ? '#22b14c'
            : '#ffb81c';
      o.beginPath();
      o.arc(cx, cy, ringR, pToAngle(spec.zoneMin), pToAngle(spec.zoneMax));
      o.stroke();

      if (spec.hasRiskZone) {
        o.strokeStyle = '#ffe047';
        o.lineWidth = arcW + 3;
        o.beginPath();
        o.arc(cx, cy, ringR, pToAngle(spec.riskMin), pToAngle(spec.riskMax));
        o.stroke();

        o.strokeStyle = '#e52421';
        o.lineWidth = arcW - 1;
        o.beginPath();
        o.arc(cx, cy, ringR, pToAngle(spec.riskMin), pToAngle(spec.riskMax));
        o.stroke();

        const ra = pToAngle((spec.riskMin + spec.riskMax) * 0.5);
        const rx = Math.max(22, Math.min(w - 22, cx + Math.cos(ra) * (ringR + 22)));
        const ry = cy + Math.sin(ra) * (ringR + 22);
        o.save();
        o.fillStyle = '#e52421';
        o.strokeStyle = INK;
        o.lineWidth = 2.2;
        o.beginPath();
        o.roundRect(rx - 17, ry - 11, 34, 22, 10);
        o.fill();
        o.stroke();
        o.fillStyle = '#ffe866';
        o.font = '400 13px "Lilita One", "Fredoka", sans-serif';
        o.textAlign = 'center';
        o.textBaseline = 'middle';
        o.fillText('×2', rx, ry + 0.5);
        o.restore();
      } else {
        o.strokeStyle = '#1ebe4a';
        o.lineWidth = arcW - 1;
        o.beginPath();
        o.arc(cx, cy, ringR, pToAngle(spec.perfMin), pToAngle(spec.perfMax));
        o.stroke();

        o.strokeStyle = 'rgba(255, 255, 255, 0.48)';
        o.lineWidth = 3.5;
        o.beginPath();
        o.arc(cx, cy, ringR + arcW * 0.2, pToAngle(spec.perfMin), pToAngle(spec.perfMax));
        o.stroke();
      }

      if (spec.isPendulum) {
        const ea = pToAngle(0.99);
        const ex = cx + Math.cos(ea) * ringR;
        const ey = cy + Math.sin(ea) * ringR;
        o.save();
        o.fillStyle = '#6b32d4';
        o.strokeStyle = INK;
        o.lineWidth = 2.2;
        o.beginPath();
        o.arc(ex, ey, 8, 0, Math.PI * 2);
        o.fill();
        o.stroke();
        o.restore();
      }
    }
    o.restore();
  }

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { stageNeedsResize = true; }).observe(canvas);
  }
  window.addEventListener('resize', () => { stageNeedsResize = true; }, { passive: true });

  function sizeCanvas() {
    if (!stageNeedsResize && stageW > 0 && stageH > 0) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    stageW = rect.width;
    stageH = rect.height;
    stageDpr = dpr;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (staticCanvas && staticCtx) {
      if (staticCanvas.width !== w || staticCanvas.height !== h) {
        staticCanvas.width = w;
        staticCanvas.height = h;
      }
      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (pizzaWrap) {
      const { cx, cy, pizzaR } = getStageGeom(stageW, stageH);
      const plateD = pizzaR * 2 * 1.055;
      pizzaWrap.style.left = `${(cx - plateD * 0.5).toFixed(1)}px`;
      pizzaWrap.style.top = `${(cy - plateD * 0.5).toFixed(1)}px`;
      pizzaWrap.style.width = `${plateD.toFixed(1)}px`;
      pizzaWrap.style.height = `${plateD.toFixed(1)}px`;
    }
    stageNeedsResize = false;
    staticLayerKey = '';
  }

  function sizeConfettiCanvas() {
    const rect = confettiCanvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (confettiCanvas.width !== w || confettiCanvas.height !== h) {
      confettiCanvas.width = w;
      confettiCanvas.height = h;
    }
    confCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientMotes() {
    ambientMotes = Array.from({ length: 16 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 2.4,
      vy: 0.04 + Math.random() * 0.07,
      phase: Math.random() * Math.PI * 2
    }));
  }
  initAmbientMotes();

  function addScore(delta) {
    if (!delta) return;
    score += delta;
    const sv = $('#score-val');
    sv.classList.remove('is-bump');
    void sv.offsetWidth;
    sv.classList.add('is-bump');
    setTimeout(() => sv.classList.remove('is-bump'), 180);

    const newRank = rankFor(score);
    if (newRank !== lastRank) {
      lastRank = newRank;
      audio.coinCascade(5, 0.04);
      const rp = $('#rank-pill');
      rp.classList.remove('is-pop');
      void rp.offsetWidth;
      rp.classList.add('is-pop');
      setTimeout(() => rp.classList.remove('is-pop'), 380);
    }
  }

  function currentBest() {
    if (mode === 'daily') {
      return Number(safeGet(`pulcinella-forno430-daily-${dateKey}`, '0')) || 0;
    }
    return bestEndless;
  }

  function activeMission() {
    return MISSIONS[missionIdx % MISSIONS.length];
  }

  function renderMission() {
    const m = activeMission();
    $('#mission-text').textContent = `Sfida: ${m.text}`;
    $('#mission-badge').textContent = `${Math.min(m.target, missionProg)}/${m.target} · +${m.reward}`;
    const fill = $('#mission-fill');
    if (fill) fill.style.width = `${Math.min(100, Math.round((missionProg / Math.max(1, m.target)) * 100))}%`;
  }

  function bumpMission(eventType, amount = 1) {
    const m = activeMission();
    let matched = false;
    if (m.id === 'two_perf' && eventType === 'perfect') matched = true;
    else if (m.id === 'two_perf' && eventType === 'reset_perf') { missionProg = 0; renderMission(); return; }
    else if (m.id === 'clean_3' && eventType === 'clean') matched = true;
    else if (m.id === 'clean_3' && eventType === 'miss') { missionProg = 0; renderMission(); return; }
    else if (m.id === 'pend_out' && eventType === 'pend_out') matched = true;
    else if (m.id === 'turn_ok' && eventType === 'turn_ok') matched = true;
    else if (m.id === 'risk_hit' && eventType === 'risk_hit') matched = true;
    else if (m.id === 'vip_ok' && eventType === 'vip_ok') matched = true;
    else if (m.id === 'fever_on' && eventType === 'fever_on') matched = true;

    if (!matched) return;
    missionProg += amount;
    if (missionProg >= m.target) {
      addScore(m.reward);
      missionsDone += 1;
      audio.missionDone();
      const bar = $('#mission-bar');
      bar.classList.add('is-done');
      const fill = $('#mission-fill');
      if (fill) fill.style.width = '100%';
      $('#mission-badge').textContent = `Fatta! +${m.reward}`;
      setTimeout(() => {
        bar.classList.remove('is-done');
        missionIdx += 1;
        missionProg = 0;
        renderMission();
      }, 950);
    } else {
      renderMission();
    }
  }

  function renderAlbum() {
    $('#album-count').textContent = `${album.size}/${PIZZAS.length}`;
    $('#album-title').textContent = `Album del Forno · ${album.size}/${PIZZAS.length}`;
    const grid = $('#album-grid');
    grid.innerHTML = '';
    for (const pz of PIZZAS) {
      const done = album.has(pz.id);
      const cell = document.createElement('div');
      cell.className = `album-item${done ? ' is-mastered' : ''}`;
      const im = document.createElement('img');
      im.src = PREVIEWS[pz.id] ? asset(PREVIEWS[pz.id]) : '';
      im.alt = pz.name;
      im.loading = 'lazy';
      im.decoding = 'async';
      const span = document.createElement('span');
      span.textContent = pz.name;
      cell.append(im, span);
      if (done) {
        const st = document.createElement('span');
        st.className = 'album-stamp';
        st.innerHTML = CHECK_SVG;
        cell.append(st);
      }
      grid.append(cell);
    }
  }

  function updateHud() {
    $('#mode-endless').setAttribute('aria-pressed', String(mode === 'endless'));
    $('#mode-endless').setAttribute('aria-checked', String(mode === 'endless'));
    $('#mode-daily').setAttribute('aria-pressed', String(mode === 'daily'));
    $('#mode-daily').setAttribute('aria-checked', String(mode === 'daily'));
    const modeBtn = $('#mode-btn');
    if (modeBtn) {
      modeBtn.innerHTML = mode === 'daily' ? MODE_DAILY_SVG : MODE_ENDLESS_SVG;
      modeBtn.classList.toggle('is-daily', mode === 'daily');
      modeBtn.setAttribute('aria-label', mode === 'daily' ? 'Modalità attuale: Sfida del Giorno. Tocca per cambiare.' : 'Modalità attuale: Corsa Infinita. Tocca per cambiare.');
    }
    $('#music-btn').innerHTML = audio.isMusicOn() ? MUSIC_ON : MUSIC_OFF;
    $('#music-btn').setAttribute('aria-pressed', String(audio.isMusicOn()));
    $('#audio-btn').innerHTML = audio.isOn() ? SOUND_ON : SOUND_OFF;
    $('#audio-btn').setAttribute('aria-pressed', String(audio.isOn()));
    $('#album-count').textContent = `${album.size}/${PIZZAS.length}`;

    $('#app').classList.toggle('is-fever', fever);
    $('#hud').classList.toggle('is-vip', Boolean(spec?.isVip));
    $('#hud').classList.toggle('is-fever', fever && !spec?.isVip);

    const lb = $('#level-badge');
    lb.className = `level-badge${spec?.isVip ? ' is-vip' : ''}`;
    lb.textContent = spec?.isVip
      ? (mode === 'daily' ? `VIP ×3 · ${level}/${DAILY_TOTAL}` : `VIP ×3 · Lv ${level}`)
      : (mode === 'daily' ? `Pizza ${Math.min(DAILY_TOTAL, level)} / ${DAILY_TOTAL}` : `Livello ${level}`);

    const mc = $('#mech-chip');
    mc.textContent = spec?.mechLabel || 'Riscaldamento';
    mc.className = 'mech-chip';
    if (spec?.mechanic === 'flare') mc.classList.add('is-flare');
    else if (spec?.mechanic === 'pendulum') mc.classList.add('is-pendulum');
    else if (spec?.mechanic === 'turn') mc.classList.add('is-turn');
    else if (spec?.mechanic === 'risk') mc.classList.add('is-risk');
    else if (spec?.mechanic === 'custom') mc.classList.add('is-custom');
    else if (spec?.mechanic === 'blind') mc.classList.add('is-blind');
    else if (spec?.mechanic === 'breather') mc.classList.add('is-breather');

    $('#pizza-name').textContent = spec?.pizzaName || 'Margherita';
    $('#score-val').textContent = String(displayScore);
    $('#rank-pill').textContent = rankFor(score);

    const fc = $('#fever-chip');
    fc.hidden = !fever;
    const cc = $('#combo-chip');
    const prevHidden = cc.hidden;
    cc.hidden = combo <= 1;
    cc.textContent = `×${combo}`;
    if (combo > 1 && (prevHidden || cc.dataset.val !== String(combo))) {
      cc.dataset.val = String(combo);
      cc.classList.remove('is-pop');
      void cc.offsetWidth;
      cc.classList.add('is-pop');
    }

    const sh = $('#shield-icon');
    sh.hidden = !shieldEarned;
    sh.classList.toggle('is-used', shieldUsed);

    const h = $('#hearts');
    h.innerHTML = '';
    for (let i = 1; i <= 3; i++) {
      const w = document.createElement('span');
      w.innerHTML = HEART_SVG;
      if (i > lives) w.firstChild.classList.add('is-lost');
      h.append(w.firstChild);
    }

    const dots = document.querySelectorAll('#streak-dots .sdot');
    const litCount = fever ? 3 : (perfectStreak % 3);
    dots.forEach((d, idx) => {
      d.classList.toggle('is-lit', !fever && idx < litCount);
      d.classList.toggle('is-fever', fever);
    });
    $('#streak-label').textContent = (fever || shieldEarned) ? 'Streak' : `Scudo ${Math.min(5, totalPerfects)}/5`;

    $('#best-line').textContent = mode === 'daily' ? `Oggi: ${currentBest()}` : `Record: ${bestEndless}`;

    const sp = $('#style-pill');
    const sLabel = spec?.style === 'risk'
      ? 'Croccante ×2'
      : spec?.style === 'morbida'
        ? 'Morbida'
        : spec?.style === 'bencotta'
          ? 'Ben cotta'
          : 'Dorata';
    sp.textContent = sLabel;
    sp.className = `style-pill${spec?.style === 'morbida' ? ' is-soft' : spec?.style === 'bencotta' ? ' is-well' : spec?.style === 'risk' ? ' is-risk' : ''}`;

    renderMission();
    syncPad();
  }

  const ctaEl = $('#stage-cta-hint');
  const hintEl = $('#cook-hint');
  const scoreValEl = $('#score-val');
  let lastPadKey = '';

  function syncPad() {
    let ctaHidden = false, ctaClass = 'stage-cta-hint', ctaText = '';
    let hintHidden = true, hintClass = 'cook-hint', hintText = '';

    if (phase === 'idle') {
      ctaClass = 'stage-cta-hint is-idle';
      ctaText = 'Tocca per infornare';
    } else if (phase === 'baking') {
      if (spec.needsTurn && !turned) {
        ctaClass = 'stage-cta-hint is-turn';
        ctaText = 'Gira a 180°!';
        hintHidden = false;
        hintClass = 'cook-hint is-turn';
        hintText = 'Primo tap: gira la pizza a 180°';
      } else if (spec.hasRiskZone && progress >= spec.riskMin && progress <= spec.riskMax) {
        ctaClass = 'stage-cta-hint is-hot';
        ctaText = 'Croccante ×2! Tocca!';
      } else if (progress >= spec.perfMin && progress <= spec.perfMax && ringAlpha > 0.35 && !spec.hasRiskZone) {
        ctaClass = 'stage-cta-hint is-golden';
        ctaText = 'Ora! Sforna!';
      } else if (progress >= spec.zoneMin && progress <= spec.zoneMax && ringAlpha > 0.35) {
        ctaClass = 'stage-cta-hint is-hot';
        ctaText = spec.hasRiskZone ? 'Sforna (sicura)' : 'Sforna ora!';
      } else {
        ctaText = 'Tocca per sfornare';
      }

      if (spec.hasRiskZone && !hintText.includes('Gira')) {
        hintHidden = false;
        hintClass = 'cook-hint';
        hintText = 'Sicura (verde) o Croccante ×2 (rosso)';
      } else if (spec.isPendulum) {
        hintHidden = false;
        hintClass = 'cook-hint';
        hintText = pendulumDir === 1 ? 'Pendolo: andata (+50 coraggio)' : 'Ritorno: ultima occasione!';
      } else if (flareActive && (!spec.needsTurn || turned)) {
        hintHidden = false;
        hintClass = 'cook-hint is-flare';
        hintText = 'Fiammata! Anticipa lo sfornamento';
      } else if (spec.mechanic === 'blind' && progress >= spec.blindFadeStart - 0.06) {
        hintHidden = false;
        hintClass = 'cook-hint is-blind';
        hintText = 'Forno a occhio: segui il colore della crosta';
      }
    } else {
      ctaHidden = true;
    }

    const nextKey = `${ctaHidden}|${ctaClass}|${ctaText}|${hintHidden}|${hintClass}|${hintText}`;
    if (nextKey === lastPadKey) return;
    lastPadKey = nextKey;

    if (hintEl) {
      if (hintEl.hidden !== hintHidden) hintEl.hidden = hintHidden;
      if (hintEl.className !== hintClass) hintEl.className = hintClass;
      if (hintText && hintEl.textContent !== hintText) hintEl.textContent = hintText;
    }
    if (ctaEl) {
      if (ctaEl.hidden !== ctaHidden) ctaEl.hidden = ctaHidden;
      if (ctaEl.className !== ctaClass) ctaEl.className = ctaClass;
      if (ctaText && ctaEl.textContent !== ctaText) ctaEl.textContent = ctaText;
    }
  }

  function showVerdict(title, sub, kind = '') {
    lastVerdict = title;
    lastSub = sub;
    verdictTier = kind;
    const pill = $('#verdict-pill');
    pill.hidden = false;
    pill.className = `verdict-pill${kind ? ` is-${kind}` : ''}`;
    pill.style.animation = 'none';
    void pill.offsetWidth;
    pill.style.animation = '';
    $('#verdict-title').textContent = title;
    $('#verdict-sub').textContent = sub;
  }

  function spawnFloatingText(x, y, text, color = '#9c5600') {
    floatingTexts.push({ x, y, text, color, age: 0, life: 0.78 });
  }

  function spawnBurst(cx, cy, color, count = 18, speed = 135) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        kind: 'spark', x: cx, y: cy,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        r: 2.6 + Math.random() * 3.4, color, age: 0, life: 0.5 + Math.random() * 0.25
      });
    }
  }

  function spawnSteam(cx, cy, r, dark = false) {
    particles.push({
      kind: 'steam',
      x: cx + (Math.random() - 0.5) * r * 1.1,
      y: cy - r * 0.15 + (Math.random() - 0.5) * r * 0.45,
      vx: (Math.random() - 0.5) * 18,
      vy: -36 - Math.random() * 30,
      r: 12 + Math.random() * 14,
      color: dark ? 'rgba(65, 52, 46, 0.34)' : 'rgba(255, 255, 255, 0.68)',
      age: 0, life: 0.85 + Math.random() * 0.4
    });
  }

  function stopConfetti() {
    confettiActive = false;
    cancelAnimationFrame(confettiRaf);
    confettiRaf = 0;
    fireworkTimers.forEach((t) => clearTimeout(t));
    fireworkTimers = [];
    confettiPieces = [];
    fireworkBursts = [];
    if (confCtx) confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  function spawnFirework(x, y, palette) {
    const count = 34;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 120 + Math.random() * 190;
      fireworkBursts.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2.2 + Math.random() * 2.6,
        color: palette[i % palette.length],
        life: 0.95 + Math.random() * 0.45,
        age: 0
      });
    }
  }

  function launchConfetti(tier = 1) {
    stopConfetti();
    sizeConfettiCanvas();
    const rect = confettiCanvas.getBoundingClientRect();
    const w = rect.width || 390;
    const h = rect.height || 844;
    const colors = tier >= 4
      ? ['#ffd233', '#ffe875', '#1ebe4a', '#cc1515', '#ffffff']
      : ['#1e8235', '#db1d18', '#ffffff', '#f2b21c', '#ffd84d'];

    const spawnWave = (count, spreadBoost = 1) => {
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        const angle = fromLeft
          ? (-Math.PI * 0.44 + Math.random() * 0.34)
          : (-Math.PI * 0.56 - Math.random() * 0.34);
        const speed = (300 + Math.random() * 360) * spreadBoost;
        confettiPieces.push({
          x: fromLeft ? 10 : w - 10,
          y: h * (0.56 + Math.random() * 0.18),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: (tier >= 3 ? 7 : 6) + Math.random() * 6,
          h: 4 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 11,
          color: colors[i % colors.length],
          diamond: tier >= 4 && i % 4 === 0,
          life: 2.5 + Math.random() * 1.5,
          age: 0
        });
      }
    };

    const baseCount = tier >= 5 ? 110 : tier === 4 ? 95 : tier === 3 ? 88 : tier === 2 ? 64 : 36;
    spawnWave(baseCount, tier >= 4 ? 1.08 : 1);

    if (tier >= 4) {
      fireworkTimers.push(setTimeout(() => { if (confettiActive) spawnWave(52, 1.04); }, 520));
    }
    if (tier >= 5) {
      fireworkTimers.push(setTimeout(() => spawnFirework(w * 0.22, h * 0.14, ['#ffe259', '#ffad00', '#ffffff']), 140));
      fireworkTimers.push(setTimeout(() => spawnFirework(w * 0.78, h * 0.12, ['#ffe259', '#1ebe4a', '#ffffff']), 480));
      fireworkTimers.push(setTimeout(() => spawnFirework(w * 0.50, h * 0.09, ['#ffe259', '#cc1515', '#ffffff']), 860));
    }

    confettiActive = true;
    confLastTs = performance.now();

    const step = (ts) => {
      if (!confettiActive) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - confLastTs) / 1000));
      confLastTs = ts;
      sizeConfettiCanvas();
      const cw = confettiCanvas.getBoundingClientRect().width;
      const ch = confettiCanvas.getBoundingClientRect().height;
      confCtx.clearRect(0, 0, cw, ch);

      for (let i = confettiPieces.length - 1; i >= 0; i--) {
        const p = confettiPieces[i];
        p.age += dt;
        p.vx *= 0.985;
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.age >= p.life || p.y > ch + 28) {
          confettiPieces.splice(i, 1);
          continue;
        }
        const fade = p.age > p.life * 0.72 ? Math.max(0, 1 - (p.age - p.life * 0.72) / (p.life * 0.28)) : 1;
        confCtx.save();
        confCtx.globalAlpha = fade;
        confCtx.translate(p.x, p.y);
        confCtx.rotate(p.rot);
        confCtx.fillStyle = p.color;
        if (p.diamond) {
          confCtx.fillRect(-p.w * 0.45, -p.w * 0.45, p.w * 0.9, p.w * 0.9);
        } else {
          confCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        }
        confCtx.restore();
      }

      for (let i = fireworkBursts.length - 1; i >= 0; i--) {
        const f = fireworkBursts[i];
        f.age += dt;
        f.vx *= 0.96;
        f.vy = f.vy * 0.96 + 140 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.age >= f.life) {
          fireworkBursts.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, 1 - f.age / f.life);
        confCtx.save();
        confCtx.globalAlpha = alpha;
        confCtx.fillStyle = f.color;
        confCtx.beginPath();
        confCtx.arc(f.x, f.y, f.r * (0.6 + alpha * 0.5), 0, Math.PI * 2);
        confCtx.fill();
        confCtx.restore();
      }

      if (confettiPieces.length > 0 || fireworkBursts.length > 0 || fireworkTimers.length > 0) {
        confettiRaf = requestAnimationFrame(step);
      } else {
        confettiActive = false;
      }
    };
    confettiRaf = requestAnimationFrame(step);
  }

  async function prepareLevel(lvl, forcedSpec = null) {
    clearTimeout(resolveTimer);
    level = lvl;
    if (level > bestLevel) bestLevel = level;
    if (forcedSpec) spec = forcedSpec;
    else if (mode === 'daily') spec = dailyDeck[lvl - 1] || buildLevelSpec(lvl, 'daily');
    else spec = buildLevelSpec(lvl, 'endless');

    progress = 0;
    pendulumDir = 1;
    pendulumBounced = false;
    turned = false;
    turnAnim = 0;
    flareWarned = false;
    flareActive = false;
    goldenTicked = false;
    ringAlpha = 1;
    hitStop = 0;
    exitAnim = 0;
    entryAnim = 0;
    $('#verdict-pill').hidden = true;
    syncMusicMood();
    try {
      pizzaImg = await loadImg(hdPizzaSrc(spec.pizzaId));
      if (!pizzaImg && PREVIEWS[spec.pizzaId]) pizzaImg = await loadImg(asset(PREVIEWS[spec.pizzaId]));
    } catch {
      pizzaImg = PREVIEWS[spec.pizzaId] ? await loadImg(asset(PREVIEWS[spec.pizzaId])) : null;
    }
    if (pizzaHeroImg) {
      if (pizzaImg) {
        pizzaHeroImg.src = pizzaImg.src;
        pizzaHeroImg.hidden = false;
      } else {
        pizzaHeroImg.removeAttribute('src');
        pizzaHeroImg.hidden = true;
      }
    }
    staticLayerKey = '';
    if (mode === 'daily' && dailyDeck[lvl]) {
      loadImg(hdPizzaSrc(dailyDeck[lvl].pizzaId)).catch(() => {});
    }
    updateHud();
    if (!raf) { lastTs = performance.now(); raf = requestAnimationFrame(loop); }
  }

  function startBaking() {
    if (!spec) return;
    phase = 'baking';
    progress = 0;
    pendulumDir = 1;
    pendulumBounced = false;
    turned = false;
    flareWarned = false;
    flareActive = false;
    goldenTicked = false;
    ringAlpha = 1;
    entryAnim = 0.01;
    $('#verdict-pill').hidden = true;
    audio.unlock();
    syncMusicMood();
    if (audio.isMusicOn() && !audio.isMusicPlaying()) audio.startMusic(computeMusicMood());
    audio.duckMusic(0.24, 0);
    audio.peelIn();
    audio.startAmbience();
    vibrate(14);
    updateHud();
  }

  function handleMistake(reasonTitle, reasonSub, logLabel) {
    perfectStreak = 0;
    cleanStreak = 0;
    combo = 1;
    fever = false;
    syncMusicMood();
    bumpMission('reset_perf');
    bumpMission('miss');

    if (shieldAvailable) {
      shieldAvailable = false;
      shieldUsed = true;
      audio.shieldSave();
      vibrate([20, 40, 20]);
      showVerdict('SALVA-CROSTA!', 'Errore assorbito · scudo usato', 'good');
      if (mode === 'daily') dailyLog.push({ lvl: level, name: spec.pizzaName, cls: 'is-good', label: 'Scudo!' });
      return false;
    }

    lives = Math.max(0, lives - 1);
    shakeTime = 0.34;
    audio.miss();
    vibrate([35, 35, 35]);
    showVerdict(reasonTitle, reasonSub, 'miss');
    if (mode === 'daily') dailyLog.push({ lvl: level, name: spec.pizzaName, cls: 'is-miss', label: logLabel });
    return true;
  }

  function registerMasterpiecePizza(id) {
    if (!album.has(id)) {
      album.add(id);
      saveAlbum(album);
      return true;
    }
    return false;
  }

  function handleTap() {
    audio.unlock();
    if (paused || phase === 'summary') return;
    if (phase === 'idle') {
      startBaking();
      return;
    }
    if (phase !== 'baking') return;

    sizeCanvas();
    const { cx, cy, ringR } = getStageGeom(stageW, stageH);
    const hitAng = pToAngle(progress);
    const hx = cx + Math.cos(hitAng) * ringR;
    const hy = cy + Math.sin(hitAng) * ringR;

    // 1. Handle Turn 180° step
    if (spec.needsTurn && !turned) {
      if (progress >= spec.turnMin - 0.06 && progress <= spec.turnMax + 0.06) {
        turned = true;
        turnAnim = 0.01;
        const pts = 50 * spec.scoreMult;
        addScore(pts);
        audio.turn180();
        vibrate(18);
        spawnBurst(hx, hy, '#3b82f6', 14, 115);
        spawnFloatingText(hx, hy - 12, `+${pts}`, '#195a9e');
        showVerdict('GIRATA!', `+${pts} pt · Ora sforna!`, 'good');
        bumpMission('turn_ok');
        setTimeout(() => { if (phase === 'baking') $('#verdict-pill').hidden = true; }, 540);
        updateHud();
      } else {
        turned = true;
        turnAnim = 0.01;
        handleMistake('Fuori tempo', 'Giro mancato', 'Giro err.');
        updateHud();
        if (lives <= 0) {
          audio.stopAmbience();
          audio.duckMusic(0.50, 0);
          phase = 'resolve';
          resolveTimer = setTimeout(showSummary, 680);
        }
      }
      return;
    }

    // 2. Final Bake Evaluation
    audio.stopAmbience();
    audio.duckMusic(0.50, 0);
    phase = 'resolve';
    exitAnim = 0.01;

    const feverMult = fever ? 2 : 1;
    const totalMult = combo * feverMult * spec.scoreMult;
    const courageBonus = spec.isPendulum && pendulumDir === 1 ? 50 : 0;

    const inRisk = spec.hasRiskZone && progress >= spec.riskMin && progress <= spec.riskMax;
    const inPerf = !spec.hasRiskZone && progress >= spec.perfMin && progress <= spec.perfMax;
    const inSafe = progress >= spec.zoneMin && progress <= spec.zoneMax;
    const nearMiss = !inRisk && !inSafe && (
      Math.abs(progress - spec.zoneMin) <= 0.038 ||
      Math.abs(progress - spec.zoneMax) <= 0.038 ||
      (spec.hasRiskZone && (Math.abs(progress - spec.riskMin) <= 0.03 || Math.abs(progress - spec.riskMax) <= 0.03))
    );

    if (inRisk || inPerf) {
      hitStop = 0.06;
      const basePts = inRisk ? 300 : 150;
      const earned = basePts * totalMult + courageBonus;
      addScore(earned);
      combo = Math.min(5, combo + 1);
      if (combo > maxCombo) maxCombo = combo;
      perfectStreak += 1;
      totalPerfects += 1;
      cleanStreak += 1;

      const newlyStamped = registerMasterpiecePizza(spec.pizzaId);

      // Escalating Italian Candy-Crush callouts
      let title = 'PERFETTA!';
      let tier = 'perfect';
      if (inRisk) {
        title = 'CROCCANTE ×2!';
        tier = 'risk';
      } else if (perfectStreak === 2) {
        title = 'DELIZIOSA!';
        tier = 'deliziosa';
      } else if (perfectStreak === 3) {
        title = 'DA MAESTRO!';
        tier = 'maestro';
      } else if (perfectStreak >= 4) {
        title = 'DIVINA!';
        tier = 'divina';
      }

      let extra = `+${earned} pt`;
      if (courageBonus) extra += ' · Coraggio!';

      if (perfectStreak >= 3 && !fever) {
        fever = true;
        syncMusicMood();
        audio.feverOn();
        bumpMission('fever_on');
        extra += ' · BONUS ×2!';
      } else {
        audio.perfect(combo, tier);
      }

      if (newlyStamped) {
        extra += ' · Album!';
        audio.coinCascade(4, 0.14);
      }

      if (totalPerfects >= 5 && !shieldEarned) {
        shieldEarned = true;
        shieldAvailable = true;
        audio.shieldReady();
        extra += ' · Scudo!';
      }

      bumpMission('perfect');
      bumpMission('clean');
      if (inRisk) bumpMission('risk_hit');
      if (spec.isPendulum && pendulumDir === 1) bumpMission('pend_out');
      if (spec.isVip) bumpMission('vip_ok');

      vibrate([15, 25, 15]);
      shockwave = { r: ringR * 0.98, alpha: 0.96, color: inRisk || tier === 'divina' ? '#db1d18' : tier === 'maestro' ? '#1e8235' : '#f2b21c' };
      spawnBurst(hx, hy, inRisk ? '#ff9f1c' : '#ffd84d', 24, 165);
      spawnBurst(hx, hy, '#1e8235', 11, 120);
      spawnFloatingText(hx, hy - 14, `+${earned}`, inRisk || tier === 'divina' ? '#b81212' : '#9c5c00');
      showVerdict(title, extra, tier);
      if (mode === 'daily') dailyLog.push({ lvl: level, name: spec.pizzaName, cls: 'is-perf', label: `${inRisk ? 'Croccante' : 'Perfetta'} +${earned}` });
    } else if (inSafe) {
      const basePts = spec.hasRiskZone ? 90 : 80;
      const earned = basePts * feverMult * spec.scoreMult + courageBonus;
      addScore(earned);
      combo = 1;
      perfectStreak = 0;
      cleanStreak += 1;
      bumpMission('reset_perf');
      bumpMission('clean');
      if (spec.isPendulum && pendulumDir === 1) bumpMission('pend_out');
      if (spec.isVip) bumpMission('vip_ok');

      audio.good();
      vibrate(14);
      shockwave = { r: ringR * 0.98, alpha: 0.68, color: '#1e8235' };
      spawnBurst(hx, hy, '#1e8235', 14, 115);
      spawnFloatingText(hx, hy - 12, `+${earned}`, '#155e24');
      showVerdict(spec.hasRiskZone ? 'SICURA!' : 'BUONA!', `+${earned} pt${courageBonus ? ' · Coraggio!' : ''}`, 'good');
      if (mode === 'daily') dailyLog.push({ lvl: level, name: spec.pizzaName, cls: 'is-good', label: `Buona +${earned}` });
    } else {
      const early = progress < spec.zoneMin;
      const title = nearMiss ? 'PER UN SOFFIO!' : early ? 'CRUDA!' : 'BRUCIATA!';
      const sub = nearMiss ? (early ? 'Un attimo presto' : 'Un attimo tardi') : '-1 vita';
      handleMistake(title, sub, early ? 'Cruda' : 'Bruciata');
    }

    updateHud();

    const isDone = lives <= 0 || (mode === 'daily' && level >= DAILY_TOTAL);
    resolveTimer = setTimeout(() => {
      if (isDone) showSummary();
      else prepareLevel(level + 1).then(() => startBaking());
    }, (inRisk || inPerf) ? 740 : 660);
  }

  function getSalentoClockHours() {
    if (forcedDayNight !== null) {
      // Smoothly map deterministic test dn [0..1]: 0.0 -> 12:00, 0.5 -> 19:30, 1.0 -> 23:00
      return forcedDayNight <= 0.5
        ? 12 + (forcedDayNight / 0.5) * 7.5
        : 19.5 + ((forcedDayNight - 0.5) / 0.5) * 3.5;
    }
    const t = runElapsedSec % FULL_CYCLE_SEC;
    if (t <= 8) return 12 + (t / 8) * 3;               // 12:00 -> 15:00
    if (t <= 26) return 15 + ((t - 8) / 18) * 7.5;     // 15:00 -> 22:30 (19:30 at dn=0.5!)
    if (t <= 50) return 22.5 + ((t - 26) / 24) * 5.5;  // 22:30 -> 04:00
    return 28 + ((t - 50) / 18) * 8;                   // 04:00 -> 12:00
  }

  function formatClockLabel(hoursRaw) {
    const h = ((hoursRaw % 24) + 24) % 24;
    const hh = Math.floor(h);
    const mm = Math.floor((h - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  function computeSummaryTier(m, lvl, pts) {
    if (m === 'daily') {
      if (pts >= 18000) return 5;
      if (pts >= 12500) return 4;
      if (pts >= 7500) return 3;
      if (pts >= 3800) return 2;
      if (pts >= 1400) return 1;
      return 0;
    }
    if (lvl >= 30 && pts >= 28000) return 5;
    if (lvl >= 22 && pts >= 15000) return 4;
    if (lvl >= 15 && pts >= 7000) return 3;
    if (lvl >= 9 && pts >= 2500) return 2;
    if (lvl >= 4 || pts >= 600) return 1;
    return 0;
  }

  const TIER_META = [
    { title: 'RIPROVA SUBITO!', stars: 0, crest: '' },
    { title: 'MANO CALDA!', stars: 1, crest: '' },
    { title: 'PIZZAIOLO ESPERTO!', stars: 2, crest: '' },
    { title: 'CAPOLAVORO AL BANCO!', stars: 3, crest: '' },
    { title: 'MAESTRO DI PATÙ!', stars: 3, crest: CROWN_MAESTRO_SVG },
    { title: 'LEGGENDA DI PATÙ!', stars: 3, crest: CROWN_LEGGENDA_SVG }
  ];

  function showSummary(forcedTier = null, sampleAlbumCount = null, sampleNewBest = null) {
    phase = 'summary';
    audio.stopAmbience();
    audio.duckMusic(0.38, 0);
    starTimers.forEach((t) => clearTimeout(t));
    starTimers = [];
    cancelAnimationFrame(scoreRollRaf);

    let isNewBest = false;
    if (forcedTier === null) {
      if (mode === 'daily') {
        const key = `pulcinella-forno430-daily-${dateKey}`;
        const prev = Number(safeGet(key, '0')) || 0;
        if (score > prev && score > 0) {
          isNewBest = true;
          safeSet(key, String(score));
        }
      } else if (score > bestEndless && score > 0) {
        isNewBest = true;
        bestEndless = score;
        safeSet(BEST_KEY, String(bestEndless));
      }
    } else if (sampleNewBest !== null) {
      isNewBest = Boolean(sampleNewBest);
    }

    summaryTier = forcedTier !== null ? Math.max(0, Math.min(5, forcedTier)) : computeSummaryTier(mode, bestLevel, score);
    const meta = TIER_META[summaryTier];
    const stars = meta.stars;

    const cardEl = $('#summary-card');
    if (cardEl) cardEl.dataset.tier = String(summaryTier);
    const burstEl = $('#sum-sunburst');
    if (burstEl) burstEl.dataset.tier = String(summaryTier);

    const newBestEl = $('#new-best-pill');
    if (newBestEl) newBestEl.hidden = !isNewBest;

    const crestEl = $('#sum-crest');
    if (crestEl) {
      if (meta.crest) {
        crestEl.innerHTML = meta.crest;
        crestEl.hidden = false;
        crestEl.style.animation = 'none';
        void crestEl.offsetWidth;
        crestEl.style.animation = '';
      } else {
        crestEl.hidden = true;
        crestEl.innerHTML = '';
      }
    }

    // Render 3 sculpted arched bevelled stars, slam sequentially with live sparkle bursts!
    const starsEl = $('#sum-stars');
    const posCls = ['is-left', 'is-center', 'is-right'];
    starsEl.innerHTML = [0, 1, 2].map((i) => STAR_SVG(posCls[i], i, false)).join('');
    for (let i = 0; i < stars; i++) {
      const tid = setTimeout(() => {
        if (phase !== 'summary') return;
        const cur = starsEl.children[i];
        if (cur) {
          cur.outerHTML = STAR_SVG(`${posCls[i]} is-lit is-slam`, i, true);
          const placed = starsEl.children[i];
          if (placed) {
            const sr = placed.getBoundingClientRect();
            const cr = confettiCanvas.getBoundingClientRect();
            if (sr.width && cr.width) {
              spawnFirework(sr.left - cr.left + sr.width * 0.5, sr.top - cr.top + sr.height * 0.5, ['#ffe875', '#ffd233', '#ffffff', '#1ebe4a']);
            }
          }
        }
        audio.starSlam(i);
      }, 150 + i * 220);
      starTimers.push(tid);
    }

    $('#sum-kicker').textContent = mode === 'daily'
      ? `Sfida del Giorno · ${dateKey.split('-').reverse().join('/')}`
      : 'Corsa Infinita';
    $('#sum-title').textContent = meta.title;
    const shownAlbum = sampleAlbumCount !== null ? sampleAlbumCount : album.size;
    const albumTextEl = $('#sum-album-text');
    if (albumTextEl) albumTextEl.textContent = `Album ${shownAlbum}/${PIZZAS.length}`;
    else $('#sum-rank').textContent = `Album ${shownAlbum}/${PIZZAS.length}`;
    const barEl = $('#sum-album-bar');
    if (barEl) barEl.style.width = `${Math.min(100, Math.round((shownAlbum / PIZZAS.length) * 100))}%`;

    // Rolling score counter (0 -> score over 620ms)
    const sumScoreEl = $('#sum-score');
    const target = score;
    const t0 = performance.now();
    const roll = (now) => {
      const p = Math.min(1, (now - t0) / 620);
      const eased = 1 - Math.pow(1 - p, 3);
      sumScoreEl.textContent = `${Math.round(target * eased)} pt`;
      if (p < 1 && phase === 'summary') scoreRollRaf = requestAnimationFrame(roll);
      else sumScoreEl.textContent = `${target} pt`;
    };
    scoreRollRaf = requestAnimationFrame(roll);

    $('#sum-chips').innerHTML = `
      <div class="sum-chip"><span>${mode === 'daily' ? 'Pizze' : 'Livello'}</span><strong>${mode === 'daily' ? `${dailyLog.length}/${DAILY_TOTAL}` : bestLevel}</strong></div>
      <div class="sum-chip"><span>Combo max</span><strong>×${maxCombo}</strong></div>
      <div class="sum-chip"><span>Record</span><strong>${currentBest()}</strong></div>
    `;

    const list = $('#sum-list');
    const copyBtn = $('#copy-btn');
    if (mode === 'daily' && dailyLog.length) {
      list.hidden = false;
      list.innerHTML = dailyLog.map((r) => `<li class="${r.cls}"><span>${r.lvl}. ${r.name}</span><strong>${r.label}</strong></li>`).join('');
      copyBtn.hidden = false;
    } else {
      list.hidden = true;
      copyBtn.hidden = true;
    }

    $('#summary-overlay').hidden = false;
    if (summaryTier >= 1) launchConfetti(summaryTier);
    if (summaryTier >= 2) audio.fanfare(summaryTier);

    const openLbBtn = $('#open-lb-btn');
    const lbBox = $('#lb-summary-box');
    if (mode === 'endless') {
      if (openLbBtn) openLbBtn.hidden = false;
      if (forcedTier === null) {
        evaluateSummaryLeaderboard(score, bestLevel);
      } else if (lbBox) {
        lbBox.hidden = true;
      }
    } else {
      if (openLbBtn) openLbBtn.hidden = true;
      if (lbBox) lbBox.hidden = true;
    }
  }

  function startRun(nextMode = mode) {
    mode = nextMode;
    dateKey = todayKey();
    lbSummaryGen += 1;
    lbLastResult = null;
    lbRenameMode = false;
    closeLeaderboard();
    const lbBox = $('#lb-summary-box');
    if (lbBox) lbBox.hidden = true;
    setLbSummaryError('');
    if (mode === 'endless') startLeaderboardSession();
    else { lbRunToken = ''; lbRunTokenPromise = null; }
    score = 0;
    displayScore = 0;
    lastRank = RANKS[0].name;
    lives = 3;
    combo = 1;
    maxCombo = 1;
    perfectStreak = 0;
    totalPerfects = 0;
    cleanStreak = 0;
    fever = false;
    shieldEarned = false;
    shieldAvailable = false;
    shieldUsed = false;
    missionIdx = 0;
    missionProg = 0;
    missionsDone = 0;
    bestLevel = 1;
    dailyLog = [];
    lastVerdict = '';
    lastSub = '';
    verdictTier = '';
    floatingTexts = [];
    paused = introOpen;
    phase = 'idle';
    runElapsedSec = 0;
    forcedDayNight = null;
    starTimers.forEach((t) => clearTimeout(t));
    starTimers = [];
    cancelAnimationFrame(scoreRollRaf);
    stopConfetti();
    summaryTier = 0;
    $('#summary-overlay').hidden = true;
    $('#album-overlay').hidden = true;
    closeModeMenu();
    audio.stopAmbience();
    syncMusicMood();
    audio.duckMusic(0.50, 0);

    if (mode === 'daily') {
      const rng = mulberry32(hashStr(`pulcinella-forno430-v2-${dateKey}`));
      dailyDeck = Array.from({ length: DAILY_TOTAL }, (_, i) => buildLevelSpec(i + 1, 'daily', rng));
    } else {
      dailyDeck = [];
    }

    prepareLevel(1);
    sizeCanvas();
  }

  // Cache SVG backdrop elements once for silky-smooth Day -> Dusk -> Night shading & real clock hands
  const patuSvgEls = {
    s0: $('#sky-stop-0'),
    s1: $('#sky-stop-1'),
    s2: $('#sky-stop-2'),
    p0: $('#plaza-stop-0'),
    p1: $('#plaza-stop-1'),
    sun: $('#patu-sun'),
    moon: $('#patu-moon'),
    arch: $('#patu-arch'),
    veil: $('#patu-twilight-tint'),
    lights: $('#patu-lights'),
    trees: $('#patu-trees'),
    hourHand: $('#clock-hour-hand'),
    minHand: $('#clock-min-hand'),
    bellL: $('#bell-left'),
    bellR: $('#bell-right')
  };

  let lastPatuDnKey = -1, lastPatuClockKey = -1, lastPatuAnimTs = -1, lastLightsOn = true, lastBellMoving = true;

  function syncPatuBackdrop(dn, ts) {
    if (!patuSvgEls.s0) return;
    const dnKey = Math.round(dn * 120);
    const hours = ((getSalentoClockHours() % 24) + 24) % 24;
    const clockKey = Math.round(hours * 60);

    if (dnKey !== lastPatuDnKey) {
      lastPatuDnKey = dnKey;
      // Calm pastel Salento sky -> soft twilight -> cozy night (keeps real pizza as hero!)
      patuSvgEls.s0.setAttribute('stop-color', mix3('#6ba9d6', '#627187', '#1a2236', dn));
      patuSvgEls.s1.setAttribute('stop-color', mix3('#9cc8e4', '#9ca6b5', '#283046', dn));
      patuSvgEls.s2.setAttribute('stop-color', mix3('#ddeaf3', '#d9c8b4', '#292628', dn));
      if (patuSvgEls.p0) patuSvgEls.p0.setAttribute('stop-color', mix3('#ddd2bf', '#9b8d80', '#312d2c', dn));
      if (patuSvgEls.p1) patuSvgEls.p1.setAttribute('stop-color', mix3('#c8bcaa', '#7e7166', '#242120', dn));

      if (patuSvgEls.sun) {
        const sunAlpha = (1 - smoothstep(0.56, 0.84, dn)) * (0.56 + Math.sin(clamp01(dn / 0.68) * Math.PI) * 0.2);
        const sunX = 195 - dn * 105;
        const sunY = 120 + dn * 165;
        patuSvgEls.sun.setAttribute('cx', sunX.toFixed(1));
        patuSvgEls.sun.setAttribute('cy', sunY.toFixed(1));
        patuSvgEls.sun.setAttribute('opacity', Math.max(0, sunAlpha).toFixed(3));
      }
      if (patuSvgEls.moon) {
        const moonAlpha = smoothstep(0.62, 0.94, dn);
        const moonX = 76 + (dn - 0.62) * 46;
        const moonY = 204 - (dn - 0.62) * 38;
        patuSvgEls.moon.setAttribute('transform', `translate(${moonX.toFixed(1)},${moonY.toFixed(1)})`);
        patuSvgEls.moon.setAttribute('opacity', moonAlpha.toFixed(3));
      }
      if (patuSvgEls.arch) {
        const br = (0.96 - dn * 0.44).toFixed(3);
        const sat = (0.72 - dn * 0.16).toFixed(3);
        patuSvgEls.arch.style.filter = `brightness(${br}) saturate(${sat})`;
      }
      if (patuSvgEls.veil) {
        patuSvgEls.veil.setAttribute('opacity', (dn * 0.16).toFixed(3));
      }
    }

    if (clockKey !== lastPatuClockKey) {
      lastPatuClockKey = clockKey;
      const hourDeg = ((hours % 12) / 12) * 360;
      const minDeg = (hours % 1) * 360;
      if (patuSvgEls.hourHand) patuSvgEls.hourHand.setAttribute('transform', `rotate(${hourDeg.toFixed(1)})`);
      if (patuSvgEls.minHand) patuSvgEls.minHand.setAttribute('transform', `rotate(${minDeg.toFixed(1)})`);
    }

    if (lastPatuAnimTs < 0 || ts - lastPatuAnimTs >= 80) {
      lastPatuAnimTs = ts;
      if (patuSvgEls.lights) {
        if (dn >= 0.30) {
          lastLightsOn = true;
          const breathe = 0.93 + 0.07 * Math.sin(ts * 0.0028);
          const lightsAlpha = smoothstep(0.32, 0.78, dn) * breathe;
          patuSvgEls.lights.setAttribute('opacity', lightsAlpha.toFixed(3));
        } else if (lastLightsOn) {
          lastLightsOn = false;
          patuSvgEls.lights.setAttribute('opacity', '0');
        }
      }
      if (patuSvgEls.trees) {
        const sway = (Math.sin(ts * 0.0015) * 1.6).toFixed(2);
        patuSvgEls.trees.setAttribute('transform', `translate(${sway}, 0)`);
      }
      if (patuSvgEls.bellL && patuSvgEls.bellR) {
        const amp = fever ? 11 : (phase === 'resolve' && verdictTier !== 'miss' ? 7 : 0);
        if (amp > 0) {
          lastBellMoving = true;
          const deg = (Math.sin(ts * 0.011) * amp).toFixed(1);
          patuSvgEls.bellL.setAttribute('transform', `translate(308,132) rotate(${deg})`);
          patuSvgEls.bellR.setAttribute('transform', `translate(328,132) rotate(${-Number(deg)})`);
        } else if (lastBellMoving) {
          lastBellMoving = false;
          patuSvgEls.bellL.setAttribute('transform', 'translate(308,132) rotate(0)');
          patuSvgEls.bellR.setAttribute('transform', 'translate(328,132) rotate(0)');
        }
      }
    }
  }

  function drawOvenScene(w, h, cx, cy, ringR, ts) {
    const dn = getDayNight();
    const horizonY = cy + ringR * 0.44;
    const heatIntensity = phase === 'baking' ? Math.max(0, (progress - 0.14) * 1.1) : 0.15;

    syncPatuBackdrop(dn, ts);

    // 1. Drifting fluffy clouds during day / early dusk (clean separate paths)
    const cloudAlpha = (1 - smoothstep(0.45, 0.84, dn)) * 0.86;
    if (cloudAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = cloudAlpha;
      ctx.fillStyle = mix3('#ffffff', '#ffe6cf', '#cfc6be', dn);
      for (const cl of clouds) {
        const cxCloud = ((cl.x + ts * 0.000018 * cl.spd * 60) % 1.32 - 0.16) * w;
        const cyCloud = Math.min(cl.y * h * 0.72 + 12, cy - ringR - 18);
        const s = cl.s * 20;
        ctx.beginPath(); ctx.arc(cxCloud, cyCloud, s * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cxCloud - s * 0.62, cyCloud + s * 0.18, s * 0.52, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cxCloud + s * 0.68, cyCloud + s * 0.2, s * 0.54, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 2. Subtle twinkling evening stars (fade in after dusk)
    const starAlpha = smoothstep(0.55, 0.92, dn);
    if (starAlpha > 0.02) {
      for (let i = 0; i < stars.length; i++) {
        const [sx, sy, sr] = stars[i];
        const tw = 0.55 + 0.45 * Math.sin(ts * 0.0022 + i * 1.9);
        ctx.fillStyle = `rgba(255, 240, 200, ${(starAlpha * tw * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx * w, sy * h, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Swaying overhead piazza string lights (unlit matte bulbs by day -> warm bokeh at dusk/night)
    const lightOn = smoothstep(0.32, 0.85, dn);
    const drawStrand = (x0, y0, x1, y1, bulbs, sag = 10) => {
      const sway = Math.sin(ts * 0.0019) * 1.4;
      const mx = (x0 + x1) * 0.5;
      const my = Math.max(y0, y1) + sag + sway;
      ctx.save();
      ctx.strokeStyle = mix3('#4a433d', '#50463f', '#5a524c', dn);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(mx, my, x1, y1);
      ctx.stroke();

      for (let i = 0; i < bulbs; i++) {
        const t = (i + 1) / (bulbs + 1);
        const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
        const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
        if (lightOn > 0.02) {
          const breathe = 0.86 + 0.14 * Math.sin(ts * 0.004 + i * 1.3);
          ctx.globalAlpha = lightOn * breathe;
          ctx.drawImage(bulbSprite, bx - 16, by - 16, 32, 32);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = lerpHex('#fffdf4', '#fff4bf', lightOn);
        ctx.strokeStyle = '#3a332d';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(bx, by, lightOn > 0.4 ? 3.6 : 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };
    drawStrand(-4, 10, w * 0.36, 4, 3, 12);
    drawStrand(w * 0.64, 3, w + 4, 9, 3, 8);

    // 4. Static halo + ring live on #oven-static; ember glow lives on GPU #pizza-ember-glow!
    if (pizzaEmberGlow) {
      const emOp = (heatIntensity > 0.1 || fever)
        ? Math.min(0.52, (heatIntensity * 0.24) + (fever ? 0.14 : 0) + (flareActive ? 0.12 : 0)).toFixed(2)
        : '0';
      if (emOp !== lastEmberOp) { lastEmberOp = emOp; pizzaEmberGlow.style.opacity = emOp; }
      const isFl = Boolean(flareActive);
      if (isFl !== lastEmberFlare) { lastEmberFlare = isFl; pizzaEmberGlow.classList.toggle('is-flare', isFl); }
    }

    // 5. Subtle floating motes (soft sun dust by day, warm fireflies / gold diamonds at night & Fever)
    for (const m of ambientMotes) {
      const mx = cx + (m.x - 0.5) * w * 0.92 + Math.sin(ts * 0.002 + m.phase) * 6;
      const my = m.y * horizonY;
      ctx.save();
      if (fever) {
        ctx.fillStyle = '#ffe873';
        ctx.strokeStyle = '#9e5600';
        ctx.lineWidth = 0.7;
        ctx.translate(mx, my);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-m.r * 1.1, -m.r * 1.1, m.r * 2.2, m.r * 2.2);
        ctx.strokeRect(-m.r * 1.1, -m.r * 1.1, m.r * 2.2, m.r * 2.2);
      } else {
        ctx.fillStyle = dn > 0.5
          ? `rgba(255, 226, 132, ${(0.28 + dn * 0.36).toFixed(3)})`
          : `rgba(255, 255, 255, ${(0.34 + heatIntensity * 0.2).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    sizeCanvas();
    const w = stageW;
    const h = stageH;
    const { cx, cy, ringR, pizzaR } = getStageGeom(w, h);

    if (!paused) {
      if (phase === 'baking' || phase === 'resolve') {
        runElapsedSec += dt;
      } else if (phase === 'idle' && level > 1) {
        runElapsedSec += dt * 0.25;
      }
      // Smoothly roll live HUD score toward target score
      if (displayScore < score) {
        const step = Math.max(1, Math.ceil((score - displayScore) * Math.min(1, dt * 14)));
        displayScore = Math.min(score, displayScore + step);
        if (scoreValEl) scoreValEl.textContent = String(displayScore);
      } else if (displayScore > score) {
        displayScore = score;
        if (scoreValEl) scoreValEl.textContent = String(displayScore);
      }

      // Advance ambient motes upward
      for (const m of ambientMotes) {
        m.y -= m.vy * dt * (fever ? 1.8 : 1);
        if (m.y < -0.04) {
          m.y = 1.04;
          m.x = Math.random();
        }
      }

      if (hitStop > 0) {
        hitStop = Math.max(0, hitStop - dt);
      } else {
        if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
        if (entryAnim > 0 && entryAnim < 1) entryAnim = Math.min(1, entryAnim + dt * 3.8);
        if (exitAnim > 0 && exitAnim < 1) exitAnim = Math.min(1, exitAnim + dt * 2.8);
        if (turnAnim > 0 && turnAnim < 1) turnAnim = Math.min(1, turnAnim + dt * 3.5);

        if (phase === 'baking' && spec) {
          let speedMult = 1;
          if (spec.hasFlare && progress >= spec.flareStart - 0.1 && !flareWarned) {
            flareWarned = true;
            audio.flareWarn();
          }
          flareActive = spec.hasFlare && progress >= spec.flareStart && progress <= spec.flareEnd;
          if (flareActive) speedMult = 1.58;

          progress += (dt / spec.duration) * speedMult * pendulumDir;
          audio.setHeat(progress);

          // Delicate golden-zone sizzle cue (disabled in Blind Oven)
          if (
            !goldenTicked &&
            spec.mechanic !== 'blind' &&
            ringAlpha > 0.5 &&
            (!spec.needsTurn || turned) &&
            progress >= spec.zoneMin &&
            progress <= spec.zoneMax
          ) {
            goldenTicked = true;
            audio.goldenTick();
          }

          if (spec.isPendulum && pendulumDir === 1 && progress >= 1) {
            progress = 1;
            pendulumDir = -1;
            pendulumBounced = true;
            audio.bounce();
          } else if (spec.isPendulum && pendulumDir === -1 && progress <= 0) {
            progress = 0;
            handleTap();
          } else if (!spec.isPendulum && progress >= 1) {
            progress = 1;
            handleTap();
          }

          if (spec.mechanic === 'blind' && progress >= spec.blindFadeStart) {
            ringAlpha = Math.max(0, 1 - (progress - spec.blindFadeStart) / 0.14);
          } else {
            ringAlpha = 1;
          }

          steamTimer -= dt;
          if (steamTimer <= 0 && progress > 0.34) {
            spawnSteam(cx, cy, pizzaR, progress > spec.zoneMax + 0.05 && !spec.hasRiskZone);
            steamTimer = progress > spec.zoneMax ? 0.11 : 0.24;
          }

          if (phase === 'baking') syncPad();
        }

        if (shockwave) {
          shockwave.r += dt * 195;
          shockwave.alpha -= dt * 2.35;
          if (shockwave.alpha <= 0) shockwave = null;
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.age += dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.kind === 'spark') pt.vy += 205 * dt;
          if (pt.age >= pt.life) particles.splice(i, 1);
        }

        for (let i = floatingTexts.length - 1; i >= 0; i--) {
          const ft = floatingTexts[i];
          ft.age += dt;
          ft.y -= 44 * dt;
          if (ft.age >= ft.life) floatingTexts.splice(i, 1);
        }
      }
    }

    // Draw stage
    ctx.clearRect(0, 0, w, h);
    drawOvenScene(w, h, cx, cy, ringR, ts);

    const shakeX = shakeTime > 0 ? Math.sin(ts * 0.09) * 8 : 0;
    const arcW = Math.max(15, ringR * 0.115);
    const dn = getDayNight();
    const INK = lerpHex('#3a332d', '#1e1916', dn);
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const slideX = entryAnim > 0 && entryAnim < 1 ? (1 - easeOut(entryAnim)) * 64 : 0;
    const slideY = exitAnim > 0 ? -easeOut(exitAnim) * 14 : (entryAnim > 0 && entryAnim < 1 ? (1 - easeOut(entryAnim)) * 22 : 0);

    // Static halo + pure-white horseshoe ring + zones live on #oven-static (zero per-frame drawImage!)
    syncStaticLayer(w, h, cx, cy, ringR, dn);
    if (staticCanvas) {
      const stTx = shakeX ? `translate3d(${shakeX.toFixed(1)}px,0,0)` : '';
      if (stTx !== lastStaticTx) { lastStaticTx = stTx; staticCanvas.style.transform = stTx; }
    }

    // Crisp dark espresso progress trail & golden-rimmed puck (razor clear on #FFFFFF!)
    if (spec && phase === 'baking' && ringAlpha > 0.02) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = ringAlpha;
      ctx.lineWidth = arcW * 0.44;
      ctx.strokeStyle = flareActive
        ? '#d9480f'
        : (spec.isPendulum && pendulumDir === -1)
          ? '#6b32d4'
          : progress > (spec.hasRiskZone ? spec.riskMax : spec.zoneMax) + 0.04
            ? '#e52421'
            : '#3b2314';
      ctx.beginPath();
      ctx.arc(cx + shakeX, cy, ringR, ARC_START, pToAngle(progress));
      ctx.stroke();

      const a = pToAngle(progress);
      const nx = cx + shakeX + Math.cos(a) * ringR;
      const ny = cy + Math.sin(a) * ringR;
      ctx.fillStyle = (spec.isPendulum && pendulumDir === -1) ? '#6b32d4' : flareActive ? '#ff5722' : '#ffd233';
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(nx, ny, arcW * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(nx - 2.6, ny - 2.6, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (shockwave) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, shockwave.alpha);
      ctx.strokeStyle = shockwave.color;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(cx, cy, shockwave.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // GPU-composited ceramic plate & HD pizza layer (zero per-frame 2D drawImage or ctx.filter!)
    const rotAngle = (turned ? Math.PI : 0) + (turnAnim > 0 && turnAnim < 1 ? (easeOut(turnAnim) - 1) * Math.PI : 0);
    const puffScale = 1 + Math.min(0.035, progress * 0.038) + (exitAnim > 0 ? Math.sin(Math.min(1, exitAnim) * Math.PI) * 0.04 : 0) + (turnAnim > 0 && turnAnim < 1 ? Math.sin(turnAnim * Math.PI) * 0.07 : 0);
    const zMax = spec?.hasRiskZone ? spec.riskMax : (spec?.zoneMax || 0.78);

    if (pizzaWrap) {
      const wrapTx = `translate3d(${(shakeX + slideX).toFixed(1)}px,${slideY.toFixed(1)}px,0) scale(${puffScale.toFixed(4)})`;
      if (wrapTx !== lastPizzaWrapTx) { lastPizzaWrapTx = wrapTx; pizzaWrap.style.transform = wrapTx; }
    }
    if (pizzaHeroImg) {
      const rotTx = rotAngle ? `rotate(${rotAngle.toFixed(4)}rad)` : '';
      if (rotTx !== lastPizzaRotTx) { lastPizzaRotTx = rotTx; pizzaHeroImg.style.transform = rotTx; }
    }
    if (pizzaPlateDisc) {
      const isGold = Boolean(spec?.isVip || fever);
      const isNight = dn > 0.5;
      if (isGold !== lastPlateGold) { lastPlateGold = isGold; pizzaPlateDisc.classList.toggle('is-gold', isGold); }
      if (isNight !== lastPlateNight) { lastPlateNight = isNight; pizzaPlateDisc.classList.toggle('is-night', isNight); }
    }
    if (pizzaWarmVeil) {
      const wOp = (phase === 'baking' && progress > 0.30 && progress <= zMax + 0.04)
        ? (((progress - 0.30) / Math.max(0.1, zMax - 0.26)) * 0.065).toFixed(3)
        : '0';
      if (wOp !== lastWarmOp) { lastWarmOp = wOp; pizzaWarmVeil.style.opacity = wOp; }
    }
    if (pizzaBurnVeil) {
      const bOp = (phase === 'baking' && progress > zMax + 0.04)
        ? Math.min(0.62, ((progress - (zMax + 0.04)) / 0.22) * 0.62).toFixed(3)
        : '0';
      if (bOp !== lastBurnOp) { lastBurnOp = bOp; pizzaBurnVeil.style.opacity = bOp; }
    }

    // Crisp pure-white thermometer pill matching the pure-white timing bar
    const temp = Math.round(180 + Math.min(1, progress) * 250);
    const tempText = spec?.mechanic === 'blind' && ringAlpha < 0.3 ? '• • •' : `${temp}°C`;
    const tpY = cy + ringR * 0.89;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx + shakeX - 38, tpY - 14, 76, 28, 13);
    ctx.fill();
    ctx.stroke();
    ctx.font = '400 18px "Lilita One", "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = progress > zMax + 0.04 ? '#d41c1c' : '#2b2521';
    ctx.fillText(tempText, cx + shakeX, tpY + 1);
    ctx.restore();

    // Sparks & steam particles
    for (const pt of particles) {
      const t = pt.age / pt.life;
      ctx.save();
      ctx.globalAlpha = pt.kind === 'steam' ? Math.sin(t * Math.PI) * 0.28 : Math.max(0, 1 - t);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.kind === 'steam' ? pt.r * (0.7 + t * 0.8) : pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating +pts popups in stroked Lilita One
    for (const ft of floatingTexts) {
      const t = ft.age / ft.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * t);
      ctx.font = '400 22px "Lilita One", "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = '#ffe852';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    raf = requestAnimationFrame(loop);
  }

  function dismissIntro() {
    if (!introOpen) return;
    introOpen = false;
    const ov = $('#intro-overlay');
    if (ov) ov.hidden = true;
    paused = false;
    audio.unlock();
    if (audio.isMusicOn() && !audio.isMusicPlaying()) audio.startMusic(computeMusicMood());
    syncPad();
  }

  // Single unified tap-anywhere handler (playfield, pizza, bottom info-dock, CTA pill)
  const appEl = $('#app');
  if (appEl) {
    appEl.addEventListener('pointerdown', (e) => {
      const menu = $('#mode-menu');
      const btn = $('#mode-btn');
      if (menu && !menu.hidden) {
        if (!menu.contains(e.target) && (!btn || !btn.contains(e.target))) {
          closeModeMenu();
        }
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (introOpen || paused || phase === 'summary') return;
      if (e.target.closest('.topbar, #mode-menu, .summary-overlay, button:not(#stage-cta-hint), a')) return;
      e.preventDefault();
      handleTap();
    });
  }
  const introStartBtn = $('#intro-start-btn');
  if (introStartBtn) introStartBtn.addEventListener('click', dismissIntro);
  document.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || lbModalOpen) {
      if (e.key === 'Escape' && lbModalOpen) closeLeaderboard();
      return;
    }
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      if (introOpen) dismissIntro();
      else handleTap();
    }
  });

  function openModeMenu() {
    const menu = $('#mode-menu');
    const btn = $('#mode-btn');
    if (!menu || !btn) return;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }
  function closeModeMenu() {
    const menu = $('#mode-menu');
    const btn = $('#mode-btn');
    if (!menu || !btn) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }
  function toggleModeMenu(e) {
    if (e) e.stopPropagation();
    const menu = $('#mode-menu');
    if (!menu) return;
    if (menu.hidden) openModeMenu();
    else closeModeMenu();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModeMenu();
      if (lbModalOpen) closeLeaderboard();
    }
  });

  function openAlbum() {
    closeModeMenu();
    paused = true;
    audio.stopAmbience();
    if (audio.isMusicPlaying()) audio.duckMusic(0.14, 0);
    renderAlbum();
    $('#album-overlay').hidden = false;
  }
  function closeAlbum() {
    $('#album-overlay').hidden = true;
    paused = false;
    if (phase === 'baking') {
      audio.startAmbience();
      audio.duckMusic(0.24, 0);
    } else if (audio.isMusicPlaying()) {
      audio.duckMusic(0.50, 0);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlayingBeforeHide = audio.isMusicPlaying();
      audio.stopAmbience();
      audio.stopMusic();
    } else if (wasPlayingBeforeHide && audio.isMusicOn() && phase !== 'idle') {
      audio.startMusic(computeMusicMood());
      if (phase === 'baking' && !paused) audio.startAmbience();
    }
  });

  $('#album-btn').addEventListener('click', openAlbum);
  $('#album-close').addEventListener('click', closeAlbum);
  $('#mode-btn').addEventListener('click', toggleModeMenu);
  $('#mode-endless').addEventListener('click', () => { closeModeMenu(); startRun('endless'); });
  $('#mode-daily').addEventListener('click', () => { closeModeMenu(); startRun('daily'); });
  $('#music-btn').addEventListener('click', () => {
    audio.toggleMusic(true);
    updateHud();
  });
  $('#audio-btn').addEventListener('click', () => {
    audio.toggle();
    updateHud();
  });
  $('#replay-btn').addEventListener('click', () => startRun(mode));
  const openLbBtnEl = $('#open-lb-btn');
  if (openLbBtnEl) openLbBtnEl.addEventListener('click', openLeaderboard);
  const lbCloseBtnEl = $('#lb-close');
  if (lbCloseBtnEl) lbCloseBtnEl.addEventListener('click', closeLeaderboard);
  const lbOverlayEl = $('#leaderboard-overlay');
  if (lbOverlayEl) lbOverlayEl.addEventListener('click', (e) => { if (e.target === lbOverlayEl) closeLeaderboard(); });
  const lbNickFormEl = $('#lb-nick-form');
  if (lbNickFormEl) lbNickFormEl.addEventListener('submit', handleLbFormSubmit);
  const lbRenameBtnEl = $('#lb-rename-btn');
  if (lbRenameBtnEl) lbRenameBtnEl.addEventListener('click', () => {
    if (lbMeLocked) return;
    showLbNickForm('Modifica il tuo nickname', lbSavedNick || lbLastResult?.nickname || '', true);
    const inp = $('#lb-nick-input');
    if (inp) inp.focus();
  });
  $('#copy-btn').addEventListener('click', async () => {
    const lines = dailyLog.map((r) => `${r.lvl}. ${r.name}: ${r.label}`);
    const txt = [
      `Pizzeria Pulcinella - Sforna! (${dateKey.split('-').reverse().join('/')})`,
      `Grado: ${rankFor(score)} | Totale: ${score} pt | Combo max: x${maxCombo} | Album: ${album.size}/${PIZZAS.length}`,
      ...lines
    ].join('\n');
    try { await navigator.clipboard.writeText(txt); } catch {}
    $('#copy-btn').textContent = 'Copiato!';
    setTimeout(() => { $('#copy-btn').textContent = 'Copia sfida WhatsApp'; }, 1800);
  });

  window.addEventListener('resize', () => {
    sizeCanvas();
    if (confettiActive) sizeConfettiCanvas();
  });

  if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
    window.Forno430Game = {
    ready: true,
    version: 'v11',
    dismissIntro,
    start: startRun,
    setMode: (m) => startRun(m),
    openModeMenu,
    closeModeMenu,
    setDayNight: (v) => {
      forcedDayNight = v === null || v === undefined ? null : clamp01(Number(v));
    },
    setElapsedSec: (sec) => {
      forcedDayNight = null;
      runElapsedSec = Math.max(0, Number(sec) || 0);
    },
    previewSummaryTier(tier, sampleScore = null, sampleLevel = null, sampleAlbumCount = null, sampleNewBest = null) {
      const defaults = [
        [250, 2], [950, 6], [3600, 11], [9200, 17], [17800, 24], [31500, 32]
      ];
      const t = Math.max(0, Math.min(5, Number(tier) || 0));
      score = sampleScore !== null ? sampleScore : defaults[t][0];
      bestLevel = sampleLevel !== null ? sampleLevel : defaults[t][1];
      level = bestLevel;
      maxCombo = Math.min(5, Math.max(1, t));
      showSummary(t, sampleAlbumCount, sampleNewBest);
    },
    triggerTap: handleTap,
    openAlbum,
    closeAlbum,
    openLeaderboard,
    closeLeaderboard,
    getLeaderboardState: () => ({
      endpoint: LB_ENDPOINT,
      playerId: lbPlayerId,
      savedNickname: lbSavedNick,
      hasRunToken: Boolean(lbRunToken),
      cutoffScore: lbCutoff,
      totalPlayers: lbTotalPlayers,
      lastResult: lbLastResult,
      nicknameLocked: lbMeLocked,
      offline: lbOffline,
      modalOpen: lbModalOpen
    }),
    forceLevel(lvl, customSpec = null) {
      audio.stopAmbience();
      return prepareLevel(lvl, customSpec).then(() => {
        phase = 'baking';
        progress = 0;
        pendulumDir = 1;
        pendulumBounced = false;
        turned = false;
        goldenTicked = false;
        ringAlpha = 1;
        syncMusicMood();
        updateHud();
      });
    },
    setProgress(p) {
      progress = Math.max(0, Math.min(1.02, p));
      if (spec?.isPendulum && pendulumDir === 1 && progress >= 1) {
        progress = 1;
        pendulumDir = -1;
        pendulumBounced = true;
      }
      if (spec?.mechanic === 'blind' && progress >= spec.blindFadeStart) {
        ringAlpha = Math.max(0, 1 - (progress - spec.blindFadeStart) / 0.14);
      } else {
        ringAlpha = 1;
      }
      syncPad();
    },
    setLives(n) { lives = Math.max(0, Math.min(3, n)); updateHud(); },
    setTotalPerfects(n) {
      totalPerfects = n;
      if (totalPerfects >= 5 && !shieldEarned) {
        shieldEarned = true;
        shieldAvailable = true;
      }
      updateHud();
    },
    getState: () => {
      const r = canvas.getBoundingClientRect();
      const geom = getStageGeom(r.width || 390, r.height || 500);
      return {
        version: 'v11',
        introOpen,
        pizzaNaturalWidth: pizzaImg ? pizzaImg.naturalWidth : 0,
        pizzaNaturalHeight: pizzaImg ? pizzaImg.naturalHeight : 0,
        pizzaSrc: pizzaImg ? (pizzaImg.getAttribute('src') || pizzaImg.src) : '',
        clockHours: Number((((getSalentoClockHours() % 24) + 24) % 24).toFixed(2)),
        clockTimeLabel: formatClockLabel(getSalentoClockHours()),
        totalPizzas: PIZZAS.length,
        ringR: Number(geom.ringR.toFixed(1)),
        pizzaR: Number(geom.pizzaR.toFixed(1)),
        summaryTier,
        runElapsedSec: Number(runElapsedSec.toFixed(2)),
        dayNight: Number(getDayNight().toFixed(3)),
        timeOfDay: getTimeOfDay(getDayNight()),
        mode, dateKey, phase, paused, level,
        pizzaId: spec?.pizzaId,
        pizzaName: spec?.pizzaName,
        mechanic: spec?.mechanic,
        style: spec?.style,
        isVip: Boolean(spec?.isVip),
        isBreather: Boolean(spec?.isBreather),
        scoreMult: spec?.scoreMult || 1,
        zoneMin: spec?.zoneMin,
        zoneMax: spec?.zoneMax,
        perfMin: spec?.perfMin,
        perfMax: spec?.perfMax,
        hasRiskZone: Boolean(spec?.hasRiskZone),
        riskMin: spec?.riskMin,
        riskMax: spec?.riskMax,
        isPendulum: Boolean(spec?.isPendulum),
        pendulumDir,
        pendulumBounced,
        progress, turned, ringAlpha, flareActive,
        score, displayScore, lives, combo, maxCombo, perfectStreak, totalPerfects,
        fever, shieldEarned, shieldAvailable, shieldUsed,
        rank: rankFor(score),
        album: [...album],
        albumCount: album.size,
        mission: activeMission().text,
        missionsDone,
        lastVerdict, lastSub, verdictTier,
        musicEnabled: audio.isMusicOn(),
        musicPlaying: audio.isMusicPlaying(),
        musicMood: audio.getMusicMood(),
        musicBpm: audio.getMusicBpm(),
        sfxEnabled: audio.isOn(),
        audioContextState: audio.getContextState(),
        audioPeakRms: audio.getPeakRms(),
        confettiActive,
        dailyIds: mode === 'daily' ? dailyDeck.map((d) => d.pizzaId) : [],
        pageOverflowY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      };
    }
  };
  }

  renderAlbum();
  startRun('endless');
})();
