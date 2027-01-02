const byId = id => document.getElementById(id);
const number = new Intl.NumberFormat('pt-BR');
const count = value => number.format(value);
const notice = message => { byId('managerNotice').textContent = message; };
const selections = new Set();
const featured = new Set();
byId('coverColor').replaceChildren(...Object.entries(coverThemes).map(([value,label])=>new Option(label,value)));
const fields = ['catalogSearch','catalogSpecies','catalogExpansion','catalogOfficial','catalogPrinted','catalogFamily','includeJapanese','showSelected','catalogOrder','onlyPics'];
const catalogLayout=Hub.prefs.catalogLayout??={};
let perPage=AlbumUI.count(AlbumUI.current(catalogLayout));
byId('catalogDensity').onclick=()=>AlbumUI.picker(AlbumUI.current(catalogLayout),resizeCatalog22);function resizeCatalog22(key){
 const first=page*perPage;catalogLayout.layout=key;Hub.save();perPage=AlbumUI.count(key);
 page=Math.floor(first/perPage);renderResults()
}
let matches = [], page = 0, editing = null;
let albums = [];
try { albums = loadAlbums().map(cleanAlbum); } catch { notice('Os álbuns salvos não puderam ser lidos.'); }
const search = catalogData.cards.map(row => compact([row[0],row[1]+row[2].split('/')[0],row[2],row[3],row[4],row[17],
  row[6]==='Promo'?'promo promocional':'',row[0]==='mep-118'?'box coleção de torneios premium':'',catalogData.sets[row[1]][0],...row[7].map(i=>catalogData.species[i][0])].join(' ')));
function optionList(id, empty, list) {
  byId(id).dataset.empty = empty;
  byId(id).replaceChildren(...list.sort((a,b)=>a[1].localeCompare(b[1],'pt-BR')).map(([value,label])=>new Option(label,value)));
}
const distinctTypes = column => [...new Set(catalogData.cards.flatMap(row=>row[column]))].map(type=>[type,type]);
optionList('catalogSpecies','Todos os Pokémon',Object.entries(catalogData.species).map(([id,[name]])=>[id,name]));
optionList('catalogExpansion','Todas as expansões',Object.entries(catalogData.sets).map(([id,[name]])=>[id,name]));
optionList('catalogOfficial','Todos os tipos',distinctTypes(9));
optionList('catalogPrinted','Todos os tipos',distinctTypes(8));


let priceCache34=new WeakMap(),lastQuote34;
const speciesIndex34=new Map();
catalogData.cards.forEach((row,i)=>{for(const id of new Set(row[7])){
 const key=String(id);if(!speciesIndex34.has(key))speciesIndex34.set(key,[]);
 speciesIndex34.get(key).push(i)
}});
function renderAlbums() {
  let progress;
  try { progress=JSON.parse(localStorage.getItem(personalProgressKey)||'null'); } catch {}
  const owned=new Set(progress?.owned || []);
  const lookup=CollectionTools.quoteLookup();
  const stamp=JSON.stringify([progress?.quotes,progress?.initialQuoteVersion]);
  if(lastQuote34!==stamp){lastQuote34=stamp;priceCache34=new WeakMap()}
  byId('firstAlbum').hidden=albums.length>0;
  const pinned=Poke.pin;
  const visible=[...albums].filter(a=>!Hub.prefs.hide30||!a.cards.every(k=>owned.has(k)));
  byId('albums').replaceChildren(...Studio.ordered(visible,owned,pinned).map(album=>{
    const base=album.id===Poke.family;
    const item=document.createElement('article');
    const title=document.createElement('h2');title.textContent=album.name;
    const obtained=album.cards.filter(id=>owned.has(id)).length;const tally=document.createElement('p');tally.textContent=`${count(obtained)} de ${count(album.cards.length)} cartas`;
    const link=document.createElement('a');link.href=Poke.url(album.id);link.textContent='Abrir fichário';
    const edit=document.createElement('button');edit.textContent='Editar';edit.addEventListener('click',()=>openBuilder(album));
    const remove=document.createElement('button');remove.textContent='Excluir';
    remove.addEventListener('click',async()=>{
      if(!await AlbumUI.ask('Excluir este álbum?', 'O álbum “'+album.name+'” ficará na lixeira por 30 dias. Suas cartas continuam no inventário.','Excluir álbum',true))return;
      if(Next32.lock()||!await Next32.trash(album))return;const updated=albums.filter(a=>a.id!==album.id);
      if (saveAlbums(updated) && editing===album.id) byId('builder').hidden=true;
    });
    const offline=document.createElement('button');offline.textContent='Salvar fotos offline';
    offline.addEventListener('click',async()=>{
      offline.disabled=true;
      notice(`Preparando fotos de “${album.name}”…`);
      try {
        const done=await selectAlbumImages(album.cards, (ready,total)=>{
          notice(`“${album.name}” · ${count(ready)} de ${count(total)} fotos disponíveis preparadas.`);
        });
        notice(`“${album.name}” · ${count(done)} de ${count(album.cards.length)} cartas com foto preparada para uso offline.`);
      } finally {offline.disabled=false;}
    });
    const cover=document.createElement('a');
    cover.className='shelf-cover';
    cover.href=link.href;
    cover.setAttribute('aria-label','Abrir álbum '+album.name);
    renderCover(cover,{...album.cover,featured:album.cover.featured.length?album.cover.featured:album.cards.slice(0,3)});
    const estimate=document.createElement('p');
    const total=priceCache34.get(album.cards)??album.cards.reduce((sum,id)=>sum+(lookup(id)?.cents??PriceReference.get({id})?.[0]??0),0);
    priceCache34.set(album.cards,total);estimate.className='estimate37';estimate.append('Total estimado · ',Hub.el('strong',(total/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),'money37'));
    link.textContent=album.name;
    title.append(link);
    title.firstChild.remove();
    const menu=document.createElement('button');
    menu.className='more';
    menu.setAttribute('aria-label','Opções de '+album.name);
    menu.append(Prisma41.more());
    const pinAlbum=document.createElement('button');
    pinAlbum.textContent=pinned(album)?'Desafixar álbum':'Fixar no topo';
    pinAlbum.onclick=()=>{(Hub.prefs.pins30??={})[album.id]=!pinned(album);Hub.save();byId('albumActions').close();renderAlbums()};
    if(pinned(album))link.insertAdjacentHTML('afterbegin',iconFor('pin'));
    menu.onclick=()=>{
      const sheet=byId('albumActions');
      sheet.querySelector('h2').textContent=album.name;
      const start=Hub.action(Poke.start()===album.id?'Alterar tela inicial':'Definir como início',()=>{
       if(Poke.start()===album.id){sheet.close();Poke.settings()}else Poke.set(album.id,sheet)
      });
      const customize=Hub.action('Personalizar capa',()=>{sheet.close();Poke.design()});
      sheet.querySelector('div').replaceChildren(start,pinAlbum,...Next32.options(album,sheet),...(base?[customize]:[edit,offline,remove]));
      sheet.querySelector("div").append(estimate.cloneNode(true));Refine.menu(sheet);Museum.group(sheet.querySelector("div"));sheet.showModal();sheet.scrollTop=0;
    };
    for(const action of [edit,offline,remove])action.addEventListener('click',()=>byId('albumActions').close());
    const progress=document.createElement('progress');
    progress.max=album.cards.length||1;
    progress.value=obtained;
    tally.append(Hub.el('b',(100*obtained/Math.max(1,album.cards.length)).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%','portion34'));
    progress.setAttribute('aria-label',tally.firstChild.textContent+' · '+tally.lastChild.textContent);
    let timer,held=false;
    cover.oncontextmenu=e=>e.preventDefault();
    cover.onpointerdown=()=>{held=false;timer=setTimeout(()=>{held=true;menu.click()},550)};
    cover.onpointercancel=cover.onpointerup=cover.onpointerleave=()=>clearTimeout(timer);
    cover.onclick=e=>{if(held)e.preventDefault()};
    Next32.badge(menu,album);Next32.skin(cover,album);item.dataset.albumId=album.id;item.dataset.size38=Hub.prefs.size38?.[album.id]||0;item.classList.toggle('pinned35',pinned(album));
    if(Poke.start()===album.id||pinned(album))cover.append(Hub.el('span',Poke.start()===album.id?'Início':'Fixado','badge30'));
    item.append(cover,title,menu,tally,progress,estimate);Prisma41.shelf(album,item,cover,obtained);
    Studio.drag(item,album);return item;
  }));
  Evolution.folders();Atelier.recent(visible);if(albums.length&&!byId('albums').children.length)byId('albums').append(Hub.el('p',Hub.prefs.hide30?'Nenhum álbum visível. Toque em Mostrar concluídos ou ajuste a busca.':'Nenhum álbum encontrado.'))
}
function saveAlbums(next) {
  const done=Flow.undo([personalAlbumsKey],'Álbum atualizado');try { localStorage.setItem(personalAlbumsKey,JSON.stringify(next)); }
  catch { notice('Não foi possível salvar os álbuns.');return false; }
  albums=next;done();
  renderAlbums();
  return true;
}
function openBuilder(album, browse = false) {
  editing=album?.id||null;
  selections.clear();
  featured.clear();
  album?.cover.featured.forEach(id=>featured.add(id));
  byId('coverEditor').hidden=browse;
  byId('customize').hidden=browse;
  byId('customize').open=false;
  byId('coverColor').value=album?.cover.color || 'auto';
  byId('coverStatus').textContent='Use o botão “Na capa” nas cartas abaixo para destacar até três.';
  album?.cards.forEach(id=>selections.add(id));
  for(const field of fields){
    const input=byId(field);
    if(input.type==='checkbox')input.checked=false;else input.value='';
  }
  byId('showSelected').checked=false;document.querySelector('.suggest23')?.replaceChildren();
  byId('includeJapanese').checked=browse||Boolean(album?.cards.some(id=>catalogueCard(id).printLanguage==='JA'));
  byId('albumName').value=album?.name||'';
  byId('builderTitle').textContent = browse ? 'Catálogo' : album ? 'Editar álbum' : 'Criar álbum';
  byId('albumNameField').hidden = browse;
  byId('albumName').disabled = browse;
  byId('saveAlbum').hidden = browse;
  updateFilterLabels();
  byId('builder').hidden=false;
  byId('catalogSearch').placeholder='Nome, número ou código da edição';
  byId('managerNotice').textContent='';
  window.scrollTo(0,0);
  filter();Flow.restoreBuilder(browse);Next32.start(album,browse);
}
const speciesNames = Object.entries(catalogData.species).map(([id,[name]])=>({id,name,key:compact(name)}));
const speciesByName = new Map(speciesNames.map(species=>[species.key,species]));

function oneEditApart(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return oneEditApart(b, a);
  let index = 0;
  while (index < a.length && a[index] === b[index]) index++;
  if (a.length < b.length) return a.slice(index) === b.slice(index + 1);
  if (a.slice(index + 1) === b.slice(index + 1)) return true;
  return a[index] === b[index + 1] && a[index + 1] === b[index] && a.slice(index + 2) === b.slice(index + 2);
}

function sharedPrefix(a, b) {
  let length = 0;
  while (length < a.length && a[length] === b[length]) length++;
  return length;
}

function renderSearchHelp(suggestions, familyName, automatic) {
  const help = byId('catalogSearchHelp');
  help.replaceChildren();
  if (suggestions.length) {
    const text = document.createElement('span');
    text.textContent = automatic ? 'Mostrando resultados para ' : 'Você quis dizer ';
    help.append(text);
    for (const {name} of suggestions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.addEventListener('click', () => {
        byId('catalogSearch').value = name;
        filter();
        byId('catalogSearch').focus();
      });
      help.append(button);
    }
  }
  if (familyName) {
    const text = document.createElement('span');
    text.textContent = `Família evolutiva de ${familyName}`;
    help.append(text);
  }
  help.hidden = !suggestions.length && !familyName;
}

function collectResults(overrides = {}) {
  const query = compact(byId('catalogSearch').value).replace(/\b(?:raikaza|raiquaza|rayquaza|rayquasa|raikauza|raykaza)\b/g,'rayquaza').replace(/\bmep[ #-]*(\d{1,3})\b/g,(_,n)=>'mep-'+n.padStart(3,'0')).trim().replace(/\s+/g, ' ');
  const words = query.split(' ').filter(Boolean);
  const selectedSpecies = filterValues('catalogSpecies', overrides);
  const family = byId('catalogFamily').checked;
  const expansion = filterValues('catalogExpansion', overrides);
  const official = filterValues('catalogOfficial', overrides);
  const printed = filterValues('catalogPrinted', overrides);
  const selected = byId('showSelected').checked;
  const includeJapanese = byId('includeJapanese').checked || /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(query);
  const familyOf = id => catalogData.species[id]?.[1];
  const exact = speciesByName.get(query);
  const byArtist=new Map();
  if(words.length&&!exact)for(const [key,name] of Object.entries(Atelier.credits()))byArtist.set(key,compact(name));
  const grouped = byId('albumName').disabled && !selected && !expansion.size;
  const byPrint=Lists76.numbered(query);
  const regional = grouped ? CatalogEditions.regionalMatches(query) : new Set();
  if (grouped && byPrint) {
    for (const row of CatalogEditions.collapse([...byPrint])) byPrint.add(row);
  }
  const literal = index => {
    const row = catalogData.cards[index];
    return regional.has(row) || (byPrint ? byPrint.has(row) :
      words.every(word => search[index].includes(word) || byArtist.get(row[0])?.includes(word)));
  };
  let suggestions = [];
  if (!exact && query.length >= 4 && /^[a-z .'-]+$/.test(query) &&
      !search.some((_,index) => literal(index))) {
    suggestions = speciesNames.filter(species => oneEditApart(query,species.key))
      .sort((a,b)=>sharedPrefix(query,b.key)-sharedPrefix(query,a.key)).slice(0,4);
  }
  const automatic = suggestions.length === 1 || (suggestions.length > 1 &&
    sharedPrefix(query,suggestions[0].key) >= 3 &&
    sharedPrefix(query,suggestions[0].key) > sharedPrefix(query,suggestions[1].key));
  const named = exact || (automatic ? suggestions[0] : null);
  const species = selectedSpecies.size ? selectedSpecies : new Set(named ? [named.id] : []);
  const relatives = new Set(family ? [...species].map(familyOf) : []);
  const replaceWords = named && (!selectedSpecies.size || selectedSpecies.has(named.id) || relatives.has(familyOf(named.id)));
  const photos=byId('onlyPics').checked;
  const match=(row,index) => {
    if(photos&&!row[10]&&!row[11]&&!Hub.family.has(row[0])&&!localStorage.getItem('pic23:'+row[0]))return false;
    if (row[16] && !byPrint?.has(row) && !includeJapanese && !expansion.has(row[1]) && !selections.has(row[0])) return false;
    if ((selected && !selections.has(row[0])) || (expansion.size && !expansion.has(row[1]))) return false;
    if (species.size && !row[7].some(id => species.has(String(id)) || relatives.has(familyOf(id)))) return false;
    if ((official.size && (row[12] !== 'Vinculada' || !row[9].some(type=>official.has(type)))) ||
        (printed.size && !row[8].some(type=>printed.has(type)))) return false;
    return replaceWords || literal(index);
  };
  let results;
  if(species.size&&species.size<64){
    const ids=new Set(species);
    if(family)for(const [key,v] of Object.entries(catalogData.species))if(relatives.has(v[1]))ids.add(key);
    const indexes=new Set();for(const id of ids)for(const i of speciesIndex34.get(String(id))||[])indexes.add(i);
    results=[...indexes].sort((a,b)=>a-b).filter(i=>match(catalogData.cards[i],i)).map(i=>catalogData.cards[i])
  }else results=catalogData.cards.filter(match);
  const corrected = automatic && Boolean(replaceWords);
  if (grouped) results = CatalogEditions.collapse(results);
  return {results,suggestions:corrected?suggestions.slice(0,1):suggestions,corrected,
    familyName:relatives.size ? [...species].map(id=>catalogData.species[id][0]).join(', ') : ''};
}
let queryTimer62;function filter() { clearTimeout(queryTimer62);
  const result=collectResults();
  matches=result.results;
  const order=byId('catalogOrder').value;
  const quoteFor=order.startsWith('price-') ? CollectionTools.quoteLookup() : undefined;
  CardOrder.sort(matches,order,row=>catalogueCard(row[0]),quoteFor);
  renderSearchHelp(result.suggestions,result.familyName,result.corrected);
  page=0;renderResults();
}

function filterValues(id, overrides = {}) {
  return overrides[id] || new Set([...byId(id).selectedOptions].map(option=>option.value));
}

const filterButtons=[...document.querySelectorAll('[data-filter]')];
function updateFilterLabels() {
  for(const button of filterButtons){
    const select=byId(button.dataset.filter);
    const labels=[...select.selectedOptions].map(option=>option.textContent);
    button.textContent=labels.length>2?`${labels[0]}, ${labels[1]} +${labels.length-2}`:labels.join(', ')||select.dataset.empty;
  }
}
let draftFilter=null;
function drawFilter(){
  const query=compact(byId('catalogFilterSearch').value);
  const options=[...byId(draftFilter.id).options].filter(option=>compact(option.textContent).includes(query));
  byId('catalogFilterOptions').replaceChildren(...options.map(option=>{
    const label=document.createElement('label');
    const input=document.createElement('input');input.type='checkbox';input.checked=draftFilter.values.has(option.value);
    input.addEventListener('change',()=>{
      input.checked?draftFilter.values.add(option.value):draftFilter.values.delete(option.value);
      showFilterTotal();
    });
    label.append(input);if(["catalogOfficial","catalogPrinted"].includes(draftFilter.id))label.append(Evolution.energy(option.textContent));label.append(document.createTextNode(option.textContent));return label;
  }));
  showFilterTotal();
}
function showFilterTotal(){
  const total=collectResults({[draftFilter.id]:draftFilter.values}).results.length;
  byId('catalogFilterTotal').textContent=`${count(total)} cartas`;
}
for(const button of filterButtons)button.addEventListener('click',()=>{
  draftFilter={id:button.dataset.filter,values:filterValues(button.dataset.filter)};
  byId('catalogFilterTitle').textContent=button.previousElementSibling.textContent;
  byId('catalogFilterSearch').value='';
  drawFilter();
  byId('catalogFilterDialog').showModal();
});
byId('catalogFilterSearch').addEventListener('input',drawFilter);
byId('catalogFilterClear').addEventListener('click',()=>{draftFilter.values.clear();drawFilter()});
byId('catalogFilterApply').addEventListener('click',()=>{
  for(const option of byId(draftFilter.id).options)option.selected=draftFilter.values.has(option.value);
  byId('catalogFilterDialog').close();
  updateFilterLabels();filter();
});
updateFilterLabels();
const pageRows=()=>matches.slice(page*perPage,(page+1)*perPage);
function renderResults() {Studio.filters();
  AlbumUI.chip(byId('catalogDensity'),AlbumUI.current(catalogLayout));
  AlbumUI.paper(byId('catalogGrid'),AlbumUI.current(catalogLayout));
  const progress22=Hub.progress(),have=new Set(progress22.owned),copies22=new Map(progress22.details);
  const pages=Math.max(1,Math.ceil(matches.length/perPage));page=Math.min(page,pages-1);
  byId('catalogCount').textContent=matches.length===1?'1 carta encontrada':count(matches.length)+' cartas encontradas';
  byId('catalogPage').onclick=()=>jumpSheet(page+1,pages,n=>{page=n-1;renderResults();byId('catalogCount').scrollIntoView()});
  byId('catalogPage').parentElement.hidden=pages===1;
  byId('catalogPage').textContent=`${count(page+1)} de ${count(pages)}`;
  byId('catalogPrevious').disabled=page===0;
  byId('catalogNext').disabled=page+1>=pages;
  byId('selectPage').disabled=!matches.length;
  byId('selectResults').disabled=!matches.length;
  const pageQuotes=CollectionTools.quoteLookup();
  byId('catalogGrid').replaceChildren(...pageRows().map((row,index)=>{
    const card=catalogueCard(row[0]);
    const inCollection = byId('albumName').disabled ? CatalogEditions.ownedId(card.id, have) : card.id;
    const item=document.createElement('article');item.className='card';item.dataset.cardId=card.id;
    const label=document.createElement('label');
    const box=document.createElement('input');box.type='checkbox';box.checked=selections.has(card.id);
    const picture=document.createElement('div');picture.className='picture';
    const img=new Image();img.alt='';img.loading=index<6?'eager':'lazy';img.fetchPriority=index<3?'high':'auto';
    if(card.image){
      picture.classList.add('loading22');picture.append(img);
      setCatalogImage(img,card).then(ok=>{
        picture.classList.remove('loading22');if (!ok) picture.textContent=card.name+' · '+card.number;
        else set.textContent=[card.collection,img.dataset.language && `Imagem ${img.dataset.language}`].filter(Boolean).join(' · ');
      });
    } else picture.textContent=card.name+' · '+card.number;
    const name=document.createElement('span');name.className='cardName37';name.textContent=(have.has(inCollection)?'✓ ':'')+`${card.name} ${card.number}`;
    if(perPage>=16||catalogLayout.layout==='4x3'){name.setAttribute('aria-label',name.textContent);name.textContent=(have.has(inCollection)?'✓ ':'')+card.number}
    if(perPage<16&&catalogLayout.layout!=='4x3'){
      const number=document.createElement('small');number.textContent=card.number;number.className='num72';
      const title=document.createElement('span');title.className='catalogTitle';title.textContent=(have.has(inCollection)?'✓ ':'')+card.name;name.replaceChildren(title,number)
    }
    const set=document.createElement('p');set.textContent=[card.collection,card.imageLanguage&&`Imagem ${card.imageLanguage}`].filter(Boolean).join(' · ');
    box.addEventListener('change',()=>{
      if(box.checked) selections.add(card.id);else {selections.delete(card.id);featured.delete(card.id);}
      if(byId('showSelected').checked)filter();else renderSelection();
    });
    const actions=document.createElement('div');actions.className='catalog-card-actions';
    const quote=document.createElement('button');quote.type='button';
    const refreshQuote=(quotes=CollectionTools.quoteLookup())=>{quote.textContent=PriceReference.label(card,quotes(card.id));const label=item.querySelector('.meta22 strong');if(label)label.textContent=quote.textContent};
    refreshQuote(pageQuotes);
    quote.addEventListener('click',()=>CollectionTools.openQuote(card,()=>{
      renderAlbums();
      if(byId('catalogOrder').value.startsWith('price-')){const current=page;filter();page=current;renderResults()}
      else refreshQuote();
    }));
    const share=document.createElement('button');share.type='button';share.textContent='Compartilhar';
    share.addEventListener('click',()=>CollectionTools.openShare([card],setCatalogImage));
    const pin=document.createElement('button');
    pin.type='button';
    pin.dataset.coverCard=card.id;
    pin.textContent='Na capa';
    pin.setAttribute('aria-label','Destacar na capa '+card.name+' '+card.number);
    pin.hidden=byId('coverEditor').hidden;
    pin.addEventListener('click',()=>{
      if(featured.has(card.id))featured.delete(card.id);
      else if(featured.size===3){
        Flow.notify('A capa já tem três cartas. Retire uma para trocar.');
        return;
      }else{
        featured.add(card.id);
        selections.add(card.id);
        box.checked=true;
      }
      renderSelection();
    });
    const extra=document.createElement('button');
    extra.type='button';
    extra.className='cardMenu';
    extra.textContent='•••';
    extra.setAttribute('aria-label','Opções de '+card.name);
    extra.onclick=()=>{
      const sheet=byId('albumActions');
      sheet.querySelector('h2').textContent=card.name+' '+card.number;
      const coverAction=document.createElement('button');
      coverAction.type='button';
      coverAction.hidden=pin.hidden;
      coverAction.textContent=featured.has(card.id)?'Retirar da capa':'Destacar na capa';
      coverAction.onclick=()=>{sheet.close();pin.click()};
      share.onclick=()=>sheet.close();
      const go=Hub.action('Ficha e inventário',()=>{sheet.close();Flow.peek(card,item)});
      sheet.querySelector('div').replaceChildren(go,share,coverAction);
      Refine.menu(sheet);Museum.group(sheet.querySelector("div"));sheet.showModal();sheet.scrollTop=0;
    };
    actions.append(quote,pin,extra);
    if(byId('albumName').disabled){
      picture.onclick=e=>{e.preventDefault();if(selections.size)box.click();else Flow.peek(card,item)};
      picture.tabIndex=0;picture.setAttribute('role','button');picture.setAttribute('aria-label',card.name+' '+card.number);picture.onkeydown=e=>{if(e.key==='Enter')picture.click()};
    }
    Flow.caption(item,card,copies22.get(inCollection),quote.textContent);
    if(card.printLanguage==='JA')item.append(Hub.el('small','JP · '+card.setCode,'jp23'));
    label.append(box,picture,name);item.prepend(label,set,actions);return item;
  }));
  if(!matches.length)byId('catalogGrid').append(Hub.el('p','Nenhuma carta encontrada. Confira os filtros ou tente outro nome.','empty22'));
  renderSelection();
}
function renderCoverEditor(){
  if(byId('coverEditor').hidden)return;
  renderCover(byId('coverPreview'),{color:byId('coverColor').value,featured:featured.size?[...featured]:[...selections].slice(0,3)});
  byId('coverStatus').textContent=featured.size?featured.size+' de 3 destaques escolhidos':selections.size?'Prévia automática · até 3 cartas':'Escolha as cartas na próxima etapa';
  byId('featuredCards').replaceChildren(...[...featured].map(id=>{
    const card=catalogueCard(id);
    const button=document.createElement('button');
    button.type='button';
    button.textContent=card.name+' '+card.number+' ×';
    button.setAttribute('aria-label','Retirar '+card.name+' '+card.number+' da capa');
    button.onclick=()=>{featured.delete(id);renderSelection();};
    return button;
  }));
  for(const button of byId('catalogGrid').querySelectorAll('[data-cover-card]')){
    const active=featured.has(button.dataset.coverCard);
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?'✓ Na capa':'Na capa';
  }
}
byId('coverColor').addEventListener('change',renderCoverEditor);
function renderSelection(){queueMicrotask(Flow.storeBuilder);Flow.batch();byId('builder').classList.toggle('browsing22',byId('albumName').disabled);
  renderCoverEditor();Next32.indicator();
  byId('selectionCount').textContent=`${count(selections.size)} selecionada${selections.size===1?'':'s'}`;
  byId('saveAlbum').disabled=!selections.size;
  byId('shareResults').disabled=!selections.size;
}
async function select(rows) {
  const n=rows.filter(r=>!selections.has(r[0])).length;
  if(!n)return Flow.notify('Todas já selecionadas');
  if(!await AlbumUI.ask('Selecionar '+count(n)+' cartas?',count(selections.size+n)+' cartas ficarão selecionadas. Isso não altera seu inventário.','Selecionar'))return;
  for(const row of rows)selections.add(row[0]);
  renderResults();
}
byId('newAlbum').addEventListener('click',()=>openBuilder());
byId('browseCatalog').addEventListener('click',()=>openBuilder(null,true));
byId('shareResults').addEventListener('click',()=>CollectionTools.openShare([...selections].map(catalogueCard),setCatalogImage));
byId('cancelAlbum').addEventListener('click',()=>{Flow.storeBuilder();byId('builder').hidden=true;Flow.batch();window.refreshAlbums22();history.replaceState(null,'','meus-albuns.html');window.scrollTo(0,0)});
fields.forEach(id=>byId(id).addEventListener(id==='catalogSearch'?'input':'change',id==='catalogSearch'?()=>{clearTimeout(queryTimer62);queryTimer62=setTimeout(filter,110)}:filter));
byId('catalogPrevious').addEventListener('click',()=>{page--;renderResults();byId('catalogCount').scrollIntoView()});
byId('catalogNext').addEventListener('click',()=>{page++;renderResults();byId('catalogCount').scrollIntoView()});
byId('selectPage').addEventListener('click',()=>select(pageRows()));
byId('selectResults').addEventListener('click',()=>select(matches));
byId('albumForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(byId('albumName').disabled||Next32.lock())return;if(Next32.advance())return;
  const title=byId('albumName').value.trim();
  if(!title){byId('albumName').focus();return}
  if(!selections.size)return;
  const album=cleanAlbum({id:editing||crypto.randomUUID(),name:title,cards:[...selections],cover:{color:byId('coverColor').value,featured:[...featured]}});
  const removed=editing?albums.find(a=>a.id===editing)?.cards.filter(k=>!selections.has(k)).length:0;
  if(removed&&!await AlbumUI.ask('Retirar cartas do álbum?',removed+' da seleção anterior sairão do álbum. Seu inventário será mantido.','Salvar alterações',true))return;
  const next=editing?albums.map(x=>x.id===editing?album:x):[...albums,album];
  (Hub.prefs.used23??={})[album.id]=Date.now();Hub.save();if(!saveAlbums(next))return;Next32.finish(album);localStorage.removeItem(Flow.draftKey());window.refreshAlbums22();
  byId('builder').hidden=true;history.replaceState(null,'','meus-albuns.html');
  window.scrollTo(0,0);
});
const effects=byId('shineSetting');
effects.checked=localStorage.getItem('shine')!=='off';
effects.onchange=()=>localStorage.setItem('shine',effects.checked?'on':'off');
byId('backupExport').addEventListener('click',()=>{
  let data;
  try{
    const progress=JSON.parse(localStorage.getItem(personalProgressKey)||'null');
    const home=JSON.parse(localStorage.getItem('demo-v2')||'null');
    const settings={shine:effects.checked,wide:localStorage.getItem('wideCards')==='true',pins:albums.filter(a=>localStorage.getItem('pin:'+a.id)==='1').map(a=>a.id)};
    data=Refine.seal({format:'pokemon-meus-albuns',version:3,albums,progress,home,settings,hub:Hub.prefs,extra:Hub.read('extra21',[])});
    if(data.length>8000000)throw Error();
  }catch{return notice('Não foi possível gerar o backup completo. Confira os dados e o espaço disponível.')}
  window.export32=true;const name='meus-albuns-backup.json';
  if(window.AndroidAlbum){window.AndroidAlbum.saveBackup(name,data);return}
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
byId('backupImport').addEventListener('click',()=>byId('backupFile').click());
byId('backupFile').addEventListener('change',async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  try{
    await restore23(JSON.parse(await file.text()))
  }catch{notice('Arquivo inválido.')}
});
async function restore23(backup){if(Next32.lock())return;
  try{
    if(!Refine.intact(backup))return notice('Backup alterado ou incompleto. Nenhum dado foi substituído.');
    if(backup.format!=='pokemon-meus-albuns'||![1,2,3].includes(backup.version)||!Array.isArray(backup.albums))throw Error();
    if(backup.version===3){
      const cfg=backup.hub;Atelier.validate(cfg);Evolution.validate(cfg);
      if(!cfg||typeof cfg!=='object'||Array.isArray(cfg)||cfg.history&&!Array.isArray(cfg.history)||cfg.positions&&typeof cfg.positions!=='object'||cfg.color&&(!Array.isArray(cfg.color)||!cfg.color.every(c=>/^#[a-f0-9]{6}$/i.test(c))))throw Error();
      for(const [id,v] of Object.entries(cfg.positions||{})){
        if(!/^[@a-z0-9-]{1,66}$/.test(id)||!v||typeof v!=='object'||v.layout&&!['2x3','3x3','3x4','4x3','4x4','5x4'].includes(v.layout)||v.order&&!Array.isArray(v.order)||v.targets&&!Array.isArray(v.targets)||v.page&&(!Number.isSafeInteger(v.page)||v.page<1))throw Error();
      }
      for(const map of ['styles32','spot32','discover32']){
        const value=cfg[map];if(value!=null&&(typeof value!=='object'||Array.isArray(value)))throw Error()
      }
      for(const opt of Object.values(cfg.discover32||{}))if(!opt||typeof opt!=='object'||opt.skip&&!Array.isArray(opt.skip))throw Error();
      for(const k of ['physical23','dates23','links23','priority23','trades23','used23']){
        const data=cfg[k];if(data!=null&&(typeof data!=='object'||Array.isArray(data)))throw Error()
      }
      for(const a of Object.values(cfg.physical23||{}))if(!a||!Number.isInteger(a.slot)||a.slot<1||a.slot>1280||typeof a.name!=='string')throw Error();
      if(Object.values(cfg.dates23||{}).some(s=>typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)))throw Error();
      for(const key of ['last23','search23'])if(cfg[key]&&(!Array.isArray(cfg[key])||!cfg[key].every(s=>typeof s==='string')))throw Error();
      addExternal(backup.extra);if(cfg.decks76!==undefined&&!Lists76.valid(cfg.decks76))throw Error()
    }
    const next=backup.albums.map(cleanAlbum);
    if(new Set(next.map(a=>a.id)).size!==next.length)throw Error();
    const p=backup.progress;if(backup.version===3&&p&&Studio.verify(backup).length)throw Error();
    if(p&&(p.format!=='album-personal'||p.version!==1||!['owned','wanted'].every(k=>Array.isArray(p[k])&&p[k].every(catalogContains))||
      !['details','quotes'].every(k=>Array.isArray(p[k])&&p[k].every(item=>Array.isArray(item)&&catalogContains(item[0])&&item[1]))))throw Error();
    if(p)QuoteHistory.read(p.quoteHistory,catalogContains);
    if(p){
      for(const [,v] of p.details)if(!Number.isInteger(v.quantity)||v.quantity<1||v.quantity>9999||typeof v.condition!=='string'||(v.variants&&(!Editions.valid(v.variants)||v.variants.reduce((n,r)=>n+r.qty,0)!==v.quantity)))throw Error();
      for(const [,v] of p.quotes)if(!Number.isInteger(v.cents)||v.cents<1||typeof v.variant!=='string'||!Number.isFinite(Date.parse(v.date)))throw Error();
    }
    const updates=new Map([[personalAlbumsKey,JSON.stringify(next)],[personalProgressKey,p?JSON.stringify(p):null]]);
    const full=backup.version>=2;
    if(full){
      const {home:h,settings:t}=backup;
      if(!t||typeof t.shine!=='boolean'||typeof t.wide!=='boolean'||!Array.isArray(t.pins)||!t.pins.every(id=>next.some(a=>a.id===id)))throw Error();
      if(h!==null){
        if(!h||typeof h.dark!=='boolean'||!['owned','wanted'].every(k=>Array.isArray(h[k])&&h[k].every(Number.isInteger)))throw Error();
        for(const [key,v] of Object.entries(h.copies||{}))if(!/^\d+$/.test(key)||!v||typeof v!=='object'||(v.variants&&!Editions.valid(v.variants)))throw Error();
        for(const [key,v] of Object.entries(h.quotes||{}))if(!/^\d+$/.test(key)||!Number.isInteger(v?.cents)||v.cents<1)throw Error();
      }
      updates.set('demo-v2',h===null?null:JSON.stringify(h));
      updates.set('shine',t.shine?'on':'off');updates.set('wideCards',String(t.wide));
      for(const a of [...albums,...next])updates.set('pin:'+a.id,t.pins.includes(a.id)?'1':null);
    }
    if(!await AlbumUI.ask('Restaurar backup?',Studio.preview(backup)+' · '+(full?'Os dados atuais da coleção, decks, álbuns personalizados e preferências serão substituídos pelos do arquivo.':'Este backup antigo substitui os álbuns personalizados e seu progresso. Os registros de Eevolutions serão preservados.'),'Restaurar',true))return;
    try{await Studio.snapshot('antes')}catch{await AlbumUI.ask('Restauração suspensa','Não foi possível salvar a cópia de segurança. Libere espaço e tente de novo.');return}
    if(backup.version===3){
      updates.set('ee-settings-21',JSON.stringify(backup.hub));updates.set('extra21',JSON.stringify(backup.extra));
    }else if(full)updates.set('ee-settings-21',null);
    updates.set('joined-21',backup.version===3?'1':null);

    const old=new Map([...updates.keys()].map(k=>[k,localStorage.getItem(k)]));
    function apply(values){
      for(const key of values.keys())localStorage.removeItem(key);
      for(const [key,value] of values)if(value!==null)localStorage.setItem(key,value);
    }
    try{apply(updates)}catch(error){apply(old);throw error}

    Flow.restoring=true;sessionStorage.clear();for(const k of Object.keys(localStorage))if(k.startsWith('draft22-')||k.startsWith('resume36:'))localStorage.removeItem(k);sessionStorage.setItem('doneRestore','1');location.replace('meus-albuns.html?restored='+Date.now());
  }catch{notice('Não foi possível restaurar esse backup de Meus álbuns.')}
}
window.addEventListener('pageshow',event=>{
  if(event.persisted){
    albums=loadAlbums().map(cleanAlbum);
    renderAlbums();
    if(!byId('builder').hidden)filter();
  }
});
renderAlbums();
const toEdit = albums.find(album => album.id === new URLSearchParams(location.search).get("editar"));
if (toEdit) openBuilder(toEdit);

byId('browseCatalog').disabled=false;
byId('newAlbum').disabled=false;
function refreshHome(){
  let total=0;
  try {total=JSON.parse(localStorage.getItem('demo-v2'))?.owned?.length||0;} catch {}
  byId('mainTally').textContent=total+' de 411 cartas';
  byId('mainProgress').value=total;
}
refreshHome();
window.addEventListener('pageshow',refreshHome);
byId('backupMenu').onclick=()=>byId('backups').showModal();
byId('firstAlbum').onclick=()=>openBuilder();
for(const id of ['backupImport','backupExport','selectPage','selectResults']){
  byId(id).addEventListener('click',()=>byId(id).closest('dialog').close());
}

byId('moreShelf').onclick=Hub.menu;
document.querySelector('#browseCatalog small').textContent=count(catalogRows.size)+' cartas';
if(['#search','#favorite'].includes(location.hash)){
 openBuilder(null,true);
 if(location.hash==='#favorite'){byId('catalogSearch').value=Hub.prefs.favorite||'';filter()}
}
if(location.hash==='#backup')byId('backupMenu').click();
if(sessionStorage.getItem('doneRestore')){notice('Backup restaurado. Abra os álbuns para carregar as fotos neste aparelho.');sessionStorage.removeItem('doneRestore')}
if(localStorage.getItem('before-21')){
 byId('backups').append(Hub.action('Exportar cópia anterior à migração',()=>{const data=localStorage.getItem('before-21');if(window.AndroidAlbum?.saveBackup)window.AndroidAlbum.saveBackup('meus-albuns-backup.json',data)}))
}
const pack=Hub.el('input');pack.type='file';pack.accept='.json,application/json';pack.hidden=true;
byId('backups').append(pack,Hub.action('Adicionar expansão por arquivo',()=>pack.click()));
byId('backups').append(Hub.action('Formato do pacote de expansão',()=>{
 const d=Hub.sheet('Arquivo JSON');
 d.append(Hub.el('p','Use o formato abaixo, com identificadores únicos começando por pack-. É possível adicionar até 3.000 cartas no total. O arquivo adiciona cartas e não altera as que já existem.'),Hub.el('pre',JSON.stringify({format:'eevolutions-catalog-1',cards:[{id:'pack-edicao-001',name:'Nome da carta',number:'001/100',collection:'Nome da edição',pokemon:'Eevee',rarity:'Comum',type:'Incolor'}]},null,2)),Hub.el('p','O campo opcional image aceita um link HTTPS de assets.tcgdex.net ou images.pokemontcg.io.'))
}));
pack.onchange=async()=>{
 if(Next32.lock())return;const file=pack.files[0];pack.value='';if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(data.format!=='eevolutions-catalog-1'||!Array.isArray(data.cards)||!data.cards.length||data.cards.some(c=>catalogRows.has(c.id)))throw Error();
  const next=Hub.read('extra21',[]).concat(data.cards);
  if(!await AlbumUI.ask('Ampliar catálogo?',data.cards.length===1?'O arquivo contém uma nova carta.':'O arquivo contém '+data.cards.length+' novas cartas.','Adicionar'))return;
  addExternal(next);Hub.put('new32',Array.from(new Set([...Hub.read('new32',[]),...data.cards.map(c=>c.id)])));Hub.put('extra21',next);location.replace('meus-albuns.html?updated='+Date.now()+'#search')
 }catch{AlbumUI.ask('Não foi possível importar','Confira se o arquivo é um pacote de expansão válido e se as cartas já estão no catálogo.')}
}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#backup'&&!byId('backups').open)byId('backups').showModal();
 if(location.hash==='#search'||location.hash==='#favorite'){
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  openBuilder(null,true);
  if(location.hash==='#favorite'){byId('catalogSearch').value=Hub.prefs.favorite||'';filter()}
 }
});
