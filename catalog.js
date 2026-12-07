(() => {
 const input=document.querySelector('#catalog-search'); if(!input)return;
 const cards=[...document.querySelectorAll('[data-catalog-item]')];
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'');
 function renderListedPrices(){const priceMap=window.LOTUS_LISTED_PRICES;if(!priceMap)return;cards.forEach(card=>{const tokens=(card.dataset.search||'').toUpperCase().match(/[A-Z0-9-]+/g)||[];const matched=[...new Set(tokens.filter(s=>Object.prototype.hasOwnProperty.call(priceMap,s)))];if(!matched.length)return;const lowest=Math.min(...matched.map(s=>priceMap[s]));let note=card.querySelector('.catalog-price-note');if(!note){note=document.createElement('p');note.className='catalog-price-note';card.querySelector('.catalog-formats')?.after(note);}if(note){note.textContent='Listed from $'+lowest.toFixed(2)+' / box';note.setAttribute('aria-label','Standard listed price starts at '+lowest.toFixed(2)+' US dollars per box. Shipping excluded.');}});}document.addEventListener('lotus-prices-ready',renderListedPrices);renderListedPrices();
 const clear=document.querySelector('#catalog-clear');
 const amountPattern=()=>/\b(\d+(?:\.\d+)?)\s*(mcg|mg|ml|g)\b/gi;
 function matches(card,query){
   const amounts=[...query.matchAll(amountPattern())].map(m=>Number(m[1])+m[2].toLowerCase());
   const formats=card.querySelector('.catalog-formats')?.textContent||'';
   const available=new Set([...formats.matchAll(amountPattern())].map(m=>Number(m[1])+m[2].toLowerCase()));
   if(!amounts.every(amount=>available.has(amount)))return false;
   const q=normalize(query.replace(amountPattern(),''));
   if(!q)return true;
   const name=normalize(card.querySelector('h2')?.textContent||'');
   if(name.includes(q))return true;
   const terms=(card.dataset.search||'').split(/\s+/).map(normalize);
   // A numeric SKU must be exact: RT3 must not match RT30 or RT300.
   if(/\d/.test(q))return terms.includes(q);
   return normalize(card.dataset.search||'').includes(q);
 }
 function render(){let count=0;
   cards.forEach(card=>{const match=matches(card,input.value.trim());card.hidden=!match;if(match)count++;});
   document.querySelector('#catalog-count').textContent=`Showing ${count} of ${cards.length} products`;
   document.querySelector('#catalog-empty').hidden=count!==0;
   if(clear)clear.hidden=!input.value;
 }
 input.addEventListener('input',render);
 clear?.addEventListener('click',()=>{input.value='';render();input.focus();});
 const initialQuery=new URLSearchParams(window.location.search).get('q');
 if(initialQuery){input.value=initialQuery;input.dispatchEvent(new Event('input'));}
})();
