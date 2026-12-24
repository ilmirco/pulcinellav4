// Explicit client-side menu dataset for home search (no HTML scraping).
(function (global) {
  'use strict';
  const data = {
  "languages": [
    "it",
    "en",
    "fr",
    "de",
    "es",
    "pt",
    "zh",
    "sv",
    "nl",
    "ru"
  ],
  "ingredients": [
    {
      "id": "tomato",
      "labels": {
        "it": "Pomodoro",
        "en": "Tomato sauce",
        "fr": "Sauce tomate",
        "de": "Tomatensauce",
        "es": "Salsa de tomate",
        "pt": "Molho de tomate",
        "zh": "番茄酱",
        "sv": "Tomatsås",
        "nl": "Tomatensaus",
        "ru": "Томатный соус"
      },
      "aliases": [
        "Pomodoro"
      ]
    },
    {
      "id": "fior",
      "labels": {
        "it": "Fior di latte",
        "en": "Fior di latte mozzarella",
        "fr": "Mozzarella fior di latte",
        "de": "Fior-di-latte-Mozzarella",
        "es": "Mozzarella fior di latte",
        "pt": "Mozzarella fior di latte",
        "zh": "牛乳莫扎雷拉奶酪",
        "sv": "Fior di latte-mozzarella",
        "nl": "Fior di latte-mozzarella",
        "ru": "Моцарелла фьор ди латте"
      },
      "aliases": [
        "Fior di latte",
        "mozzarella",
        "fior di latte"
      ]
    },
    {
      "id": "mushroom",
      "labels": {
        "it": "Funghi freschi",
        "en": "Fresh mushrooms",
        "fr": "Champignons frais",
        "de": "Frische Champignons",
        "es": "Champiñones frescos",
        "pt": "Cogumelos frescos",
        "zh": "鲜蘑菇",
        "sv": "Färska champinjoner",
        "nl": "Verse champignons",
        "ru": "Свежие шампиньоны"
      },
      "aliases": [
        "Funghi freschi",
        "funghi",
        "mushroom",
        "mushrooms",
        "champignon",
        "champignons",
        "pilze",
        "setas",
        "champiñones",
        "cogumelos",
        "蘑菇",
        "svamp",
        "paddenstoelen",
        "грибы"
      ]
    },
    {
      "id": "salami",
      "labels": {
        "it": "Salamino piccante",
        "en": "Spicy salami",
        "fr": "Salami piquant",
        "de": "Scharfe Salami",
        "es": "Salami picante",
        "pt": "Salame picante",
        "zh": "辣味萨拉米香肠",
        "sv": "Stark salami",
        "nl": "Pittige salami",
        "ru": "Острая салями"
      },
      "aliases": [
        "Salamino piccante"
      ]
    },
    {
      "id": "ham",
      "labels": {
        "it": "Prosciutto cotto",
        "en": "Cooked ham",
        "fr": "Jambon cuit",
        "de": "Kochschinken",
        "es": "Jamón cocido",
        "pt": "Fiambre",
        "zh": "熟火腿",
        "sv": "Kokt skinka",
        "nl": "Gekookte ham",
        "ru": "Варёная ветчина"
      },
      "aliases": [
        "Prosciutto cotto"
      ]
    },
    {
      "id": "cherry",
      "labels": {
        "it": "Pomodorini freschi",
        "en": "Fresh cherry tomatoes",
        "fr": "Tomates cerises fraîches",
        "de": "Frische Kirschtomaten",
        "es": "Tomates cherry frescos",
        "pt": "Tomates-cereja frescos",
        "zh": "新鲜樱桃番茄",
        "sv": "Färska körsbärstomater",
        "nl": "Verse cherrytomaten",
        "ru": "Свежие помидоры черри"
      },
      "aliases": [
        "Pomodorini freschi"
      ]
    },
    {
      "id": "rocket",
      "labels": {
        "it": "Rucola",
        "en": "Rocket",
        "fr": "Roquette",
        "de": "Rucola",
        "es": "Rúcula",
        "pt": "Rúcula",
        "zh": "芝麻菜",
        "sv": "Rucola",
        "nl": "Rucola",
        "ru": "Руккола"
      },
      "aliases": [
        "Rucola"
      ]
    },
    {
      "id": "olive",
      "labels": {
        "it": "Olive",
        "en": "Olives",
        "fr": "Olives",
        "de": "Oliven",
        "es": "Aceitunas",
        "pt": "Azeitonas",
        "zh": "橄榄",
        "sv": "Oliver",
        "nl": "Olijven",
        "ru": "Оливки"
      },
      "aliases": [
        "Olive"
      ]
    },
    {
      "id": "black-olive",
      "labels": {
        "it": "Olive nere",
        "en": "Black olives",
        "fr": "Olives noires",
        "de": "Schwarze Oliven",
        "es": "Aceitunas negras",
        "pt": "Azeitonas pretas",
        "zh": "黑橄榄",
        "sv": "Svarta oliver",
        "nl": "Zwarte olijven",
        "ru": "Чёрные оливки"
      },
      "aliases": [
        "Olive nere"
      ]
    },
    {
      "id": "pepper",
      "labels": {
        "it": "Peperoni grigliati",
        "en": "Grilled peppers",
        "fr": "Poivrons grillés",
        "de": "Gegrillte Paprika",
        "es": "Pimientos a la parrilla",
        "pt": "Pimentos grelhados",
        "zh": "烤甜椒",
        "sv": "Grillad paprika",
        "nl": "Gegrilde paprika",
        "ru": "Перец гриль"
      },
      "aliases": [
        "Peperoni grigliati"
      ]
    },
    {
      "id": "aubergine",
      "labels": {
        "it": "Melanzane grigliate",
        "en": "Grilled aubergines",
        "fr": "Aubergines grillées",
        "de": "Gegrillte Auberginen",
        "es": "Berenjenas a la parrilla",
        "pt": "Beringelas grelhadas",
        "zh": "烤茄子",
        "sv": "Grillad aubergine",
        "nl": "Gegrilde aubergine",
        "ru": "Баклажаны гриль"
      },
      "aliases": [
        "Melanzane grigliate"
      ]
    },
    {
      "id": "zucchini",
      "labels": {
        "it": "Zucchine grigliate",
        "en": "Grilled courgettes",
        "fr": "Courgettes grillées",
        "de": "Gegrillte Zucchini",
        "es": "Calabacín a la parrilla",
        "pt": "Curgetes grelhadas",
        "zh": "烤西葫芦",
        "sv": "Grillad zucchini",
        "nl": "Gegrilde courgette",
        "ru": "Кабачки гриль"
      },
      "aliases": [
        "Zucchine grigliate"
      ]
    },
    {
      "id": "tropea",
      "labels": {
        "it": "Cipolla di Tropea",
        "en": "Tropea red onion",
        "fr": "Oignon rouge de Tropea",
        "de": "Rote Tropea-Zwiebeln",
        "es": "Cebolla roja de Tropea",
        "pt": "Cebola roxa de Tropea",
        "zh": "特罗佩亚红洋葱",
        "sv": "Rödlök från Tropea",
        "nl": "Rode Tropea-ui",
        "ru": "Красный лук Тропеа"
      },
      "aliases": [
        "Cipolla di Tropea",
        "cipolla",
        "cipolle",
        "onion",
        "oignons",
        "zwiebel",
        "cebolla"
      ]
    },
    {
      "id": "artichoke",
      "labels": {
        "it": "Carciofini",
        "en": "Artichoke hearts",
        "fr": "Cœurs d’artichauts",
        "de": "Artischockenherzen",
        "es": "Corazones de alcachofa",
        "pt": "Corações de alcachofra",
        "zh": "洋蓟心",
        "sv": "Kronärtskockshjärtan",
        "nl": "Artisjokharten",
        "ru": "Сердцевины артишоков"
      },
      "aliases": [
        "Carciofini"
      ]
    },
    {
      "id": "porcini",
      "labels": {
        "it": "Funghi porcini",
        "en": "Porcini mushrooms",
        "fr": "Cèpes",
        "de": "Steinpilze",
        "es": "Champiñones porcini",
        "pt": "Cogumelos porcini",
        "zh": "牛肝菌",
        "sv": "Karljohanssvamp",
        "nl": "Eekhoorntjesbrood",
        "ru": "Белые грибы"
      },
      "aliases": [
        "Funghi porcini",
        "Funghi porcini trifolati",
        "funghi",
        "porcini",
        "mushroom",
        "mushrooms",
        "champignon",
        "champignons",
        "cèpes",
        "pilze",
        "steinpilze",
        "setas",
        "champiñones",
        "boletus",
        "cogumelos",
        "蘑菇",
        "牛肝菌",
        "svamp",
        "karljohanssvamp",
        "paddenstoelen",
        "eekhoorntjesbrood",
        "грибы",
        "белые грибы"
      ]
    },
    {
      "id": "fries",
      "labels": {
        "it": "Patate fritte",
        "en": "Fries",
        "fr": "Frites",
        "de": "Pommes frites",
        "es": "Patatas fritas",
        "pt": "Batatas fritas",
        "zh": "薯条",
        "sv": "Pommes frites",
        "nl": "Friet",
        "ru": "Картофель фри"
      },
      "aliases": [
        "Patate fritte",
        "patatine",
        "patate",
        "chips",
        "fries"
      ]
    },
    {
      "id": "friarielli",
      "labels": {
        "it": "Friarelli · rape saltate",
        "en": "Friarielli · sautéed turnip greens",
        "fr": "Friarielli · feuilles de navet sautées",
        "de": "Friarielli · gebratenes Rübstielgemüse",
        "es": "Friarielli · grelos salteados",
        "pt": "Friarielli · grelos salteados",
        "zh": "炒芜菁叶",
        "sv": "Friarielli · stekt bladkål",
        "nl": "Friarielli · gebakken raapstelen",
        "ru": "Фриарелли · обжаренная зелень репы"
      },
      "aliases": [
        "Friarelli · rape saltate",
        "friarielli",
        "friarelli",
        "rape",
        "turnip greens"
      ]
    },
    {
      "id": "wurstel",
      "labels": {
        "it": "Würstel",
        "en": "Frankfurter sausage",
        "fr": "Saucisse de Francfort",
        "de": "Würstchen",
        "es": "Salchicha de Frankfurt",
        "pt": "Salsicha de Frankfurt",
        "zh": "法兰克福香肠",
        "sv": "Frankfurterkorv",
        "nl": "Frankfurterworst",
        "ru": "Сосиски"
      },
      "aliases": [
        "Würstel"
      ]
    },
    {
      "id": "sausage",
      "labels": {
        "it": "Salsiccia fresca",
        "en": "Fresh sausage",
        "fr": "Saucisse fraîche",
        "de": "Frische Bratwurst",
        "es": "Salchicha fresca",
        "pt": "Salsicha fresca",
        "zh": "鲜肉香肠",
        "sv": "Färsk salsiccia",
        "nl": "Verse worst",
        "ru": "Свежая колбаска"
      },
      "aliases": [
        "Salsiccia fresca"
      ]
    },
    {
      "id": "prosciutto",
      "labels": {
        "it": "Prosciutto crudo",
        "en": "Cured ham",
        "fr": "Jambon cru",
        "de": "Rohschinken",
        "es": "Jamón curado",
        "pt": "Presunto",
        "zh": "意式生火腿",
        "sv": "Lufttorkad skinka",
        "nl": "Rauwe ham",
        "ru": "Сыровяленая ветчина"
      },
      "aliases": [
        "Prosciutto crudo"
      ]
    },
    {
      "id": "speck",
      "labels": {
        "it": "Speck",
        "en": "Speck",
        "fr": "Speck",
        "de": "Speck",
        "es": "Speck",
        "pt": "Speck",
        "zh": "烟熏火腿",
        "sv": "Speck",
        "nl": "Speck",
        "ru": "Шпек"
      },
      "aliases": [
        "Speck"
      ]
    },
    {
      "id": "guanciale",
      "labels": {
        "it": "Guanciale di maiale",
        "en": "Guanciale · cured pork jowl",
        "fr": "Guanciale · joue de porc séchée",
        "de": "Guanciale · gereifte Schweinebacke",
        "es": "Guanciale · papada curada",
        "pt": "Guanciale · bochecha de porco curada",
        "zh": "风干猪颊肉",
        "sv": "Guanciale · lufttorkad griskind",
        "nl": "Guanciale · gedroogde varkenswang",
        "ru": "Гуанчале · сыровяленая свиная щековина"
      },
      "aliases": [
        "Guanciale di maiale"
      ]
    },
    {
      "id": "bacon",
      "labels": {
        "it": "Bacon",
        "en": "Bacon",
        "fr": "Bacon",
        "de": "Bacon",
        "es": "Bacon",
        "pt": "Bacon",
        "zh": "培根",
        "sv": "Bacon",
        "nl": "Bacon",
        "ru": "Бекон"
      },
      "aliases": [
        "Bacon"
      ]
    },
    {
      "id": "pancetta",
      "labels": {
        "it": "Pancetta fumè",
        "en": "Smoked pancetta",
        "fr": "Pancetta fumée",
        "de": "Geräucherte Pancetta",
        "es": "Panceta ahumada",
        "pt": "Pancetta fumada",
        "zh": "烟熏意式五花肉",
        "sv": "Rökt pancetta",
        "nl": "Gerookte pancetta",
        "ru": "Копчёная панчетта"
      },
      "aliases": [
        "Pancetta fumè"
      ]
    },
    {
      "id": "bresaola",
      "labels": {
        "it": "Bresaola",
        "en": "Bresaola",
        "fr": "Bresaola",
        "de": "Bresaola",
        "es": "Bresaola",
        "pt": "Bresaola",
        "zh": "风干牛肉",
        "sv": "Bresaola",
        "nl": "Bresaola",
        "ru": "Брезаола"
      },
      "aliases": [
        "Bresaola"
      ]
    },
    {
      "id": "nduja",
      "labels": {
        "it": "Nduja calabrese",
        "en": "Calabrian nduja",
        "fr": "Nduja de Calabre",
        "de": "Kalabrische Nduja",
        "es": "Nduja de Calabria",
        "pt": "Nduja da Calábria",
        "zh": "卡拉布里亚辣肉酱",
        "sv": "Kalabrisk nduja",
        "nl": "Calabrische nduja",
        "ru": "Калабрийская ндуйя"
      },
      "aliases": [
        "Nduja calabrese",
        "'nduja",
        "’nduja",
        "nduja"
      ]
    },
    {
      "id": "bufala",
      "labels": {
        "it": "Mozzarella di bufala",
        "en": "Buffalo mozzarella",
        "fr": "Mozzarella de bufflonne",
        "de": "Büffelmozzarella",
        "es": "Mozzarella de búfala",
        "pt": "Mozzarella de búfala",
        "zh": "水牛乳莫扎雷拉奶酪",
        "sv": "Buffelmozzarella",
        "nl": "Buffelmozzarella",
        "ru": "Моцарелла из буйволиного молока"
      },
      "aliases": [
        "Mozzarella di bufala",
        "bufala",
        "buffalo mozzarella"
      ]
    },
    {
      "id": "grana",
      "labels": {
        "it": "Grana a scaglie",
        "en": "Grana cheese shavings",
        "fr": "Copeaux de grana",
        "de": "Grana-Späne",
        "es": "Lascas de grana",
        "pt": "Lascas de grana",
        "zh": "格拉纳奶酪薄片",
        "sv": "Hyvlad grana",
        "nl": "Grana-schaafsel",
        "ru": "Стружка сыра грана"
      },
      "aliases": [
        "Grana a scaglie",
        "parmigiano",
        "parmesan",
        "grana"
      ]
    },
    {
      "id": "ricotta",
      "labels": {
        "it": "Ricotta fresca",
        "en": "Fresh ricotta",
        "fr": "Ricotta fraîche",
        "de": "Frischer Ricotta",
        "es": "Ricotta fresca",
        "pt": "Ricotta fresca",
        "zh": "新鲜里科塔奶酪",
        "sv": "Färsk ricotta",
        "nl": "Verse ricotta",
        "ru": "Свежая рикотта"
      },
      "aliases": [
        "Ricotta fresca"
      ]
    },
    {
      "id": "fontina",
      "labels": {
        "it": "Fontina",
        "en": "Fontina",
        "fr": "Fontina",
        "de": "Fontina",
        "es": "Fontina",
        "pt": "Fontina",
        "zh": "丰提娜奶酪",
        "sv": "Fontina",
        "nl": "Fontina",
        "ru": "Фонтина"
      },
      "aliases": [
        "Fontina"
      ]
    },
    {
      "id": "provola",
      "labels": {
        "it": "Provola",
        "en": "Provola",
        "fr": "Provola",
        "de": "Provola",
        "es": "Provola",
        "pt": "Provola",
        "zh": "普罗沃拉奶酪",
        "sv": "Provola",
        "nl": "Provola",
        "ru": "Провола"
      },
      "aliases": [
        "Provola"
      ]
    },
    {
      "id": "gorgonzola",
      "labels": {
        "it": "Gorgonzola",
        "en": "Gorgonzola",
        "fr": "Gorgonzola",
        "de": "Gorgonzola",
        "es": "Gorgonzola",
        "pt": "Gorgonzola",
        "zh": "戈贡佐拉蓝纹奶酪",
        "sv": "Gorgonzola",
        "nl": "Gorgonzola",
        "ru": "Горгонзола"
      },
      "aliases": [
        "Gorgonzola"
      ]
    },
    {
      "id": "scamorza",
      "labels": {
        "it": "Scamorza affumicata",
        "en": "Smoked scamorza",
        "fr": "Scamorza fumée",
        "de": "Geräucherter Scamorza",
        "es": "Scamorza ahumada",
        "pt": "Scamorza fumada",
        "zh": "烟熏斯卡莫扎奶酪",
        "sv": "Rökt scamorza",
        "nl": "Gerookte scamorza",
        "ru": "Копчёная скаморца"
      },
      "aliases": [
        "Scamorza affumicata"
      ]
    },
    {
      "id": "smoked-provola",
      "labels": {
        "it": "Provola affumicata",
        "en": "Smoked provola",
        "fr": "Provola fumée",
        "de": "Geräucherter Provola",
        "es": "Provola ahumada",
        "pt": "Provola fumada",
        "zh": "烟熏普罗沃拉奶酪",
        "sv": "Rökt provola",
        "nl": "Gerookte provola",
        "ru": "Копчёная провола"
      },
      "aliases": [
        "Provola affumicata"
      ]
    },
    {
      "id": "tuna",
      "labels": {
        "it": "Tonno",
        "en": "Tuna",
        "fr": "Thon",
        "de": "Thunfisch",
        "es": "Atún",
        "pt": "Atum",
        "zh": "金枪鱼",
        "sv": "Tonfisk",
        "nl": "Tonijn",
        "ru": "Тунец"
      },
      "aliases": [
        "Tonno"
      ]
    },
    {
      "id": "anchovy",
      "labels": {
        "it": "Acciughe",
        "en": "Anchovies",
        "fr": "Anchois",
        "de": "Sardellen",
        "es": "Anchoas",
        "pt": "Anchovas",
        "zh": "凤尾鱼",
        "sv": "Ansjovis",
        "nl": "Ansjovis",
        "ru": "Анчоусы"
      },
      "aliases": [
        "Acciughe"
      ]
    },
    {
      "id": "caper",
      "labels": {
        "it": "Capperi",
        "en": "Capers",
        "fr": "Câpres",
        "de": "Kapern",
        "es": "Alcaparras",
        "pt": "Alcaparras",
        "zh": "刺山柑",
        "sv": "Kapris",
        "nl": "Kappertjes",
        "ru": "Каперсы"
      },
      "aliases": [
        "Capperi"
      ]
    },
    {
      "id": "garlic",
      "labels": {
        "it": "Aglio",
        "en": "Garlic",
        "fr": "Ail",
        "de": "Knoblauch",
        "es": "Ajo",
        "pt": "Alho",
        "zh": "大蒜",
        "sv": "Vitlök",
        "nl": "Knoflook",
        "ru": "Чеснок"
      },
      "aliases": [
        "Aglio"
      ]
    },
    {
      "id": "oregano",
      "labels": {
        "it": "Origano",
        "en": "Oregano",
        "fr": "Origan",
        "de": "Oregano",
        "es": "Orégano",
        "pt": "Orégãos",
        "zh": "牛至",
        "sv": "Oregano",
        "nl": "Oregano",
        "ru": "Орегано"
      },
      "aliases": [
        "Origano"
      ]
    },
    {
      "id": "walnut",
      "labels": {
        "it": "Noci",
        "en": "Walnuts",
        "fr": "Noix",
        "de": "Walnüsse",
        "es": "Nueces",
        "pt": "Nozes",
        "zh": "核桃",
        "sv": "Valnötter",
        "nl": "Walnoten",
        "ru": "Грецкие орехи"
      },
      "aliases": [
        "Noci"
      ]
    },
    {
      "id": "chili",
      "labels": {
        "it": "Peperoncino",
        "en": "Chilli",
        "fr": "Piment",
        "de": "Chili",
        "es": "Guindilla",
        "pt": "Malagueta",
        "zh": "辣椒",
        "sv": "Chili",
        "nl": "Chilipeper",
        "ru": "Перец чили"
      },
      "aliases": [
        "Peperoncino"
      ]
    },
    {
      "id": "mayo",
      "labels": {
        "it": "Maionese",
        "en": "Mayonnaise",
        "fr": "Mayonnaise",
        "de": "Mayonnaise",
        "es": "Mayonesa",
        "pt": "Maionese",
        "zh": "蛋黄酱",
        "sv": "Majonnäs",
        "nl": "Mayonaise",
        "ru": "Майонез"
      },
      "aliases": [
        "maionese",
        "mayo",
        "mayonnaise",
        "mayonesa",
        "majonnas",
        "майонез",
        "蛋黄酱"
      ]
    },
    {
      "id": "lettuce",
      "labels": {
        "it": "Insalata",
        "en": "Lettuce",
        "fr": "Salade",
        "de": "Salat",
        "es": "Ensalada",
        "pt": "Salada",
        "zh": "沙拉",
        "sv": "Sallad",
        "nl": "Salade",
        "ru": "Салат"
      },
      "aliases": [
        "insalata",
        "lattuga",
        "lettuce",
        "salad",
        "salade",
        "salat",
        "ensalada",
        "salada",
        "sallad",
        "салат",
        "沙拉"
      ]
    },
    {
      "id": "kebab",
      "labels": {
        "it": "Kebab",
        "en": "Kebab meat",
        "fr": "Kebab",
        "de": "Kebab-Fleisch",
        "es": "Kebab",
        "pt": "Kebab",
        "zh": "烤肉",
        "sv": "Kebab",
        "nl": "Kebab",
        "ru": "Кебаб"
      },
      "aliases": [
        "kebab",
        "doner",
        "döner",
        "puccia kebab",
        "кебаб",
        "烤肉"
      ]
    },
    {
      "id": "ketchup",
      "labels": {
        "it": "Ketchup",
        "en": "Ketchup",
        "fr": "Ketchup",
        "de": "Ketchup",
        "es": "Ketchup",
        "pt": "Ketchup",
        "zh": "番茄酱",
        "sv": "Ketchup",
        "nl": "Ketchup",
        "ru": "Кетчуп"
      },
      "aliases": [
        "ketchup",
        "кетчуп",
        "番茄酱"
      ]
    },
    {
      "id": "nutella",
      "labels": {
        "it": "Nutella",
        "en": "Nutella",
        "fr": "Nutella",
        "de": "Nutella",
        "es": "Nutella",
        "pt": "Nutella",
        "zh": "榛子酱(Nutella)",
        "sv": "Nutella",
        "nl": "Nutella",
        "ru": "Нутелла"
      },
      "aliases": [
        "nutella",
        "cioccolato",
        "dolce",
        "nocciole",
        "chocolate",
        "нутелла",
        "榛子酱"
      ]
    }
  ],
  "pizzas": [
    {
      "number": 1,
      "id": "marinara",
      "key": "p_01",
      "category": "classic",
      "name": "Marinara",
      "names": {
        "it": "Marinara",
        "en": "Marinara",
        "fr": "Marinara",
        "de": "Marinara",
        "es": "Marinara",
        "pt": "Marinara",
        "zh": "Marinara",
        "sv": "Marinara",
        "nl": "Marinara",
        "ru": "Marinara"
      },
      "price": 450,
      "ingredients": [
        "tomato",
        "garlic",
        "oregano"
      ]
    },
    {
      "number": 2,
      "id": "margherita",
      "key": "p_02",
      "category": "classic",
      "name": "Margherita",
      "names": {
        "it": "Margherita",
        "en": "Margherita",
        "fr": "Margherita",
        "de": "Margherita",
        "es": "Margherita",
        "pt": "Margherita",
        "zh": "Margherita",
        "sv": "Margherita",
        "nl": "Margherita",
        "ru": "Margherita"
      },
      "price": 550,
      "ingredients": [
        "tomato",
        "fior",
        "olive"
      ]
    },
    {
      "number": 3,
      "id": "funghi",
      "key": "p_03",
      "category": "classic",
      "name": "Funghi freschi",
      "names": {
        "it": "Funghi freschi",
        "en": "Fresh mushrooms",
        "fr": "Champignons frais",
        "de": "Frische Champignons",
        "es": "Champiñones frescos",
        "pt": "Cogumelos frescos",
        "zh": "鲜蘑菇",
        "sv": "Färska champinjoner",
        "nl": "Verse champignons",
        "ru": "Свежие шампиньоны"
      },
      "price": 700,
      "ingredients": [
        "tomato",
        "fior",
        "mushroom"
      ]
    },
    {
      "number": 4,
      "id": "wurstel",
      "key": "p_04",
      "category": "classic",
      "name": "Würstel",
      "names": {
        "it": "Würstel",
        "en": "Frankfurter sausage",
        "fr": "Saucisse de Francfort",
        "de": "Würstchen",
        "es": "Salchicha de Frankfurt",
        "pt": "Salsicha de Frankfurt",
        "zh": "法兰克福香肠",
        "sv": "Frankfurterkorv",
        "nl": "Frankfurterworst",
        "ru": "Сосиски"
      },
      "price": 700,
      "ingredients": [
        "tomato",
        "fior",
        "wurstel"
      ]
    },
    {
      "number": 5,
      "id": "primavera",
      "key": "p_05",
      "category": "classic",
      "name": "Primavera",
      "names": {
        "it": "Primavera",
        "en": "Primavera",
        "fr": "Primavera",
        "de": "Primavera",
        "es": "Primavera",
        "pt": "Primavera",
        "zh": "Primavera",
        "sv": "Primavera",
        "nl": "Primavera",
        "ru": "Primavera"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "fior",
        "cherry",
        "rocket"
      ]
    },
    {
      "number": 6,
      "id": "bufalona",
      "key": "p_06",
      "category": "classic",
      "name": "Bufalona",
      "names": {
        "it": "Bufalona",
        "en": "Bufalona",
        "fr": "Bufalona",
        "de": "Bufalona",
        "es": "Bufalona",
        "pt": "Bufalona",
        "zh": "Bufalona",
        "sv": "Bufalona",
        "nl": "Bufalona",
        "ru": "Bufalona"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "olive",
        "bufala"
      ]
    },
    {
      "number": 7,
      "id": "chips",
      "key": "p_07",
      "category": "classic",
      "name": "Chips",
      "names": {
        "it": "Chips",
        "en": "Chips",
        "fr": "Chips",
        "de": "Chips",
        "es": "Chips",
        "pt": "Chips",
        "zh": "Chips",
        "sv": "Chips",
        "nl": "Chips",
        "ru": "Chips"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "fior",
        "fries"
      ]
    },
    {
      "number": 8,
      "id": "salsiccia",
      "key": "p_08",
      "category": "classic",
      "name": "Salsiccia",
      "names": {
        "it": "Salsiccia",
        "en": "Sausage",
        "fr": "Saucisse",
        "de": "Salsiccia",
        "es": "Salchicha",
        "pt": "Salsicha",
        "zh": "香肠披萨",
        "sv": "Salsiccia",
        "nl": "Worst",
        "ru": "Сальсичча"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "fior",
        "sausage"
      ]
    },
    {
      "number": 9,
      "id": "napoli",
      "key": "p_09",
      "category": "classic",
      "name": "Napoli",
      "names": {
        "it": "Napoli",
        "en": "Napoli",
        "fr": "Napoli",
        "de": "Napoli",
        "es": "Napoli",
        "pt": "Napoli",
        "zh": "Napoli",
        "sv": "Napoli",
        "nl": "Napoli",
        "ru": "Napoli"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "fior",
        "olive",
        "black-olive",
        "anchovy",
        "caper",
        "oregano"
      ]
    },
    {
      "number": 10,
      "id": "diavola",
      "key": "p_10",
      "category": "classic",
      "name": "Diavola",
      "names": {
        "it": "Diavola",
        "en": "Diavola",
        "fr": "Diavola",
        "de": "Diavola",
        "es": "Diavola",
        "pt": "Diavola",
        "zh": "Diavola",
        "sv": "Diavola",
        "nl": "Diavola",
        "ru": "Diavola"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "fior",
        "salami"
      ]
    },
    {
      "number": 11,
      "id": "prosciutella",
      "key": "p_11",
      "category": "classic",
      "name": "Prosciutella",
      "names": {
        "it": "Prosciutella",
        "en": "Prosciutella",
        "fr": "Prosciutella",
        "de": "Prosciutella",
        "es": "Prosciutella",
        "pt": "Prosciutella",
        "zh": "Prosciutella",
        "sv": "Prosciutella",
        "nl": "Prosciutella",
        "ru": "Prosciutella"
      },
      "price": 750,
      "ingredients": [
        "tomato",
        "fior",
        "ham",
        "olive"
      ]
    },
    {
      "number": 12,
      "id": "verdure",
      "key": "p_12",
      "category": "classic",
      "name": "Verdure",
      "names": {
        "it": "Verdure",
        "en": "Vegetables",
        "fr": "Légumes",
        "de": "Gemüse",
        "es": "Verduras",
        "pt": "Legumes",
        "zh": "蔬菜",
        "sv": "Grönsaker",
        "nl": "Groenten",
        "ru": "Овощи"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "pepper",
        "aubergine",
        "zucchini"
      ]
    },
    {
      "number": 13,
      "id": "prosciutto-funghi",
      "key": "p_13",
      "category": "classic",
      "name": "Prosciutto e funghi",
      "names": {
        "it": "Prosciutto e funghi",
        "en": "Ham and mushrooms",
        "fr": "Jambon et champignons",
        "de": "Schinken und Champignons",
        "es": "Jamón y champiñones",
        "pt": "Fiambre e cogumelos",
        "zh": "火腿蘑菇披萨",
        "sv": "Skinka och champinjoner",
        "nl": "Ham en champignons",
        "ru": "Ветчина и грибы"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "mushroom",
        "ham",
        "olive"
      ]
    },
    {
      "number": 14,
      "id": "tonno-cipolla",
      "key": "p_14",
      "category": "classic",
      "name": "Tonno e cipolla",
      "names": {
        "it": "Tonno e cipolla",
        "en": "Tuna and onion",
        "fr": "Thon et oignon",
        "de": "Thunfisch und Zwiebeln",
        "es": "Atún y cebolla",
        "pt": "Atum e cebola",
        "zh": "金枪鱼洋葱披萨",
        "sv": "Tonfisk och lök",
        "nl": "Tonijn en ui",
        "ru": "Тунец и лук"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "tropea",
        "tuna"
      ]
    },
    {
      "number": 15,
      "id": "contadina",
      "key": "p_15",
      "category": "classic",
      "name": "Contadina",
      "names": {
        "it": "Contadina",
        "en": "Contadina",
        "fr": "Contadina",
        "de": "Contadina",
        "es": "Contadina",
        "pt": "Contadina",
        "zh": "Contadina",
        "sv": "Contadina",
        "nl": "Contadina",
        "ru": "Contadina"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "mushroom",
        "salami"
      ]
    },
    {
      "number": 16,
      "id": "quattro-formaggi",
      "key": "p_16",
      "category": "classic",
      "name": "Quattro formaggi",
      "names": {
        "it": "Quattro formaggi",
        "en": "Four cheeses",
        "fr": "Quatre fromages",
        "de": "Vier Käse",
        "es": "Cuatro quesos",
        "pt": "Quatro queijos",
        "zh": "四重奶酪披萨",
        "sv": "Fyra ostar",
        "nl": "Vier kazen",
        "ru": "Четыре сыра"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "fontina",
        "provola",
        "gorgonzola"
      ]
    },
    {
      "number": 17,
      "id": "america",
      "key": "p_17",
      "category": "classic",
      "name": "America",
      "names": {
        "it": "America",
        "en": "America",
        "fr": "America",
        "de": "America",
        "es": "America",
        "pt": "America",
        "zh": "America",
        "sv": "America",
        "nl": "America",
        "ru": "America"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "fries",
        "wurstel"
      ]
    },
    {
      "number": 18,
      "id": "quattro-stagioni",
      "key": "p_18",
      "category": "classic",
      "name": "Quattro stagioni",
      "names": {
        "it": "Quattro stagioni",
        "en": "Four seasons",
        "fr": "Quatre saisons",
        "de": "Vier Jahreszeiten",
        "es": "Cuatro estaciones",
        "pt": "Quatro estações",
        "zh": "四季披萨",
        "sv": "Fyra årstider",
        "nl": "Vier seizoenen",
        "ru": "Четыре сезона"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "mushroom",
        "ham",
        "olive",
        "artichoke"
      ]
    },
    {
      "number": 19,
      "id": "prelibatezza",
      "key": "p_19",
      "category": "classic",
      "name": "Prelibatezza",
      "names": {
        "it": "Prelibatezza",
        "en": "Prelibatezza",
        "fr": "Prelibatezza",
        "de": "Prelibatezza",
        "es": "Prelibatezza",
        "pt": "Prelibatezza",
        "zh": "Prelibatezza",
        "sv": "Prelibatezza",
        "nl": "Prelibatezza",
        "ru": "Prelibatezza"
      },
      "price": 950,
      "ingredients": [
        "tomato",
        "fior",
        "rocket",
        "prosciutto",
        "grana"
      ]
    },
    {
      "number": 20,
      "id": "capricciosa",
      "key": "p_20",
      "category": "classic",
      "name": "Capricciosa",
      "names": {
        "it": "Capricciosa",
        "en": "Capricciosa",
        "fr": "Capricciosa",
        "de": "Capricciosa",
        "es": "Capricciosa",
        "pt": "Capricciosa",
        "zh": "Capricciosa",
        "sv": "Capricciosa",
        "nl": "Capricciosa",
        "ru": "Capricciosa"
      },
      "price": 950,
      "ingredients": [
        "tomato",
        "fior",
        "salami",
        "olive",
        "pepper",
        "artichoke",
        "caper"
      ]
    },
    {
      "number": 21,
      "id": "caprese",
      "key": "p_21",
      "category": "classic",
      "name": "Caprese",
      "names": {
        "it": "Caprese",
        "en": "Caprese",
        "fr": "Caprese",
        "de": "Caprese",
        "es": "Caprese",
        "pt": "Caprese",
        "zh": "Caprese",
        "sv": "Caprese",
        "nl": "Caprese",
        "ru": "Caprese"
      },
      "price": 1000,
      "ingredients": [
        "fior",
        "cherry",
        "rocket",
        "prosciutto",
        "grana"
      ]
    },
    {
      "number": 22,
      "id": "anima-core",
      "key": "p_22",
      "category": "special",
      "name": "Anima e core",
      "names": {
        "it": "Anima e core",
        "en": "Anima e core",
        "fr": "Anima e core",
        "de": "Anima e core",
        "es": "Anima e core",
        "pt": "Anima e core",
        "zh": "Anima e core",
        "sv": "Anima e core",
        "nl": "Anima e core",
        "ru": "Anima e core"
      },
      "price": 800,
      "ingredients": [
        "cherry",
        "bufala"
      ]
    },
    {
      "number": 23,
      "id": "calabrese",
      "key": "p_23",
      "category": "special",
      "name": "Calabrese",
      "names": {
        "it": "Calabrese",
        "en": "Calabrese",
        "fr": "Calabrese",
        "de": "Calabrese",
        "es": "Calabrese",
        "pt": "Calabrese",
        "zh": "Calabrese",
        "sv": "Calabrese",
        "nl": "Calabrese",
        "ru": "Calabrese"
      },
      "price": 800,
      "ingredients": [
        "tomato",
        "fior",
        "tropea",
        "nduja",
        "oregano"
      ]
    },
    {
      "number": 24,
      "id": "dolcepiccante",
      "key": "p_24",
      "category": "special",
      "name": "Dolcepiccante",
      "names": {
        "it": "Dolcepiccante",
        "en": "Dolcepiccante",
        "fr": "Dolcepiccante",
        "de": "Dolcepiccante",
        "es": "Dolcepiccante",
        "pt": "Dolcepiccante",
        "zh": "Dolcepiccante",
        "sv": "Dolcepiccante",
        "nl": "Dolcepiccante",
        "ru": "Dolcepiccante"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "nduja",
        "ricotta"
      ]
    },
    {
      "number": 25,
      "id": "guancia",
      "key": "p_25",
      "category": "special",
      "name": "Guancia a guancia",
      "names": {
        "it": "Guancia a guancia",
        "en": "Guancia a guancia",
        "fr": "Guancia a guancia",
        "de": "Guancia a guancia",
        "es": "Guancia a guancia",
        "pt": "Guancia a guancia",
        "zh": "Guancia a guancia",
        "sv": "Guancia a guancia",
        "nl": "Guancia a guancia",
        "ru": "Guancia a guancia"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "guanciale",
        "provola"
      ]
    },
    {
      "number": 26,
      "id": "bomba",
      "key": "p_26",
      "category": "special",
      "name": "Bomba",
      "names": {
        "it": "Bomba",
        "en": "Bomba",
        "fr": "Bomba",
        "de": "Bomba",
        "es": "Bomba",
        "pt": "Bomba",
        "zh": "Bomba",
        "sv": "Bomba",
        "nl": "Bomba",
        "ru": "Bomba"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "salami",
        "gorgonzola",
        "chili"
      ]
    },
    {
      "number": 27,
      "id": "tirolese",
      "key": "p_27",
      "category": "special",
      "name": "Tirolese",
      "names": {
        "it": "Tirolese",
        "en": "Tirolese",
        "fr": "Tirolese",
        "de": "Tirolese",
        "es": "Tirolese",
        "pt": "Tirolese",
        "zh": "Tirolese",
        "sv": "Tirolese",
        "nl": "Tirolese",
        "ru": "Tirolese"
      },
      "price": 850,
      "ingredients": [
        "tomato",
        "fior",
        "speck",
        "scamorza"
      ]
    },
    {
      "number": 28,
      "id": "campagnola",
      "key": "p_28",
      "category": "special",
      "name": "Campagnola",
      "names": {
        "it": "Campagnola",
        "en": "Campagnola",
        "fr": "Campagnola",
        "de": "Campagnola",
        "es": "Campagnola",
        "pt": "Campagnola",
        "zh": "Campagnola",
        "sv": "Campagnola",
        "nl": "Campagnola",
        "ru": "Campagnola"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "mushroom",
        "sausage"
      ]
    },
    {
      "number": 29,
      "id": "pulcinella",
      "key": "p_29",
      "category": "special",
      "name": "Pulcinella",
      "names": {
        "it": "Pulcinella",
        "en": "Pulcinella",
        "fr": "Pulcinella",
        "de": "Pulcinella",
        "es": "Pulcinella",
        "pt": "Pulcinella",
        "zh": "Pulcinella",
        "sv": "Pulcinella",
        "nl": "Pulcinella",
        "ru": "Pulcinella"
      },
      "price": 900,
      "ingredients": [
        "fior",
        "cherry",
        "rocket",
        "grana",
        "ricotta",
        "walnut"
      ]
    },
    {
      "number": 30,
      "id": "pepper-dry",
      "key": "p_30",
      "category": "special",
      "name": "Pepper dry",
      "names": {
        "it": "Pepper dry",
        "en": "Pepper dry",
        "fr": "Pepper dry",
        "de": "Pepper dry",
        "es": "Pepper dry",
        "pt": "Pepper dry",
        "zh": "Pepper dry",
        "sv": "Pepper dry",
        "nl": "Pepper dry",
        "ru": "Pepper dry"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "pepper",
        "sausage"
      ]
    },
    {
      "number": 31,
      "id": "ghiottona",
      "key": "p_31",
      "category": "special",
      "name": "Ghiottona",
      "names": {
        "it": "Ghiottona",
        "en": "Ghiottona",
        "fr": "Ghiottona",
        "de": "Ghiottona",
        "es": "Ghiottona",
        "pt": "Ghiottona",
        "zh": "Ghiottona",
        "sv": "Ghiottona",
        "nl": "Ghiottona",
        "ru": "Ghiottona"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "fries",
        "sausage"
      ]
    },
    {
      "number": 32,
      "id": "fume",
      "key": "p_32",
      "category": "special",
      "name": "Fumè",
      "names": {
        "it": "Fumè",
        "en": "Fumè",
        "fr": "Fumè",
        "de": "Fumè",
        "es": "Fumè",
        "pt": "Fumè",
        "zh": "Fumè",
        "sv": "Fumè",
        "nl": "Fumè",
        "ru": "Fumè"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "rocket",
        "pancetta",
        "smoked-provola"
      ]
    },
    {
      "number": 33,
      "id": "golosa",
      "key": "p_33",
      "category": "special",
      "name": "Golosa",
      "names": {
        "it": "Golosa",
        "en": "Golosa",
        "fr": "Golosa",
        "de": "Golosa",
        "es": "Golosa",
        "pt": "Golosa",
        "zh": "Golosa",
        "sv": "Golosa",
        "nl": "Golosa",
        "ru": "Golosa"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "salami",
        "fries"
      ]
    },
    {
      "number": 34,
      "id": "fuoco",
      "key": "p_34",
      "category": "special",
      "name": "Fuoco",
      "names": {
        "it": "Fuoco",
        "en": "Fuoco",
        "fr": "Fuoco",
        "de": "Fuoco",
        "es": "Fuoco",
        "pt": "Fuoco",
        "zh": "Fuoco",
        "sv": "Fuoco",
        "nl": "Fuoco",
        "ru": "Fuoco"
      },
      "price": 900,
      "ingredients": [
        "tomato",
        "fior",
        "salami",
        "pepper",
        "nduja",
        "chili"
      ]
    },
    {
      "number": 35,
      "id": "brooklyn",
      "key": "p_35",
      "category": "special",
      "name": "Brooklyn",
      "names": {
        "it": "Brooklyn",
        "en": "Brooklyn",
        "fr": "Brooklyn",
        "de": "Brooklyn",
        "es": "Brooklyn",
        "pt": "Brooklyn",
        "zh": "Brooklyn",
        "sv": "Brooklyn",
        "nl": "Brooklyn",
        "ru": "Brooklyn"
      },
      "price": 950,
      "ingredients": [
        "tomato",
        "fior",
        "tropea",
        "fries",
        "bacon"
      ]
    },
    {
      "number": 36,
      "id": "friarelli",
      "key": "p_36",
      "category": "special",
      "name": "Friarelli",
      "names": {
        "it": "Friarelli",
        "en": "Friarelli",
        "fr": "Friarelli",
        "de": "Friarelli",
        "es": "Friarelli",
        "pt": "Friarelli",
        "zh": "Friarelli",
        "sv": "Friarelli",
        "nl": "Friarelli",
        "ru": "Friarelli"
      },
      "price": 1000,
      "ingredients": [
        "fior",
        "friarielli",
        "sausage"
      ]
    },
    {
      "number": 37,
      "id": "sottobosco",
      "key": "p_37",
      "category": "special",
      "name": "Sottobosco",
      "names": {
        "it": "Sottobosco",
        "en": "Sottobosco",
        "fr": "Sottobosco",
        "de": "Sottobosco",
        "es": "Sottobosco",
        "pt": "Sottobosco",
        "zh": "Sottobosco",
        "sv": "Sottobosco",
        "nl": "Sottobosco",
        "ru": "Sottobosco"
      },
      "price": 1000,
      "ingredients": [
        "tomato",
        "fior",
        "porcini",
        "sausage",
        "grana"
      ]
    },
    {
      "number": 38,
      "id": "bresaola",
      "key": "p_38",
      "category": "special",
      "name": "Bresaola",
      "names": {
        "it": "Bresaola",
        "en": "Bresaola",
        "fr": "Bresaola",
        "de": "Bresaola",
        "es": "Bresaola",
        "pt": "Bresaola",
        "zh": "风干牛肉",
        "sv": "Bresaola",
        "nl": "Bresaola",
        "ru": "Брезаола"
      },
      "price": 1000,
      "ingredients": [
        "tomato",
        "fior",
        "rocket",
        "bresaola",
        "grana"
      ]
    },
    {
      "number": 39,
      "id": "consigliata",
      "key": "p_39",
      "category": "special",
      "name": "Consigliata",
      "names": {
        "it": "Consigliata",
        "en": "Consigliata",
        "fr": "Consigliata",
        "de": "Consigliata",
        "es": "Consigliata",
        "pt": "Consigliata",
        "zh": "Consigliata",
        "sv": "Consigliata",
        "nl": "Consigliata",
        "ru": "Consigliata"
      },
      "price": 1000,
      "ingredients": [
        "cherry",
        "rocket",
        "speck",
        "bufala",
        "grana"
      ]
    },
    {
      "number": 40,
      "id": "porcina",
      "key": "p_40",
      "category": "special",
      "name": "Porcina",
      "names": {
        "it": "Porcina",
        "en": "Porcina",
        "fr": "Porcina",
        "de": "Porcina",
        "es": "Porcina",
        "pt": "Porcina",
        "zh": "Porcina",
        "sv": "Porcina",
        "nl": "Porcina",
        "ru": "Porcina"
      },
      "price": 1000,
      "ingredients": [
        "fior",
        "porcini",
        "provola",
        "gorgonzola"
      ]
    }
  ],
  "menuItems": [
    {
      "id": "metro-margherita-half",
      "key": "metro_m_half",
      "category": "metro",
      "name": "1/2 Metro Margherita",
      "names": {
        "it": "1/2 Metro Margherita",
        "en": "1/2 Meter Margherita",
        "fr": "1/2 Mètre Margherita",
        "de": "1/2 Meter Margherita",
        "es": "1/2 Metro Margherita",
        "pt": "1/2 Metro Margherita",
        "zh": "半米 玛格丽特",
        "sv": "1/2 Meter Margherita",
        "nl": "1/2 Meter Margherita",
        "ru": "1/2 Метра Маргарита"
      },
      "aliases": [
        "pizze al metro",
        "pizza al metro",
        "al metro",
        "metro",
        "mezzo metro",
        "half meter",
        "margherita"
      ],
      "price": 1300,
      "ingredients": [
        "tomato",
        "fior"
      ]
    },
    {
      "id": "metro-margherita-full",
      "key": "metro_m_full",
      "category": "metro",
      "name": "1 Metro Margherita",
      "names": {
        "it": "1 Metro Margherita",
        "en": "1 Meter Margherita",
        "fr": "1 Mètre Margherita",
        "de": "1 Meter Margherita",
        "es": "1 Metro Margherita",
        "pt": "1 Metro Margherita",
        "zh": "一米 玛格丽特",
        "sv": "1 Meter Margherita",
        "nl": "1 Meter Margherita",
        "ru": "1 Метр Маргарита"
      },
      "aliases": [
        "pizze al metro",
        "pizza al metro",
        "al metro",
        "metro",
        "un metro",
        "one meter",
        "margherita"
      ],
      "price": 2500,
      "ingredients": [
        "tomato",
        "fior"
      ]
    },
    {
      "id": "metro-mista-half",
      "key": "metro_mix_half",
      "category": "metro",
      "name": "1/2 Metro Mista",
      "names": {
        "it": "1/2 Metro Mista",
        "en": "1/2 Meter Mixed",
        "fr": "1/2 Mètre Mixte",
        "de": "1/2 Meter Gemischt",
        "es": "1/2 Metro Mixta",
        "pt": "1/2 Metro Mista",
        "zh": "半米 混合口味",
        "sv": "1/2 Meter Mixad",
        "nl": "1/2 Meter Gemengd",
        "ru": "1/2 Метра Ассорти"
      },
      "aliases": [
        "pizze al metro",
        "pizza al metro",
        "al metro",
        "metro",
        "mezzo metro",
        "due gusti",
        "two flavors",
        "mista"
      ],
      "price": 1700,
      "ingredients": []
    },
    {
      "id": "metro-mista-full",
      "key": "metro_mix_full",
      "category": "metro",
      "name": "1 Metro Mista",
      "names": {
        "it": "1 Metro Mista",
        "en": "1 Meter Mixed",
        "fr": "1 Mètre Mixte",
        "de": "1 Meter Gemischt",
        "es": "1 Metro Mixta",
        "pt": "1 Metro Mista",
        "zh": "一米 混合口味",
        "sv": "1 Meter Mixad",
        "nl": "1 Meter Gemengd",
        "ru": "1 Метр Ассорти"
      },
      "aliases": [
        "pizze al metro",
        "pizza al metro",
        "al metro",
        "metro",
        "un metro",
        "tre gusti",
        "three flavors",
        "mista"
      ],
      "price": 3200,
      "ingredients": []
    },
    {
      "id": "focaccia-classica",
      "key": "focacce_1_desc",
      "category": "focaccia",
      "name": "Focaccia Classica",
      "names": {
        "it": "Focaccia Classica",
        "en": "Focaccia Classic",
        "fr": "Focaccia Classique",
        "de": "Focaccia Klassisch",
        "es": "Focaccia Clásica",
        "pt": "Focaccia Clássica",
        "zh": "佛卡夏 Classica",
        "sv": "Focaccia Classica",
        "nl": "Focaccia Classica",
        "ru": "Фокачча Classica"
      },
      "aliases": [
        "focaccia",
        "focacce",
        "classica",
        "classic",
        "classique",
        "klassisch",
        "focaccia classica"
      ],
      "price": 750,
      "ingredients": [
        "prosciutto",
        "grana",
        "rocket",
        "mayo",
        "cherry",
        "fior"
      ]
    },
    {
      "id": "focaccia-moderna",
      "key": "focacce_2_desc",
      "category": "focaccia",
      "name": "Focaccia Moderna",
      "names": {
        "it": "Focaccia Moderna",
        "en": "Focaccia Modern",
        "fr": "Focaccia Moderne",
        "de": "Focaccia Modern",
        "es": "Focaccia Moderna",
        "pt": "Focaccia Moderna",
        "zh": "佛卡夏 Moderna",
        "sv": "Focaccia Moderna",
        "nl": "Focaccia Moderna",
        "ru": "Фокачча Moderna"
      },
      "aliases": [
        "focaccia",
        "focacce",
        "moderna",
        "modern",
        "moderne",
        "focaccia moderna"
      ],
      "price": 750,
      "ingredients": [
        "tuna",
        "cherry",
        "rocket",
        "mayo",
        "lettuce",
        "fior"
      ]
    },
    {
      "id": "focaccia-salentina",
      "key": "focacce_3_desc",
      "category": "focaccia",
      "name": "Focaccia Salentina",
      "names": {
        "it": "Focaccia Salentina",
        "en": "Focaccia Salentina",
        "fr": "Focaccia Salentina",
        "de": "Focaccia Salentina",
        "es": "Focaccia Salentina",
        "pt": "Focaccia Salentina",
        "zh": "佛卡夏 Salentina",
        "sv": "Focaccia Salentina",
        "nl": "Focaccia Salentina",
        "ru": "Фокачча Salentina"
      },
      "aliases": [
        "focaccia",
        "focacce",
        "salentina",
        "focaccia salentina"
      ],
      "price": 750,
      "ingredients": [
        "salami",
        "lettuce",
        "mayo",
        "cherry",
        "fior"
      ]
    },
    {
      "id": "focaccia-puccia-kebab",
      "key": "focacce_4_desc",
      "category": "focaccia",
      "name": "Puccia Kebab",
      "names": {
        "it": "Puccia Kebab",
        "en": "Kebab Puccia",
        "fr": "Puccia Kebab",
        "de": "Puccia Kebab",
        "es": "Puccia Kebab",
        "pt": "Puccia Kebab",
        "zh": "Puccia Kebab",
        "sv": "Puccia Kebab",
        "nl": "Puccia Kebab",
        "ru": "Puccia Kebab"
      },
      "aliases": [
        "focaccia",
        "focacce",
        "puccia",
        "puccia kebab",
        "focaccia puccia kebab",
        "focaccia kebab",
        "kebab"
      ],
      "price": 850,
      "ingredients": [
        "fries",
        "tropea",
        "kebab",
        "lettuce",
        "rocket",
        "mayo",
        "ketchup"
      ]
    },
    {
      "id": "extra-half",
      "key": "extra_half",
      "category": "extra",
      "name": "Mezza Pizza",
      "names": {
        "it": "Mezza Pizza",
        "en": "Half Pizza",
        "fr": "Demi-Pizza",
        "de": "Halbe Pizza",
        "es": "Media Pizza",
        "pt": "Meia Pizza",
        "zh": "半份比萨",
        "sv": "Halv Pizza",
        "nl": "Halve Pizza",
        "ru": "Половина Пиццы"
      },
      "aliases": [
        "mezza",
        "mezza pizza",
        "half pizza",
        "extra",
        "sfizi"
      ],
      "price": 250,
      "ingredients": []
    },
    {
      "id": "extra-calzone",
      "key": "extra_calzone",
      "category": "extra",
      "name": "Calzone Medio",
      "names": {
        "it": "Calzone Medio",
        "en": "Medium Calzone",
        "fr": "Calzone Moyen",
        "de": "Mittlere Calzone",
        "es": "Calzone Mediano",
        "pt": "Calzone Médio",
        "zh": "中号披萨饺(Calzone)",
        "sv": "Mellan Calzone",
        "nl": "Middelgrote Calzone",
        "ru": "Средний Кальцоне"
      },
      "aliases": [
        "calzone",
        "calzone medio",
        "extra",
        "sfizi"
      ],
      "price": 250,
      "ingredients": []
    },
    {
      "id": "extra-pittule",
      "key": "extra_pittule",
      "category": "extra",
      "name": "Pittule Naturali / con Nutella",
      "names": {
        "it": "Pittule Naturali / con Nutella",
        "en": "Natural Pittule / with Nutella",
        "fr": "Pittule Nature / avec Nutella",
        "de": "Pittule Natur / mit Nutella",
        "es": "Pittule Naturales / con Nutella",
        "pt": "Pittule Naturais / com Nutella",
        "zh": "原味炸面球(Pittule) / 配榛子酱",
        "sv": "Naturliga Pittule / med Nutella",
        "nl": "Natuurlijke Pittule / met Nutella",
        "ru": "Обычные Питтуле / с Нутеллой"
      },
      "aliases": [
        "pittule",
        "pittule naturali",
        "pettole",
        "nutella",
        "dolce",
        "cioccolato",
        "fritti",
        "extra",
        "sfizi"
      ],
      "price": null,
      "priceLabel": "€ 4,00 / € 5,00",
      "ingredients": [
        "nutella"
      ]
    },
    {
      "id": "extra-fries",
      "key": "extra_fries",
      "category": "extra",
      "name": "Patatine Fritte",
      "names": {
        "it": "Patatine Fritte",
        "en": "French Fries",
        "fr": "Frites",
        "de": "Pommes Frites",
        "es": "Patatas Fritas",
        "pt": "Batatas Fritas",
        "zh": "炸薯条",
        "sv": "Pommes Frites",
        "nl": "Frietjes",
        "ru": "Картофель Фри"
      },
      "aliases": [
        "patatine",
        "patatine fritte",
        "patate fritte",
        "patate",
        "chips",
        "fries",
        "frites",
        "pommes",
        "extra",
        "sfizi"
      ],
      "price": null,
      "priceLabel": "€ 4,00 – € 6,00",
      "ingredients": [
        "fries"
      ]
    },
    {
      "id": "rosticceria-calzoncini",
      "selector": "#rosticceria",
      "category": "rosticceria",
      "name": "Calzoncini",
      "names": {
        "it": "Calzoncini",
        "en": "Mini Calzones",
        "fr": "Mini Calzones",
        "de": "Mini-Calzone",
        "es": "Mini Calzones",
        "pt": "Mini Calzones",
        "zh": "迷你披萨饺",
        "sv": "Mini-Calzone",
        "nl": "Mini Calzones",
        "ru": "Мини-кальцоне"
      },
      "aliases": [
        "rosticceria",
        "rosticeria",
        "rotisserie",
        "snacks",
        "fritti",
        "calzoncini",
        "calzone",
        "mini calzones",
        "panzerotti"
      ],
      "price": 500,
      "priceLabel": "€ 5,00",
      "ingredients": []
    },
    {
      "id": "rosticceria-chele",
      "selector": "#rosticceria",
      "category": "rosticceria",
      "name": "Chele di Granchio",
      "names": {
        "it": "Chele di Granchio",
        "en": "Crab Claws",
        "fr": "Pinces de crabe",
        "de": "Krabbenscheren",
        "es": "Pinzas de Cangrejo",
        "pt": "Garras de Caranguejo",
        "zh": "蟹钳",
        "sv": "Krabbklor",
        "nl": "Krabscharen",
        "ru": "Крабовые клешни"
      },
      "aliases": [
        "rosticceria",
        "rosticeria",
        "rotisserie",
        "snacks",
        "fritti",
        "chele",
        "granchio",
        "chele di granchio",
        "crab"
      ],
      "price": 500,
      "priceLabel": "€ 5,00",
      "ingredients": []
    },
    {
      "id": "rosticceria-crocchette",
      "selector": "#rosticceria",
      "category": "rosticceria",
      "name": "Crocchette di patate",
      "names": {
        "it": "Crocchette di patate",
        "en": "Potato Croquettes",
        "fr": "Croquettes de pommes de terre",
        "de": "Kartoffelkroketten",
        "es": "Croquetas de papa",
        "pt": "Croquetes de batata",
        "zh": "炸土豆丸子",
        "sv": "Potatiskroketter",
        "nl": "Aardappelkroketten",
        "ru": "Картофельные крокеты"
      },
      "aliases": [
        "rosticceria",
        "rosticeria",
        "rotisserie",
        "snacks",
        "fritti",
        "crocchette",
        "crocchette di patate",
        "patate",
        "croquettes",
        "potato"
      ],
      "price": 500,
      "priceLabel": "€ 5,00",
      "ingredients": []
    },
    {
      "id": "rosticceria-olive",
      "selector": "#rosticceria",
      "category": "rosticceria",
      "name": "Olive ascolane",
      "names": {
        "it": "Olive ascolane",
        "en": "Ascolana Olives",
        "fr": "Olives Ascolana",
        "de": "Ascolana Oliven",
        "es": "Aceitunas Ascolanas",
        "pt": "Azeitonas Ascolanas",
        "zh": "阿斯科利炸橄榄",
        "sv": "Ascolana-oliver",
        "nl": "Ascolana olijven",
        "ru": "Оливки Асколана"
      },
      "aliases": [
        "rosticceria",
        "rosticeria",
        "rotisserie",
        "snacks",
        "fritti",
        "olive",
        "ascolane",
        "olive ascolane",
        "olives"
      ],
      "price": 500,
      "priceLabel": "€ 5,00",
      "ingredients": [
        "olive"
      ]
    },
    {
      "id": "rosticceria-arancini",
      "selector": "#rosticceria",
      "category": "rosticceria",
      "name": "Arancini di Riso",
      "names": {
        "it": "Arancini di Riso",
        "en": "Rice Arancini",
        "fr": "Arancini de Riz",
        "de": "Reis-Arancini",
        "es": "Bolas de Arroz",
        "pt": "Bolinhos de Arroz",
        "zh": "炸饭团",
        "sv": "Riskroketter",
        "nl": "Rijstballetjes",
        "ru": "Рисовые шарики"
      },
      "aliases": [
        "rosticceria",
        "rosticeria",
        "rotisserie",
        "snacks",
        "fritti",
        "arancini",
        "arancino",
        "riso",
        "arancini di riso",
        "rice"
      ],
      "price": 500,
      "priceLabel": "€ 5,00",
      "ingredients": []
    }
  ]
};
  global.PULCINELLA_HOME_MENU_DATA = data;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
