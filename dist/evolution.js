/* Pokeapp 3.8 — funções compartilhadas nas três entradas */
const Evolution=(()=>{
 const {prefs:p,el,action:b,sheet,save,progress}=Hub,$=id=>document.getElementById(id);
 const note=t=>el('p',t,'note32'),line=(...nodes)=>{const row=el('div','','line38');row.append(...nodes);return row};
 function cents(raw,zero=false){
  const s=String(raw).trim().replace(/^R\$\s*/i,'');
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(s)&&!/^\d+\.\d{1,2}$/.test(s))return null;
  const v=Math.round(Number(/\.\d{1,2}$/.test(s)?s:s.replaceAll('.','').replace(',','.'))*100);
  return Number.isSafeInteger(v)&&v>=(zero?0:1)&&v<=999999999?v:null
 }
 function validate(cfg){
  if(cfg.startTab401!=null&&(typeof cfg.startTab401!=='object'||Array.isArray(cfg.startTab401)||Object.values(cfg.startTab401).some(v=>![0,1,2].includes(v))))throw Error('Aba de álbum inválida');
  for(const c of Object.values(cfg.prism40||{}))if(!c||typeof c!=="object"||(c.color!=null&&(!Number.isInteger(c.color)||c.color<0||c.color>5))||(c.ids!=null&&(!Array.isArray(c.ids)||c.ids.length>2||!c.ids.every(Number.isInteger))))throw Error("Aparência de álbum inválida");
  for(const k of ['folders38','targets38','goal38','scenery38']){
   if(cfg[k]!=null&&(typeof cfg[k]!=='object'||Array.isArray(cfg[k])))throw Error('Preferência inválida')
  }
  if(cfg.favs38&&(!Array.isArray(cfg.favs38)||cfg.favs38.some(k=>typeof k!=='string')))throw Error('Favoritas inválidas');
  if(Object.values(cfg.targets38||{}).some(a=>!Array.isArray(a)||a.some(x=>!Editions.types.includes(x))))throw Error('Metas inválidas');
  if(Object.values(cfg.folders38||{}).some(s=>typeof s!=='string'||s.length>42))throw Error('Pasta inválida');
  if(cfg.auto36!=null&&![0,6,24,168].includes(cfg.auto36))throw Error('Intervalo inválido')
 }
 function theme(){
  const root=document.documentElement;
  const on=!!p.amoled38&&root.classList.contains('dark');
  root.classList.toggle('oled38',on);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',on?'#000000':root.classList.contains('dark')?'#0c0d12':'#f6f7fa');
  window.AndroidAlbum?.oledMode?.(on)
 }
 const paths={
  leaf:'M20 4C6 3 2 10 6 18C14 22 21 16 20 4ZM4 21L15 10',
  fire:'M12 2C15 10 20 9 19 15A7 7 0 1 1 5 14Q5 11 9 7L10 12Q13 9 12 2Z',
  water:'M12 2Q5 11 5 15A7 7 0 1 0 19 15Q19 11 12 2ZM9 15Q9 18 12 18',
  bolt:'M14 2L4 14H11L10 22L20 10H13Z',
  moon:'M19 17A9 9 0 0 1 9 4A9 9 0 1 0 19 17Z',
  star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
  ball:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12h6m8 0h6M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  cards:'M7 5V2H21V19H18M3 6H17V22H3ZM3 14H7M13 14H17M7 14A3 3 0 1 0 13 14A3 3 0 1 0 7 14',
  gem:'M2 9L7 3H17L22 9L12 22ZM2 9H22M8 9L12 22L16 9L12 3Z',
  book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21'
 };
 function icon(k){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('ico38');path.setAttribute('d',paths[k]||paths.ball);svg.append(path);return svg
 }
 function energy(t){
  const n=t.toLowerCase(),k=/fogo|fire/.test(n)?'fire':/água|water|gelo/.test(n)?'water':/planta|grama|grass|inseto/.test(n)?'leaf':/elétr|raio|lightning/.test(n)?'bolt':/somb|dark|fantasma/.test(n)?'moon':/fada|fairy|psíq/.test(n)?'gem':'ball';
  const svg=icon(k);svg.dataset.kind=k;return svg
 }
 function tile(label,kind,fn){
  const button=b('',fn,'tile38');button.append(icon(kind),el('span',label));return button
 }
 function hub(){
  const d=sheet('Meu painel');
  const a=Poke.all().find(x=>x.id===Poke.current)||Poke.original();
  d.append(note('Sua coleção'),tile('Artes favoritas','star',favorites),tile('Metas e retrospectiva','gem',recap),tile('Comparar álbuns','cards',compare),tile('Imagens offline','ball',storage),el('h3',a.name),...tools(a,d))
 }
 function tools(a,d){
  return [b('Master Set',()=>master(a)),b('Composição artística',()=>compose(a)),b('Fichário físico',()=>book(a)),b('Pasta e capa',()=>folder(a,d))]
 }
 function folder(a,d){
  if(Next32.lock())return;
  const f=sheet('Pasta e capa'),q=el('input');q.maxLength=42;q.placeholder='Nome da pasta';q.value=p.folders38?.[a.id]||'';
  const type=el('div','','line38');let size=p.size38?.[a.id]||0;
  const paint=()=>type.replaceChildren(...['Automática','Grande','Compacta'].map((t,i)=>{const n=b(t,()=>{size=i;paint()});n.setAttribute('aria-pressed',size===i);return n}));paint();
  f.append(note(a.name),q);
  for(const n of new Set(Object.values(p.folders38||{})))if(n)f.append(b(n,()=>q.value=n));
  f.append(note('Deixe o nome em branco para remover da pasta.'),type,b('Salvar aparência',()=>{
   (p.folders38??={})[a.id]=q.value.trim();(p.size38??={})[a.id]=size;delete p.folder38;save();location.reload()
  },'primary32'))
 }
 function folders(){
  const parent=$('albums');if(!parent)return;
  $('folders38')?.remove();
  const set=new Set(Poke.all().map(a=>p.folders38?.[a.id]).filter(Boolean));
  if(!set.size)return;
  const bar=el('div','','folders38');bar.id='folders38';parent.before(bar);
  if(!set.has(p.folder38))p.folder38='';
  for(const s of ['',...set]){
   const n=b(s||'Todos',()=>{p.folder38=s;save();renderAlbums()});n.setAttribute('aria-pressed',s===p.folder38);bar.append(n)
  }
  for(const n of parent.querySelectorAll('article'))if(p.folder38&&p.folders38?.[n.dataset.albumId]!==p.folder38)n.hidden=true
 }
 function provenance(k){
  const saved=Studio.amounts.get(k),ref=PriceReference.get({id:k}),date=saved?.date||ref?.[2],age=date&&Math.floor((Date.now()-Date.parse(date))/86400000);
  const src=saved?QuoteHistory.sourceLabel(saved):ref?.[2]?'Referência '+(ref[3]||'da Liga')+(ref[1]?' · '+ref[1]:''):ref?.[0]?'Estimativa por comparação':'Sem cotação';
  return [src,date?date.slice(0,10).split('-').reverse().join('/'):'',age>=90?'Revisar preço':''].filter(Boolean).join(' · ')
 }
 function detail(host,panel,k){
  const fav=b('',()=>{if(Next32.lock())return;const f=new Set(p.favs38);if(f.has(k))f.delete(k);else f.add(k);p.favs38=[...f];save();sync()},'fav38');
  const sync=()=>{const on=p.favs38?.includes(k)||false;fav.setAttribute('aria-pressed',on);fav.setAttribute('aria-label',on?'Retirar das favoritas':'Favoritar arte')};
  sync();fav.append(icon('star'));panel.children[1].append(fav);
  const info=panel.querySelector('.meta33');if(info)info.querySelector('summary').textContent='Informações da carta';
  const market=el('details','','market38'),sum=el('summary','Mercado'),value=el('strong',PriceReference.label({id:k},Studio.amounts.get(k)));
  market.append(sum,value,note(provenance(k)));const history=el('div');
  QuoteHistory.render(history,new Map(progress().quoteHistory||[]).get(k),Studio.amounts.get(k));market.append(history);
  panel.append(market,b('Comparar com outra carta',()=>compare6(k)));
  const own=new Map(progress().details).get(k);
  if(own){
   const data=el('details','','copies38');data.append(el('summary','Minhas cópias · '+own.quantity));
   for(const r of Editions.rows(own))data.append(note([r.qty+'×',r.type,r.language,r.condition].filter(Boolean).join(' · ')));
   panel.insertBefore(data,info||market)
  }
 }
 function list(parent,keys,caption=()=>'',fn=k=>location.href=Hub.url('card',k)){
  const out=el('div','','list38'),more=b('Mostrar mais',draw);parent.append(out);let index=0;
  function draw(){more.remove();
   for(const k of keys.slice(index,index+24)){
    const c=catalogueCard(k);if(!c)continue;
    const n=b('',()=>fn(k)),img=new Image(),label=el('span');img.alt='';
    label.append(el('strong',c.name+' · '+c.number),el('small',caption(k)||c.collection));n.append(img,label);out.append(n);Poke.thumb(img,k)
   }
   index+=24;if(index<keys.length)out.append(more)
  }
  draw()
 }
 async function favorites(){
  await Poke.catalog();const d=sheet('Artes favoritas'),keys=(p.favs38||[]).filter(catalogContains);
  d.append(note(keys.length?'Suas escolhas, independentemente dos desejos.':'Toque na estrela da ficha para guardar uma arte aqui.'));
  if(keys.length)d.append(b('Ver no Museu',()=>Next32.gallery(keys)));list(d,keys)
 }
 async function compare(){
  await Poke.catalog();const d=sheet('Comparar álbuns'),all=Poke.all(),out=el('div'),select=[0,Math.min(1,all.length-1)];
  if(all.length<2)return d.append(note('Crie outro álbum para comparar com o de Eevee.'));
  function draw(i=0){
   const [a,c]=select.map(n=>new Set(all[n].cards));
   const vals=[[...a].filter(k=>c.has(k)),[...a].filter(k=>!c.has(k)),[...c].filter(k=>!a.has(k))];
   out.replaceChildren(line(...['Em comum','Só A','Só B'].map((t,j)=>{const n=b(t+' · '+vals[j].length,()=>draw(j));n.setAttribute('aria-pressed',i===j);return n})));
   list(out,vals[i])
  }
  for(const i of [0,1]){
   const name=()=>['A','B'][i]+' · '+all[select[i]].name,n=b(name(),()=>{const dlg=sheet('Escolher álbum');all.forEach((a,j)=>{if(j!==select[1-i])dlg.append(b(a.name,()=>{select[i]=j;n.textContent=name();dlg.close();draw()}))})});d.append(n)
  }
  d.append(out);draw()
 }
 async function recap(){
  await Poke.catalog();const d=sheet('Metas e retrospectiva'),out=el('div'),now=new Date(),owned=progress().owned;
  let month=now.getMonth(),year=now.getFullYear(),annual=false;
  function draw(){
   const key=year+(annual?'':'-'+String(month+1).padStart(2,'0')),items=owned.filter(k=>p.dates23?.[k]?.startsWith(key));
   const prev=delta=>{const dt=new Date(year+(annual?delta:0),month+(annual?0:delta),1);month=dt.getMonth();year=dt.getFullYear();draw()};
   const title=annual?String(year):new Date(year,month,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
   out.replaceChildren(line(b('‹',()=>prev(-1)),b(title,()=>{annual=!annual;draw()}),b('›',()=>prev(1))),el('h2',items.length+' cartas únicas'),note('Toque no período para alternar mês e ano. Inclui as cartas atuais com data de aquisição registrada.'));
   if(!annual){
    const q=el('input');q.type='number';q.min=0;q.max=50000;q.placeholder='Meta de cartas';q.value=p.goal38?.[key]||'';q.setAttribute('aria-label','Meta do mês');
    out.append(line(q,b('Salvar meta',()=>{if(Next32.lock())return;if(!q.checkValidity())return Flow.notify('Use um número inteiro de 0 a 50.000.');(p.goal38??={})[key]=+q.value;save();draw()})));
    const goal=p.goal38?.[key];if(goal){const bar=el('progress');bar.max=goal;bar.value=items.length;out.append(bar,note(items.length+' de '+goal+(items.length>=goal?' · Meta alcançada':'')))}
   }
   const sets=new Map();for(const k of items){const c=catalogueCard(k)?.collection;if(c)sets.set(c,1+(sets.get(c)||0))}
   for(const [t,n] of [...sets].sort((a,b)=>b[1]-a[1]).slice(0,3))out.append(note(t+' · '+n));
   list(out,items)
  }
  d.append(out);draw()
 }
 const labels={normal:'Normal',holo:'Holo',reverse:'Reverse Holo',metal:'Especial',lenticular:'Especial',firstEdition:'1ª edição',wPromo:'Promo W',pokeBall:'Poké Bola',masterBall:'Master Bola'};
 function goals(k){return p.targets38?.[k]||[...new Set((catalogRows.get(k)?.[14]||[]).map(t=>labels[t]).filter(Boolean))]}
 async function master(a){
  await Poke.catalog();const d=sheet('Master Set'),out=el('div'),q=el('input');q.type='search';q.placeholder='Nome ou número';q.setAttribute('aria-label','Buscar por nome ou número');let mode=0;
  const m=new Map(progress().details),names=['Todas','Faltam','A conferir'];
  function draw(){
   let total=0,done=0,unknown=0;const missing=new Map(),keys=[];
   for(const k of a.cards){
    const targets=goals(k),own=new Set(m.has(k)?Editions.rows(m.get(k)).map(r=>r.type):[]),left=targets.filter(t=>!own.has(t));
    if(!targets.length)unknown++;total+=targets.length;done+=targets.length-left.length;missing.set(k,targets.length?left.length?'Falta · '+left.join(', '):'Completa':'Definir acabamentos');
    if(mode===1&&!left.length||mode===2&&targets.length)continue;
    if(q.value){const c=catalogueCard(k);if(!compact(c.name+' '+c.number).includes(compact(q.value)))continue}keys.push(k)
   }
   out.replaceChildren(el('h2',done+' de '+total+' acabamentos'),note(unknown+(unknown===1?' carta':' cartas')+' a conferir. O catálogo pode estar incompleto. Toque na carta para ajustar as metas da edição em todos os álbuns.'),line(...names.map((v,i)=>{const n=b(v,()=>{mode=i;draw()});n.setAttribute('aria-pressed',mode===i);return n})));
   list(out,keys,k=>missing.get(k),k=>{
    const c=catalogueCard(k),f=sheet(c.name+' · '+c.number),values=new Set(goals(k));
    f.append(note('Conte uma vez cada acabamento, independentemente do idioma e da quantidade de cópias.'));
    for(const t of Editions.types.slice(1)){
     const n=b(t,()=>{if(values.has(t))values.delete(t);else values.add(t);n.setAttribute('aria-pressed',values.has(t))});n.setAttribute('aria-pressed',values.has(t));f.append(n)
    }
    f.append(b('Salvar metas',()=>{if(Next32.lock())return;(p.targets38??={})[k]=[...values];save();f.close();draw()}),b('Usar catálogo',()=>{if(Next32.lock())return;delete p.targets38?.[k];save();f.close();draw()}),b('Abrir ficha',()=>location.href=Hub.url('card',k)))
   })
  }
  d.append(q,out);q.oninput=draw;draw()
 }
 function slots(a){
  const saved=p.positions?.[a.id]||{},left=new Set(a.cards),order=[];
  for(const k of saved.order||[])if(k===null||left.delete(k))order.push(k);
  return order.concat([...left])
 }
 function persist(a,arr,format){
  const pos=(p.positions??={})[a.id]??={};
  pos.old23=slots(a);pos.order=arr.slice();pos.page=1;
  if(format)pos.layout=format;
  pos.status='all';pos.values={};pos.stream30=false;p.split=false;save()
 }
 async function book(a){
  await Poke.catalog();const d=sheet('Fichário físico'),arr=slots(a),hint=note(''),title=b('',jump),sides=el('div','','leaves38');
  const have=new Set(progress().owned),pref=p.positions?.[a.id]||{},formats=AlbumUI.formats;
  let format=pref.layout||'5x4',selected=-1,spread=innerWidth>=620,page=0,dirty=false,dragging=null;
  const count=()=>AlbumUI.count(format),step=()=>spread?2:1,max=()=>Math.ceil(arr.length/count());
  d.classList.add('book38');d.querySelector('.hubHead button').onclick=close;
  async function close(){if(!dirty||await AlbumUI.ask('Descartar mudanças?','As posições salvas serão mantidas.','Descartar'))d.close()}
  d.addEventListener('cancel',e=>{e.preventDefault();close()});
  function jump(){
   const f=sheet('Ir para a página'),q=el('input');q.type='number';q.min=1;q.max=max();q.value=page+1;
   f.append(note('Página de 1 a '+max()),q,b('Ir',()=>{if(!q.value||!q.checkValidity())return;page=Math.floor((+q.value-1)/step())*step();f.close();draw()}))
  }
  const prev=b('‹',()=>turn(-1)),next=b('›',()=>turn(1)),toggle=b('',()=>{spread=!spread;page-=page%step();draw()}),size=b('',()=>{
   const f=sheet('Bolsos por página');for(const formatKey of formats)f.append(b(formatKey.replace('x',' × '),()=>{format=formatKey;page=0;dirty=true;f.close();draw()}))
  });
  prev.setAttribute('aria-label','Página anterior');next.setAttribute('aria-label','Página seguinte');
  function turn(delta){page+=delta*step();draw()}
  function move(to){
   if(selected<0){selected=to;draw();return}
   if(selected!==to){while(arr.length<=Math.max(to,selected))arr.push(null);[arr[to],arr[selected]]=[arr[selected],arr[to]];dirty=true}
   selected=-1;draw()
  }
  function draw(){
   page=Math.max(0,Math.min(page,Math.floor((max()-1)/step())*step()));
   title.textContent=(page+1)+(spread&&page+1<max()?'–'+(page+2):'')+' de '+max();prev.disabled=!page;next.disabled=page+step()>=max();
   size.textContent=format.replace('x',' × ');toggle.textContent=spread?'Uma página':'Duas páginas';
   hint.textContent=selected<0?'Arraste ou toque em dois bolsos para trocar as cartas. Você pode virar a página com um bolso selecionado.':'Posição '+(selected+1)+' selecionada · escolha o destino.';
   sides.replaceChildren();sides.classList.toggle('spread38',spread);
   for(let j=page;j<Math.min(page+step(),max());j++){
    const leaf=el('section','','leaf38'),grid=el('div','','pockets38');
    grid.style.gridTemplateColumns='repeat('+format[0]+', minmax(0,1fr))';
    const mark=pref.marks?.[j*count()]?.title;leaf.append(el('small','Página '+(j+1)+(typeof mark==='string'?' · '+mark:'')),grid);sides.append(leaf);
    for(let l=0;l<count();l++){
     const i=j*count()+l,k=arr[i],card=k&&catalogueCard(k),slot=b('',()=>move(i),'pocket38');
     slot.dataset.pos=i;slot.setAttribute('aria-pressed',selected===i);slot.setAttribute('aria-label',(i+1)+' · '+(card?card.name+' '+card.number:'Livre'));
     grid.append(slot);
     if(card){const im=new Image();im.alt=card.name;im.draggable=false;slot.append(im);slot.classList.toggle('dim38',!have.has(k));Poke.thumb(im,k)}
     else slot.textContent=i+1;
     slot.onpointerdown=e=>{if(!e.isPrimary)return;dragging={i,x:e.clientX,y:e.clientY};slot.setPointerCapture(e.pointerId)};
     slot.onpointermove=e=>{if(!dragging||Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)<10)return;
      dragging.moved=true;slot.classList.add('held38');slot.style.transform='translate('+(e.clientX-dragging.x)+'px,'+(e.clientY-dragging.y)+'px)'};
     slot.onpointercancel=()=>{dragging=null;draw()};
     slot.onpointerup=e=>{const drag=dragging;dragging=null;if(!drag?.moved)return;
      const target=document.elementFromPoint(e.clientX,e.clientY);selected=i;const dest=target?.closest('.pocket38');
      if(dest)move(+dest.dataset.pos);else if(target===prev&&!prev.disabled)turn(-1);else if(target===next&&!next.disabled)turn(1);else draw()}
    }
   }
  }
  const add=b('Reservar página',()=>{const end=max()*count();while(arr.length<end+count())arr.push(null);page=max()-1;page-=page%step();dirty=true;draw()});
  const commit=b('Salvar posições',async()=>{
   if(Next32.lock()||!await AlbumUI.ask('Atualizar fichário?',a.name+' · '+max()+' páginas. A ordem digital e a grade serão atualizadas. A localização cadastrada das cartas físicas permanece igual.','Salvar'))return;
   persist(a,arr,format);location.reload()
  },'primary32');
  d.append(line(size,toggle),line(prev,title,next),sides,hint,line(add,commit));draw()
 }
 function color(im){
  const cv=el('canvas');cv.width=12;cv.height=8;const ctx=cv.getContext('2d');ctx.drawImage(im,im.naturalWidth*.13,im.naturalHeight*.15,im.naturalWidth*.74,im.naturalHeight*.28,0,0,12,8);
  const data=ctx.getImageData(0,0,12,8).data,vec=[],bins=Array(12).fill(0);let light=0;
  for(let j=0;j<data.length;j+=4){
   const [r,g,b]=data.slice(j,j+3),dif=Math.max(r,g,b)-Math.min(r,g,b);
   light+=(r+2*g+b)/4;
   bins[Math.round((Math.atan2(1.732*(g-b),2*r-g-b)*180/Math.PI+360)/30)%12]+=dif;
   if(j%16===0)vec.push(r,g,b)
  }
  const h=bins.indexOf(Math.max(...bins));return {vec,h,light:light/96,group:Math.max(...bins)<320?'Neutro':['Vermelho','Laranja','Amarelo','Verde','Verde','Turquesa','Ciano','Azul','Azul','Violeta','Rosa','Rosa'][h]}
 }
 async function compose(a){
  await Poke.catalog();const d=sheet('Composição artística'),out=el('section'),msg=note(''),index=new Map(),keys=a.cards.slice(),original=slots(a),per=AlbumUI.count(p.positions?.[a.id]?.layout||'3x4');
  const found=new Map(),each=key=>found.get(key)||{h:13,light:500,group:'Sem leitura'},names=['Cor','Ilustrador','Família','Cenas semelhantes','Noturnas','Contraste'];
  let mode=1,filter='',page=0,busy=false,layout=original;
  keys.forEach((k,i)=>index.set(k,i));
  const run=b('Analisar imagens',async()=>{
   if(busy)return;busy=true;run.disabled=true;
   const queue=keys.filter(k=>!found.has(k)).values();let n=found.size;
   await Promise.all([1,2,3].map(async()=>{for(const k of queue){
    if(!d.open||!busy)return;const im=new Image();
    try{if(await setCatalogImage(im,catalogueCard(k)))found.set(k,color(im))}catch{}
    msg.textContent='Analisando '+(++n)+' de '+keys.length
   }}));
   busy=false;run.disabled=false;mode=0;page=0;draw()
  });
  const cancel=b('Parar',()=>busy=false),tabs=el('div','','folders38'),palette=el('div','','folders38');
  function draw(){
   const order=keys.slice(),num=k=>catalogRows.get(k)?.[7]?.[0]||0,by=k=>catalogData.species[num(k)]?.[1]||num(k);
   if(mode===1)order.sort((x,y)=>(Atelier.credit(x)||'￿').localeCompare(Atelier.credit(y)||'￿','pt-BR'));
   else if(mode===2)order.sort((x,y)=>String(by(x)).localeCompare(String(by(y)))||num(x)-num(y));
   else if(mode===4)order.sort((x,y)=>each(x).light-each(y).light);
   else if(mode===3){
    const distance=(a,c)=>a.reduce((s,v,i)=>s+(v-c[i])**2,0);
    const anchor=found.get(order.find(k=>found.has(k)))?.vec;
    if(anchor){const dist=new Map(order.map(k=>[k,found.has(k)?distance(anchor,found.get(k).vec):Infinity]));order.sort((x,y)=>dist.get(x)-dist.get(y))}
   }else order.sort((x,y)=>{
    const rank=k=>mode===5?(each(k).h%6)*2+Math.floor(each(k).h/6):each(k).h;
    return rank(x)-rank(y)||each(x).light-each(y).light
   });
   let i=0;layout=original.map(k=>k?order[i++]:null);
   tabs.replaceChildren(...names.map((t,i)=>{const n=b(t,()=>{mode=i;page=0;filter='';draw()});n.disabled=![1,2].includes(i)&&!found.size;n.setAttribute('aria-pressed',mode===i);return n}));
   palette.replaceChildren();if(found.size)for(const t of new Set(['',...Array.from(found.values(),x=>x.group)])){
    const n=b(t||'Todas as cores',()=>{filter=t;page=0;draw()});n.setAttribute('aria-pressed',t===filter);palette.append(n)
   }
   const visible=filter?order.filter(k=>each(k).group===filter):layout;
   const max=Math.ceil(visible.length/per);page=Math.min(page,Math.max(0,max-1));
   const grid=el('div','','artGrid38');grid.style.gridTemplateColumns='repeat('+(p.positions?.[a.id]?.layout||'3x4')[0]+',minmax(0,1fr))';
   const apply=b('Aplicar ao fichário',async()=>{
    if(Next32.lock()||busy||filter||!await AlbumUI.ask('Aplicar composição?',names[mode]+' · '+a.name+'. Mantém todos os espaços reservados e altera a ordem digital.','Aplicar'))return;
    persist(a,layout);location.reload()
   },'primary32');apply.disabled=!!filter||busy;
   const l=b('‹',()=>{page--;draw()}),r=b('›',()=>{page++;draw()});l.disabled=!page;r.disabled=page+1>=max;
   msg.textContent=(found.size?found.size+' de '+keys.length+' imagens lidas. ':'')+['Cor predominante','Créditos conhecidos primeiro','Família e número na Pokédex','Semelhança de cores e posições com a primeira arte legível','Escuras primeiro · aproximação por luminosidade','Cores opostas no círculo cromático'][mode];
   out.replaceChildren(line(l,el('strong',(page+1)+' / '+max),r),grid,filter?note('Retire o filtro para aplicar a composição completa.'):apply);
   for(const k of visible.slice(page*per,(page+1)*per)){const box=el('div');grid.append(box);if(k){const im=new Image();box.append(im);Poke.thumb(im,k)}}
  }
  d.append(note('Prévia sem alterações. A análise usa as ilustrações e pode baixar fotos. Agrupamentos por aparência são sugestões.'),line(run,cancel),tabs,palette,msg,out);draw()
 }
 async function storage(){
  await Poke.catalog();const d=sheet('Imagens offline'),status=note(''),results=el('div'),native=window.AndroidAlbum;
  async function measure(){
   if(native?.imageUsage){const [n,bytes]=native.imageUsage().split(',');status.textContent=n+' arquivos · '+(+bytes/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MB'}
   else{const cache=await catalogImageCache();status.textContent=cache?(await cache.keys()).length+' arquivos locais':'Medição disponível no aplicativo Android'}
  }
  let working=false;
  const scan=b('Verificar imagens e recuperar',async()=>{
   if(working)return;working=true;scan.disabled=true;
   const todo=[...new Set([...Poke.all().flatMap(a=>a.cards),...progress().owned,...progress().wanted,...Atelier.failed])].filter(catalogContains);
   const queue=todo.values(),bad=[];let n=0;
   await Promise.all([1,2,3].map(async()=>{for(const k of queue){
    if(!working||!d.open)break;const c=catalogueCard(k);
    if(!c?.image||!await setCatalogImage(new Image(),c,true,true))bad.push(k);
    results.textContent=(++n)+' de '+todo.length
   }}));
   working=false;scan.disabled=false;results.replaceChildren(note(n+' verificadas · '+bad.length+' indisponíveis'));list(results,bad);measure()
  });
  d.append(status,note('Verifica seus álbuns, inventário e desejos. Pode consumir dados móveis. As imagens incluídas no APK ficam preservadas.'),scan,b('Parar verificação',()=>working=false),b('Limpar fotos baixadas',async()=>{
   if(working||!await AlbumUI.ask('Limpar fotos baixadas?','Você precisará de internet para baixar novamente. Inventário e dados das cartas serão mantidos.','Limpar',true))return;
   if(native?.clearImages)native.clearImages();else if(!native&&window.caches)await caches.delete('pokemon-personal-images-v1');await measure()
  }),results);measure()
 }
 function celebrate(k){
  const own=new Set(progress().owned),a=Poke.all().find(a=>a.cards.includes(k)&&a.cards.every(x=>own.has(x)));
  if(!a)return;
  const n=el('div','✦  '+a.name+' · Álbum completo!','complete38');n.setAttribute('role','status');
  (document.querySelector('dialog[open]')||document.body).append(n);setTimeout(()=>n.remove(),3100)
 }
 document.addEventListener('DOMContentLoaded',()=>{
  theme();new MutationObserver(()=>{if(document.documentElement.classList.contains('oled38')!==!!(p.amoled38&&document.documentElement.classList.contains('dark')))theme()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  if($('shelfHome')){
   const n=tile('Meu painel','ball',hub);n.classList.add('hub38');$('albums').before(n);folders()
  }
 });
 return {goals,validate,cents,hub,folders,energy,icon,detail,theme,storage,tools,master,book,compose,recap,compare,favorites,celebrate,provenance}
})();
