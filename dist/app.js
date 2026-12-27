if(window.AndroidAlbum)document.documentElement.classList.add("androidHost");
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const titles = {album:'Eevee e evoluções', search:'Buscar', wanted:'Desejos', stats:'Progresso'};
const ordering = ['Ordem do álbum','Menor preço primeiro','Maior preço primeiro','Nome de A a Z','Número da carta','Coleções mais recentes','Coleções mais antigas'];
const featured = [46,40,29,39,31,45,21,41,44];
const album = [...featured.map(id=>cards.find(c=>c.id===id)), ...cards.filter(c=>!featured.includes(c.id))];
const currency = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
let state = {owned:[],wanted:[],dark:true};
try {
  const saved = JSON.parse(localStorage.getItem('demo-v2'));
  if (saved) state=saved;
} catch {}
const copies=state.copies || {};
const quotes=Object.fromEntries(Family.filter(r=>Studio.amounts.has(r.key)).map(r=>[r.id,Studio.amounts.get(r.key)]));
const price=card=>quotes[card.id]?.cents ?? PriceReference.get({id:Hub.key(card.id)})?.[0] ?? card.cents;
const owned=new Set(state.owned);
const wanted=new Set(state.wanted);
const destination=location.hash.slice(1);
let view=Object.hasOwn(titles,destination)?destination:'album', filter=0, sort=0;
window.saveHome22=()=>save();function save(){
  Hub.saveMain({copies,quotes:{},shared23:true,owned:[...owned],wanted:[...wanted],dark:state.dark})
}
function theme(dark){
  state.dark=dark;
  document.documentElement.classList.toggle('dark',dark);
  $('#night').setAttribute('aria-pressed',dark);
  $('#light').setAttribute('aria-pressed',!dark);
  $('meta[name="theme-color"]').content=dark?'#0b0b13':'#f6f7fa';
  Hub.put('demo-v2',{...Hub.read('demo-v2',{}),dark});Hub.paint();
}
$('#night').onclick=()=>{Hub.prefs.amoled38=false;Hub.save();theme(true)};
$('#light').onclick=()=>theme(false);
theme(state.dark);
$('#moreHub').onclick=Hub.menu;
const familyPrefs=(Hub.prefs.positions??={})['@family']??={};
if(view==='album'){
 filter=[0,1,2].includes(familyPrefs.quickFilter)?familyPrefs.quickFilter:0;
 sort=ordering[familyPrefs.quickSort]?familyPrefs.quickSort:0
}
if(Hub.prefs.homePaged===undefined)Hub.prefs.homePaged=true;
let homePage=Number(Hub.prefs.homePage)||1, homeMax=1;
const homeLayout=()=>AlbumUI.current(familyPrefs);
function resizeHome22(key,paged=true,position){
  const old=homeLayout();
  let anchor=(homePage-1)*AlbumUI.count(old);
  if(!Hub.prefs.homePaged){
    const top=$('.toolbar').getBoundingClientRect().bottom;
    anchor=position??Math.max(0,[...$('#grid').children].findIndex(el=>el.getBoundingClientRect().bottom>top+Math.min(32,el.offsetHeight*0.25)));
  }
  familyPrefs.layout=key;
  Hub.prefs.homePaged=paged;
  homePage=paged?1+Math.floor(anchor/AlbumUI.count(key)):1;
  Hub.save();render();
  document.body.classList.remove('reading22');
  if(!paged&&anchor){
    const target=$('#grid').children[anchor];
    if(target)window.scrollTo(0,scrollY+target.getBoundingClientRect().top-$('.toolbar').offsetHeight);
  }else window.scrollTo(0,0);
}
function displayHome(){
 const paged=!!Hub.prefs.homePaged;
 const edge=$(".toolbar").getBoundingClientRect().bottom;
 const position=paged?undefined:Math.max(0,[...$("#grid").children].findIndex(el=>el.getBoundingClientRect().bottom>edge+Math.min(32,el.offsetHeight*0.25)));
 const d=AlbumUI.picker(homeLayout(),key=>resizeHome22(key,paged));
 const row=document.createElement('div');row.className='reading25';
 for(const [value,title] of [[true,'Por páginas'],[false,'Rolagem contínua']]){
   const btn=Hub.action(title,()=>{d.close();if(value!==paged)resizeHome22(homeLayout(),value,position)});
   btn.setAttribute('aria-pressed',String(value===paged));row.append(btn)
 }
 d.querySelector('.modes22').before(row);
 d.querySelector('.hint22').textContent=paged?'Deslize para trocar de página.':'Role para ver todas as cartas. A grade define as colunas.';
 if(!paged){
   d.querySelector('.gridHint').textContent='Colunas por linha';
   const seen=new Set();
   Array.from(d.querySelectorAll('.gridChoice')).forEach((btn,i)=>{
     const key=AlbumUI.formats[i],cols=key[0];
     if(seen.has(cols)){btn.remove();return}
     seen.add(cols);
     btn.querySelector('b').textContent=cols+' colunas';
     btn.querySelector('small').remove();
     const dots=btn.querySelector('.tinyGrid');
     while(dots.children.length>2*cols)dots.lastChild.remove();
     btn.setAttribute('aria-pressed',String(cols===homeLayout()[0]));
     btn.onclick=()=>{d.close();if(cols!==homeLayout()[0])resizeHome22(key,false,position)};
   });
   d.querySelector('.gridChoices').classList.add('continuous25')
 }
 d.append(Hub.action('Personalizar capa',()=>{d.close();Poke.design()}),Hub.action('Abrir fichário e organizar',()=>location.href=Hub.url('family')));
}
$('#binderHome').onclick=displayHome;
$('#binderHome').setAttribute('aria-label','Escolher grade ou abrir fichário');
function turnHome(n){
 homePage=Math.max(1,Math.min(homeMax,n));render();window.scrollTo(0,0)
}
$('#prevHome').onclick=()=>turnHome(homePage-1);
$('#nextHome').onclick=()=>turnHome(homePage+1);
$('#homeJump').onclick=()=>{
 const d=Hub.sheet('Ir para a página');
 const input=Hub.el('input');input.type='number';input.min=1;input.max=homeMax;input.placeholder='1 – '+homeMax;input.inputMode='numeric';
 const go=()=>{if(input.valueAsNumber>=1&&input.valueAsNumber<=homeMax&&Number.isInteger(input.valueAsNumber)){d.close();turnHome(input.valueAsNumber)}else input.focus()};
 input.onkeydown=e=>{if(e.key==='Enter')go()};d.append(input,Hub.action('Ir',go))
};
Poke.launch();
window.clean61=(!location.hash&&!location.search&&Poke.resolve()===Poke.family)||location.search==="?inicio=1";
if(view==='wanted')location.replace(Hub.url('wanted'));
if(view==='search')location.replace('meus-albuns.html#search');
function toggle(set,id){const before=Flow.inventory();
  if(set.has(id)) set.delete(id);
  else set.add(id);
  save();
  closeSheet();
  render();before();
}
function details(card){
  $('#detail img').src='images/'+card.id+'.webp';
  $('#detail img').alt=card.name;
  $('#detail h2').textContent=card.name;
  $('#detail p').textContent=card.collection+' · '+card.number;
  const copy=copies[card.id];

  Editions.shine($('#detail img'),owned.has(card.id),copy);Next32.detail($('#detail img'),Hub.key(card.id));
  $('#detail p').after(Card412.price($('#quote'),PriceReference.label({id:Hub.key(card.id)},quotes[card.id])),$('#detail .actions'));$('#organize23').textContent=Studio.positions(Hub.key(card.id))||'Organizar';$('#organize23').onclick=()=>Studio.manage(Hub.key(card.id));
  $('#quote').onclick=()=>edit(card,true);
  $('#own').textContent=owned.has(card.id)?'Minha carta':'Já tenho';
  $('#wish').textContent=wanted.has(card.id)?'Tirar dos desejos':'Quero esta';
  $('#own').insertAdjacentHTML('afterbegin',Art42.check);$('#wish').insertAdjacentHTML('afterbegin',Art42.heart);
  const id=Hub.key(card.id);
  $('#flow').textContent=(Hub.prefs.stages?.[id]||'Compras e trocas')+'  ›';
  $('#flow').onclick=()=>Hub.stage(id,owned.has(card.id),()=>{render();details(card)},()=>edit(card,false));
  $('#own').onclick=()=>edit(card,false);
  $('#wish').onclick=()=>{toggle(wanted,card.id);Hub.log(Hub.key(card.id),wanted.has(card.id)?'Adicionada aos desejos':'Retirada dos desejos')};
  $('#singleShare').onclick=()=>shareCards([card]);
  openSheet($('#detail'));
}
function cardButton(card){
  const button=document.createElement('button');
  button.className='card';
  const image=new Image();
  image.loading='lazy';
  image.alt=card.name+' '+card.number;
  image.src='images/'+card.id+'.webp';
  button.append(image);
  button.dataset.entry=card.id;Flow.caption(button,card,copies[card.id],currency.format(price(card)/100));
  Editions.decorate(button,owned.has(card.id),card.version?{variants:[card.version],quantity:card.version.qty}:copies[card.id]);
  if(card.version)button.append(Hub.el('small',card.version.type,'homeFinish'));
  Hub.decorate(button,Hub.key(card.id));
  if(wanted.has(card.id))button.classList.add("wanted41");
  if(owned.has(card.id)||wanted.has(card.id)){
    const badge=document.createElement('span');
    const have=owned.has(card.id);
    badge.classList.toggle('heart',!have);
    badge.innerHTML=have?'<svg class="mark411" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>':'<svg class="heart411" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C8 18 2 14 2 8 2 3 8 1 12 6 16 1 22 3 22 8 22 14 16 18 12 21Z"/></svg>';
    badge.setAttribute('aria-label',have?'Tenho':'Desejo');
    button.append(badge);
  }
  if(selecting)button.setAttribute('aria-pressed',String(selected.has(card.id)));
  button.onclick=()=>{
    if(!selecting){details(card);Flow.expand(button,$('#detail'));return}
    if(selected.has(card.id))selected.delete(card.id);
    else selected.set(card.id,card);
    button.setAttribute('aria-pressed',String(selected.has(card.id)));
    updateSelection();
  };
  return button;
}
let exactGroup='';
function stats(){
  $('#stats').replaceChildren();Studio.stats23();
  const p=Hub.progress(),have=new Set(p.owned);
  const total=Hub.action('Inventário · '+have.size+' cartas distintas  ›',()=>location.href=Hub.url('inventory'),'overviewItem');
  $('#stats').append(total);
  for(const a of Hub.read('pokemon-personal-albums-v1',[])){
   const n=a.cards.filter(id=>have.has(id)).length;
   $('#stats').append(Hub.action(a.name+' · '+n+' / '+a.cards.length+'  ›',()=>location.href='binder.html?personal='+a.id,'overviewItem'))
  }
}
const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function render(){
  if(window.clean61){document.querySelector('nav [data-view=album]')?.setAttribute('aria-current','page');return}
  Prism40.sync();
  $('#selectCards').hidden=view==='stats';Flow.batch();
  const h=$('h1');h.textContent=titles[view];
  if(view==='album'){
    Poke.heading(h);
    if(!Prism40.scoped&&!exactGroup&&(familyPrefs.quickFilter!==filter||familyPrefs.quickSort!==sort)){
      familyPrefs.quickFilter=filter;familyPrefs.quickSort=sort;Hub.save()
    }
  }else{h.classList.remove('title30');h.removeAttribute('role');h.removeAttribute('aria-label');h.removeAttribute('tabindex');h.onclick=h.onkeydown=null}
  $('#count').textContent=owned.size;
  $('#missing').textContent=(cards.length-owned.size)+' faltando';
  $('#percent24').textContent=(100*owned.size/cards.length).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
  $('#fill').style.width=owned.size/cards.length*100+'%';
  $('.cover').hidden=view!=='album';
  $('#search').hidden=view!=='search';
  $('.toolbar').hidden=view==='stats';
  $('#stats').hidden=view!=='stats';
  $('#grid').hidden=view==='stats';
  $('#empty').hidden=true;
  all('nav button').forEach(b=>b.setAttribute('aria-current',view===b.dataset.view?'page':'false'));
  all('#filters button').forEach((b,i)=>b.setAttribute('aria-pressed',filter===i));
  $('#homePages').hidden=true;
  if(view==='stats')return stats();
  const query=normalize(((Prism40.scoped && $('#query42'))||$('#search input')).value.trim());
  let list=album.filter(c=>{
    if(Prism40.scoped&&!Prism40.accept(Hub.key(c.id)))return false;
    if(view==='wanted'&&!wanted.has(c.id))return false;
    if(filter===1&&!owned.has(c.id)||filter===2&&owned.has(c.id))return false;
    if(exactGroup)return c.pokemon===exactGroup;
    return !query||normalize(c.name+' '+c.number+' '+c.collection+' '+(Atelier.credit(Hub.key(c.id))||'')).includes(query);
  });
  if(sort===1)list.sort((a,b)=>price(a)-price(b));
  if(sort===2)list.sort((a,b)=>price(b)-price(a));
  if(sort===3)list.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  if(sort===4)list.sort((a,b)=>a.number.localeCompare(b.number,'pt-BR',{numeric:true}));
  if(sort===5||sort===6){
    const byNumber=new Intl.Collator('pt-BR',{numeric:true});
    list.sort((a,b)=>{
      const x=familyDates[a.id],y=familyDates[b.id];
      if(!x||!y)return Number(!x)-Number(!y);
      return (sort===5?-1:1)*x.localeCompare(y)||byNumber.compare(a.collection,b.collection)||byNumber.compare(a.number,b.number)
    });
  }
  $('#sort').setAttribute('aria-label','Ordenar cartas · '+ordering[sort]);
  $('#sort').classList.toggle('sorted25',sort!==0);
  if(Hub.prefs.split&&!selecting)list=list.flatMap(c=>owned.has(c.id)?Editions.rows(copies[c.id]).map(r=>({...c,version:r})):c);
  const format=homeLayout(),size=AlbumUI.count(format),paged=Hub.prefs.homePaged;
  homeMax=Math.max(1,Math.ceil(list.length/size));
  homePage=paged?Math.min(homeMax,Math.max(1,homePage)):1;
  AlbumUI.paper($('#grid'),format);
  if(paged)AlbumUI.chip($('#binderHome'),format);
  else {
    const control=$('#binderHome');
    control.classList.add('gridChip');control.textContent='∞';
    control.setAttribute('aria-label','Rolagem contínua. Alterar para páginas ou escolher grade')
  }
  document.body.classList.toggle('continuous25',!paged);
  $('#homePages').hidden=!paged||homeMax<=1;
  $('#homeJump').textContent='Página '+homePage+' de '+homeMax;
  $('#prevHome').disabled=homePage===1;$('#nextHome').disabled=homePage===homeMax;
  if(!Prism40.scoped&&view==="album"&&!filter&&Hub.prefs.homePage!==homePage){Hub.prefs.homePage=homePage;Hub.save()}
  const visible=paged?list.slice((homePage-1)*size,homePage*size):list;
  $('#grid').replaceChildren(...visible.map(cardButton));
  $('#empty').hidden=!!list.length;
  $('#empty').textContent=view==='wanted'&&!wanted.size?'Toque em “Quero esta” na ficha de uma carta para guardar aqui.':'Nenhuma carta encontrada.';
}
window.refreshLayout=()=>render();
function reset(){
  homePage=1;render();
  window.scrollTo(0,0);
}
all('nav button').forEach(button=>button.onclick=()=>{
  Prism40.leave();
  if(button.dataset.view==='album'&&(Poke.resolve()!==Poke.family||location.search)){Poke.go();return}
  if(button.dataset.view==='search'){location.href='meus-albuns.html#search';return}
  if(button.dataset.view==='wanted'){location.href=Hub.url('wanted');return}
  Flow.keep();exactGroup='';view=button.dataset.view;
  history.replaceState(null,'','#'+view);
  filter=0;
  $('#search input').value='';
  reset();Flow.resume();Flow.batch();if(view==='album')Prism40.resumeTab();
  if(view==='search')$('#search input').focus();
});
all('#filters button').forEach((button,index)=>button.onclick=()=>{
  filter=index;
  reset();
});
$('#search input').oninput=()=>{exactGroup='';reset()};
ordering.forEach((name,index)=>{
  const option=document.createElement('button');
  option.textContent=name;
  option.onclick=()=>{
    sort=index;
    closeSheet();
    reset();
  };
  $('#options').append(option);
});
$('#sort').onclick=()=>{
  all('#options button').forEach((b,i)=>b.setAttribute('aria-pressed',sort===i));
  openSheet($('#order'));
};
let activeSheet=null;
let previousFocus=null;
function openSheet(sheet){
  if(activeSheet) activeSheet.hidden=true;
  else previousFocus=document.activeElement;
  activeSheet=sheet;
  $('#shade').hidden=false;
  $('main').inert=true;
  document.body.classList.add('locked');
  sheet.hidden=false;
  sheet.scrollTop=0;
  sheet.focus({preventScroll:true});
}
function closeSheet(){
  if(!activeSheet)return;
  activeSheet.hidden=true;
  activeSheet=null;
  $('#shade').hidden=true;
  $('main').inert=false;
  document.body.classList.remove('locked');
  previousFocus?.focus({preventScroll:true});
}
all('.close').forEach(button=>button.onclick=closeSheet);
$('#shade').onclick=closeSheet;
document.addEventListener('keydown',event=>{
  if(!event.defaultPrevented&&event.key==='Escape'&&!document.querySelector('dialog[open]'))closeSheet();
});
const selected=new Map();
let selecting=false;
function updateSelection(){Flow.batch();
  $('#batch').hidden=!selecting;
  $('nav').hidden=selecting;
  $('#sendBatch').disabled=!selected.size;
  $('#sendBatch').textContent='Compartilhar ('+selected.size+')';
  $('#selectCards').setAttribute('aria-pressed',String(selecting));
}
function selectMode(enabled){
  selecting=enabled;
  selected.clear();
  updateSelection();
  render();
}
$('#selectCards').onclick=()=>selectMode(!selecting);
$('#cancelBatch').onclick=()=>selectMode(false);
$('#sendBatch').onclick=()=>shareCards([...selected.values()]);
render();

function parsePrice(text){
  const value=text.trim().replace(/^R\$\s*/i,'');
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(value)&&!/^\d+\.\d{1,2}$/.test(value))return null;
  const normalized=/\.\d{1,2}$/.test(value)?value:value.replaceAll('.','').replace(',','.');
  const cents=Math.round(Number(normalized)*100);
  return Number.isSafeInteger(cents)&&cents>0?cents:null;
}
function edit(card,pricing){if(Next32.lock())return;
  const editor=$('#editor');
  const id=card.id;
  let readVersions;
  $('#editor h2').textContent=pricing?'Cotação da Liga':'Minha carta';
  $('#identity').textContent=card.name+' · '+card.number+' · '+card.collection;
  $('#pricing').hidden=!pricing;
  $('#copy').hidden=pricing;
  $('#remove').hidden=pricing?!quotes[id]:!owned.has(id);
  $('#remove').textContent=pricing?'Usar referência':'Remover cópias';
  const before=Flow.inventory();const finish=()=>{
    if(!Hub.commit(()=>{if(pricing)Studio.price(Hub.key(id),quotes[id]);else save();
    if(!pricing)Hub.mark(Hub.key(id),owned.has(id))}))return;
    closeSheet();
    render();before();
  };
  $('#remove').onclick=async()=>{
    if(pricing) delete quotes[id];
    else {if(!await AlbumUI.remove(card,copies[id],'images/'+id+'.webp'))return;owned.delete(id);delete copies[id];}
    finish();
  };
  const amount=$('#amount');
  if(pricing){
    $('#baseline').textContent='Referência do álbum · '+currency.format((PriceReference.get({id:Hub.key(id)})?.[0]??card.cents)/100);
    amount.value=quotes[id]?(quotes[id].cents/100).toFixed(2).replace('.',','):'';
    $('#feedback').textContent=quotes[id]?QuoteHistory.sourceLabel(quotes[id])+' · '+new Date(quotes[id].date).toLocaleDateString('pt-BR'):'';
    amount.oninput=()=>{
      const cents=Evolution.cents(amount.value);
      $('#feedback').textContent=cents?currency.format(cents/100):'Informe um único preço, por exemplo R$ 12,50.';
    };
    LigaLinks.apply($('#link'),{...card,id:Hub.key(card.id)});
  }else{
    readVersions=Editions.editor($('#variantForm'),copies[id]);
  }
  $('#commit').onclick=()=>{
    if(pricing){
      const cents=Evolution.cents(amount.value);
      if(!cents||cents>999999999){amount.oninput();amount.focus();return;}
      quotes[id]={cents,nm:true,source:'manual',variant:quotes[id]?.variant||'',date:new Date().toISOString()};
    }else{
      const result=readVersions();if(!result)return;
      copies[id]=result;
      owned.add(id);
      wanted.delete(id);
    }
    finish();
    if(!pricing)Editions.celebrate(document.querySelector('[data-entry="'+id+'"]'));
  };
  openSheet(editor);
  editor.scrollTop=0;
}

const shareCards=(()=>{
  const get=id=>document.getElementById(id);
  const title=card=>card.name+' '+card.number+' — '+card.collection+(card.requested?' · '+card.requested:'');
  const dialog = get('collectionShare');
  const send = get('collectionShareSend');
  const caption = get('collectionShareCaption');
  const status = get('collectionShareStatus');
  const canvas = get('collectionShareImage');
  const nav = get('sharePartNav');
  let generation = 0;
  let parts = [];
  let part = 0;
  let encoded = '';
  function load(image,card){
    image.src='images/'+card.id+'.webp';
    return true;
  }
  const message = cards => cards.length === 1 ? (Hub.prefs.intro23||'Busco')+' ' + title(cards[0]) + '.'
    : (Hub.prefs.intro23||'Busco')+' estas cartas:\n' + cards.map((card, i) => `${i+1}. ${title(card)}`).join('\n');
  async function getImage(card) {
    const img = new Image();
    if (!window.AndroidAlbum) img.crossOrigin = 'anonymous';
    let timeout;
    try {
      return await Promise.race([
        (async () => {
          if (!await load(img, card)) return null;
          await img.decode();
          return img.naturalWidth ? img : null;
        })(),
        new Promise(resolve => { timeout = setTimeout(() => resolve(null), 20000); })
      ]);
    } catch { return null; }
    finally { clearTimeout(timeout); }
  }
  async function showPart() {
    const token = ++generation;
    const current = parts[part];
    caption.value = current.caption;
    get('fallback').hidden=true;
    canvas.hidden = true;
    send.disabled = true;
    encoded = '';
    nav.hidden = parts.length < 2;
    get('sharePartLabel').textContent = `Parte ${part+1} de ${parts.length}`;
    get('sharePartPrev').disabled = part === 0;
    get('sharePartNext').disabled = part === parts.length-1;
    status.textContent = 'Preparando imagens…';
    const photos = await Promise.all(current.cards.map(getImage));
    if (token !== generation || dialog.hidden) return;
    status.parentNode.querySelectorAll('.retry23').forEach(n=>n.remove());
    const available = photos.filter(Boolean);
    const missing = current.cards.filter((_, i) => !photos[i]);
    if(missing.length){
      const retry=Hub.action('Tentar novamente',()=>{current.caption=caption.value;showPart()},'retry23');
      status.after(retry);
      if(available.length)retry.after(Hub.action('Usar só cartas com imagem',()=>{
        current.cards=current.cards.filter((c,i)=>photos[i]);current.caption=message(current.cards);showPart()
      },'retry23'))
    }
    if (!available.length) {
      status.textContent = 'Imagens indisponíveis: ' + missing.map(title).join('; ');
      return;
    }
    const single = available.length === 1;
    const columns = Math.min(4, Math.ceil(Math.sqrt(available.length)));
    const width = single ? Math.min(1100, available[0].naturalWidth) : 300;
    const height = single ? Math.round(width * available[0].naturalHeight / available[0].naturalWidth) : 420;
    const gap = single ? 0 : 8;
    canvas.width = columns * (width + gap) + gap;
    canvas.height = Math.ceil(available.length / columns) * (height + gap) + gap;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    available.forEach((img, i) => {
      const scale = Math.min(width/img.naturalWidth, height/img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      const x = gap + i % columns * (width+gap) + (width-w)/2;
      const y = gap + Math.floor(i/columns) * (height+gap) + (height-h)/2;
      ctx.drawImage(img, x, y, w, h);
    });
    try { encoded = canvas.toDataURL('image/jpeg', .91).split(',')[1]; }
    catch { status.textContent = 'O navegador bloqueou o uso destas imagens. Você pode compartilhar pelo app Android.'; return; }
    canvas.hidden = false;
    send.disabled = !!missing.length;
    status.textContent = missing.length
      ? 'Envio pausado. Imagens ausentes · ' + missing.map(title).join('; ')
      : `${available.length} ${single ? 'imagem pronta' : 'imagens prontas'}`;
  }
  function openShare(cards) {
    const valid = cards.filter(Boolean);
    if (!valid.length) return;

    parts = [];
    let group = [];
    for (const card of valid) {
      const next = [...group, card];
      if (group.length && (next.length > 12 || message(next).length > 950)) {
        parts.push({cards:group, caption:message(group)});
        group = [];
      }
      group.push(card);
    }
    parts.push({cards:group, caption:message(group)});
    part = 0;
    openSheet(dialog);
    showPart();
  }
  function movePart(delta) {
    parts[part].caption = caption.value;
    part += delta;
    showPart();
  }
  get('sharePartPrev').onclick = () => movePart(-1);
  get('sharePartNext').onclick = () => movePart(1);

  send.onclick = async () => {
    if (!encoded) return;
    try {
      if (window.AndroidAlbum?.shareCard) {
        window.AndroidAlbum.shareCard(encoded, caption.value);
        return;
      }
      const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
      const image = new File([bytes], 'pokemon-tcg.jpg', {type:'image/jpeg'});
      if (navigator.share && (!navigator.canShare || navigator.canShare({files:[image]}))) {
        await navigator.share({files:[image], text:caption.value});
        return;
      }
    } catch (error) { if (error.name === 'AbortError') return; }
    get('download').href='data:image/jpeg;base64,'+encoded;
    get('fallback').hidden=false;
    status.textContent='Este navegador não permitiu enviar a foto. Abra a prévia no Chrome do celular ou use as opções abaixo.';
  };

  get('copyText').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(caption.value);
      status.textContent='Legenda copiada.';
    }catch{
      caption.select();
      status.textContent='Selecione Copiar para guardar a legenda.';
    }
  };
  return openShare;
})();

window.addEventListener('pageshow',e=>{if(e.persisted&&sessionStorage.getItem('restoreHome')){sessionStorage.removeItem('restoreHome');location.reload()}});
