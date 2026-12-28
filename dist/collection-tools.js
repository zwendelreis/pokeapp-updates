const CollectionTools = (() => {
  const get = id => document.getElementById(id);
  const readProgress = () => {
    try { return JSON.parse(localStorage.getItem(personalProgressKey)) || {}; }
    catch { return {}; }
  };
  const seedQuotes = new Map(ligaCatalogQuotes);
  const getQuote = card => {
    const progress=readProgress();
    const saved=progress.quotes?.find(([id])=>id===card.id)?.[1];
    return saved ?? ((progress.initialQuoteVersion||0)<1 ? seedQuotes.get(card.id) : undefined);
  };
  function quoteLookup() {
    const progress=readProgress();
    const saved=new Map(progress.quotes || []);
    return id => saved.get(id) ?? ((progress.initialQuoteVersion || 0)<1 ? seedQuotes.get(id) : undefined);
  }
  const quoteLabel = card => PriceReference.label(card,getQuote(card));
  const title = card => [card.name + ' ' + card.number, card.collection, card.requested || card.edition || card.variant].filter(Boolean).join(' — ');
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="catalogQuote" class="collection-dialog" aria-labelledby="catalogQuoteTitle">
      <form method="dialog"><button>Fechar</button></form>
      <h2 id="catalogQuoteTitle">Cotação NM</h2>
      <p id="catalogQuoteCard"></p>
      <a id="catalogQuoteLink" target="_blank" rel="noopener noreferrer"></a>
      <p>Registre o menor preço anunciado em condição NM para esta edição e variante.</p>
      <form id="catalogQuoteForm">
        <label>Preço em reais<input id="catalogQuotePrice" required inputmode="decimal" maxlength="18" placeholder="0,00"></label>
        <label>Variante (opcional)<input id="catalogQuoteVariant" maxlength="80" placeholder="Ex.: Reverse Holo"></label>
        <p id="catalogQuoteDate"></p>
        <p id="catalogQuoteError" role="status"></p><button>Salvar cotação</button>
      </form>
      <details id="catalogQuoteHistory" class="quote-history"></details>
    </dialog>
    <dialog id="collectionShare" class="collection-dialog" aria-labelledby="collectionShareTitle">
      <form method="dialog"><button>Fechar</button></form>
      <h2 id="collectionShareTitle">Compartilhar cartas</h2>
      <div class="filter-actions" id="sharePartNav" hidden><button id="sharePartPrev" type="button">Anterior</button><span id="sharePartLabel"></span><button id="sharePartNext" type="button">Próxima</button></div>
      <canvas id="collectionShareImage" aria-label="Prévia da imagem a compartilhar" hidden></canvas>
      <p id="collectionShareStatus" role="status"></p>
      <label>Legenda<textarea id="collectionShareCaption" rows="4" maxlength="1000"></textarea></label>
      <button id="collectionShareSend" type="button">Escolher aplicativo</button>
    </dialog>`);
  function openQuote(card, onSave) {if(Next32.lock())return;
    const current = getQuote(card);
    const link = get('catalogQuoteLink');
    LigaLinks.apply(link,card);
    link.onclick = event => {
      if (window.AndroidAlbum?.openLink) {
        event.preventDefault();
        window.AndroidAlbum.openLink(link.href);
      }
    };
    QuoteHistory.render(get('catalogQuoteHistory'),QuoteHistory.read(readProgress().quoteHistory,catalogContains).get(card.id),current);
    get('catalogQuoteCard').textContent = title(card);
    get('catalogQuoteDate').textContent = current?.date ? QuoteHistory.sourceLabel(current)+' · '+new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo'}).format(new Date(current.date.includes('T') ? current.date : current.date + 'T12:00:00-03:00')) : PriceReference.explain(card);
    get('catalogQuotePrice').value = current ? (current.cents/100).toFixed(2).replace('.', ',') : '';
    get('catalogQuoteVariant').value = current?.variant || '';
    get('catalogQuoteError').textContent = '';
    get('catalogQuoteForm').onsubmit = event => {
      event.preventDefault();
      const raw = get('catalogQuotePrice').value.trim();
      
      const cents = Evolution.cents(raw);
      if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 999999999) {
        get('catalogQuoteError').textContent = 'Informe um preço válido, por exemplo 12,50.';
        return;
      }
      if(Next32.lock())return;const done32=Flow.inventory();
      const progress = readProgress();
      const quotes=QuoteHistory.seed(new Map(progress.quotes||[]),[ligaCatalogQuotes],progress.initialQuoteVersion);
      const history=QuoteHistory.read(progress.quoteHistory,catalogContains);
      QuoteHistory.change(quotes,history,card.id,{cents,date:new Date().toISOString(),nm:true,source:'manual',
        variant:get('catalogQuoteVariant').value.trim()});
      try {
        localStorage.setItem(personalProgressKey, JSON.stringify({
          format:'album-personal', version:1, initialQuoteVersion:0, owned:[], wanted:[], details:[], ...progress, initialQuoteVersion:1, quotes:[...quotes], quoteHistory:[...history]
        }));
      } catch {
        get('catalogQuoteError').textContent = 'Não foi possível salvar a cotação neste dispositivo.';
        return;
      }
      Studio.syncPrices();get('catalogQuote').close();done32();
      onSave?.();
    };
    get('catalogQuote').showModal();
  }
  const openShare=StackShare.open;
  return {openQuote, quoteLabel, quoteLookup, openShare};
})();
