const get = id => document.getElementById(id);
const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const numberFormat = new Intl.NumberFormat('pt-BR', {style:'percent', maximumFractionDigits:1});
const params = new URLSearchParams(location.search);
const personal = Desk.group()||getPersonalAlbum(params.get('personal'));
const cards = personal ? personal.cards.map(catalogueCard) : eeveeCards;
const storageKey = personal ? personalProgressKey : 'album-eevee-collection-v2';
const quoteReleases = personal ? [ligaCatalogQuotes] : [initialQuotes, additionalQuotes, reviewedQuotes, ligaEeveeQuotes];
const initialQuoteVersion = quoteReleases.length;
const legacyKey = personal ? null : 'album-eevee-checklist-v1';
const backupFormat = personal ? 'album-personal' : 'album-eevee';
const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
let wanted = new Set();
let details = new Map();
let quotes = new Map();
let quoteHistory = new Map();
const copyFinishes=Editions.types.slice(1);
let quoteId;
let editingId;
let readVersions;

let pendingRestore;
const cardsById = new Map(cards.map(card => [card.id, card]));
const batchShareIds = new Set();
let batchShareMode = false;
function updateBatchShare() {Flow.batch();
  get('batchShareCount').hidden = !batchShareMode;
  get('batchShareOpen').hidden = !batchShareMode;
  get('batchShareOpen').disabled = !batchShareIds.size;
  get('batchShareCount').textContent = `${batchShareIds.size} selecionadas`;
  get('batchShareToggle').ariaPressed = String(batchShareMode);
  get('batchShareToggle').innerHTML=iconFor(batchShareMode?'close':'share');
  get('batchShareToggle').setAttribute('aria-label',batchShareMode?'Cancelar seleção':'Selecionar cartas');

}
get('batchShareToggle').onclick = () => {
  batchShareMode = !batchShareMode;
  if (!batchShareMode) batchShareIds.clear();
  updateBatchShare();
  renderCards();
};
get('batchShareOpen').onclick = () => CollectionTools.openShare(
  [...batchShareIds].map(id => cardsById.get(id)),
  (image, card) => {
    if (personal) return setCatalogImage(image, card, true);
    image.src = imagePath(card);
    return true;
  }
);

let owned = new Set();
let statusFilter = 'all';

let page = 1;
const filterFields = personal ? ['pokemon','collection','rarity','tcgType'] : ['pokemon','collection','rarity'];
const progressCardExists = id => personal ? catalogContains(id) : cardsById.has(id);

get('bar').max = Math.max(1,cards.length);
if (personal) {
  document.title = personal.name + ' · Pokémon TCG';
  document.body.dataset.album = 'personal';
  get('albumTitle').textContent = Desk.view==='wanted'?'Lista de desejos':personal.name;
  get('albumTitle').classList.toggle('long24',personal.name.length>24);
  get('top').dataset.coverColor=personal.cover.color;
  if(Desk.view!=='wanted'){
    get('personalCover').hidden=false;
    renderCover(get('personalCover'),{...personal.cover,featured:personal.cover.featured.length?personal.cover.featured:personal.cards.slice(0,3)});
  }
  get('tcgType').hidden = false;
  get('eeveeTab').removeAttribute('aria-current');
  get('personalTab').setAttribute('aria-current','page');
  get('editPersonal').hidden = false;
  get('editPersonal').href = './meus-albuns.html?editar=' + encodeURIComponent(personal.id);
  document.querySelector('.backup-menu').hidden = true;
} else if (params.has('personal')) {
  location.replace('./meus-albuns.html');
}

function setNotice(message = '') {
  get('notice').textContent = message;
  get('notice').hidden = !message;
}

function snapshot() {
  return {format:backupFormat, version:1, initialQuoteVersion, owned:[...owned], wanted:[...wanted], details:[...details], quotes:[...quotes], quoteHistory:[...quoteHistory]};
}

function readBackup(data) {
  if (data?.format !== backupFormat || data.version !== 1) throw new Error('Formato inválido');
  const readIds = list => {
    if (!Array.isArray(list) || !list.every(progressCardExists)) throw new Error('Cartas inválidas');
    return new Set(list);
  };
  const restoredOwned = readIds(data.owned);
  const restoredWanted = readIds(data.wanted);
  if (!Array.isArray(data.details)) throw new Error('Detalhes inválidos');
  const restoredDetails = new Map();
  for (const entry of data.details) {
    if (!Array.isArray(entry) || entry.length !== 2) throw new Error('Detalhes inválidos');
    const [id, value] = entry;
    const conditions=['','M','NM','SP','MP','HP','D','Nova','Excelente','Levemente usada','Usada','Danificada','Estados variados'];
    if (!progressCardExists(id) || !value || !Number.isInteger(value.quantity) || value.quantity < 1 || value.quantity > 9999 ||
        !conditions.includes(value.condition) || !(value.price === null || Number.isFinite(value.price) && value.price >= 0 && value.price <= 9999999.99)) {
      throw new Error('Detalhes inválidos');
    }
    const finishes = Object.fromEntries(copyFinishes.map(name=>[name,value.finishes?.[name]])
      .filter(([,count])=>Number.isInteger(count) && count > 0 && count <= value.quantity));
    const languages=Array.isArray(value.languages)
      ? [...new Set(value.languages.filter(code=>Object.hasOwn(cardLanguages,code)))] : [];
    if(value.variants&&!Editions.valid(value.variants))throw Error();
    restoredDetails.set(id, {variants:value.variants,quantity:value.quantity, condition:value.condition, price:value.price,languages,
      ...(Object.values(finishes).reduce((sum,count)=>sum+count,0) <= value.quantity ? {finishes} : {})});
  }
  const restoredQuotes = new Map();
  if (data.quotes !== undefined && !Array.isArray(data.quotes)) throw new Error('Cotações inválidas');
  for (const entry of data.quotes ?? []) {
    if (!Array.isArray(entry) || entry.length !== 2) throw new Error('Cotação inválida');
    const [id, value] = entry;
    if (!progressCardExists(id) || !Number.isInteger(value?.cents) || value.cents < 1 || value.cents > 999999999 ||
        typeof value.variant !== 'string' || value.variant.length > 120 || !Number.isFinite(Date.parse(value.date))) {
      throw new Error('Cotação inválida');
    }
    restoredQuotes.set(id, {cents:value.cents, variant:value.variant, date:value.date, nm:value.nm === true, source:['liga-observed','manual'].includes(value.source) ? value.source : undefined, reference:typeof value.reference === 'string' && /^https:\/\/matchtcg(?:\.com\.br|app\.com)\/pokemon\//.test(value.reference) ? value.reference : undefined});
  }

  return {owned:restoredOwned, wanted:restoredWanted, details:restoredDetails, quotes:restoredQuotes, quoteHistory:QuoteHistory.read(data.quoteHistory,progressCardExists)};
}

function addInitialQuotes(state, previousVersion) {
  QuoteHistory.seed(state.quotes,quoteReleases,previousVersion);
  return state;
}

function applyState(state) {
  ({owned, wanted, details, quotes} = state);
  quoteHistory=state.quoteHistory || new Map();
}

function loadProgress() {
  try {
    const current = localStorage.getItem(storageKey);
    if (current !== null) {
      const saved = JSON.parse(current);
      const state = readBackup(saved);
      applyState(saved.initialQuoteVersion === initialQuoteVersion ? state : addInitialQuotes(state, saved.initialQuoteVersion));
      if (saved.initialQuoteVersion !== initialQuoteVersion) saveProgress();
      return;
    }
    const saved = legacyKey ? JSON.parse(localStorage.getItem(legacyKey) || '[]') : [];
    applyState(addInitialQuotes({owned:new Set(Array.isArray(saved) ? saved.filter(id => cardsById.has(id)) : []), wanted:new Set(), details:new Map(), quotes:new Map()}));
    saveProgress();
  } catch {
    setNotice('O progresso salvo não pôde ser lido.');
  }
}

function saveProgress(after) {
  const ok=Hub.commit(()=>{
    const data=snapshot();Hub.put(storageKey,data);if(personal)Hub.homeFrom(data);
    if(after)after()
  });
  if(ok){Studio.syncPrices();setNotice()}else{try{applyState(readBackup(JSON.parse(localStorage.getItem(storageKey))))}catch{}}
  return ok
}

function openCopies(card) {if(Next32.lock())return;
  const value = details.get(card.id);
  editingId = card.id;
  get('copiesTitle').textContent = `${card.name} · ${card.number}`;
  readVersions=Editions.editor(get('editionForm'),value);
  get('saveCopyDetails').textContent=owned.has(card.id)?'Salvar detalhes':'Marcar como Tenho';
  get('price').value = value?.price ?? '';
  get('copies').showModal();get('copies').scrollTop=0;
}

function refreshCard(id, control) {
  if(['wanted','orders','inventory','trade','smart'].includes(Desk.view)){const now=Desk.group().cards.map(catalogueCard);cards.splice(0,cards.length,...now);cardsById.clear();for(const c of now)cardsById.set(c.id,c);get('bar').max=Math.max(1,cards.length);Desk.sync();rebuildBinderFilters()}
  renderProgress();
  renderCards();
  const replacement = get('grid').querySelector(`[data-card-id="${id}"] [data-action="${control}"]`);
  (replacement && !replacement.disabled ? replacement : document.querySelector('[data-status][aria-pressed="true"]'))?.focus({preventScroll:true});
}

const groups = {};
function rebuildBinderFilters(){
  for (const [field, label] of [['pokemon','Todos os Pokémon'], ['collection','Todas as coleções'], ['rarity','Todas as raridades'], ['tcgType','Qualquer tipo no TCG']]) {
    const group = new Map();
    for (const card of cards) {
      if (!card[field]) continue;
      if (!group.has(card[field])) group.set(card[field], []);
      group.get(card[field]).push(card);
    }
    const values = [...group.keys()].sort((a,b) => a.localeCompare(b,'pt-BR'));
    groups[field] = values.map(value => [value, group.get(value)]);
    const select=get(field);
    const current=select.value;
    select.replaceChildren(new Option(label,''),...values.map(value=>new Option(value,value)));
    if(values.includes(current))select.value=current;
  }
  const batch=get('batchCollection');
  const current=batch.value;
  batch.replaceChildren(...groups.collection.map(([collection])=>new Option(collection,collection)));
  if(groups.collection.some(([value])=>value===current))batch.value=current;
}
rebuildBinderFilters();

function renderValuations() {
  const collection = get('collection').value;
  const items = [
    ['Álbum completo', cards, () => 1],
    ['Cartas que tenho', cards.filter(card => owned.has(card.id)), card => details.get(card.id)?.quantity ?? 1],
    ['Cartas que faltam', cards.filter(card => !owned.has(card.id)), () => 1]
  ];
  if (collection) items.push([collection, cards.filter(card => card.collection === collection), () => 1]);
  get('valuations').replaceChildren(...items.map(([label, entries, quantity]) => {
    let available = 0;
    let sum = 0;
    let combined = 0;
    let provisional = 0;
    for (const card of entries) {
      const quote = quotes.get(card.id);
      const copies=quantity(card);
      if (quote?.nm){
        available++;
        sum+=quote.cents*copies;
        combined+=quote.cents*copies;
      }else{
        const cents=quote?.cents ?? PriceReference.get(card)?.[0];
        if(cents){provisional++;combined+=cents*copies;}
      }
    }
    const box = document.createElement('div');
    box.className = 'valuation';
    const title = document.createElement('span');
    title.textContent = label;
    const amount = document.createElement('strong');
    amount.textContent = available ? currency.format(sum / 100) : 'Sem cotação NM';
    const coverage = document.createElement('small');
    coverage.textContent = `${available} de ${entries.length} cartas cotadas${available && available < entries.length ? ' · subtotal parcial' : ''}`;
    box.append(title, amount, coverage);
    if(provisional){
      const extra=document.createElement('small');
      extra.textContent=`Total com referências e estimativas · ${currency.format(combined/100)}`;
      box.append(extra);
    }
    return box;
  }));
}

function openQuote(card) {if(Next32.lock())return;
  quoteId = card.id;
  const value = quotes.get(card.id);
  get('quoteTitle').textContent = `${card.name} · ${card.number} · ${card.collection}`;
  LigaLinks.apply(get('ligaLink'),card);
  get('quoteReference').hidden = !value?.reference;
  if (value?.reference) get('quoteReference').href = value.reference;
  get('quoteValue').value = value ? value.cents / 100 : '';
  get('quoteVariant').value = value?.variant ?? '';
  get('quoteDate').textContent = value ? (value.nm ? QuoteHistory.sourceLabel(value)+' · ' : 'Registro anterior sem confirmação NM, fora dos totais. Data: ') + new Date(value.date).toLocaleDateString('pt-BR') : PriceReference.explain(card) || 'Escolha a mesma coleção e numeração ao consultar na Liga.';
  get('removeQuote').hidden = !value;
  QuoteHistory.render(get('quoteHistory'),quoteHistory.get(card.id),value);
  get('quote').showModal();
}

function numberWish35(n){
  return n===1?'1 carta na lista':n.toLocaleString('pt-BR')+' cartas na lista'
}
function renderProgress() {
  const count = cards.filter(card => owned.has(card.id)).length;
  get('total').textContent = Desk.view==='wanted' ? numberWish35(cards.length) : `${count.toLocaleString('pt-BR')} de ${cards.length.toLocaleString('pt-BR')} ${cards.length===1?"carta":"cartas"}`;
  get('bar').value = count;
  const left=cards.length-count;
  get('remaining').textContent=cards.length?numberFormat.format(count/cards.length)+' · '+(left===0?'Completo':left===1?'Falta 1':'Faltam '+left.toLocaleString('pt-BR')):'Sem cartas';
  const buttons = [];
  for (const field of ['pokemon','collection']) {
    for (const [value, entries] of groups[field]) {
      const button = document.createElement('button');
      const name = document.createElement('span');
      const tally = document.createElement('span');
      name.textContent = value;
      tally.textContent = `${entries.filter(card => owned.has(card.id)).length}/${entries.length}`;
      button.append(name, tally);
      button.addEventListener('click', () => {
        for (const id of [...filterFields,'query','quoteFilter','cardOrder']) get(id).value = '';
        get(field).value = value;
        setStatus('all');
      });
      buttons.push(button);
    }
  }
  get('breakdown').replaceChildren(...buttons);
}

function imagePath(card) {
  return personal ? catalogImageUrl(card.image, true) : `images/${card.id}.webp?v=hd`;
}

function showCardImage(image, card) {
  if (personal) setCatalogImage(image,card,true).then(ok=>{if(!ok&&image.alt===card.name)image.alt=card.name+' · imagem indisponível'});
  else image.src = imagePath(card);
}

function shareUnavailable(card) {
  const directUrl = new URL(location.href);
  directUrl.searchParams.set('compartilhar', String(card.id));
  get('shareBrowser').href = directUrl.href;
  get('shareBrowser').hidden = window.top === window.self;
  get('shareAndroid').href = `albumevolves://card/eeveelutions/${card.id}`;
  get('shareAndroid').hidden = Boolean(personal) || !/Android/i.test(navigator.userAgent);
  get('shareFallback').showModal();
}

async function shareCard(card, image) {
  if(Desk.view==='trade'){
    if(!Studio.offer(card.id,details.get(card.id)).length)return Flow.notify('Informe a quantidade disponível em Organizar.');
    CollectionTools.openShare([card],setCatalogImage);return
  }
  const nativeShare = window.AndroidAlbum?.shareCard;
  if (!nativeShare && (!navigator.share || !navigator.canShare)) {
    shareUnavailable(card);
    return;
  }
  try {
    if (!image.complete) await image.decode();
    if (!image.naturalWidth) throw new Error('Imagem ausente');
    const caption = `${Hub.prefs.intro23||'Busco'} ${card.name} ${card.number} — ${card.collection}.`;
    const filename = `${card.name}-${card.number}`.normalize('NFD')
      .replace(/\p{Diacritic}/gu, '').replace(/[^a-zA-Z0-9-]+/g, '-').slice(0, 90) + '.jpg';
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    const encoded = canvas.toDataURL('image/jpeg', .97).split(',')[1];
    if (nativeShare) {
      window.AndroidAlbum.shareCard(encoded, caption);
      return;
    }
    const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
    const file = new File([bytes], filename, {type:'image/jpeg'});
    if (navigator.canShare({files:[file]})) {
      await navigator.share({files:[file], text:caption});
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
  shareUnavailable(card);
}

function showDetail(card) {
  get('detailName').textContent = card.name;
  const detailImage = get('detailImage');
  detailImage.removeAttribute('src');
  showCardImage(detailImage, card);
  Editions.shine(detailImage,owned.has(card.id),details.get(card.id));
  get('detailImage').alt = card.name;Next32.detail(detailImage,card.id);
  get('detailShare').hidden = Boolean(personal && !card.image);
  get('detailShare').onclick = () => shareCard(card, get('detailImage'));
  get('detailMeta').textContent = [card.number, card.collection, card.edition].filter(Boolean).join(' · ');
  get('detail').querySelector('.price412')?.remove();
  const price=Card412.price(document.createElement('button'),PriceReference.label(card,quotes.get(card.id)));
  price.onclick=()=>{get('detail').close();openQuote(card)};
  get('detailMeta').after(price);
  get('detailTypes').hidden = !personal;
  if (personal) get('detailTypes').textContent = `Pokédex: ${card.pokedexType} · TCG: ${card.tcgType} · ${card.form}`;
  get('detailNote').textContent = [(!Desk.virtual||Desk.view==='family')?Desk.position(card.id):'',card.note, card.product].filter(Boolean).join(' · ');
  get('detail').showModal();get('detail').scrollTop=0;
}

function updateMark(article, button, hasCard) {
  article.classList.toggle('owned', hasCard);
  button.setAttribute('aria-pressed', String(hasCard));
  button.textContent = hasCard ? '✓ Tenho' : '+ Tenho';
}

function renderCard(card) {
  const article = document.createElement('article');
  article.className = 'card';
  article.dataset.cardId = card.id;
  const picture = document.createElement('button');
  picture.className = 'picture';
  picture.setAttribute('aria-label', `Ampliar ${card.name} ${card.number}`);
  const image = new Image();
  image.loading = 'lazy';
  image.decoding = 'async';
  image.alt = `${card.name} · ${card.number}`;
  const showMissing = () => {
    picture.classList.add('image-unavailable');
    picture.textContent = card.name+' · '+card.number;
  };
  if (personal) {
    if (card.image) picture.append(image);
    setCatalogImage(image, card, true).then(ok => { if (!ok) showMissing(); });
  } else {
    image.addEventListener('error', showMissing, {once:true});
    picture.append(image);
    image.src = imagePath(card);
  }
  picture.addEventListener('click', () => {
    if(batchShareMode){article.querySelector('input').click();return;}
    const panel=get('cardActions');
    panel.replaceChildren();
    for(const source of footer.querySelectorAll('button:not([data-action=quote])')){
      const action=document.createElement('button');
      action.textContent=source===mark&&owned.has(card.id)?'Remover cópias':source.dataset.action==='copies'?'Minha carta':source.textContent;if(source===mark&&owned.has(card.id))action.className='remove22';
      action.onclick=()=>{if(source!==mark||!owned.has(card.id))get('detail').close();source.click()};
      panel.append(action);
    }
    panel.insertBefore(Hub.action((Hub.prefs.stages?.[card.id]||'Compras e trocas')+'  ›',()=>{get('detail').close();Hub.stage(card.id,owned.has(card.id),()=>{if(['trade','orders','smart'].includes(Desk.view))location.reload();else renderCards()},()=>openCopies(card))},'stageAction'),null);
    panel.append(Hub.action(Studio.positions(card.id)||'Organizar',()=>Studio.manage(card.id),'organize23'));
    const summary=footer.querySelector('.copy-summary');
    if(summary)panel.prepend(summary.cloneNode(true));
    showDetail(card);Flow.expand(picture,get('detail'));
  });
  const share = document.createElement('button');
  share.type = 'button';
  share.className = 'share-card';
  share.title = 'Compartilhar a carta';
  share.setAttribute('aria-label', `Compartilhar ${card.name} ${card.number}`);
  share.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  share.hidden = Boolean(personal && !card.image);
  share.addEventListener('click', () => shareCard(card, image));
  const title = document.createElement('h3');
  title.textContent = card.name;
  const metadata = document.createElement('p');
  metadata.textContent = [card.number, card.rarity].filter(Boolean).join(' · ');
  const collection = document.createElement('p');
  collection.textContent = card.collection;
  const footer = document.createElement('footer');
  const mark = document.createElement('button');
  mark.className = 'mark';
  mark.setAttribute('aria-label', `Tenho ${card.name} ${card.number}, ${card.collection}`);
  updateMark(article, mark, owned.has(card.id));
  Editions.decorate(article,owned.has(card.id),card.version?{variants:[card.version],quantity:card.version.qty}:details.get(card.id));
  mark.dataset.action = 'mark';
  mark.addEventListener('click', async () => {
    if (!owned.has(card.id)) {
      openCopies(card);
      return;
    }
    if(!await AlbumUI.remove(card,details.get(card.id),imagePath(card)))return;
    const before=Flow.inventory();get('detail').close();owned.delete(card.id);details.delete(card.id);if(!saveProgress(()=>Hub.mark(card.id,false)))return;
    refreshCard(card.id, 'mark');before();
  });
  const actions = document.createElement('div');
  actions.className = 'actions';
  const star = document.createElement('button');
  star.dataset.action = 'star';
  const isWanted = wanted.has(card.id);
  star.textContent = isWanted ? '★ Procurada' : '☆ Procurar';
  star.setAttribute('aria-label', `Procurar ${card.name} ${card.number}`);
  star.setAttribute('aria-pressed', String(isWanted));
  star.addEventListener('click', () => {
    const before=Flow.inventory();if (wanted.has(card.id)) wanted.delete(card.id);
    else wanted.add(card.id);
    if(!saveProgress(()=>Hub.log(card.id,wanted.has(card.id)?'Adicionada aos desejos':'Retirada dos desejos')))return;
    refreshCard(card.id, 'star');before();
  });
  if (owned.has(card.id)) {
    const copyButton = document.createElement('button');
    copyButton.dataset.action = 'copies';
    copyButton.textContent = 'Detalhes';
    copyButton.addEventListener('click', () => openCopies(card));
    actions.append(copyButton);
    const value = details.get(card.id);
    if (value) {
      const description = document.createElement('p');
      description.className = 'copy-summary';
      description.textContent=Editions.summary(value)+(value.price===null?'':' · '+currency.format(value.price));
      footer.append(description);
    }
  } actions.append(star);
  const priceButton = document.createElement('button');
  priceButton.className = 'quote-button';
  priceButton.dataset.action = 'quote';
  const quote = quotes.get(card.id);
  priceButton.textContent = PriceReference.label(card,quote);
  priceButton.addEventListener('click', () => openQuote(card));
  article.classList.toggle('wish',isWanted);
  actions.prepend(mark);
  footer.append(actions, priceButton);
  article.append(picture,share,title,metadata,collection);
  if (personal) {
    const type = document.createElement('p');
    type.className = 'card-type';
    type.textContent = `TCG: ${card.tcgType}`;
    article.append(type);
  }
  article.append(footer);if(card.printLanguage==='JA')article.append(Hub.el('small','JP','jp23'));
  if (batchShareMode) {
    const label = document.createElement('label');
    label.className = 'batch-card-check';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = batchShareIds.has(card.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) batchShareIds.add(card.id);
      else batchShareIds.delete(card.id);
      updateBatchShare();
    });
    label.append(checkbox, ' Selecionar carta');
    article.append(label);
  }
  if(Desk.view==='wanted'){
    article.append(Hub.el('small',Studio.priorities[Studio.priority[card.id]||0],'priority23'));
    const heart=Hub.action('',()=>{if(!Next32.lock()&&!batchShareMode)star.click()},'heart35');
    heart.innerHTML='<svg width="15" height="15" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21C-8 8 7-2 12 7C17-2 32 8 12 21Z"/></svg>';
    heart.setAttribute('aria-label','Retirar '+card.name+' '+card.number+' dos desejos');
    article.append(heart)
  }
  Flow.caption(article,card,details.get(card.id),priceButton.textContent);Hub.decorate(article,card.id);return article;
}

function renderCards() {
  if(Desk.view==="wanted")document.body.classList.toggle("emptyWish62",!cards.length);
  Prism40.sync();
  document.body.classList.toggle('batch35',!!batchShareMode);
  Desk.stopStream();
  renderValuations();
  const quoteFilter = get('quoteFilter').value;
  const query = normalize(get('query').value).trim().split(/\s+/);
  const filters = filterFields.map(field => [field,get(field).value]);
  const artists=query[0]?Atelier.credits():{};
  let matching = cards.filter(card => {
    if(!Prism40.accept(card.id))return false;
    const hasCard = owned.has(card.id);
    if (statusFilter === 'owned' && !hasCard || statusFilter === 'missing' && hasCard || statusFilter === 'wanted' && !wanted.has(card.id)) return false;
    if (filters.some(([field,value]) => value && (field === 'tcgType' && value === 'other' ? card.tcgType === 'Dragão' : card[field] !== value))) return false;
    const hasQuote = quotes.get(card.id)?.nm === true;
    if (quoteFilter === 'quoted' && !hasQuote || quoteFilter === 'unquoted' && hasQuote) return false;
    const searchable = normalize([card.name, card.number, card.collection, card.pokemon, card.pokedexType, card.tcgType, card.form,artists[card.id]].join(' '));
    return query.every(word => searchable.includes(word));
  });
  CardOrder.sort(matching, get('cardOrder').value, card => card, id => quotes.get(id));
  if(Desk.view==='wanted'&&!get('cardOrder').value)matching.sort((a,b)=>[1,0,2,3][Studio.priority[a.id]||0]-[1,0,2,3][Studio.priority[b.id]||0]);
  const found22=matching.length;matching=Desk.list(matching);
  const pageSize=Desk.size()*(Desk.spread()?2:1);
  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  page = Math.min(page, totalPages);
  const picker = get('pageNumber');
  picker.hidden=totalPages<2;
  picker.dataset.pages=totalPages;
  picker.innerHTML='Pág. '+page.toLocaleString('pt-BR')+iconFor('down');
  get('pageCount').parentElement.hidden=totalPages<2;
  document.querySelector('[data-sheet="filterPanel"]').classList.toggle('activeTool',[...filterFields,'quoteFilter'].some(id=>get(id).value));
  document.querySelector('[data-sheet="sorting"]').classList.toggle('activeTool',!!get('cardOrder').value);
  get('previousPage').disabled = page === 1;
  get('nextPage').disabled = page === totalPages;
  get('pageCount').textContent = `${page} de ${totalPages}`;
  const start = (page - 1) * pageSize;
  get('result').textContent = matching.length
    ? `${start + 1}–${Math.min(start + pageSize, matching.length)} de ${matching.length.toLocaleString('pt-BR')} ${matching.length === 1 ? 'carta' : 'cartas'}`
    : '0 cartas';
  Desk.remember();Desk.indicate(found22,matching.length);
  if(Desk.streaming()){
    picker.hidden=true;get('pageCount').parentElement.hidden=true;
    get('previousPage').disabled=get('nextPage').disabled=true;
    get('density').textContent='∞ · '+Desk.format()[0];
    if(matching.length){Desk.stream(matching);return}
  }else AlbumUI.chip(get('density'),Desk.format());
  if (matching.length) Desk.grid(matching.slice(start,start+pageSize),start);
  else {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = !cards.length ? (Desk.view==='wanted'?'Sua lista está vazia. Adicione cartas pelo catálogo.':'Nenhuma carta por aqui.') : statusFilter === 'owned' && !owned.size ? 'Você ainda não marcou nenhuma carta.' : statusFilter === 'wanted' && !wanted.size ? 'Adicione cartas à lista de desejos pelo catálogo.' : 'Nenhuma carta corresponde aos filtros.';
    get('grid').replaceChildren(empty);
  }
}

function setStatus(next) {
  statusFilter = next;
  page = 1;
  document.querySelectorAll('[data-status]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.status === next)));
  renderCards();
}

document.querySelectorAll('[data-status]').forEach(button => button.addEventListener('click', () => setStatus(button.dataset.status)));
function resetPage() {
  page = 1;
  renderCards();
}

function turnPage(next) {
  page = next;
  renderCards();
  get('pageTop').scrollIntoView({block:'start'});
}

get('query').addEventListener('input', resetPage);
for (const field of [...filterFields,'quoteFilter','cardOrder']) get(field).addEventListener('change', resetPage);
get('pageCount').onclick=get('pageNumber').onclick=()=>jumpSheet(page,+get('pageNumber').dataset.pages,turnPage);
get('previousPage').addEventListener('click', () => turnPage(Desk.step(-1)));
get('nextPage').addEventListener('click', () => turnPage(Desk.step(1)));
get('resetFilters').addEventListener('click', () => {
  for (const id of [...filterFields,'query','quoteFilter','cardOrder']) get(id).value = '';
  setStatus('all');
});
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== legacyKey && event.key !== null) return;
  loadProgress();
  renderCards();
  renderProgress();
});
get('cancelDetails').addEventListener('click', () => get('copies').close());
get('detailForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!cardsById.has(editingId))return;
  const result=readVersions();if(!result)return;
  if(get('price').value!==''&&Evolution.cents(get('price').value,true)===null)return Flow.notify('Confira o preço informado.');const before=Flow.inventory();details.set(editingId, {
    ...result,
    languages:Object.keys(cardLanguages).filter(k=>result.variants.some(r=>r.language.split(' / ').includes(cardLanguages[k]))),
    price:get('price').value === '' ? null : Evolution.cents(get('price').value,true)/100
  });
  owned.add(editingId);
  wanted.delete(editingId);
  get('copies').close();
  if(!saveProgress(()=>Hub.mark(editingId,true)))return;
  refreshCard(editingId, 'copies');before();
  Editions.celebrate([...get('grid').children].find(c=>c.dataset.cardId===String(editingId)));
});

get('closeQuote').addEventListener('click', () => get('quote').close());
get('removeQuote').addEventListener('click', () => {
  if(Next32.lock())return;const done32=Flow.inventory();
  QuoteHistory.change(quotes,quoteHistory,quoteId,null);
  get('quote').close();
  if(saveProgress())done32();
  refreshCard(quoteId, 'quote');
});
get('quoteForm').addEventListener('submit', event => {
  event.preventDefault();
  if(Next32.lock())return;const done32=Flow.inventory();
  if(!Evolution.cents(get('quoteValue').value))return Flow.notify('Informe um preço válido, por exemplo 12,50.');QuoteHistory.change(quotes,quoteHistory,quoteId,{
    cents:Evolution.cents(get('quoteValue').value),
    variant:get('quoteVariant').value.trim(),
    date:new Date().toISOString(),
    nm:true,source:'manual'
  });
  get('quote').close();
  if(saveProgress())done32();
  refreshCard(quoteId, 'quote');
});

function renderBatch() {
  const entries = cards.filter(card => card.collection === get('batchCollection').value);
  get('batchRows').replaceChildren(...entries.map(card => {
    const row = document.createElement('div');
    row.className = 'quote-row';
    const info = document.createElement('div');
    const label = document.createElement('label');
    label.htmlFor = `review-${card.id}`;
    label.textContent = `${card.name} · ${card.number}`;
    const previous = quotes.get(card.id);
    const caption = document.createElement('small');
    caption.textContent = previous?.nm
      ? `${currency.format(previous.cents / 100)} · ${new Date(previous.date).toLocaleDateString('pt-BR')}`
      : PriceReference.label(card,previous);
    const link = document.createElement('a');
    LigaLinks.apply(link,card);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    info.append(label,caption,link);
    const price = document.createElement('input');
    price.id = label.htmlFor;
    price.dataset.quoteCard = card.id;
    price.type = 'text';price.inputMode='decimal';
    price.min = '0.01';
    price.max = '9999999.99';
    price.step = '0.01';
    price.placeholder = 'R$';
    row.append(info,price);
    return row;
  }));
}

get('openBatch').addEventListener('click', () => {
  if (get('collection').value) {get('batchCollection').value = get('collection').value;get('batchCollection').dispatchEvent(new Event('change'));}
  renderBatch();
  get('batch').showModal();
});
get('batchCollection').addEventListener('change', renderBatch);
get('closeBatch').addEventListener('click', () => get('batch').close());
get('batchForm').addEventListener('submit', async event => {
  event.preventDefault();
  const date = new Date().toISOString();
  const inputs = [...get('batchRows').querySelectorAll('[data-quote-card]')].filter(input => input.value !== '');
  if(Next32.lock())return;
  if(inputs.some(i=>!Evolution.cents(i.value)))return Flow.notify('Confira os preços antes de salvar.');if(inputs.length&&!await AlbumUI.ask('Revisar cotações?',inputs.length+' valores serão gravados em '+get('batchCollection').value+'.','Confirmar'))return;
  const finish=Flow.inventory();
  for (const input of inputs) {
    const id=personal ? input.dataset.quoteCard : Number(input.dataset.quoteCard);
    QuoteHistory.change(quotes,quoteHistory,id,{cents:Evolution.cents(input.value),variant:quotes.get(id)?.variant || '',date,nm:true,source:'manual'});
  }
  get('batch').close();
  if (!inputs.length) return;
  if(saveProgress())finish();
  renderCards();
});

get('exportBackup').addEventListener('click', () => {
  const contents = JSON.stringify(snapshot(), null, 2);
  if (window.AndroidAlbum) { window.AndroidAlbum.saveBackup(`${backupFormat}-backup.json`, contents); return; }
  const blob = new Blob([contents], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${backupFormat}-backup.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
get('importBackup').addEventListener('click', () => get('backupFile').click());
get('backupFile').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 1000000) throw new Error('Arquivo grande demais');
    pendingRestore = readBackup(JSON.parse(await file.text()));
    get('backupHint').textContent = `O backup tem ${pendingRestore.owned.size} cartas marcadas e ${pendingRestore.wanted.size} procuradas e ${pendingRestore.quotes.size} cotações. Restaurar substitui as marcações, a lista, os detalhes e as cotações deste navegador.`;
    get('restore').returnValue = '';
    get('restore').showModal();
  } catch {
    setNotice('Selecione um arquivo de backup válido para este álbum.');
  }
});
get('restore').addEventListener('close', () => {
  if (pendingRestore && get('restore').returnValue === 'restore'&&!Next32.lock()) {
    const previous = {owned, wanted, details, quotes};
    applyState(pendingRestore);
    if (saveProgress()) {
      renderProgress();
      renderCards();
      setNotice('Backup restaurado.');
    } else {
      applyState(previous);
      setNotice('Não foi possível restaurar o backup. Seus dados atuais foram preservados.');
    }
  }
  pendingRestore = undefined;
});

loadProgress();
Desk.init();renderCards();
if(Desk.view==='card')get('grid').querySelector('.picture')?.click();
if(Desk.view==='display')Desk.gallery();
const linkedCard = cardsById.get(personal ? params.get('compartilhar') : Number(params.get('compartilhar')));
if (linkedCard) showDetail(linkedCard);

renderProgress();

if (window.AndroidAlbum) {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[target="_blank"]');
    if (!link || !link.href.startsWith('https://')) return;
    event.preventDefault();
    window.AndroidAlbum.openLink(link.href);
  });
}
