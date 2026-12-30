// Shared export editor for the catalogue, binders and original album.
const StackShare=(()=>{
 const modes=[
  ['Minha coleção','M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5'],
  ['Quero comprar','M4 6h16v15H4z M8 9V6a4 4 0 0 1 8 0v3'],
  ['À venda','M3 3h9l10 10-9 9L3 12Z M8 7a1 1 0 1 0 .1 0'],
  ['Para troca','M3 7h18l-5-5 M21 17H3l5 5'],
  ['Novas aquisições','M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z']
 ];
 const $=id=>document.getElementById(id);
 const fields=[['language','Idioma'],['condition','Condição'],['quantity','Quantidade por carta'],['value','Preço por carta (R$)'],['interest','Interesses de troca']];
 const allow=[[],['language','condition','value'],['language','condition','quantity','value'],['quantity','interest'],[]];
 const title=c=>[c.name+' '+(c.number||''),c.collection,c.requested].filter(Boolean).join(' · ');
 function defaultMode(cards){
  const q=new URLSearchParams(location.search),v=q.get('view');
  if(v==='trade')return 3;
  if(v==='wanted'||cards.some(c=>c.shopping72))return 1;
  if(q.get("rule")==="swap")return 3;
  if(q.get("rule")==="recent"||q.get("from")==="recent")return 4;
  const wanted=new Set(Hub.progress().wanted);
  return cards.every(c=>wanted.has(c.key||Hub.key(c.id)||c.id))?1:0
 }
 function drawDeck(ctx,w,h,images,cards,deck,color,showName){
  function label(value,x,y,{size=28,ink='#f3f6fa',weight=550,max=w,align='left'}={}){
   ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle';
   ctx.font=weight+' '+size+'px Inter42,sans-serif';
   const glyphs=Array.from(value);
   while(ctx.measureText(value).width>max&&glyphs.length>1){
    glyphs.pop();value=glyphs.join('')+'…';
   }
   ctx.fillText(value,x,y)
  }
  function round(x,y,width,height,radius){
   ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(x,y,width,height,radius);else ctx.rect(x,y,width,height)
  }
  const margin=52,header=143,footer=80,gap=22,pillGap=9,pillHeight=38;
  Hub.drawBrand(ctx,margin,47,49);
  label('Cartas que faltam',margin+70,57,{size:38,ink:color,weight:700,max:w-2*margin-70});
  if(deck.deckName)label(deck.deckName,margin+71,101,{ink:'#c4cad5',max:w-2*margin-71});
  ctx.fillStyle='#ffffff24';ctx.fillRect(margin,header-12,w-2*margin,1);
  const single=cards.length===1&&showName;
  const gridHeight=h-header-footer-(single?58:0);
  let columns=1,cardHeight=0;
  for(let candidate=1;candidate<=Math.min(5,cards.length);candidate++){
   const rowCount=Math.ceil(cards.length/candidate);
   const widthLimit=(w-2*margin-(candidate-1)*gap)/candidate/.717;
   const heightLimit=(gridHeight-(rowCount-1)*gap)/rowCount-pillHeight-pillGap;
   const candidateHeight=Math.min(widthLimit,heightLimit,570);
   if(candidateHeight>cardHeight){cardHeight=candidateHeight;columns=candidate}
  }
  const rows=Math.ceil(cards.length/columns),cardWidth=cardHeight*.717;
  const cellHeight=cardHeight+pillGap+pillHeight;
  const gridTop=header+(gridHeight-rows*cellHeight-(rows-1)*gap)/2;
  images.forEach((image,index)=>{
   const row=Math.floor(index/columns);
   const rowSize=Math.min(columns,cards.length-row*columns);
   const center=(w-rowSize*cardWidth-(rowSize-1)*gap)/2+(index%columns)*(cardWidth+gap)+cardWidth/2;
   const y=gridTop+row*(cellHeight+gap);
   const width=image?.naturalWidth||717,height=image?.naturalHeight||1000;
   const scale=Math.min(cardWidth/width,cardHeight/height);
   const imageWidth=width*scale,imageHeight=height*scale;
   const x=center-imageWidth/2,imageTop=y+(cardHeight-imageHeight)/2;
   ctx.save();
   round(x,imageTop,imageWidth,imageHeight,Math.min(13,imageWidth*.04));
   ctx.shadowColor='#0007';ctx.shadowBlur=19;ctx.shadowOffsetY=8;
   ctx.fillStyle='#1b202b';ctx.fill();
   ctx.shadowColor='transparent';ctx.clip();
   if(image)ctx.drawImage(image,x,imageTop,imageWidth,imageHeight);
   else{
    label(cards[index].name,center,y+cardHeight*.43,{align:'center',size:24,max:cardWidth-20});
    label(cards[index].number||'',center,y+cardHeight*.53,{align:'center',size:22,max:cardWidth-20});
    label('Sem foto',center,y+cardHeight*.64,{align:'center',size:19,ink:'#c4cad5',max:cardWidth-20})
   }
   ctx.restore();
   const quantity=cards[index].deckQuantity+'×',pillWidth=Math.max(62,31+quantity.length*16);
   const pillY=y+cardHeight+pillGap;
   round(center-pillWidth/2,pillY,pillWidth,pillHeight,pillHeight/2);
   ctx.fillStyle='#161d29';ctx.fill();ctx.strokeStyle='#ffffff36';ctx.lineWidth=1;ctx.stroke();
   label(quantity,center,pillY+pillHeight/2,{size:25,weight:750,ink:color,align:'center'});
  });
  if(single)label(cards[0].name+' · '+cards[0].number,w/2,h-footer-26,{align:'center',size:28,max:w-2*margin});
  const copies=cards.reduce((sum,c)=>sum+c.deckQuantity,0);
  const section=deck.pages>1?' nesta página':'';
  label(copies+(copies===1?' cópia':' cópias')+' · '+cards.length+(cards.length===1?' edição':' edições')+section,
   margin,h-38,{size:22,ink:'#b3bdcc',max:w-2*margin-145});
  if(deck.pages>1)label(deck.page+' / '+deck.pages,w-margin,h-38,{size:22,ink:color,align:'right'});
 }
 function draw(canvas,images,cards,mode,style,ratio,extra,showName,deck){
  const ctx=canvas.getContext('2d'),n=images.length,one=n===1,first=images[0];
  const raw=!deck&&style==='original';
  const width=raw&&one?first.naturalWidth:1080;
  canvas.width=width;
  canvas.height=raw&&one?first.naturalHeight:Math.round(width*ratio);
  const h=canvas.height,w=canvas.width;
  ctx.fillStyle=raw?'#fff':'#0d0e14';ctx.fillRect(0,0,w,h);
  if(raw&&one){ctx.drawImage(first,0,0);return}
  const [label,path]=modes[mode],color=Hub.exportAccent();
  if(style==='dynamic'&&images.some(Boolean)){
   const tiny=document.createElement('canvas');tiny.width=8;tiny.height=10;
   const t=tiny.getContext('2d');t.drawImage(images.find(Boolean),0,0,8,10);
   ctx.imageSmoothingQuality='high';ctx.globalAlpha=one?.65:.25;
   if('filter' in ctx)ctx.filter='blur(72px)';
   ctx.drawImage(tiny,-145,-145,w+290,h+290);
   ctx.filter='none';ctx.globalAlpha=1;
   const g=ctx.createLinearGradient(0,0,0,h);
   g.addColorStop(0,'#080914b0');g.addColorStop(.38,'#08091422');g.addColorStop(1,'#090a12fa');
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  }
  if(deck){drawDeck(ctx,w,h,images,cards,deck,color,showName);return}
  const text=(s,x,y,size,ink,weight,max,align='center')=>{
   ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle';
   do{ctx.font=weight+' '+size+'px Inter42,sans-serif';size--}while(size>26&&ctx.measureText(s).width>max);
   ctx.fillText(s,x,y,max)
  };
  const top=raw?16:(ratio>1.6?220:148),mid=top/2;
  const notes=raw?[]:extra;
  const caption=!raw&&one&&showName;
  const bottom=raw?16:(caption?177:64)+notes.length*43+(ratio>1.6?95:0);
  if(!raw){
   Hub.drawBrand(ctx,70,mid-28,56);
   text(label,w-70,mid,35,color,560,750,'right');
   ctx.save();ctx.translate(w-70-ctx.measureText(label).width-54,mid-20);ctx.scale(1.65,1.65);
   ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(new Path2D(path));ctx.restore()
  }
  const gap=raw?14:n>6?20:30,area=h-top-bottom,inside=w-(raw?32:one?126:98);
  let cols=1,height=0;
  for(let i=1;i<=Math.min(n,5);i++){
   const rows=Math.ceil(n/i),size=Math.min((inside-gap*(i-1))/i/.717,(area-gap*(rows-1))/rows);
   if(size>height){height=size;cols=i}
  }
  const rows=Math.ceil(n/cols),cw=height*.717;
  images.forEach((img,i)=>{
   const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols);
   const imageWidth=img?.naturalWidth||717,imageHeight=img?.naturalHeight||1000;
   const scale=Math.min(cw/imageWidth,height/imageHeight),iw=imageWidth*scale,ih=imageHeight*scale;
   const x=(w-(cw+gap)*count+gap)/2+(i%cols)*(cw+gap)+(cw-iw)/2;
   const y=top+(area-(height+gap)*rows+gap)/2+row*(height+gap)+(height-ih)/2;
   ctx.save();ctx.beginPath();
   if(!raw&&ctx.roundRect)ctx.roundRect(x,y,iw,ih,iw*.041);else ctx.rect(x,y,iw,ih);
   if(!raw){ctx.shadowColor='#0009';ctx.shadowBlur=30;ctx.shadowOffsetY=14;ctx.fillStyle='#10101a';ctx.fill();ctx.shadowColor='transparent'}
   ctx.clip();
   if(img)ctx.drawImage(img,x,y,iw,ih);
   else{
    ctx.fillStyle='#252739';ctx.fillRect(x,y,iw,ih);
    text(cards[i].name,x+iw/2,y+ih*.4,32,'#fafaff',650,iw-18);
    text(cards[i].number||'',x+iw/2,y+ih*.55,27,'#fafaff',500,iw-18);
    text('Sem foto',x+iw/2,y+ih*.7,25,'#cecfdc',450,iw-18)
   }
   ctx.restore()
  });
  let y=h-bottom+55;
  if(caption){
   text(cards[0].name,w/2,y,47,'#fafaff',640,w-100);
   text([cards[0].collection,cards[0].number].filter(Boolean).join(' · '),w/2,y+54,31,'#cecfdc',450,w-90);
   y+=106
  }
  notes.forEach((s,i)=>text(s,w/2,y+43*i,31,color,500,w-90))
 }
 function open(list,loader,legacy=false,deck=null){
  const cards=list.filter(Boolean);if(!cards.length)return;
  const d=$('collectionShare'),canvas=$('collectionShareImage'),status=$('collectionShareStatus'),send=$('collectionShareSend'),caption=$('collectionShareCaption');
  const trade=new URLSearchParams(location.search).get('view')==='trade';
  if(trade&&cards.some(c=>!Studio.offer(c.id,details.get(c.id)).length))return Flow.notify('Defina as quantidades para troca em Organizar.');
  d.querySelector('.editor72')?.remove();
  const panel=document.createElement('div');panel.className='editor72';
  panel.innerHTML='<label>Finalidade<select id="intent72">'+modes.map(([t],i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label><div class="pair72"><label>Estilo<select id="style72"><option value="dynamic">Dinâmico</option><option value="dark">Escuro</option><option value="original">Original</option></select></label><label>Formato<select id="format72"><option value="1.25">Post · 4:5</option><option value="1">Quadrado</option><option value="1.77777778">Stories · 9:16</option></select></label></div><details><summary>Informações opcionais</summary><label class="name72"><input type="checkbox" checked>Nome e edição</label>'+fields.map(([id,label])=>'<label><span>'+label+'</span><input id="'+id+'72" maxlength="'+(id==='interest'?46:18)+'" placeholder="Opcional"></label>').join('')+'</details>';
  canvas.before(panel);
  const mode=$('intent72'),style=$('style72'),format=$('format72'),name=panel.querySelector('.name72 input');
  mode.value=deck?1:defaultMode(cards);
  if(deck){mode.parentNode.hidden=true;style.querySelector('[value="original"]').remove()}
  const controls=[mode,style,format].map(select=>{
   const label=select.parentNode,title=label.firstChild.textContent;
   const button=Hub.action('',()=>{
    const menu=Hub.sheet(title);
    menu.classList.add('choices73');
    for(const opt of select.options){
     const item=Hub.action(opt.text,()=>{
      select.value=opt.value;menu.close();
      select.dispatchEvent(new Event('change',{bubbles:true}))
     });
     item.setAttribute('aria-pressed',opt.selected);menu.append(item)
    }
    menu.querySelector('[aria-pressed=true]')?.focus()
   },'pick73');
   button.setAttribute('aria-haspopup','dialog');button.id=select.id+'Button';
   select.hidden=true;label.htmlFor=button.id;label.append(button);
   return ()=>{button.textContent=select.selectedOptions[0].text;button.disabled=select.disabled;
    button.setAttribute('aria-label',title+', '+button.textContent)}
  });
  $('quantity72').inputMode='numeric';$('value72').inputMode='decimal';
  let parts=[],part=0,token=0,images=[],jpeg='',timer;
  const describe=c=>deck?c.deckQuantity+'× '+title(c):trade&&+mode.value===3?Studio.tradeText(c):title(c);
  const message=group=>(deck?['Cartas que faltam',deck.deckName].filter(Boolean).join(' · '):+mode.value===1&&Hub.prefs.intro23||modes[+mode.value][0])+'\n'+group.map(describe).join('\n');
  let group=[];
  for(const c of cards){
   if(group.length&&(group.length>=12||message([...group,c]).length>765)){parts.push({cards:group});group=[]}
   group.push(c)
  }
  parts.push({cards:group});
  const active=()=>panel.isConnected&&(legacy?!d.hidden:d.open);
  function refresh(){
   clearTimeout(timer);send.disabled=true;jpeg='';
   const m=+mode.value,raw=style.value==='original',current=parts[part],solo=current.cards.length===1;
   format.disabled=raw&&solo;controls.forEach(update=>update());name.parentNode.hidden=raw||!solo;
   panel.querySelector('details').hidden=Boolean(deck)||(!solo||raw)&&!allow[m].length;
   let notes=[],bad='',common=[];
   for(const [key,label] of fields){
    const input=$(key+'72'),visible=allow[m].includes(key);
    input.parentNode.hidden=!visible;
    let value=input.value.trim(),prefix=key==='value'&&m===1?'Valor máximo (R$)':label;
    input.previousSibling.textContent=prefix;
    if(!visible||!value)continue;
    if(key==='quantity'&&!/^[1-9]\d{0,5}$/.test(value))bad='Use uma quantidade inteira positiva.';
    if(key==='value'){
     if(!/^\d{1,8}([.,]\d{1,2})?$/.test(value)||Number(value.replace(',','.'))<=0)bad='Informe o valor em reais, como 25,90.';
     value='R$ '+Number(value.replace(',','.')).toFixed(2).replace('.',',');
     prefix=m===1?'Até':'Preço'
    }
    if(['value','interest'].includes(key))notes.push(prefix+' '+(key==='interest'?'· ':'')+value);
    else common.push(key==='quantity'?value+'×':value)
   }
   if(common.length)notes.unshift(common.join(' · '));
   caption.value=current.custom?.[m]??[message(current.cards),...notes].join('\n');
   if(caption.value.length>1000)bad='Reduza a legenda a até 1.000 caracteres.';
   if(!images.length)return;
   if(bad){status.textContent=bad;canvas.hidden=true;return}
   try{
    draw(canvas,images,current.cards,m,style.value,+format.value,notes,name.checked,deck?{...deck,page:part+1,pages:parts.length}:null);
    canvas.hidden=false;status.textContent=deck&&images.some(i=>!i)?'Sem foto disponível para algumas cartas. Nomes e quantidades foram incluídos.':raw?'Original sem identificação visual.':'';
    timer=setTimeout(()=>{
     if(!active())return;
     try{jpeg=canvas.toDataURL('image/jpeg',.93).split(',')[1];send.disabled=!jpeg||jpeg.length>6000000;if(send.disabled)status.textContent='Imagem muito grande. Escolha outro formato.'}
     catch{status.textContent='Não foi possível exportar a imagem.'}
    },120)
   }catch{status.textContent='Não foi possível gerar a prévia.'}
  }
  async function photo(c){
   const img=new Image();if(!window.AndroidAlbum)img.crossOrigin='anonymous';
   let timeout;
   try{return await Promise.race([(async()=>{if(!await loader(img,c))return null;await img.decode();return img})(),new Promise(r=>timeout=setTimeout(()=>r(null),20000))])}
   catch{return null}finally{clearTimeout(timeout)}
  }
  async function show(){
   const id=++token,current=parts[part];
   d.querySelectorAll('.retry23').forEach(x=>x.remove());
   $('sharePartNav').hidden=parts.length<2;$('sharePartLabel').textContent=(part+1)+' / '+parts.length;
   $('sharePartPrev').disabled=!part;$('sharePartNext').disabled=part===parts.length-1;
   if(legacy)$('fallback').hidden=true;
   canvas.hidden=true;status.textContent='Preparando imagens…';images=[];refresh();
   const loaded=await Promise.all(current.cards.map(photo));
   if(!active()||token!==id)return;
   if(!deck&&loaded.some(i=>!i)){
    status.textContent='Imagens indisponíveis · '+current.cards.filter((_,i)=>!loaded[i]).map(title).join(', ');
    const retry=Hub.action('Tentar novamente',show,'retry23');status.after(retry);
    if(loaded.some(Boolean))retry.after(Hub.action('Usar só cartas com imagem',()=>{current.cards=current.cards.filter((_,i)=>loaded[i]);delete current.custom;show()},'retry23'));
    return
   }
   images=loaded;refresh()
  }
  panel.oninput=e=>{if(e.target.tagName!=="SELECT")refresh()};panel.onchange=e=>{if(e.target.tagName==="SELECT")refresh()};
  caption.oninput=()=>{(parts[part].custom??={})[mode.value]=caption.value};
  mode.onchange=e=>{e.stopPropagation();for(const k of ['value','quantity'])$(k+'72').value='';refresh()};
  $('sharePartPrev').onclick=()=>{if(part>0){part--;show()}};
  $('sharePartNext').onclick=()=>{if(part+1<parts.length){part++;show()}};
  send.onclick=async()=>{
   if(!jpeg||send.disabled)return;
   try{
    if(window.AndroidAlbum?.shareCard){window.AndroidAlbum.shareCard(jpeg,caption.value);return}
    const image=new File([Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0))],'cartas.jpg',{type:'image/jpeg'});
    if(navigator.canShare?.({files:[image]})){await navigator.share({files:[image],text:caption.value});return}
   }catch(e){if(e.name==='AbortError')return}
   if(legacy){$('download').href='data:image/jpeg;base64,'+jpeg;$('fallback').hidden=false}
   status.textContent='Envio com imagem disponível no aplicativo Android.'
  };
  if(!legacy)d.addEventListener('close',()=>{token++;clearTimeout(timer);images=[];jpeg='';canvas.width=1;canvas.height=1},{once:true});
  if(legacy){$('copyText').onclick=()=>navigator.clipboard.writeText(caption.value);openSheet(d)}
  else {if(deck)d.dataset.swipeDismissDisabled='';else delete d.dataset.swipeDismissDisabled;d.showModal()}
  d.scrollTop=0;show()
 }
 return {open}
})();
