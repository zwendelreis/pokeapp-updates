const Editions=(()=>{
 const types=['A definir','Normal','Holo','Reverse Holo','Poké Bola','Master Bola','Especial','1ª edição','Promo W'];
 const langs=['Português','Japonês','Inglês','Espanhol','Francês','Alemão','Italiano','Coreano','Chinês','Indonésio','Tailandês','Outro','Chinês tradicional','Chinês simplificado'];
 const grades=['M','NM','SP','MP','HP','D'];
 const node=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el};
 function valid(rows){
  return Array.isArray(rows)&&rows.length>0&&rows.every(r=>r&&types.includes(r.type)&&Number.isInteger(r.qty)&&r.qty>0&&typeof r.language==='string'&&r.language.length<=200&&typeof r.condition==='string'&&r.condition.length<=40)&&rows.reduce((s,r)=>s+r.qty,0)<=9999;
 }
 function initial(copy={}){
  if(valid(copy.variants))return copy.variants.map(r=>({...r}));
  const language=copy.language||(copy.languages||[]).map(k=>langs[['PT','JA','EN','ES','FR','DE','IT','KO','ZH','ID','TH','other'].indexOf(k)]).filter(Boolean).join(' / ');
  const base={language,condition:copy.condition||''};
  const rows=Object.entries(copy.finishes||{}).map(([type,qty])=>({...base,type,qty}));
  const qty=(copy.quantity||1)-rows.reduce((s,r)=>s+r.qty,0);
  if(qty>0)rows.push({...base,type:types[0],qty});
  return rows;
 }
 function editor(root,copy,preferredLanguage){
  const blank=()=>({qty:1,type:types[0],language:preferredLanguage||(Hub.prefs.defaults?'Português':''),condition:Hub.prefs.defaults?'NM':''});
  const rows=copy?initial(copy):[blank()];
  let active=0;
  const tabs=node('div','vTabs'),body=node('div','vBody'),error=node('p','vError');
  error.setAttribute('role','alert');
  const add=node('button','vAdd','＋ Adicionar outra versão');add.type='button';
  root.replaceChildren(tabs,body,add,error);
  function buttons(){
   tabs.replaceChildren();
   rows.forEach((row,i)=>{
    const b=node('button','',row.qty+'× '+row.type+(rows.length>1?[row.language,row.condition].filter(Boolean).map(v=>' · '+v).join(''):''));
    b.type='button';b.setAttribute('aria-pressed',active===i);
    b.onclick=()=>{active=i;draw()};tabs.append(b);
   });
   tabs.children[active].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function draw(){
   const row=rows[active];body.replaceChildren();error.textContent='';
   const controls=node('div','vCount');
   controls.append(node('b','','Quantidade'));
   const input=node('input','');input.type='number';input.min=1;input.max=9999;input.inputMode='numeric';input.value=row.qty;input.setAttribute('aria-label','Quantidade desta versão');
   input.oninput=()=>{row.qty=Number(input.value);buttons()};
   const step=(n,label)=>{const b=node('button','',label);b.type='button';b.onclick=()=>{input.value=Math.min(9999,Math.max(1,row.qty+n));input.oninput()};return b};
   controls.append(step(-1,'−'),input,step(1,'+'));body.append(controls);
   function group(title,key,options){
    const line=Hub.action('',()=>{
     const d=Hub.sheet(title);
     for(const val of [...options,...(key==='type'?[]:[''])]){
      const btn=Hub.action((row[key]===val?'✓  ':'')+(val||'A definir'),()=>{row[key]=val;d.close();draw()});
      btn.setAttribute('aria-pressed',row[key]===val);d.append(btn)
     }
    },'editionLine');
    line.append(node('span','',title),node('b','',(row[key]||'A definir')+'  ›'));body.append(line);
   }
   group('Acabamento','type',types);
   body.append(node('small','','Escolha o da sua carta. As opções variam por edição.'));
   group('Condição','condition',grades);group('Idioma','language',langs);
   if(rows.length>1){
    const remove=node('button','vDelete','Excluir esta versão');remove.type='button';
    remove.onclick=()=>{rows.splice(active,1);active=Math.max(0,active-1);draw()};body.append(remove)
   }
   buttons()
  }
  add.onclick=()=>{rows.push(blank());active=rows.length-1;draw();tabs.scrollIntoView({block:'nearest'})};
  draw();
  return ()=>{
   if(!valid(rows)){error.textContent='Use quantidades inteiras positivas, até 9.999 cópias no total.';error.scrollIntoView({block:'nearest'});return null}
   const quantity=rows.reduce((n,r)=>n+r.qty,0);
   const finishes={};for(const r of rows)if(r.type!==types[0])finishes[r.type]=(finishes[r.type]||0)+r.qty;
   return {variants:rows,quantity,finishes,condition:rows.length===1?rows[0].condition:'',language:rows.length===1?rows[0].language:''}
  }
 }
 const summary=copy=>initial(copy).map(r=>[r.qty+'× '+r.type,r.condition,r.language].filter(Boolean).join(' · ')).join('\n');
 function decorate(el,have,copy){
  el.classList.toggle('lit',have);el.classList.toggle('dimmed',!have);
  el.querySelector('.stamp42')?.remove();
  if(have){
    const stamp=node('i','stamp42','');
    stamp.setAttribute('aria-hidden','true');
    if(copy?.quantity>1)stamp.textContent=copy.quantity+'×';else stamp.innerHTML=Art42.check;
    el.append(stamp)
  }
  if(have&&copy?.quantity>1){
    const n=new Set(initial(copy).map(r=>JSON.stringify([r.type,r.language]))).size;
    el.append(node('b','vBadge','×'+copy.quantity+(n>1?' · '+n+' var.':'')));
  }
 }
 function celebrate(el){
  if(!el)return;
  el.classList.add('litNow');el.addEventListener('animationend',()=>el.classList.remove('litNow'),{once:true});
 }
 function shine(img,have,copy){
  let wrap=img.parentElement;
  if(!wrap.classList.contains('vShine')){
   wrap=node('div','vShine');img.before(wrap);wrap.append(img);
   wrap.onpointermove=e=>{const box=wrap.getBoundingClientRect();move((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)};
   wrap.onpointerleave=()=>move(.5,.5);
  }
  const enabled=!Hub.prefs.still36&&have&&initial(copy).some(r=>types.indexOf(r.type)>1)&&localStorage.getItem('shine')!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  wrap.dataset.finish=have?initial(copy).find(r=>types.indexOf(r.type)>1)?.type||'':'';wrap.classList.toggle('shiny',enabled);
  const panel=wrap.closest('#detail');
  function move(x,y){
   if(!wrap.classList.contains('shiny'))return;
   x=Math.max(0,Math.min(1,x));y=Math.max(0,Math.min(1,y));
   wrap.style.setProperty('--x',x*100+'%');wrap.style.setProperty('--y',y*100+'%');
   wrap.style.transform='perspective(720px) rotateY('+((x-.5)*12)+'deg) rotateX('+((.5-y)*12)+'deg)';
  }
  wrap.style.transform='';move(.5,.5);
  window.cardTilt=(x,y)=>move(.5+x,.5+y);
  if(!panel.dataset.observed){
   panel.dataset.observed='yes';
   new MutationObserver(()=>window.AndroidAlbum?.foilMode?.(!!panel.querySelector('.shiny')&&!panel.hidden&&(panel.tagName!=='DIALOG'||panel.open))).observe(panel,{attributes:true,attributeFilter:['hidden','open']});
  }
 }
 return {types,langs,grades,valid,rows:initial,editor,summary,decorate,celebrate,shine}
})();
