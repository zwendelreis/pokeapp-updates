const Hub=(()=>{
 const family=new Map(Family.map(c=>[c.key,c])),key=id=>Family.find(c=>c.id===id)?.key;
 const pk='pokemon-personal-progress-v1',hk='demo-v2',sk='ee-settings-21';
 let staged=null;
 const read=(k,f)=>JSON.parse(staged?.get(k)??localStorage.getItem(k)??'null')??f;
 const put=(k,v)=>{if(staged)return staged.set(k,JSON.stringify(v));try{localStorage.setItem(k,JSON.stringify(v))}catch(e){AlbumUI.ask('Sem espaço para salvar','Exporte um backup antes de continuar.');throw e}};
 const prefs=read(sk,{});
 const progress=()=>read(pk,{format:'album-personal',version:1,owned:[],wanted:[],details:[],quotes:[],quoteHistory:[],initialQuoteVersion:0});
 function commit(fn){
  if(staged){fn();return true}
  staged=new Map();
  const undo=[];
  try{
   fn();
   for(const [k,v] of staged){
    const prior=localStorage.getItem(k);
    if(prior===v)continue;
    localStorage.setItem(k,v);undo.push([k,prior])
   }
   return true
  }catch(err){
   let rollback=true;
   for(const [k,v] of undo.reverse())try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{rollback=false}
   staged=null;
   if(rollback)try{
    const prior=read(sk,{});
    for(const key of Object.keys(prefs))if(!(key in prior))delete prefs[key];
    Object.assign(prefs,prior)
   }catch{rollback=false}
   AlbumUI.ask('Alteração não salva',rollback?'Confira o espaço livre. O app vai reabrir com os dados anteriores.':'Falha ao recuperar os dados. Confira as cópias de segurança antes de editar.','Reabrir').then(()=>location.reload());
   return false
  }finally{staged=null}
 }
 function convert(v,old){
  const variants=Editions.rows(v||{});
  const quantity=variants.reduce((n,r)=>n+r.qty,0);
  return {...v,variants,quantity,condition:variants.length===1?variants[0].condition:'',price:old?.price??v?.price??null,languages:old?.languages||[]}
 }
 function homeFrom(p,h=read(hk,{})){
  const own=new Set(p.owned),wish=new Set(p.wanted),details=new Map(p.details);
  h.owned=[];h.wanted=[];h.copies={};
  for(const c of Family){
   if(own.has(c.key)){h.owned.push(c.id);if(details.has(c.key))h.copies[c.id]=details.get(c.key)}
   if(wish.has(c.key))h.wanted.push(c.id);
  }
  h.dark??=true;
  put(hk,h);return h
 }
 function migrate(){
  if(localStorage.getItem('joined-21'))return;
  const h=read(hk,{}),p=progress();
  if((h.owned?.length||p.owned.length||h.wanted?.length||p.wanted.length)&&!localStorage.getItem('before-21')){
    put('before-21',{format:'pokemon-meus-albuns',version:2,albums:read('pokemon-personal-albums-v1',[]),home:localStorage.getItem(hk)?h:null,progress:p,settings:{pins:read('pokemon-personal-albums-v1',[]).filter(a=>localStorage.getItem('pin:'+a.id)==='1').map(a=>a.id),wide:localStorage.getItem('wideCards')==='true',shine:localStorage.getItem('shine')!=='off'}})
  }
  const own=new Set(p.owned),wish=new Set(p.wanted),details=new Map(p.details);
  for(const id of h.owned||[]){
   const k=key(id);if(!k)continue;
   const old=details.get(k),now=h.copies?.[id];
   if(!own.has(k)||!old)details.set(k,convert(now,old));
   else if(now){
    const rows=Editions.rows(old),signature=r=>JSON.stringify([r.type,r.condition,r.language]);
    const both=new Map();
    for(const list of [rows,Editions.rows(now)]){
      const sums=new Map();
      for(const r of list){const s=signature(r);sums.set(s,{...r,qty:(sums.get(s)?.qty||0)+r.qty})}
      for(const [s,r] of sums)if(!both.has(s)||both.get(s).qty<r.qty)both.set(s,r);
    }
    const variants=[...both.values()];
    if(Editions.valid(variants))details.set(k,convert({variants},old));
   }
   own.add(k)
  }
  for(const id of h.wanted||[])if(key(id))wish.add(key(id));
  Object.assign(p,{owned:[...own],wanted:[...wish],details:[...details]});
  put(pk,p);homeFrom(p,h);localStorage.setItem('joined-21','1');
 }
 function saveMain(h){
  const p=progress(),o=new Set(p.owned),w=new Set(p.wanted),d=new Map(p.details);
  for(const c of Family){
   if(h.owned.includes(c.id)){
    o.add(c.key);if(h.copies[c.id])d.set(c.key,convert(h.copies[c.id],d.get(c.key)))
   }else if(o.delete(c.key))d.delete(c.key);
   if(h.wanted.includes(c.id))w.add(c.key);else w.delete(c.key)
  }
  put(pk,{...p,owned:[...o],wanted:[...w],details:[...d]});put(hk,h)
 }
 const save=()=>put(sk,prefs);
 const log=(id,text)=>{const info=family.get(id)||(typeof catalogueCard==='function'&&catalogueCard(id));prefs.history=[{id,text,label:info?info.name+' '+info.number:'',time:Date.now()},...(prefs.history||[])].slice(0,300);save()};
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 function action(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
 function sheet(title){
  const d=el('dialog',undefined,'hubSheet'),head=el('div',undefined,'hubHead');
  const close=action('',()=>d.close());close.setAttribute('aria-label','Fechar');close.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" class="close411"><path d="M6 6l12 12M18 6 6 18"/></svg>';head.append(el('h2',title),close);d.append(head);document.body.append(d);
  d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()};
  d.showModal();return d
 }
 function stage(id,have,refresh,receive){if(Next32.lock())return;
  const d=sheet('Compras e trocas');d.append(action('Organizar carta',()=>Studio.manage(id)));
  prefs.stages??={};
  for(const v of ['Comprada','Em trânsito','Disponível para troca','Sem etiqueta']){
   if(v==='Disponível para troca'&&!have)continue;
   d.append(action((prefs.stages[id]===v?'✓  ':'')+v,()=>{if(v==='Sem etiqueta')delete prefs.stages[id];else prefs.stages[id]=v;log(id,v);d.close();refresh()}))
  }
  if(receive)d.append(action('Recebida · registrar cópias',()=>{d.close();receive()}))
 }
 function acquireMany(keys,variant,date){
  const p=progress(),owned=new Set(p.owned),wanted=new Set(p.wanted),details=new Map(p.details);
  const added=[...new Set(keys)].filter(k=>!owned.has(k)&&(family.has(k)||typeof catalogContains==='function'&&catalogContains(k)));
  if(!added.length)return 0;
  const stamp=Date.now(),labels=[];
  for(const k of added){
   owned.add(k);wanted.delete(k);
   const card=family.get(k)||(typeof catalogueCard==='function'&&catalogueCard(k));
   const row={...variant,qty:1};
   if(card?.printLanguage==='JA')row.language='Japonês';
   if(!details.has(k))details.set(k,{quantity:1,variants:[row],language:row.language,condition:row.condition,finishes:row.type==='A definir'?{}:{[row.type]:1},languages:[],price:null});
   (prefs.dates23??={})[k]=date;
   if(prefs.stages?.[k]!=='Disponível para troca')delete prefs.stages?.[k];
   labels.push({id:k,text:'Aquisição em lote',label:card?card.name+' '+card.number:'',time:stamp});
  }
  const changed=new Set(added);
  for(const a of read('pokemon-personal-albums-v1',[]))if(a.cards.some(k=>changed.has(k)))(prefs.used23??={})[a.id]=stamp;
  prefs.history=[...labels.reverse(),...(prefs.history||[])].slice(0,300);
  p.owned=[...owned];p.wanted=[...wanted];p.details=[...details];
  if(!commit(()=>{put(pk,p);homeFrom(p);save()}))return -1;
  return added.length
 }
 function mark(id,have){const fresh=have&&!prefs.dates23?.[id];Studio.mark(id,have);if(fresh)setTimeout(()=>{if(progress().owned.includes(id))Evolution.celebrate(id)},200);
  if(!have||prefs.stages?.[id]!=='Disponível para troca')delete prefs.stages?.[id];
  log(id,have?'Cópias salvas':'Removida do inventário');
  if(have&&prefs.vibration)Flow.buzz()
 }
 function decorate(n,id){
  const tag=prefs.stages?.[id];
  if(tag)n.append(el('b',tag==='Em trânsito'?'A caminho':tag==='Comprada'?'Comprada':'Troca','trackLabel'))
 }
 const url=(view,id)=>'binder.html?view='+view+(id?'&id='+encodeURIComponent(id):'');
 function menu(){
  const d=sheet('Minha coleção');d.append(action('Meu painel',Evolution.hub),action('Listas inteligentes',Flow.lists));
  Next32.menu(d);d.append(action('Últimas aquisições',Museum.recent),action('Conquistas por Pokémon',Museum.medals));if(prefs.favorite)d.append(action('★  '+prefs.favorite,()=>location.href='meus-albuns.html#favorite'));
  for(const [v,t] of [['inventory','Todas as adquiridas'],['orders','Compras e entregas'],['trade','Central de trocas'],['display','Modo exposição']])d.append(action(t,()=>location.href=url(v)));
  d.append(action('Histórico',()=>{
    const h=sheet('Atividade recente');
    for(const r of prefs.history||[]){
     const c=family.get(r.id)||(typeof catalogueCard==='function'&&catalogueCard(r.id));
     h.append(action((r.label||(c?c.name+' '+c.number:r.id))+' · '+r.text+' · '+new Date(r.time).toLocaleDateString('pt-BR'),()=>location.href=url('card',r.id)))
    }
    if(!prefs.history?.length)h.append(el('p','Suas próximas alterações aparecerão aqui.'))
  }),action('Configurações',Studio.settings),action('Linha do tempo',Studio.timeline),action('Backup e catálogo',()=>location.href='meus-albuns.html#backup'))
 }
 const palette=[["Lavanda", "#6042ac", "#c0b4ff", "Lilac"], ["Jade", "#006b60", "#91efca", "StackJade"], ["Cobre", "#964622", "#ffb083", "StackCopper"], ["Gelo", "#256580", "#addbff", "StackIce"], ["Prisma", "#4455bb", "#a4adff", "StackPrism"], ["Lilás", "#6841ae", "#da9fff", "StackViolet"], ["Rosa", "#a12c61", "#ffabd1", "StackRose"], ["Oceano", "#245aa1", "#72baff", "StackOcean"], ["Floresta", "#116655", "#99df94", "StackForest"], ["Mel", "#895412", "#fbd183", "StackHoney"]];
 function selectedTone(){
   const old={'#b9afff':'Cobre','#91efca':'Jade','#c3bcff':'Lavanda','#addbff':'Gelo'};
   return palette.find(c=>c[1]===prefs.color?.[0])||palette.find(c=>c[0]===old[prefs.tone6])||palette[0]
 }
 function brand(){
   const [,light,dark]=selectedTone();
   const svg=icons31[0][2].replace(/#dcc4ff|#bd9af8/gi,dark).replace(/#b08af8/gi,light);
   return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 }
 function paint(){
   const root=document.documentElement;
   if(document.body?.dataset.skin==='4')root.classList.add('dark');
   root.dataset.type31=prefs.type31||'prisma';
   root.style.setProperty('--fade',String((prefs.fade??65)/100));
   root.classList.toggle('cleanGrid',!!prefs.clean);
   const [label,light,dark]=selectedTone();
   root.dataset.tone=label;root.toggleAttribute('data-custom35',true);
   root.style.setProperty('--dayAccent',light);root.style.setProperty('--nightAccent',dark);
   document.querySelectorAll('.avatar6 img').forEach(img=>img.src=brand());
   document.querySelectorAll('.tones73 button').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.tone===label))
 }
 function syncLauncher(key){
   const host=window.AndroidAlbum;
   if(host?.changeIcon && host.currentIcon?.()!==key)host.changeIcon(key)
 }
 function tones(d){
   const row=el('div',undefined,'tones73');
   for(const [label,light,dark,key] of palette){
     const btn=action(label,()=>{
       prefs.color=[light,dark];delete prefs.tone6;save();paint();
       if(prefs.matchIcon73!==false)syncLauncher(key)
     });
     btn.dataset.tone=label;btn.style.setProperty('--sample',dark);
     btn.setAttribute('aria-pressed',label===selectedTone()[0]);row.append(btn)
   }
   d.append(row);
   if(window.AndroidAlbum?.changeIcon){
     const label=el('label','Combinar ícone do Android com a cor','match73'),box=el('input');
     box.type='checkbox';box.checked=prefs.matchIcon73!==false;
     box.onchange=()=>{prefs.matchIcon73=box.checked;save();if(box.checked)syncLauncher(selectedTone()[3])};
     label.prepend(box);d.append(label)
   }
 }
 function fonts(){
   const d=sheet('Tipografia');
   const row=el('div',undefined,'type31');
   for(const [k,name] of [['prisma','Prisma'],['modern','Clássica'],['rounded','Nunito'],['system','Fonte do Android']]){
     const b=action('',()=>{prefs.type31=k;save();paint();update()});
     b.dataset.font=k;
     const label=el('strong',name),sample=el('small',({prisma:'Plus Jakarta Sans · Inter · Space Grotesk',modern:'Manrope · Inter',rounded:'Nunito',system:'Padrão do aparelho'})[k]);
     b.append(label,sample,el('span','128 de 411    ·    31,1%    ·    R$ 72,90','sample37'));row.append(b)
   }
   function update(){for(const b of row.children)b.setAttribute('aria-pressed',b.dataset.font===(prefs.type31||'prisma'))}
   update();d.append(row,action('Concluir',()=>d.close(),'primary30'))
 }
 function icons(){
   const d=sheet('Ícone do aplicativo'),grid=el('div',undefined,'icons31');
   const sync=()=>{const key=window.AndroidAlbum?.currentIcon?.()||'Lilac';for(const b of grid.children)b.setAttribute('aria-pressed',b.dataset.key===key)};
   window.syncIcon31=sync;
   d.addEventListener('close',()=>{if(window.syncIcon31===sync)delete window.syncIcon31},{once:true});
   for(const [key,title,svg] of icons31){
    const b=action('',()=>{prefs.matchIcon73=false;save();document.querySelectorAll('.match73 input').forEach(box=>box.checked=false);syncLauncher(key)});
    b.dataset.key=key;b.innerHTML=svg;b.append(el('span',title));grid.append(b)
   }
   const auto=action('Usar a cor do aplicativo',()=>{prefs.matchIcon73=true;save();document.querySelectorAll('.match73 input').forEach(box=>box.checked=true);syncLauncher(selectedTone()[3]);d.close()});
   sync();d.append(auto,el('p','Toque para aplicar o ícone na tela inicial do Android.'),grid)
 }
 function settings(){
  const d=sheet('Personalizar');
  d.append(el('h3','Cor de destaque'));
  tones(d);d.append(el('h3','Intensidade do efeito nas faltantes'));
  const range=el('input');range.type='range';range.max=80;range.value=prefs.fade??65;range.oninput=()=>{prefs.fade=+range.value;paint();save()};d.append(range);
  for(const [k,t] of [['clean','Ocultar símbolos das cartas'],['defaults','Novas cópias em português e NM'],['vibration','Vibrar ao registrar'],['split','Separar versões no fichário']]){
   const label=el('label',t),check=el('input');check.type='checkbox';check.checked=!!prefs[k];check.onchange=()=>{prefs[k]=check.checked;save();paint();window.refreshLayout?.()};label.append(check);d.append(label)
  }
  d.append(el('h3','Pokémon favorito'));
  const star=el('input');star.placeholder='Nome para acesso rápido';star.value=prefs.favorite||'';star.maxLength=45;star.oninput=()=>{prefs.favorite=star.value.trim();save()};d.append(star);
  if(window.AndroidAlbum?.changeIcon)d.append(action('Ícone do aplicativo',icons));
  d.append(action('Tela inicial',Poke.settings))
 }
 migrate();paint();
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 return {brand,tones,acquireMany,commit,family,key,read,put,prefs,progress,saveMain,homeFrom,save,mark,log,el,action,sheet,stage,decorate,url,menu,paint,settings,icons,fonts}
})();
