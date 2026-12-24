(() => {
  'use strict';

  const data = window.PULCINELLA_HOME_MENU_DATA;
  const menu = document.querySelector('#menu');
  if (!data || !Array.isArray(data.pizzas) || !Array.isArray(data.ingredients) || !menu) {
    return;
  }

  const columns = Array.isArray(data.languages) && data.languages.length
    ? data.languages
    : ['it', 'en', 'fr', 'de', 'es', 'pt', 'zh', 'sv', 'nl', 'ru'];

  const uiRows = [
    ['launch', 'Cerca per ingredienti o pizza|Search by ingredients or pizza|Chercher par ingrédients ou pizza|Nach Zutaten oder Pizza suchen|Buscar por ingredientes o pizza|Pesquisar por ingredientes ou pizza|按配料或披萨查找|Sök efter ingredienser eller pizza|Zoek op ingrediënten of pizza|Поиск по ингредиентам или пицце'],
    ['none', 'Nessun risultato trovato.|No results found.|Aucun résultat trouvé.|Keine Ergebnisse gefunden.|No se han encontrado resultados.|Nenhum resultado encontrado.|未找到结果。|Inga resultat hittades.|Geen resultaten gevonden.|Ничего не найдено.'],
    ['empty', 'Nessun risultato trovato.|No results found.|Aucun résultat trouvé.|Keine Ergebnisse gefunden.|No se han encontrado resultados.|Nenhum resultado encontrado.|未找到结果。|Inga resultat hittades.|Geen resultaten gevonden.|Ничего не найдено.'],
    ['resetAction', 'Mostra tutto il menu|Show full menu|Afficher tout le menu|Gesamte Karte anzeigen|Ver todo el menú|Ver o menu completo|查看完整菜单|Visa hela menyn|Toon volledige menu|Показать всё меню'],
    ['clear', 'Cancella ricerca|Clear search|Effacer la recherche|Suche löschen|Borrar búsqueda|Limpar pesquisa|清除搜索|Rensa sökning|Zoekopdracht wissen|Очистить поиск'],
    ['pizzas', 'pizze|pizzas|pizzas|Pizzen|pizzas|pizzas|份披萨|pizzor|pizza’s|пицц'],
    ['pizza', 'pizza|pizza|pizza|Pizza|pizza|pizza|份披萨|pizza|pizza|пицца'],
    ['results', 'risultati|results|résultats|Ergebnisse|resultados|resultados|项结果|resultat|resultaten|результатов'],
    ['result', 'risultato|result|résultat|Ergebnis|resultado|resultado|项结果|resultat|resultaat|результат'],
    ['menuGroup', 'Nel menu|On the menu|Au menu|Auf der Karte|En el menú|No menu|菜单菜品|På menyn|Op het menu|В меню'],
    ['metro', 'al metro|by the meter|au mètre|nach Meter|por metro|a metro|米级比萨|per meter|per meter|метрами'],
    ['focaccia', 'focaccia|focaccia|focaccia|Focaccia|focaccia|focaccia|佛卡夏|focaccia|focaccia|фокачча'],
    ['extra', 'sfizi|extras|extras|Extras|extras|extras|小吃|extra|extra’s|закуски'],
    ['rosticceria', 'rosticceria|rotisserie|rôtisserie|Snacks|rosticería|rotisserie|熟食小吃|rotisserie|rosticceria|закуски'],
    ['ingredients', 'Ingredienti|Ingredients|Ingrédients|Zutaten|Ingredientes|Ingredientes|配料|Ingredienser|Ingrediënten|Ингредиенты'],
    ['suggestionsLabel', 'Suggerimenti menu e ingredienti|Menu and ingredient suggestions|Suggestions du menu et ingrédients|Karten- und Zutatenvorschläge|Sugerencias del menú e ingredientes|Sugestões do menu e ingredientes|菜单和配料建议|Förslag på meny och ingredienser|Suggesties voor menu en ingrediënten|Подсказки меню и ингредиентов']
  ];

  const dictionary = {};
  for (const [key, line] of uiRows) {
    const values = line.split('|');
    if (values.length !== columns.length) return;
    dictionary[key] = Object.fromEntries(columns.map((code, index) => [code, values[index]]));
  }

  const norm = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const textKey = (value) => norm(value).replace(/&/g, ' e ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  const lang = () => (columns.includes(document.documentElement.lang) ? document.documentElement.lang : 'it');
  const t = (key) => dictionary[key][lang()] || dictionary[key].it;
  const label = (item) => (item.kind === 'ingredient' ? (item.labels[lang()] || item.labels.it) : (item.labels[lang()] || item.labels.it || item.name));

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const titleNode = menu.querySelector('[data-i18n="menu_title"]');
  const heading = titleNode ? titleNode.parentElement : null;
  const menuContainer = heading ? heading.parentElement : menu.firstElementChild;

  const findOuter = (node) => {
    let cur = node;
    while (cur && cur.parentElement !== menuContainer) {
      cur = cur.parentElement;
    }
    return cur || null;
  };

  // Build unified records from pizzas + menuItems (metro, focaccia, extra, rosticceria)
  const pizzaRecords = data.pizzas
    .map((pizza) => {
      const target = menu.querySelector('[data-i18n="' + pizza.key + '"]');
      const node = target ? target.closest('li') : null;
      if (!node) return null;
      const ul = node.closest('ul');
      const section = ul ? ul.parentElement : null;
      const outer = section ? findOuter(section) : null;
      return {
        ...pizza,
        uid: pizza.id,
        ingredients: Array.isArray(pizza.ingredients) ? pizza.ingredients : [],
        node,
        section,
        outer
      };
    })
    .filter(Boolean);

  const extraMenuRecords = (Array.isArray(data.menuItems) ? data.menuItems : [])
    .map((item) => {
      let node = null;
      let section = null;
      if (item.category === 'rosticceria' && item.selector) {
        node = menu.querySelector(item.selector);
        section = node;
      } else if (item.category === 'extra') {
        const target = menu.querySelector('[data-i18n="' + item.key + '"]');
        node = target ? target.parentElement : null;
        section = node ? node.parentElement : null;
      } else {
        const target = menu.querySelector('[data-i18n="' + item.key + '"]');
        node = target ? target.closest('li') : null;
        const ul = node ? node.closest('ul') : null;
        section = ul ? ul.parentElement : null;
      }
      if (!node) return null;
      const outer = section ? findOuter(section) : null;
      return {
        ...item,
        uid: item.id,
        ingredients: Array.isArray(item.ingredients) ? item.ingredients : [],
        node,
        section,
        outer
      };
    })
    .filter(Boolean);

  const records = [...pizzaRecords, ...extraMenuRecords];
  if (!records.length) return;

  const recordsByUid = new Map(records.map((record) => [record.uid, record]));
  const allNodes = [...new Set(records.map((record) => record.node))];
  const allSections = [...new Set(records.map((record) => record.section).filter(Boolean))];
  const allOuters = [...new Set(records.map((record) => record.outer).filter(Boolean))];

  const formatCount = (itemsList) => {
    const list = Array.isArray(itemsList) ? itemsList : [];
    const n = list.length;
    const onlyPizzas = n > 0 && list.every((uid) => {
      const rec = typeof uid === 'object' ? uid : recordsByUid.get(uid);
      return rec && (rec.category === 'classic' || rec.category === 'special' || rec.category === 'metro');
    });
    if (lang() === 'ru') {
      const form = new Intl.PluralRules('ru').select(n);
      if (onlyPizzas) {
        return n + ' ' + (form === 'one' ? 'пицца' : form === 'few' ? 'пиццы' : 'пицц');
      }
      return n + ' ' + (form === 'one' ? 'результат' : form === 'few' ? 'результата' : 'результатов');
    }
    if (onlyPizzas) {
      return n + ' ' + t(n === 1 ? 'pizza' : 'pizzas');
    }
    return n + ' ' + t(n === 1 ? 'result' : 'results');
  };

  const formatPrice = (cents) => new Intl.NumberFormat(lang(), { style: 'currency', currency: 'EUR' }).format(cents / 100);

  const ingredientRecipes = new Map();
  for (const record of records) {
    for (const ingId of record.ingredients) {
      if (!ingredientRecipes.has(ingId)) ingredientRecipes.set(ingId, []);
      ingredientRecipes.get(ingId).push(record.uid);
    }
  }

  const ingredientChoices = data.ingredients
    .map((item) => ({
      ...item,
      kind: 'ingredient',
      recipes: ingredientRecipes.get(item.id) || []
    }))
    .filter((item) => item.recipes.length > 0);

  const itemChoices = records.map((record) => {
    const nameValues = Object.values(record.names || {});
    const isClassicOrSpecial = record.category === 'classic' || record.category === 'special';
    const baseNames = [
      record.name,
      ...nameValues,
      ...(isClassicOrSpecial
        ? [
            record.name.replace(/\b(quattro|four|quatre|vier|cuatro|quatro|fyra)\b/i, '4'),
            record.name.replace(/\ba\b/i, '')
          ]
        : [])
    ];
    const exactNames = [...new Set([...baseNames, ...baseNames.map((n) => n.replace(/\s+/g, ''))])];
    const aliases = [
      ...new Set([
        ...exactNames,
        ...(Array.isArray(record.aliases) ? record.aliases : []),
        record.uid.replace(/-/g, ' '),
        record.uid.replace(/-/g, '')
      ])
    ];
    return {
      kind: 'item',
      category: record.category,
      id: 'item:' + record.uid,
      uid: record.uid,
      name: record.name,
      price: record.price,
      priceLabel: record.priceLabel || null,
      labels: Object.fromEntries(columns.map((code) => [code, record.names?.[code] || record.name])),
      aliases,
      exactNames,
      recipes: [record.uid]
    };
  });

  const itemChoiceByUid = new Map(itemChoices.map((choice) => [choice.uid, choice]));

  const firstGrid = pizzaRecords[0]?.outer || allOuters[0];

  let entry = menu.querySelector('[data-hms-root]');
  if (!entry) {
    entry = el('div', 'hms-entry');
    if (heading) heading.after(entry);
    else if (firstGrid) firstGrid.before(entry);
  } else {
    entry.className = 'hms-entry';
    entry.replaceChildren();
  }

  const empty = el('div', 'hms-empty');
  empty.hidden = true;
  const emptyText = el('p');
  const emptyReset = el('button', 'hms-empty-reset');
  emptyReset.type = 'button';
  empty.append(emptyText, emptyReset);
  if (firstGrid) firstGrid.before(empty);

  const panel = el('section', 'hms-search');
  panel.id = 'hms-search-panel';

  const inputLabel = el('label', 'hms-sr-only');
  inputLabel.htmlFor = 'hms-query';

  const wrap = el('div', 'hms-input-wrap');
  wrap.innerHTML =
    '<svg class="hms-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg>';

  const input = el('input', 'hms-input');
  input.id = 'hms-query';
  input.type = 'text';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('autocapitalize', 'none');
  input.setAttribute('enterkeyhint', 'search');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', 'hms-options');
  input.setAttribute('aria-expanded', 'false');

  const clear = el('button', 'hms-clear', '×');
  clear.type = 'button';
  clear.hidden = true;

  const options = el('ul', 'hms-options');
  options.id = 'hms-options';
  options.hidden = true;
  options.setAttribute('role', 'listbox');

  wrap.append(input, clear, options);

  const status = el('p', 'hms-summary');
  status.hidden = true;
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  panel.append(inputLabel, wrap, status);

  const selectionBar = el('div', 'hms-selection-bar');
  selectionBar.hidden = true;
  const selectedChip = el('button', 'hms-selected-filter');
  selectedChip.type = 'button';
  const selectedCount = el('span', 'hms-selected-count');
  selectedCount.setAttribute('role', 'status');
  selectedCount.setAttribute('aria-live', 'polite');
  selectionBar.append(selectedChip, selectedCount);

  entry.append(panel, selectionBar);

  let selected = null;
  let candidates = [];
  let active = -1;
  let matched = records;

  function getCandidates() {
    const q = norm(input.value);
    if (!q) return [];

    const collator = new Intl.Collator(lang(), { sensitivity: 'base' });
    const byFrequency = (a, b) => b.recipes.length - a.recipes.length || collator.compare(label(a), label(b));

    const ingredients = ingredientChoices
      .map((item) => {
        const local = norm(label(item));
        const all = [...Object.values(item.labels), ...item.aliases].map(norm);
        const score = local.startsWith(q) ? 0 : local.includes(q) ? 1 : all.some((x) => x.includes(q)) ? 2 : 99;
        return { item, score };
      })
      .filter((entryItem) => entryItem.score < 99)
      .sort((a, b) => a.score - b.score || byFrequency(a.item, b.item))
      .map((entryItem) => entryItem.item);

    const pq = textKey(q);
    const directItems = pq
      ? itemChoices
          .map((item) => {
            const localKey = textKey(label(item));
            const keys = item.aliases.map(textKey);
            const score = localKey === pq || item.exactNames.some((n) => textKey(n) === pq)
              ? 0
              : localKey.startsWith(pq)
                ? 1
                : keys.some((x) => x.startsWith(pq))
                  ? 2
                  : keys.some((x) => x.includes(pq))
                    ? 3
                    : 99;
            return { item, score };
          })
          .filter((entryItem) => entryItem.score < 99)
          .sort((a, b) => a.score - b.score || collator.compare(label(a.item), label(b.item)))
          .map((entryItem) => entryItem.item)
      : [];

    const seenItemIds = new Set(directItems.map((item) => item.id));
    const ingredientItems = [];
    for (const ing of ingredients) {
      for (const uid of ing.recipes) {
        const item = itemChoiceByUid.get(uid);
        if (item && !seenItemIds.has(item.id)) {
          seenItemIds.add(item.id);
          ingredientItems.push(item);
        }
      }
    }

    const items = [...directItems, ...ingredientItems];
    const hasExactItem = directItems.some((item) => item.exactNames.some((name) => textKey(name) === pq));
    const hasExactIngredient = ingredients.some((item) => norm(label(item)) === q);
    return hasExactItem && !hasExactIngredient ? [...items, ...ingredients] : [...ingredients, ...items];
  }

  function formatItemDetail(item) {
    const priceText = item.priceLabel || (typeof item.price === 'number' ? formatPrice(item.price) : '');
    let categoryLabel = t('pizza');
    if (item.category === 'metro') categoryLabel = t('metro');
    else if (item.category === 'focaccia') categoryLabel = t('focaccia');
    else if (item.category === 'extra') categoryLabel = t('extra');
    else if (item.category === 'rosticceria') categoryLabel = t('rosticceria');
    return priceText ? categoryLabel + ' · ' + priceText : categoryLabel;
  }

  function hideOptions() {
    options.hidden = true;
    options.replaceChildren();
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function showOptions() {
    const q = norm(input.value);
    if (!q) {
      candidates = [];
      hideOptions();
      return;
    }

    candidates = getCandidates();
    options.replaceChildren();

    if (!candidates.length) {
      options.append(el('li', 'hms-no-option', t('none')));
    } else {
      let previousKind = null;
      for (const [index, item] of candidates.entries()) {
        if (item.kind !== previousKind) {
          const groupHeading = el(
            'li',
            'hms-option-heading',
            t(item.kind === 'item' ? 'menuGroup' : 'ingredients')
          );
          groupHeading.setAttribute('role', 'presentation');
          options.append(groupHeading);
          previousKind = item.kind;
        }
        const option = el('li', 'hms-option');
        option.id = 'hms-option-' + index;
        option.dataset.kind = item.kind;
        if (item.category) option.dataset.category = item.category;
        option.dataset.choice = item.id;
        option.dataset.count = String(item.recipes.length);
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.classList.toggle('hms-option-pizza', item.kind === 'item');

        const detail = item.kind === 'item' ? formatItemDetail(item) : formatCount(item.recipes);
        option.append(el('span', 'hms-option-name', label(item)), el('small', '', detail));
        option.addEventListener('pointerdown', (event) => event.preventDefault());
        option.addEventListener('click', () => choose(item));
        options.append(option);
      }
    }

    options.scrollTop = 0;
    options.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    active = -1;
    input.removeAttribute('aria-activedescendant');
  }

  function focusOption(nextIndex) {
    const all = [...options.querySelectorAll('[role="option"]')];
    if (!all.length) return;
    active = (nextIndex + all.length) % all.length;
    all.forEach((opt, idx) => opt.setAttribute('aria-selected', String(idx === active)));
    input.setAttribute('aria-activedescendant', all[active].id);
    all[active].scrollIntoView({ block: 'nearest' });
  }

  function getMatches() {
    if (selected) {
      const selectedUids = new Set(selected.recipes);
      return records.filter((record) => selectedUids.has(record.uid));
    }
    if (norm(input.value)) {
      const unionUids = new Set(getCandidates().flatMap((item) => item.recipes));
      return records.filter((record) => unionUids.has(record.uid));
    }
    return records;
  }

  function paintMenu() {
    const searching = Boolean(selected) || Boolean(norm(input.value));
    const matchedNodes = new Set(matched.map((record) => record.node));

    for (const node of allNodes) {
      node.classList.toggle('hms-hidden', searching && !matchedNodes.has(node));
    }

    let rosticceriaVisible = false;
    for (const section of allSections) {
      const hasVisible = records.some(
        (record) => record.section === section && !record.node.classList.contains('hms-hidden')
      );
      section.classList.toggle('hms-hidden', !hasVisible);
      if (hasVisible && searching) {
        section.classList.add('active');
      }
      if (hasVisible && section.id === 'rosticceria') {
        rosticceriaVisible = true;
      }
    }

    for (const outer of allOuters) {
      const hasVisible = allSections.some(
        (section) => outer.contains(section) && !section.classList.contains('hms-hidden')
      );
      outer.classList.toggle('hms-hidden', !hasVisible);
      if (hasVisible && searching && outer.classList.contains('reveal')) {
        outer.classList.add('active');
      }
    }

    empty.hidden = !searching || matched.length > 0;

    if (rosticceriaVisible && typeof window.syncRosticceriaSeparators === 'function') {
      requestAnimationFrame(window.syncRosticceriaSeparators);
    }
  }

  function render() {
    matched = getMatches();
    const hasQuery = Boolean(norm(input.value));
    clear.hidden = !input.value && !selected;
    status.textContent = formatCount(matched);
    status.hidden = !hasQuery || Boolean(selected);

    selectionBar.hidden = !selected;
    selectedChip.replaceChildren();
    if (selected) {
      selectedChip.append(el('span', '', label(selected)), el('span', '', '×'));
      selectedChip.setAttribute('aria-label', t('clear') + ': ' + label(selected));
      selectedCount.textContent = formatCount(matched);
    } else {
      selectedCount.textContent = '';
    }

    paintMenu();
  }

  function choose(item) {
    selected = item;
    input.value = '';
    hideOptions();
    render();
    input.blur();
  }

  function reset() {
    selected = null;
    input.value = '';
    hideOptions();
    render();
  }

  clear.addEventListener('click', () => {
    reset();
    input.focus({ preventScroll: true });
  });

  selectedChip.addEventListener('click', () => {
    reset();
    input.focus({ preventScroll: true });
  });

  emptyReset.addEventListener('click', () => {
    reset();
    input.focus({ preventScroll: true });
  });

  input.addEventListener('input', () => {
    selected = null;
    showOptions();
    render();
  });

  input.addEventListener('focus', () => {
    if (norm(input.value)) {
      showOptions();
    }
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!norm(input.value)) return;
      event.preventDefault();
      if (options.hidden) showOptions();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const start = active === -1 ? (step === 1 ? -1 : 0) : active;
      focusOption(start + step);
    } else if (event.key === 'Home' && !options.hidden) {
      const countOpts = options.querySelectorAll('[role="option"]').length;
      if (countOpts) {
        event.preventDefault();
        focusOption(0);
      }
    } else if (event.key === 'End' && !options.hidden) {
      const countOpts = options.querySelectorAll('[role="option"]').length;
      if (countOpts) {
        event.preventDefault();
        focusOption(countOpts - 1);
      }
    } else if (event.key === 'Enter' && !options.hidden && candidates.length) {
      event.preventDefault();
      choose(candidates[Math.max(0, active)]);
    } else if (event.key === 'Escape') {
      if (!options.hidden) {
        event.preventDefault();
        event.stopPropagation();
        hideOptions();
      } else if (input.value) {
        event.preventDefault();
        reset();
      } else {
        input.blur();
      }
    }
  });

  panel.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!panel.contains(document.activeElement)) {
        hideOptions();
      }
    }, 0);
  });

  document.addEventListener('pointerdown', (event) => {
    if (!entry.contains(event.target)) {
      hideOptions();
    }
  });

  function languageChanged() {
    const launchText = t('launch');
    inputLabel.textContent = launchText;
    input.placeholder = launchText;
    clear.setAttribute('aria-label', t('clear'));
    options.setAttribute('aria-label', t('suggestionsLabel'));
    emptyText.textContent = t('empty');
    emptyReset.textContent = t('resetAction');
    if (document.activeElement === input && norm(input.value)) {
      showOptions();
    } else {
      hideOptions();
    }
    render();
  }

  new MutationObserver(languageChanged).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
  });
  window.addEventListener('pageshow', languageChanged);

  languageChanged();

  window.PulcinellaMenuSearch = {
    ready: true,
    getState: () => ({
      open: !options.hidden,
      focused: document.activeElement === input,
      optionsVisible: !options.hidden,
      optionCount: options.querySelectorAll('[role="option"]').length,
      language: lang(),
      selected: selected ? selected.id : null,
      selectedKind: selected ? selected.kind : null,
      query: input.value,
      matches: matched.map((record) => record.uid),
      total: records.length
    }),
    reset
  };
})();
