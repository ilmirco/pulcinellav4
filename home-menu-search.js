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
    ['launch', 'Cerca per ingredienti|Search by ingredients|Chercher par ingrédients|Nach Zutaten suchen|Buscar por ingredientes|Pesquisar por ingredientes|按配料查找|Sök efter ingredienser|Zoek op ingrediënten|Поиск по ингредиентам'],
    ['none', 'Nessuna pizza o ingrediente trovato.|No pizza or ingredient found.|Aucune pizza ni aucun ingrédient trouvé.|Keine Pizza oder Zutat gefunden.|No se ha encontrado ninguna pizza ni ingrediente.|Nenhuma pizza ou ingrediente encontrado.|未找到披萨或配料。|Ingen pizza eller ingrediens hittades.|Geen pizza of ingrediënt gevonden.|Пицца или ингредиент не найдены.'],
    ['empty', 'Nessuna pizza trovata.|No pizzas found.|Aucune pizza trouvée.|Keine Pizza gefunden.|No se han encontrado pizzas.|Nenhuma pizza encontrada.|未找到披萨。|Inga pizzor hittades.|Geen pizza’s gevonden.|Пиццы не найдены.'],
    ['resetAction', 'Mostra tutto il menu|Show full menu|Afficher tout le menu|Gesamte Karte anzeigen|Ver todo el menú|Ver o menu completo|查看完整菜单|Visa hela menyn|Toon volledige menu|Показать всё меню'],
    ['clear', 'Cancella ricerca|Clear search|Effacer la recherche|Suche löschen|Borrar búsqueda|Limpar pesquisa|清除搜索|Rensa sökning|Zoekopdracht wissen|Очистить поиск'],
    ['pizzas', 'pizze|pizzas|pizzas|Pizzen|pizzas|pizzas|份披萨|pizzor|pizza’s|пицц'],
    ['pizzasGroup', 'Pizze|Pizzas|Pizzas|Pizzen|Pizzas|Pizzas|披萨|Pizzor|Pizza’s|Пиццы'],
    ['pizza', 'pizza|pizza|pizza|Pizza|pizza|pizza|份披萨|pizza|pizza|пицца'],
    ['ingredients', 'Ingredienti|Ingredients|Ingrédients|Zutaten|Ingredientes|Ingredientes|配料|Ingredienser|Ingrediënten|Ингредиенты'],
    ['suggestionsLabel', 'Suggerimenti pizze e ingredienti|Pizza and ingredient suggestions|Suggestions de pizzas et d’ingrédients|Pizza- und Zutatenvorschläge|Sugerencias de pizzas e ingredientes|Sugestões de pizzas e ingredientes|披萨和配料建议|Förslag på pizzor och ingredienser|Suggesties voor pizza’s en ingrediënten|Подсказки пицц и ингредиентов']
  ];

  const dictionary = {};
  for (const [key, line] of uiRows) {
    const values = line.split('|');
    if (values.length !== columns.length) return;
    dictionary[key] = Object.fromEntries(columns.map((code, index) => [code, values[index]]));
  }

  const norm = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const pizzaKey = (value) => norm(value).replace(/&/g, ' e ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  const lang = () => (columns.includes(document.documentElement.lang) ? document.documentElement.lang : 'it');
  const t = (key) => dictionary[key][lang()] || dictionary[key].it;
  const label = (item) => (item.kind === 'pizza' ? item.name : (item.labels[lang()] || item.labels.it));

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const formatCount = (n) => {
    if (lang() === 'ru') {
      const form = new Intl.PluralRules('ru').select(n);
      return n + ' ' + (form === 'one' ? 'пицца' : form === 'few' ? 'пиццы' : 'пицц');
    }
    return n + ' ' + t(n === 1 ? 'pizza' : 'pizzas');
  };

  const formatPrice = (cents) => new Intl.NumberFormat(lang(), { style: 'currency', currency: 'EUR' }).format(cents / 100);

  const records = data.pizzas
    .map((pizza) => {
      const target = menu.querySelector('[data-i18n="' + pizza.key + '"]');
      const node = target ? target.closest('li') : null;
      return node ? { ...pizza, node } : null;
    })
    .filter(Boolean);

  if (!records.length) return;

  const ingredientRecipes = new Map();
  for (const pizza of records) {
    for (const ingId of pizza.ingredients) {
      if (!ingredientRecipes.has(ingId)) ingredientRecipes.set(ingId, []);
      ingredientRecipes.get(ingId).push(pizza.number);
    }
  }

  const ingredientChoices = data.ingredients
    .map((item) => ({
      ...item,
      kind: 'ingredient',
      recipes: ingredientRecipes.get(item.id) || []
    }))
    .filter((item) => item.recipes.length > 0);

  const pizzaChoices = records.map((pizza) => {
    const baseNames = [
      pizza.name,
      ...Object.values(pizza.names || {}),
      pizza.name.replace(/\b(quattro|four|quatre|vier|cuatro|quatro|fyra)\b/i, '4'),
      pizza.name.replace(/\ba\b/i, '')
    ];
    const exactNames = [...new Set([...baseNames, ...baseNames.map((n) => n.replace(/\s+/g, ''))])];
    const aliases = [...new Set([...exactNames, pizza.id.replace(/-/g, ' '), pizza.id.replace(/-/g, '')])];
    return {
      kind: 'pizza',
      id: 'pizza:' + pizza.id,
      name: pizza.name,
      price: pizza.price,
      labels: Object.fromEntries(columns.map((code) => [code, pizza.names?.[code] || pizza.name])),
      aliases,
      exactNames,
      recipes: [pizza.number]
    };
  });

  const titleNode = menu.querySelector('[data-i18n="menu_title"]');
  const heading = titleNode ? titleNode.parentElement : null;
  const grid = records[0].node.closest('ul').parentElement.parentElement;
  const groups = [...new Set(records.map((record) => record.node.closest('ul').parentElement))];

  let entry = menu.querySelector('[data-hms-root]');
  if (!entry) {
    entry = el('div', 'hms-entry');
    if (heading) heading.after(entry);
    else grid.before(entry);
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
  grid.before(empty);

  const other = [...grid.parentElement.children].filter(
    (child) => child !== heading && child !== entry && child !== grid && child !== empty
  );

  const launch = el('button', 'hms-launch');
  launch.type = 'button';
  launch.innerHTML =
    '<svg class="hms-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg>' +
    '<span></span>' +
    '<svg class="hms-icon hms-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
  launch.setAttribute('aria-expanded', 'false');
  launch.setAttribute('aria-controls', 'hms-search-panel');

  const panel = el('section', 'hms-search');
  panel.id = 'hms-search-panel';
  panel.hidden = true;

  const inputLabel = el('label', 'hms-label');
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
  wrap.append(input, clear);

  const options = el('ul', 'hms-options');
  options.id = 'hms-options';
  options.hidden = true;
  options.setAttribute('role', 'listbox');

  const status = el('p', 'hms-summary');
  status.hidden = true;
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  panel.append(inputLabel, wrap, options, status);

  const selectionBar = el('div', 'hms-selection-bar');
  selectionBar.hidden = true;
  const selectedChip = el('button', 'hms-selected-filter');
  selectedChip.type = 'button';
  const selectedCount = el('span', 'hms-selected-count');
  selectedCount.setAttribute('role', 'status');
  selectedCount.setAttribute('aria-live', 'polite');
  selectionBar.append(selectedChip, selectedCount);

  entry.append(launch, panel, selectionBar);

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

    const pq = pizzaKey(q);
    const pizzas = pq
      ? pizzaChoices
          .map((item) => {
            const keys = item.aliases.map(pizzaKey);
            const score = keys.includes(pq)
              ? 0
              : keys.some((x) => x.startsWith(pq))
                ? 1
                : keys.some((x) => x.includes(pq))
                  ? 2
                  : 99;
            return { item, score };
          })
          .filter((entryItem) => entryItem.score < 99)
          .sort((a, b) => a.score - b.score || collator.compare(label(a.item), label(b.item)))
          .map((entryItem) => entryItem.item)
      : [];

    const hasExactPizza = pizzas.some((item) => item.exactNames.some((name) => pizzaKey(name) === pq));
    const hasExactIngredient = ingredients.some((item) => norm(label(item)) === q);
    return hasExactPizza && !hasExactIngredient ? [...pizzas, ...ingredients] : [...ingredients, ...pizzas];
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
            t(item.kind === 'pizza' ? 'pizzasGroup' : 'ingredients')
          );
          groupHeading.setAttribute('role', 'presentation');
          options.append(groupHeading);
          previousKind = item.kind;
        }
        const option = el('li', 'hms-option');
        option.id = 'hms-option-' + index;
        option.dataset.kind = item.kind;
        option.dataset.choice = item.id;
        option.dataset.count = String(item.recipes.length);
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.classList.toggle('hms-option-pizza', item.kind === 'pizza');

        const detail =
          item.kind === 'pizza'
            ? t('pizza') + ' · ' + formatPrice(item.price)
            : formatCount(item.recipes.length);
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
      const selectedNumbers = new Set(selected.recipes);
      return records.filter((record) => selectedNumbers.has(record.number));
    }
    if (norm(input.value)) {
      const unionNumbers = new Set(getCandidates().flatMap((item) => item.recipes));
      return records.filter((record) => unionNumbers.has(record.number));
    }
    return records;
  }

  function paintMenu() {
    const searching = Boolean(selected) || Boolean(norm(input.value));
    const numbers = new Set(matched.map((record) => record.number));

    for (const record of records) {
      record.node.classList.toggle('hms-hidden', searching && !numbers.has(record.number));
    }

    for (const group of groups) {
      const hasVisible = records.some(
        (record) => group.contains(record.node) && !record.node.classList.contains('hms-hidden')
      );
      group.classList.toggle('hms-hidden', !hasVisible);
      if (hasVisible && searching) {
        group.classList.add('active');
      }
    }

    other.forEach((node) => node.classList.toggle('hms-hidden', searching));
    empty.hidden = !searching || matched.length > 0;
  }

  function render() {
    matched = getMatches();
    const hasQuery = Boolean(norm(input.value));
    clear.hidden = !input.value && !selected;
    status.textContent = formatCount(matched.length);
    status.hidden = !hasQuery || Boolean(selected);

    selectionBar.hidden = !selected;
    selectedChip.replaceChildren();
    if (selected) {
      selectedChip.append(el('span', '', label(selected)), el('span', '', '×'));
      selectedChip.setAttribute('aria-label', t('clear') + ': ' + label(selected));
      selectedCount.textContent = formatCount(matched.length);
    } else {
      selectedCount.textContent = '';
    }

    paintMenu();
  }

  function closeSearch() {
    hideOptions();
    panel.hidden = true;
    entry.classList.remove('hms-open');
    launch.setAttribute('aria-expanded', 'false');
    if (!selected && input.value) {
      reset();
    }
  }

  function openSearch() {
    panel.hidden = false;
    entry.classList.add('hms-open');
    launch.setAttribute('aria-expanded', 'true');
    input.focus();
    if (norm(input.value)) {
      showOptions();
    } else {
      hideOptions();
    }
  }

  function choose(item) {
    selected = item;
    input.value = '';
    hideOptions();
    render();
    input.blur();
    closeSearch();
  }

  function reset() {
    selected = null;
    input.value = '';
    hideOptions();
    render();
  }

  launch.addEventListener('click', () => {
    if (panel.hidden) openSearch();
    else closeSearch();
  });

  clear.addEventListener('click', () => {
    reset();
    input.focus();
  });

  selectedChip.addEventListener('click', () => {
    reset();
    closeSearch();
    launch.focus({ preventScroll: true });
  });

  emptyReset.addEventListener('click', () => {
    reset();
    closeSearch();
    launch.focus({ preventScroll: true });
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
      } else {
        event.preventDefault();
        closeSearch();
        launch.focus({ preventScroll: true });
      }
    }
  });

  panel.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!panel.contains(document.activeElement)) {
        hideOptions();
        if (!entry.contains(document.activeElement)) {
          closeSearch();
        }
      }
    }, 0);
  });

  document.addEventListener('pointerdown', (event) => {
    if (!entry.contains(event.target)) {
      closeSearch();
    }
  });

  function languageChanged() {
    const launchText = t('launch');
    launch.querySelector('span').textContent = launchText;
    inputLabel.textContent = launchText;
    input.placeholder = '';
    clear.setAttribute('aria-label', t('clear'));
    options.setAttribute('aria-label', t('suggestionsLabel'));
    emptyText.textContent = t('empty');
    emptyReset.textContent = t('resetAction');
    if (!panel.hidden && norm(input.value)) {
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
      open: launch.getAttribute('aria-expanded') === 'true',
      optionsVisible: !options.hidden,
      optionCount: options.querySelectorAll('[role="option"]').length,
      language: lang(),
      selected: selected ? selected.id : null,
      selectedKind: selected ? selected.kind : null,
      query: input.value,
      matches: matched.map((record) => record.number),
      total: records.length
    }),
    reset
  };
})();
