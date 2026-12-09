// Regression coverage for selection hand-offs and document scope. No real messages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {JSDOM} from 'jsdom';
const root=process.cwd();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function load(file,url){
 const dom=new JSDOM(read(file),{url,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 w.eval(read('listed-prices.js'));w.eval(read('quote.js'));w.eval(read('app.js'));
 return dom;
}
let products=0,selections=0;
for(const dir of fs.readdirSync(path.join(root,'products'),{withFileTypes:true}).filter(x=>x.isDirectory())){
 const file='products/'+dir.name+'/index.html';if(!read(file).includes('id="quote-spec"'))continue;
 const dom=load(file,'https://lotusbiopeptides.com/products/'+dir.name+'/');const w=dom.window,d=w.document;
 const select=d.querySelector('#quote-spec'),qty=d.querySelector('#quote-qty');products++;
 d.querySelector('#product-country').value='Germany';d.querySelector('#product-country').dispatchEvent(new w.Event('input'));
 qty.value='2';qty.dispatchEvent(new w.Event('input'));
 for(const option of select.options){
  select.value=option.value;select.dispatchEvent(new w.Event('change'));
  const link=d.querySelector('[data-coa-request]');const url=new URL(link.href);
  assert.equal(url.searchParams.get('spec'),option.value);assert.equal(url.searchParams.get('quantity'),'2 box(s)');assert.equal(url.searchParams.get('country'),'Germany');
  assert.equal(url.searchParams.get('source'),'/products/'+dir.name+'/');
  const body=new URL(d.querySelector('[data-product-whatsapp]').href).searchParams.get('text');
  assert.ok(body.includes(option.value));assert.ok(body.includes('Germany'));assert.ok(body.includes('#raw-material-reports'));
  if(dir.name==='melanotan-i-ii'){
   if(option.value.endsWith('MT1'))assert.ok(!body.includes('023-M84-TSX'));
   if(option.value.endsWith('ML10'))assert.ok(body.includes('023-M84-TSX')&&!body.includes('023-A81-TSX'));
  }
  selections++;
 }
 qty.value='0';qty.dispatchEvent(new w.Event('input'));
 const click=new w.MouseEvent('click',{bubbles:true,cancelable:true});d.querySelector('[data-selection-request]').dispatchEvent(click);assert.equal(click.defaultPrevented,true);
 dom.window.close();
}
assert.equal(products,42);assert.equal(selections,101);
const product=load('products/retatrutide/index.html','https://lotusbiopeptides.com/products/retatrutide/');
const w=product.window,d=w.document;
const opt=[...d.querySelector('#quote-spec').options].find(x=>x.value.endsWith('RT30'));
d.querySelector('#quote-spec').value=opt.value;d.querySelector('#quote-spec').dispatchEvent(new w.Event('change'));
d.querySelector('#quote-qty').value='2';d.querySelector('#product-country').value='France';
d.querySelector('#product-purpose').value='Small vial for independent testing';d.querySelector('#product-purpose').dispatchEvent(new w.Event('change'));
d.querySelector('#add-quote').click();assert.ok(w.lotusQuoteMessage().includes('Small vial for independent testing'));assert.ok(w.lotusQuoteMessage().includes('RT30'));assert.ok(w.lotusQuoteMessage().includes('France'));
const url=d.querySelector('[data-coa-request]').href;
const coa=load('coas/index.html',url),cw=coa.window,cd=cw.document,f=cd.querySelector('form');
assert.ok(f.elements.namedItem('product').value.includes('RT30'));assert.equal(f.elements.namedItem('quantity').value,'2 box(s)');assert.equal(f.elements.namedItem('country').value,'France');assert.ok(f.elements.namedItem('requirements').value.includes('raw-material'));
assert.ok(new URL(cd.querySelector('#request-coa a[href^="https://wa.me/"]').href).searchParams.get('text').includes('RT30'));
f.elements.namedItem('email').value='qa@example.invalid';
let sent;
cw.sendLotusInquiry=async payload=>{sent=payload;};
f.dispatchEvent(new cw.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,0));
assert.ok(sent.requirements.includes('RT30'));assert.ok(sent.requirements.includes('France'));assert.ok(sent.requirements.includes('2 box(s)'));assert.ok(cd.querySelector('#email-fallback').textContent.includes('accepted for delivery'));
cw.sendLotusInquiry=async()=>{throw new Error('Simulated failure');};f.dispatchEvent(new cw.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,0));
assert.ok(cd.querySelector('#email-fallback').textContent.includes('could not confirm delivery'));assert.ok(f.elements.namedItem('product').value.includes('RT30'));
const search=cd.querySelector('#product-report-search');search.value='SS-31';search.dispatchEvent(new cw.Event('input'));assert.equal(cd.querySelectorAll('[data-report-search]:not([hidden])').length,1);
search.value='zz-no-product';search.dispatchEvent(new cw.Event('input'));assert.equal(cd.querySelector('#product-report-empty').hidden,false);
const wholesale=load('wholesale/index.html',d.querySelector('.product-document-actions [data-selection-request]').href);
assert.equal(wholesale.window.document.querySelector('[name="request_purpose"]').value,'Small vial for independent testing');
assert.ok(wholesale.window.document.querySelector('[name="requirements"]').value.includes('small-vial availability'));
product.window.close();coa.window.close();wholesale.window.close();
console.log('PASS: 42 products / 101 selections, invalid quantity protection, COA and quotation prefill, small-vial request, mocked submission success/failure and directory search.');
