(() => {
  'use strict';

  const studioMode = new URLSearchParams(location.search).has('studioRenderer');
  const mobileQuery = window.matchMedia('(max-width: 820px), (max-width: 1100px) and (max-height: 500px)');
  if (studioMode || mobileQuery.matches) return;

  const $ = (s) => document.querySelector(s);
  const WIDTH_STORE_KEY = 'pulcinella-studio-sidew-v1';

  function safeGet(key) {
    try { return localStorage.getItem(key) || ''; } catch { return ''; }
  }

  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  }

  function computeDefaultSideWidth(vw) {
    return Math.max(352, Math.min(490, Math.round(vw * 0.258)));
  }

  function clampSideWidth(nextW, vw = window.innerWidth) {
    const wsPad = 36;
    const gutters = 24;
    const minCenter = vw <= 1320 ? 432 : 440;
    const maxSide = Math.max(270, Math.min(600, Math.floor((vw - wsPad - gutters - minCenter) / 2)));
    return Math.max(270, Math.min(maxSide, Math.round(nextW)));
  }

  function init() {
    const workspace = $('.workspace');
    const pizzaWorkspace = $('.pizza-workspace');
    const recipePanel = $('#recipe-panel');
    const recipeItems = $('#recipe-items');
    if (!workspace || !pizzaWorkspace || !recipePanel || !recipeItems) return;

    document.body.classList.add('desktop-studio');

    // Inject lazy-loadable desktop game CTA (0 KB / 0 ms overhead until clicked)
    const toolbar = $('.composer-toolbar');
    let gameLoadPromise = null;
    if (toolbar && !$('#pbg-challenge-toggle')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pbg-challenge-toggle';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><path d="M8 10v4m-2-2h4"/><circle cx="15.5" cy="10.8" r="1" fill="currentColor" stroke="none"/><circle cx="17.8" cy="13.2" r="1" fill="currentColor" stroke="none"/></svg><span>Gioca · Sfida del Pizzaiolo</span>';
      toolbar.insertBefore(btn, toolbar.firstChild);

      const loadGameStyles = () => new Promise((resolve, reject) => {
        const existing = document.querySelector('link[data-pbg-style]');
        if (existing) { resolve(); return; }
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'banco-game.css?v=20261224-v11';
        link.media = '(min-width: 821px)';
        link.dataset.pbgStyle = '1';
        link.onload = () => resolve();
        link.onerror = () => reject(new Error('CSS load failed'));
        document.head.appendChild(link);
      });

      const loadGameScript = () => new Promise((resolve, reject) => {
        if (window.PulcinellaBancoGame?.startChallenge) { resolve(); return; }
        const existing = document.querySelector('script[data-pbg-script]');
        if (existing) {
          existing.addEventListener('load', () => resolve(), { once: true });
          existing.addEventListener('error', () => reject(new Error('JS load failed')), { once: true });
          return;
        }
        window.__pbgAutoStart = true;
        const script = document.createElement('script');
        script.src = 'banco-game.js?v=20261224-v11';
        script.dataset.pbgScript = '1';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('JS load failed'));
        document.body.appendChild(script);
      });

      const waitForGameReady = () => new Promise((resolve) => {
        let tries = 0;
        const check = () => {
          if (window.PulcinellaBancoGame?.startChallenge || tries >= 80) { resolve(); return; }
          tries += 1;
          setTimeout(check, 50);
        };
        check();
      });

      btn.addEventListener('click', () => {
        if (window.PulcinellaBancoGame?.startChallenge) {
          window.PulcinellaBancoGame.startChallenge();
          return;
        }
        if (gameLoadPromise) return;
        const label = btn.querySelector('span');
        btn.disabled = true;
        btn.classList.add('is-loading');
        if (label) label.textContent = 'Caricamento sfida…';

        gameLoadPromise = Promise.all([loadGameStyles(), loadGameScript()])
          .then(() => waitForGameReady())
          .then(() => {
            btn.disabled = false;
            btn.classList.remove('is-loading');
            if (label) label.textContent = 'Gioca · Sfida del Pizzaiolo';
            if (window.PulcinellaBancoGame?.startChallenge && !window.PulcinellaBancoGame.getState().challengeActive) {
              window.PulcinellaBancoGame.startChallenge();
            }
          })
          .catch(() => {
            gameLoadPromise = null;
            window.__pbgAutoStart = false;
            btn.disabled = false;
            btn.classList.remove('is-loading');
            if (label) label.textContent = 'Riprova · Sfida del Pizzaiolo';
          });
      });
    }

    // Move long-format controls (#meter-split, #flavor-tabs) into the center column above the pizza
    // so both side panels keep fixed full height and the narrower long pizza gets clean breathing room.
    const pizzaPreview = $('.pizza-preview');
    const meterSplit = $('#meter-split');
    const flavorTabs = $('#flavor-tabs');
    if (pizzaPreview && (meterSplit || flavorTabs) && !pizzaWorkspace.querySelector('.studio-long-controls')) {
      const longControls = document.createElement('div');
      longControls.className = 'studio-long-controls';
      if (meterSplit) longControls.appendChild(meterSplit);
      if (flavorTabs) longControls.appendChild(flavorTabs);
      pizzaWorkspace.insertBefore(longControls, pizzaPreview);
    }

    let sideWidth = (() => {
      const saved = Number(safeGet(WIDTH_STORE_KEY));
      const base = Number.isFinite(saved) && saved > 0 ? saved : computeDefaultSideWidth(window.innerWidth);
      return clampSideWidth(base, window.innerWidth);
    })();

    function applyWidths() {
      workspace.style.setProperty('--studio-side-w', `${sideWidth}px`);
    }

    function resetWidths() {
      sideWidth = clampSideWidth(computeDefaultSideWidth(window.innerWidth), window.innerWidth);
      applyWidths();
      try { localStorage.removeItem(WIDTH_STORE_KEY); } catch { /* ignore */ }
    }

    function makeSplitter(side) {
      const handle = document.createElement('div');
      handle.className = `studio-splitter studio-splitter-${side}`;
      handle.dataset.side = side;
      handle.setAttribute('role', 'separator');
      handle.setAttribute('aria-orientation', 'vertical');
      handle.setAttribute('aria-hidden', 'true');
      handle.tabIndex = 0;

      let startX = 0;
      let startW = 0;
      let dragging = false;

      handle.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        dragging = true;
        startX = event.clientX;
        startW = sideWidth;
        document.body.classList.add('is-resizing');
        handle.classList.add('is-dragging');
        handle.setPointerCapture?.(event.pointerId);
      });

      handle.addEventListener('pointermove', (event) => {
        if (!dragging) return;
        const dx = event.clientX - startX;
        sideWidth = side === 'left'
          ? clampSideWidth(startW + dx)
          : clampSideWidth(startW - dx);
        applyWidths();
      });

      const endDrag = (event) => {
        if (!dragging) return;
        dragging = false;
        document.body.classList.remove('is-resizing');
        handle.classList.remove('is-dragging');
        try { handle.releasePointerCapture?.(event.pointerId); } catch { /* ignore */ }
        safeSet(WIDTH_STORE_KEY, String(sideWidth));
      };

      handle.addEventListener('pointerup', endDrag);
      handle.addEventListener('pointercancel', endDrag);
      handle.addEventListener('dblclick', resetWidths);
      handle.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 24 : -24;
        sideWidth = side === 'left'
          ? clampSideWidth(sideWidth + delta)
          : clampSideWidth(sideWidth - delta);
        applyWidths();
        safeSet(WIDTH_STORE_KEY, String(sideWidth));
      });

      return handle;
    }

    if (!workspace.querySelector('.studio-splitter')) {
      workspace.insertBefore(makeSplitter('left'), pizzaWorkspace);
      workspace.insertBefore(makeSplitter('right'), recipePanel);
    }
    applyWidths();

    window.addEventListener('resize', () => {
      if (mobileQuery.matches) return;
      sideWidth = clampSideWidth(sideWidth, window.innerWidth);
      applyWidths();
    }, { passive: true });

    // Prepend real ingredient photo thumbnails inside right-panel #recipe-items
    let enriching = false;
    function enrichRecipeThumbs() {
      if (enriching) return;
      const icons = window.PULCINELLA_INGREDIENT_ICONS;
      if (!icons) return false;
      enriching = true;
      try {
        for (const row of recipeItems.querySelectorAll('.recipe-row')) {
          if (row.querySelector('.recipe-row-thumb')) continue;
          const id = row.dataset.recipe || row.querySelector('[data-ingredient]')?.dataset.ingredient;
          const file = id ? icons[id] : null;
          if (!file) continue;
          const thumb = document.createElement('img');
          thumb.className = 'recipe-row-thumb';
          thumb.src = `assets/${file}`;
          thumb.alt = '';
          thumb.setAttribute('aria-hidden', 'true');
          thumb.loading = 'lazy';
          row.insertBefore(thumb, row.firstChild);
        }
      } finally {
        enriching = false;
      }
      return true;
    }

    if (!enrichRecipeThumbs()) {
      let retries = 0;
      const retry = setInterval(() => {
        retries += 1;
        if (enrichRecipeThumbs() || retries >= 25) clearInterval(retry);
      }, 120);
    }

    new MutationObserver(enrichRecipeThumbs).observe(recipeItems, { childList: true });
  }

  function boot() {
    if ($('#pizza-canvas') && $('#recipe-items')) {
      init();
      return;
    }
    setTimeout(boot, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
