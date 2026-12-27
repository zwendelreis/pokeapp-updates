(()=>{
 const {el,prefs,action}=Hub;
 const start='index.html?inicio=1', home=document.getElementById('binderHome') &&
 (location.search==='?inicio=1'||(!location.hash&&!location.search&&Poke.resolve()===Poke.family));
 const portrait=id=>'portraits/'+id+'.'+(PrismWebp.has(+id)?'webp':'svg');
 const names=Object.entries(species50);
 function configure(album){
   const d=Hub.sheet(album?'Capa do fichário':'Minha coleção');
   const input=el('input'),name=el('input'),list=el('div',undefined,'choose50');
   const key=album?.id, custom=prefs.covers50?.[key];
   let pick=album?custom:prefs.actor50||131;
   if(!album){
     name.placeholder='Seu nome';name.maxLength=28;name.value=prefs.name50||'';
     name.setAttribute('aria-label','Seu nome');
     d.append(name)
   }
   input.placeholder='Buscar Pokémon ou número';input.setAttribute('aria-label',input.placeholder);
   const selected=el('strong');
   function update(){
     selected.textContent=species50[pick]||'Automática';
     const q=input.value.trim().toLowerCase();
     list.replaceChildren();
     for(const [id,title] of names.filter(([i,n])=>n.toLowerCase().includes(q)||i===q).slice(0,12)){
       const b=action(title,()=>{pick=+id;update()}),img=new Image();img.src=portrait(id);b.prepend(img);
       b.setAttribute('aria-pressed',String(+id===pick));list.append(b)
     }
   }
   input.oninput=update;update();d.append(selected,input,list);
   if(album)d.append(action('Usar capa automática',()=>{pick=null;update()}));
   d.append(action('Salvar',()=>{
     if(album){prefs.covers50??={};prefs.covers50[key]=pick}
     else{prefs.actor50=pick;prefs.name50=name.value.trim();}
     Hub.save();d.close();draw()
   }));
 }
 const panel=el('div');panel.id='gallery50';
 const deck=['mep-029','mep-073','mep-105','svp-225','30th-c-016','mep-012','mep-104','mfb-30','mep-Museum','30th-c-001','2024sv-14','svp-190','mep-023','30th-c-026','30th-c-022','xya-55a'];
 const go=url=>()=>location.href=url;
 const amount=k=>Studio.amounts.get(k)?.cents??PriceReference.get({id:k})?.[0]??0;
 function art(k){
   const img=new Image();img.alt='';img.loading='eager';
   if(deck.includes(k))img.src='catalog-recovered/'+k+'.webp';
   else requestAnimationFrame(()=>{if(img.isConnected)Poke.thumb(img,k).then(()=>{if(img.hidden&&img.isConnected){const id=catalogRows.get(k)?.[7]?.[0];if(species50[id]){img.src=portrait(id);img.hidden=false}}})});
   return img
 }
 function style(){
  const d=Hub.sheet('Aparência');
  for(const [label,color] of [['Cobre','#b9afff'],['Jade','#91efca'],['Lavanda','#c3bcff'],['Gelo','#addbff']]){
    const b=action(label,()=>{prefs.tone6=color;Hub.save();tint();d.close()});
    b.style.borderLeft='8px solid '+color;d.append(b)
  }
  d.append(action('Alternar claro e escuro',()=>{prefs.autoTheme23=false;prefs.amoled38=false;Hub.save();theme(!state.dark);d.close()}),action(prefs.still36?'Ativar movimento':'Reduzir movimento',()=>{prefs.still36=!prefs.still36;Hub.save();location.reload()}))
 }
 function tint(){
  document.documentElement.style.setProperty('--tone6',/^#[0-9a-f]{6}$/i.test(prefs.tone6)?prefs.tone6:'#b9afff')
 }
 tint();
 function showLists(){
  const d=Hub.sheet('Listas');
  for(const [label,fn] of [['Desejos',go(Hub.url('wanted'))],['Artes favoritas',Evolution.favorites],['Repetidas',go(Hub.url('smart')+'&rule=spare')],['Compras e entregas',go(Hub.url('orders'))],['Trocas',go(Hub.url('trade'))],['Listas inteligentes',go('meus-albuns.html?listas=1')]]){
   d.append(action(label,()=>{d.close();fn()}))
  }
 }
 const crops65={'mep-099':[4,16],'mep-093':[13,11],'mep-030':[6,15],'2024sv-9':[11,12],'30th-c-016':[3,10]};
 async function spotlight(k){
   const frame=el('div',undefined,'frame65'),hero=action('',go(k?Hub.url('card',k):'meus-albuns.html#search'),'spot64');
   const copy=el('span'),title=el('b',k?'Ver carta':'Adicionar primeira carta'),sub=el('small');
   copy.append(el('small',k?'Última aquisição':'Sua coleção começa aqui'),title,sub);
   const img=new Image();img.alt='';img.className='scene64';img.src='scenes/b9.webp';
   hero.append(img,copy);frame.append(hero);panel.append(frame);
   if(!k)return;
   let card=Hub.family.get(k);
   try{await Poke.catalog();card=catalogueCard(k)||card}catch{}
   if(!hero.isConnected)return;
   title.textContent=card?.name||k;
   sub.textContent=[card?.collection,card?.number].filter(Boolean).join(' · ');
   const photo=new Image();photo.alt='';photo.className='photo65';
   try{
     if(crops65[k]){photo.src='catalog-recovered/'+k+'.webp';await photo.decode()}
     else if(Hub.family.has(k)){photo.src='images/'+Hub.family.get(k).id+'.webp';await photo.decode()}
     else if(!card||!await setCatalogImage(photo,card,true))throw Error();
   }catch{
     sub.textContent+=' · Arte indisponível';return
   }
   if(!hero.isConnected)return;
   const original=crops65[k]||[11,10];
   let saved=prefs.frames65?.[k]||original;
   function crop(target,[zoom,y]){
     target.style.width=(100+2*zoom)+'%';
     target.style.left=(-zoom)+'%';
     target.style.transform='translateY(-'+y+'%)';
   }
   crop(photo,saved);img.replaceWith(photo);
   const edit=action('',()=>{
     const d=Hub.sheet('Ajustar destaque'),preview=el('div',undefined,'preview65'),im=photo.cloneNode();
     preview.append(im);d.append(preview);
     function slider(label,max,v){
       const wrap=el('label',label),input=el('input');input.type='range';input.min=0;input.max=max;input.value=v;
       wrap.className='slider65';wrap.append(input);d.append(wrap);return input
     }
     const y=slider('Posição vertical',54,saved[1]),z=slider('Zoom',45,saved[0]);
     const read=()=>[+z.value,+y.value];y.oninput=z.oninput=()=>crop(im,read());
     d.append(action('Restaurar padrão',()=>{[z.value,y.value]=original;crop(im,original)}),
       action('Salvar ajuste',()=>{saved=read();prefs.frames65??={};prefs.frames65[k]=saved;Hub.save();crop(photo,saved);d.close()}));
   },'adjust65');
   edit.setAttribute('aria-label','Ajustar destaque');
   edit.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h5m4 0h7M4 16h9m4 0h3"/><circle cx="11" cy="8" r="2"/><circle cx="15" cy="16" r="2"/></svg>';
   frame.append(edit)
 }
 function draw(){
  panel.replaceChildren();
  const p=Hub.progress(),meta=new Map(p.details),date=prefs.dates23||{},albums=Poke.all(),seen=new Set(p.owned);
  let total=0,value=0,missing=0;
  for(const k of p.owned){
    const n=Number(meta.get(k)?.quantity)||1,c=amount(k);
    total+=n;if(c>0)value+=c*n;else missing+=n
  }
  const keys=total?[...p.owned].reverse().sort((a,b)=>(date[b]||'').localeCompare(date[a]||'')):deck;
  const top=el('div',undefined,'line50'),profile=action('',()=>{
   const d=Hub.sheet('Perfil e ajustes');
   for(const [t,f] of [['Personalizar perfil',()=>configure()],['Aparência',style],['Backup e restauração',go('meus-albuns.html#backup')],['Verificar atualizações',()=>window.AndroidAlbum?.checkUpdates63?.()],['Histórico de versões',()=>window.AndroidAlbum?.releases63?.()],['Configurações',Studio.settings],['Todas as ferramentas',Hub.menu]])d.append(action(t,()=>{d.close();f()}))
  },'avatar6');
  profile.setAttribute('aria-label','Perfil e ajustes');
  const avatar=new Image();avatar.src=portrait(prefs.actor50||25);avatar.alt='';profile.append(avatar);
  const logo=action(prefs.name50?'Coleção de '+prefs.name50:'Minha coleção',Hub.menu,'logo6');
  logo.prepend(Evolution.icon('cards'));top.append(logo,profile);panel.append(top);
  spotlight(total?keys[0]:null);
  const row=el('div',undefined,'quick6');
  for(const [label,n,fn] of [['Cartas',total,go(Hub.url('inventory'))],['Únicas',p.owned.length,go(Hub.url('inventory'))],['Desejos',p.wanted.length,go(Hub.url('wanted'))]]){
    const b=action('',fn);b.append(el('span',label),el('b',String(n)));row.append(b)
  }
  if(total||p.wanted.length||prefs.favs38?.length)panel.append(row);
  function section(label,more,fn){
   const head=el('div',undefined,'line50');head.append(el('h2',label),action(more,fn));panel.append(head)
  }
  if(total){section('Adições recentes','Ver todas ›',go(Hub.url('smart')+'&rule=recent'));
  const strip=el('div',undefined,'strip50');panel.append(strip);
  for(const k of keys.slice(0,6)){
    const link=el('a');link.href=Hub.url('card',k);link.setAttribute('aria-label',Hub.family.get(k)?.name||k);const thumb=art(k),caption=el('strong',Hub.family.get(k)?.name||k);
    link.append(thumb,caption);strip.append(link);
    Poke.catalog().then(()=>{if(link.isConnected){const name=catalogueCard(k)?.name||caption.textContent;caption.textContent=name;link.setAttribute('aria-label',name)}}).catch(()=>{})
  }
  }else{panel.append(el('p','Já tem uma coleção? Restaure o backup pelo perfil.','empty61'));}
  section('Fichários','Ver todos ›',go('meus-albuns.html'));
  const shelf=el('div',undefined,'shelf6');panel.append(shelf);
  for(const album of albums.filter(a=>a.id!==Poke.family)){
    const wrap=el('div'),b=action('',go(Poke.url(album.id))),img=prefs.covers50?.[album.id],text=el('span'),meter=el('progress');
    meter.max=album.cards.length||1;meter.value=album.cards.filter(k=>seen.has(k)).length;
    text.append(el('strong',album.name),el('small',meter.value+' de '+album.cards.length),meter);
    const im=img||!album.cards.length?new Image():art(album.cover?.featured?.[0]||album.cards[0]);
    if(img||!album.cards.length)im.src=portrait(img||25);
    b.append(im,text);wrap.append(b,action('Capa',()=>configure(album)));shelf.append(wrap)
  }
  shelf.append(action('Criar fichário',go('meus-albuns.html?novo=1'),'new6'));
  if(!total)return; section('Ferramentas','Resumo ›',go('index.html?focus=all#stats'));
  const tools=el('div',undefined,'tools6');
  for(const [label,fn] of [['Galeria',()=>Next32.gallery(keys)],['Listas e trocas',showLists],['Backup',go('meus-albuns.html#backup')],['Valor e histórico',()=>{
    const d=Hub.sheet('Valor da coleção');
    d.append(el('h2',currency.format(value/100)),el('p','Estimativa local por cópia · '+missing+' sem cotação. Abra uma carta para ver o histórico em Mercado.'));
    const sorted=[...p.owned].sort((a,b)=>amount(b)-amount(a));let pos=0;
    const next=action('Mais cartas',page);function page(){next.remove();for(const k of sorted.slice(pos,pos+20)){
      const b=action((Hub.family.get(k)?.name||k)+' · '+(amount(k)?currency.format(amount(k)/100):'Sem preço'),go(Hub.url('card',k)));d.append(b)
    }pos+=20;if(pos<sorted.length)d.append(next)}page()
  }],['Aparência',style]])tools.append(action(label,fn));
  panel.append(tools)
 }
 document.addEventListener('DOMContentLoaded',()=>{
   if(document.getElementById('layoutBtn')&&['inventory','trade','orders','smart'].includes(Desk.view))document.body.classList.add('virtual62');
   const nav=document.querySelector('nav:not(.page-navigation)');
   if(nav)nav.addEventListener('click',e=>{
     const tab=e.target.closest('a,button');if(!tab)return;
     if(tab===nav.firstElementChild||home){
       e.preventDefault();e.stopImmediatePropagation();
       location.href=tab===nav.firstElementChild?start:tab.href||({stats:'index.html?focus=all#stats',wanted:Hub.url('wanted'),search:'meus-albuns.html#search'})[tab.dataset.view]||'meus-albuns.html'
     }
   },true);
   if(location.search==='?novo=1')document.getElementById('newAlbum')?.click();
   if(location.search==='?listas=1')Flow.lists();
   if(!home)return;
   document.querySelectorAll('.toolbar').forEach(n=>{n.hidden=true;n.style.setProperty('display','none','important')});document.body.prepend(panel);draw();document.body.classList.add('home50');
   window.addEventListener('pageshow',e=>{if(e.persisted){Object.assign(prefs,Hub.read('ee-settings-21',{}));Studio.syncPrices();tint();draw()}})
 })
})();
async function compare6(k){
 const d=Hub.sheet('Comparar cartas'),{el,action}=Hub;
 const input=el('input'),out=el('div',undefined,'dual6'),results=el('div');
 input.placeholder='Nome ou número da segunda carta';input.setAttribute('aria-label',input.placeholder);
 d.append(out,input,results);
 try{await Poke.catalog()}catch{results.textContent='Catálogo indisponível';return}
 function show(key){
  out.replaceChildren();const p=Hub.progress(),m=new Map(p.details);
  for(const id of [k,key]){
   if(!id)continue;
   const c=catalogueCard(id);if(!c)continue;
   const col=el('div'),img=new Image(),v=m.get(id);
   col.append(img,el('strong',c.name),el('small',c.collection+' · '+c.number),el('span',PriceReference.label({id},Studio.amounts.get(id))),el('small',c.rarity),el('small',p.owned.includes(id)?(v?.quantity||1)+' na coleção':'Falta'));
   for(const a of v?.variants||[])col.append(el('small',[a.language,a.type,a.condition].filter(Boolean).join(' · ')));
   out.append(col);Poke.thumb(img,id)
  }
 }
 show();
 function find(){
  results.replaceChildren();
  const term=input.value.trim().toLowerCase();
  const ids=term?[]:[...new Set([...Hub.progress().owned,...Hub.progress().wanted,...(Hub.prefs.favs38||[])])];
  for(const r of catalogData.cards){
   if(ids.length>=14)break;
   if(r[0]!==k&&(!term||[r[2],r[3],r[4]].some(t=>t?.toLowerCase().includes(term))))ids.push(r[0])
  }
  for(const id of ids.filter(i=>i!==k).slice(0,12)){
   const c=catalogueCard(id);if(c)results.append(action(c.name+' · '+c.number,()=>{show(id);results.replaceChildren();input.value='';input.blur();d.scrollTop=0}))
  }
  if(!results.children.length)results.textContent='Nenhuma carta encontrada'
 }
 input.oninput=find;find()
}
