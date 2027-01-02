const CatalogEditions = (() => {
  // Same-art printings from the related editions in PokéNomad's PRE checklist.
  // https://pokenomad.com/sets/pt-BR/PRE/
  // Evoluções Prismáticas, Terastal Fest ex, 太晶盛聚.
  const prism = [
    [6, 3, 6],
    [14, 22, 23],
    [21, 29, 34],
    [23, 31, 36],
    [26, 41, 47],
    [30, 52, 58],
    [33, 62, 67],
    [34, 63, 68],
    [41, 69, 76],
    [59, 92, 103],
    [60, 93, 104],
    [74, 125, 139],
    [75, 126, 140],
    [144, 200, 221],
    [145, 201, 222],
    [146, 202, 223],
    [147, 203, 224],
    [148, 204, 225],
    [149, 205, 226],
    [150, 206, 227],
    [151, 207, 228],
    [152, 208, 229],
    [153, 209, 230],
    [154, 210, 231],
    [155, 211, 232],
    [156, 212, 233],
    [157, 213, 235],
    [158, 214, 236],
    [159, 215, 237],
    [160, 216, 238],
    [161, 217, 239],
    [162, 218, 240],
    [163, 219, 241],
    [164, 220, 242],
    [165, 221, 243],
    [166, 222, 244],
    [167, 223, 245],
    [168, 225, 247],
    [169, 226, 248],
    [176, 233, 255],
    [177, 234, 256],
    [178, 235, 257],
    [179, 236, 258],
  ];
  const pad = number => String(number).padStart(3, '0');
  const groups = new Map();
  const counterparts = new Map();
  for (const [br, ja, zh] of prism) {
    const id = 'sv08.5-' + pad(br);
    const jp = 'ja-SV8a-' + pad(ja);
    if (!catalogRows.has(id) || !catalogRows.has(jp)) continue;
    groups.set(id, {jp, zh: pad(zh)});
    counterparts.set(jp, id);
  }
  const canonicalId = id => counterparts.get(id) || id;

  function collapse(rows) {
    return [...new Set(rows.map(row => canonicalId(row[0])))].map(id => catalogRows.get(id));
  }

  function regionalMatches(query) {
    const match = query.match(/(?:^|[\s(#])(?:(csv9\.5|sv8a)[\s-]*)?#?0*(\d{1,3})(?:\s*\/\s*(187|208))?\)?$/);
    if (!match) return new Set();
    const name = query.slice(0, match.index).trim().split(/\s+/).filter(Boolean);
    const [, code, number, denominator] = match;
    const hits = new Set();
    for (const [id, group] of groups) {
      const row = catalogRows.get(id);
      const jp = catalogRows.get(group.jp);
      const variants = [
        ['csv9.5', group.zh, '208', 'terastal gathering 太晶盛聚', chineseName(id, false)],
        ['sv8a', jp[2].split('/')[0], '187', 'terastal fest festival ex 太晶慶典ex', jp[4]]
      ];
      for (const [set, local, total, collection, localizedName] of variants) {
        if (+local !== +number || (code && code !== set) || (denominator && denominator !== total)) continue;
        const text = compact([row[3], row[4], collection, localizedName].join(' '));
        if (name.every(word => text.includes(word))) hits.add(row);
      }
    }
    return hits;
  }

  function chineseName(id, traditional) {
    if (id === 'sv08.5-034' || id === 'sv08.5-155') return traditional ? '太陽伊布ex' : '太阳伊布ex';
    return '';
  }

  function options(id) {
    const canonical = canonicalId(id);
    const base = catalogueCard(canonical);
    if (!base) return [];
    if (base.printLanguage === 'JA') return [{language: 'JA', card: base}];

    const row = catalogRows.get(canonical);
    const list = [];
    if (row[10] || Hub.family.has(canonical)) list.push({language: 'PT', card: base});
    if (row[11]?.includes('/en/') || row[11]?.startsWith('https://images.pokemontcg.io/')) {
      list.push({language: 'EN', card: {
        ...base, name: row[4], image: row[11], imageLanguage: 'EN', alternativeImage: ''
      }});
    }

    const group = groups.get(canonical);
    if (!group) return list.length ? list : [{language: '', card: base}];
    const japanese = catalogueCard(group.jp);
    list.push({language: 'JA', card: japanese});
    const regional = {
      ...japanese, id: canonical, name: base.name, translatedName: base.name,
      referenceImage: japanese.image, lookup23: false
    };
    list.push(
      {language: 'KO', card: {...regional, collection: 'Terastal Fest ex', image: '', imageLanguage: ''}, searchLiga: true},
      {language: 'ZH-TW', card: {
        ...regional, name: chineseName(canonical, true) || base.name,
        collection: '太晶慶典ex · Terastal Fest ex',
        image: 'https://assets.tcgdex.net/zh-tw/SV/SV8a/' + japanese.number.split('/')[0] + '/high.webp',
        imageLanguage: 'ZH-TW'
      }, searchLiga: true},
      {language: 'ZH-CN', card: {
        ...regional, name: chineseName(canonical, false) || base.name, collection: '太晶盛聚 · Terastal Gathering',
        number: group.zh + '/208', setCode: 'CSV9.5', image: '', imageLanguage: ''
      }, searchLiga: true}
    );
    return list;
  }

  function ligaFor(edition) {
    if (!edition.searchLiga) return LigaLinks.linkFor(edition.card);
    const {translatedName, name, number} = edition.card;
    const query = new URLSearchParams({view: 'cards/search', card: (translatedName || name) + ' (' + number + ')'});
    return {
      href: 'https://www.ligapokemon.com.br/?' + query,
      text: 'Buscar ' + number + ' na Liga Pokémon'
    };
  }

  const label = language => ({
    PT: 'Português (Brasil)', 'ZH-TW': 'Chinês tradicional', 'ZH-CN': 'Chinês simplificado'
  })[language] || cardLanguages[language] || '';
  const inventoryLanguage = language => language === 'PT' ? cardLanguages.PT : label(language);
  const ownedId = (id, owned) => {
    const canonical = canonicalId(id);
    const ids = [id, canonical, groups.get(canonical)?.jp];
    return ids.find(candidate => owned.has(candidate)) || canonical;
  };
  return {collapse, regionalMatches, options, ligaFor, label, inventoryLanguage, ownedId, canonicalId};
})();
