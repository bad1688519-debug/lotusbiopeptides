import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const dom=new JSDOM(readFileSync('wholesale-peptides/index.html','utf8'),{
  url:'https://lotusbiopeptides.com/wholesale-peptides/?q=Tirzepatide%2030%20mg',runScripts:'outside-only'
});
const {window}=dom, {document}=window;
window.eval(readFileSync('catalog.js','utf8'));
const input=document.querySelector('#catalog-search');
const cards=[...document.querySelectorAll('[data-catalog-item]')];
const visible=()=>cards.filter(c=>!c.hidden).map(c=>c.getAttribute('href'));
const search=q=>{input.value=q;input.dispatchEvent(new window.Event('input'));return visible();};
assert.deepEqual(visible(),['/products/tirzepatide/'],'Initial name and amount query');
assert.deepEqual(search('30mg tirzepatide'),['/products/tirzepatide/']);
assert.deepEqual(search('GHK Cu 100 mg'),['/products/ghk-cu/']);
assert.deepEqual(search('rt30'),['/products/retatrutide/']);
assert.deepEqual(search('RT3'),[],'Partial numeric code is not an approved SKU');
assert.deepEqual(search('RT300'),[]);
assert.deepEqual(search('SS31 50mg'),['/products/ss-31/']);
assert.deepEqual(search('KPV 50 mg'),[],'5 mg must not match 50 mg');
assert.deepEqual(search('KPV 5 mg'),['/products/kpv/']);
assert.deepEqual(search('BPC 157 5mg').includes('/products/bpc-157/'),true);
assert.deepEqual(search('GHK-Cu 50 ml'),[],'Units must match');
assert.deepEqual(search('<script>alert(1)</script>'),[]);
assert.equal(document.querySelector('#catalog-empty').hidden,false);
document.querySelector('#catalog-clear').click();
assert.equal(visible().length,42);
assert.equal(input.value,'');
assert.equal(document.querySelector('#catalog-clear').hidden,true);
assert.equal(document.querySelector('#catalog-empty').hidden,true);
window.close();
console.log('PASS: catalog names, exact SKU, amount/unit filters, initial query and clear-search recovery');
