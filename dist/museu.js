const Museum=(()=>{
 const {prefs:p,action:b,save,el,sheet}=Hub;
 const note=t=>el('p',t,'note32');
 const motion=()=>!p.still36&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function group(box){
  const sections=[['Coleção',/Master Set|Museu|compra|Metas|Descobertas|Artes semelhantes/],['Organização',/inicial|início|topo|Desafixar|Planejar|Fichário físico|Composição|fichário em PDF/],['Aparência',/Tema|capa|Estilo|Créditos/],['Gerenciamento',/.*/]];
  const items=[...box.children].filter(n=>n.tagName==='BUTTON');
  for(const [name,re] of sections){
   const buttons=items.filter(n=>sections.find(x=>x[1].test(n.textContent))[0]===name);
   if(buttons.length)box.append(el('h3',name,'section36'),...buttons)
  }
 }
 function album(a){const have=new Set(Hub.progress().owned);return Next32.gallery(a.cards.filter(k=>have.has(k)))}
 function apply(){
  document.documentElement.classList.toggle('still36',!!p.still36);
  for(const nav of document.querySelectorAll('nav:not(.page-navigation)')){
   if(nav.children.length===5)[...nav.children].forEach((n,i)=>n.style.order=order().indexOf(i))
  }
 }
 const names=['Início','Biblioteca','Buscar','Desejos','Progresso'];
 function order(){const v=p.nav36;return Array.isArray(v)&&v.length===5&&names.every((_,i)=>v.includes(i))?[...v]:[0,1,2,3,4]}
 function settings(){
  const d=sheet('Navegação e movimento'),box=el('div'),v=order();
  const toggle=b('',()=>{p.still36=!p.still36;sync()});
  d.append(toggle,el('h3','Barra inferior'),note('Use as setas para mudar a ordem das abas.'),box,b('Ordem original',()=>{v.sort();sync()}));
  function sync(){
   toggle.textContent=p.still36?'Movimento reduzido':'Movimento normal';
   box.replaceChildren();p.nav36=v;save();apply();
   v.forEach((n,i)=>{
    const row=el('div','','nav36');row.append(el('strong',names[n]));
    for(const j of [-1,1]){
     const arrow=b(j<0?'↑':'↓',()=>{[v[i+j],v[i]]=[v[i],v[i+j]];sync()});
     arrow.disabled=v[i+j]===undefined;arrow.setAttribute('aria-label',names[n]+(j<0?' antes':' depois'));row.append(arrow)
    }box.append(row)
   })
  }sync()
 }
 document.addEventListener('DOMContentLoaded',apply);
 function frequency(d){
  const box=el('div'),opt=[[6,'6 horas'],[24,'Diária'],[168,'Semanal'],[0,'Desativada']];
  box.append(note('Intervalo mínimo entre cópias enquanto você usa o app.'));
  for(const [v,t] of opt){
   const btn=b(t,()=>{p.auto36=v;save();sync();schedule(Studio.snapshot)});
   btn.dataset.hours=v;box.append(btn)
  }
  function sync(){for(const btn of box.querySelectorAll('button'))btn.setAttribute('aria-pressed',+btn.dataset.hours===(p.auto36??24))}
  box.className='freq36';sync();return box
 }
 let started=false,busy=false;
 function schedule(snapshot){
  async function run(){
   const hours=p.auto36??24;
   if(document.hidden||!hours||busy||Date.now()-Number(localStorage.lastAuto23||0)<hours*3600000)return;
   busy=true;try{await snapshot('diário')}catch{Flow.notify('Cópia local indisponível. Exporte um backup.')}finally{busy=false}
  }
  if(!started){started=true;document.addEventListener('visibilitychange',run);setInterval(run,300000)}
  run()
 }
 function exhibit(d,stage,keys){
  const old=window.cardTilt,details=new Map(Hub.progress().details);
  let foil=false;
  function tilt(x,y){
   if(!foil)return;
   const pct=n=>Math.min(100,Math.max(0,50+100*n))+'%';
   stage.style.setProperty('--x36',pct(x));stage.style.setProperty('--y36',pct(y))
  }
  stage.onpointermove=e=>{const r=stage.getBoundingClientRect();tilt((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)};
  window.cardTilt=tilt;
  d.addEventListener('close',()=>{
   window.cardTilt=old;window.AndroidAlbum?.foilMode?.(!!document.querySelector('#detail:not([hidden]):not(dialog) .shiny,dialog#detail[open] .shiny'))
  });
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')d.querySelector('.line32')[e.key==='ArrowRight'?'lastElementChild':'firstElementChild'].click()});
  return (k,im)=>{
   foil=motion()&&localStorage.shine!=='off'&&!!details.get(k)&&Editions.rows(details.get(k)).some(r=>Editions.types.indexOf(r.type)>1);
   stage.dataset.finish=details.get(k)?Editions.rows(details.get(k)).find(r=>Editions.types.indexOf(r.type)>1)?.type||'':'';stage.classList.toggle('foil36',foil);window.AndroidAlbum?.foilMode?.(foil);tilt(0,0);
   d.style.setProperty('--glow36','#394674');
   function paint(){
    if(im.parentElement!==stage)return;
    const c=el('canvas');c.width=c.height=1;
    try{
     const g=c.getContext('2d');g.drawImage(im,0,0,1,1);
     const rgb=[...g.getImageData(0,0,1,1).data].slice(0,3);
     d.style.setProperty('--glow36','rgb('+rgb.map(n=>Math.round(n*.55)).join(',')+')');
    }catch{}
    stage.style.setProperty('--ratio36',im.naturalWidth/im.naturalHeight)
   }
   im.addEventListener('load',paint);if(im.naturalWidth)paint()
  }
 }
 async function recent(){
  await Poke.catalog();const d=sheet('Últimas aquisições'),dates=p.dates23||{},keys=Hub.progress().owned.filter(k=>dates[k]).sort((a,b)=>dates[b].localeCompare(dates[a]));
  if(!keys.length){d.append(note('Registre uma data em Organizar carta para montar sua galeria.'));return}
  d.append(b('Ver no Museu',()=>Next32.gallery(keys)));
  let i=0,prev,grid;
  const more=b('Ver mais',draw);function draw(){
   more.remove();for(const k of keys.slice(i,i+30)){
    const date=dates[k];if(date!==prev){prev=date;grid=el('div','','recent36');d.append(el('h3',date.split('-').reverse().join('/')),grid)}
    const c=catalogueCard(k),btn=b('',()=>location.href=Hub.url('card',k)),im=new Image();grid.append(btn);btn.append(im,el('small',c?.name+' '+c?.number));Poke.thumb(im,k)
   }i+=30;if(i<keys.length)d.append(more)
  }draw()
 }
 async function medals(){
  await Poke.catalog();const d=sheet('Conquistas por Pokémon'),groups=new Map(),own=new Set(Hub.progress().owned);
  const goal=new Set([...Poke.all().flatMap(a=>a.cards),...own]);
  for(const k of goal){
   for(const n of new Set(catalogRows.get(k)?.[7]||[])){
    const v=groups.get(n)||{name:catalogData.species[n][0],total:0,keys:[]};v.total++;if(own.has(k))v.keys.push(k);groups.set(n,v)
   }
  }
  d.append(note('Cartas únicas nos seus álbuns e inventário. Toque em uma conquista para abrir o Museu.'));
  const rows=[...groups.values()].filter(v=>v.keys.length).sort((a,b)=>b.keys.length-a.keys.length);
  if(!rows.length)d.append(note('Sua primeira carta de Pokémon desbloqueia uma conquista.'));
  const q=el('input'),box=el('div');q.placeholder='Buscar Pokémon';q.type='search';d.append(q,box);
  q.oninput=()=>{box.replaceChildren();for(const v of rows.filter(v=>v.name.toLowerCase().includes(q.value.toLowerCase())).slice(0,60)){
   const n=v.keys.length,award=n===v.total?'Completo':n>=25?'Diamante':n>=10?'Ouro':n>=5?'Prata':'Bronze';
   const button=b('',()=>Next32.gallery(v.keys),'medal36');button.append(el('span','✦'),el('strong',v.name),el('small',award+' · '+n+'/'+v.total));box.append(button)
  }if(!box.children.length)box.append(note('Nenhuma conquista encontrada.'))};q.oninput()
 }
 function fingerprint(im){
  const cv=el('canvas');cv.width=cv.height=12;const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,im.naturalWidth*.14,im.naturalHeight*.16,im.naturalWidth*.72,im.naturalHeight*.265,0,0,12,12);
  const pixels=g.getImageData(0,0,12,12).data,values=[];
  let avg=0;
  for(let i=0;i<pixels.length;i+=4){const l=(pixels[i]+pixels[i+1]*2+pixels[i+2])/4;avg+=l;values.push(l)}
  avg/=144;const std=Math.sqrt(values.reduce((s,x)=>s+(x-avg)**2,0)/144);
  return std<10?null:values.map(x=>(x-avg)/std)
 }
 async function similar(a){
  await Poke.catalog();const d=sheet('Artes semelhantes'),msg=note(''),list=el('div');
  const buckets=new Map(),check=new Set(a.cards);
  const name=k=>{const c=catalogueCard(k);return c?.pokemon||c?.name};
  for(const k of check){const id=name(k);if(id)buckets.set(id,[])}
  for(const k of new Set([...check,...Poke.all().flatMap(x=>x.cards),...Hub.progress().owned]))buckets.get(name(k))?.push(k);
  const groups=[...buckets.values()].filter(g=>g.length>1);
  const total=groups.reduce((n,g)=>n+g.length,0);
  const start=b('Analisar '+total+' cartas',async()=>{
   start.remove();let hits=0,i=0,missing=0;
   for(const group of groups){
    const seen=[];
    for(const k of group){
     if(!d.open)return;
     msg.textContent='Analisando '+(++i)+' de '+total;
     const im=new Image(),c=catalogueCard(k);let v;
     try{if(await setCatalogImage(im,c))v=fingerprint(im)}catch{}
     if(!v){missing++;continue}
     for(const [other,w] of seen){
      if(!check.has(k)&&!check.has(other)||catalogueCard(other).collection===c.collection)continue;
      const score=v.reduce((n,x,j)=>n+x*w[j],0)/144;
      if(score<.84)continue;
      const o=catalogueCard(other);hits++;
      list.append(b(c.name+' · '+c.number+' × '+o.number+'\n'+c.collection+' / '+o.collection,()=>Next32.compare([other,k]),'pair36'))
     }
     seen.push([k,v])
    }
   }
   msg.textContent=hits+' pares sugeridos · '+missing+' sem leitura'
  });
  d.append(note('Compara a região central das ilustrações em edições diferentes dos seus álbuns e inventário. Pode baixar imagens. Recortes e artes completas podem divergir. Confira os pares antes de decidir.'),msg,list);
  if(total)d.append(start);else msg.textContent='Nenhuma outra versão para comparar.'
 }
 function variants(k){
  const rows=Editions.rows(new Map(Hub.progress().details).get(k)),d=sheet('Comparar versões'),grid=el('div','','variant36');
  d.append(note('A imagem é a referência da edição. O acabamento e o idioma são os registrados em cada cópia.'),grid);
  for(const r of rows){
   const box=el('section'),im=new Image();grid.append(box);
   box.append(im,el('strong',r.type),el('small',r.language||'Sem idioma'),el('small','Condição · '+(r.condition||'A definir')),el('small',r.qty+' un.'));Poke.thumb(im,k)
  }
  d.append(b('Organizar trocas',()=>{d.close();Studio.manage(k)}))
 }
 return {variants,group,album,settings,frequency,schedule,exhibit,recent,medals,similar,fingerprint}
})();
