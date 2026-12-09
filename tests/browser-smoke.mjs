// Actual Chromium smoke tests for the staged, static second-site build.
// No form is submitted and no external WhatsApp message is sent.
import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_CHANNEL ? {channel:process.env.BROWSER_CHANNEL} : {}) });
const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:8765';
async function testViewport(label, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/', { waitUntil: 'load' });
  const gate = page.locator('#age-confirmation');
  if (await gate.isVisible()) await page.locator('#age-continue').click();
  await page.locator('header nav a[href="https://lbiopeptides.com/"]').waitFor();
  await page.locator('.store-hero').waitFor();
  await page.locator('.store-product-card').first().waitFor();
  assert.equal(await page.locator('#compare-vial-formats tbody tr').count(),7);
  await page.locator('#home-search').fill('RT30');
  await page.locator('.store-search button').click();
  await page.waitForURL('**/wholesale-peptides/?q=RT30');
  assert.equal(await page.locator('#catalog-search').inputValue(),'RT30');
  assert.equal(await page.locator('[data-catalog-item]:visible').count(),1);
  await page.goto(origin + '/', {waitUntil:'load'});
  const overflows = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth
  }));
  assert.ok(overflows.document <= overflows.viewport + 4, label + ' home horizontal overflow: ' + JSON.stringify(overflows));
  await page.goto(origin + '/wholesale-peptides/', { waitUntil: 'load' });
  await page.locator('#catalog-search').fill('retatrutide');
  await page.locator('[data-catalog-item]:visible').first().waitFor();
  await page.goto(origin + '/products/retatrutide/', { waitUntil: 'load' });
  await page.locator('.product-jump-links a[href="#vial-specifications"]').click();
  await page.waitForURL('**/products/retatrutide/#vial-specifications');
  assert.ok(await page.locator('#vial-specifications').isVisible());
  const productWidth=await page.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
  assert.ok(productWidth.document<=productWidth.viewport+4,label+' product horizontal overflow');
  const rt = page.locator('#quote-spec');
  await rt.selectOption({ label: '30 mg × 10 vials · RT30' });
  await page.waitForFunction(() => document.querySelector('#listed-price-display')?.textContent.includes('$182.00'));
  await page.locator('#quote-qty').fill('2');
  await page.locator('#add-quote').click();
  await page.waitForFunction(() => document.querySelector('[data-count]')?.textContent === '1');
  await page.locator('[data-review]').first().click();
  await page.waitForFunction(() => document.querySelector('#quote-items')?.textContent.includes('$364.00'));
  const whatsapp = await page.locator('#quote-whatsapp').getAttribute('href');
  assert.ok(whatsapp.includes('RT30'), label + ': WhatsApp link missing SKU');
  assert.ok(whatsapp.includes('%24364.00'), label + ': WhatsApp link missing total');
  assert.equal(errors.length, 0, label + ' page errors: ' + errors.join(' | '));
  await context.close();
  console.log('PASS ' + label + ': home/catalog/product/cart/WhatsApp link, no horizontal homepage overflow');
}
try {
  await testViewport('desktop', { viewport: { width: 1440, height: 900 } });
  await testViewport('mobile', { ...devices['iPhone 13'], browserName: undefined });
} finally {
  await browser.close();
}
