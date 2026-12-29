const PriceReference = (() => {
  const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const dateFormat=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo'});
  function get(card){
    if(card.id==='mep-118')return [4999,'PT','2026-12-28','Zukan'];
    return Object.hasOwn(priceReferenceIndex,card.id)?priceReferenceIndex[card.id]:Hub.family.get(card.id)?.cents?[Hub.family.get(card.id).cents]:undefined;
  }
  function label(card,saved){
    if(saved)return `${saved.nm ? saved.reference?'Ref. NM':'Liga NM' : 'Valor salvo'} · ${currency.format(saved.cents/100)}`;
    const [cents,condition,date,source]=get(card)||[];
    if(!cents)return 'Cotar NM';
    return `${date?'Ref. '+(source||'Liga'):'Estimativa'}${condition?' '+condition:''} · ${currency.format(cents/100)}`;
  }
  function explain(card){
    const [cents,condition,date,source]=get(card)||[];
    if(!cents)return '';
    const amount=currency.format(cents/100);
    if(!date)return `Estimativa por cartas comparáveis · ${amount}. Confira na Liga antes de salvar como NM.`;
    const observed=dateFormat.format(new Date(date+'T12:00:00-03:00'));
    if(source)return `Referência ${source} · ${amount} · ${condition} · ${observed}. Condição não informada.`;
    return `Menor preço observado na Liga · ${amount} · ${condition || 'Condição não informada'} · ${observed}.`;
  }
  return {get,label,explain};
})();
