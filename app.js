document.querySelectorAll('form[data-inquiry]').forEach(form => {
  const params = new URLSearchParams(location.search);
  const field = name => form.elements.namedItem(name);
  const param = name => (params.get(name) || '').slice(0, 2000);
  if (field('product') && param('product')) field('product').value = [param('product'), param('spec')].filter(Boolean).join(' — ');
  if (field('quantity') && param('quantity')) field('quantity').value = param('quantity');
  if (field('country') && param('country')) field('country').value = param('country');
  const purpose = param('purpose');
  if (field('request_purpose') && [...field('request_purpose').options].some(o => o.value === purpose)) field('request_purpose').value = purpose;
  const entry = window.LOTUS_PRODUCT_DOCUMENTS?.[param('product')];
  if (entry && param('source') === entry.path) {
    if (field('source_url')) field('source_url').value = 'https://lotusbiopeptides.com' + entry.path;
    if (field('requirements')) field('requirements').value = (window.lotusDocumentContext?.(param('product'), param('spec')) || '') + '\nPlease confirm the raw-material lot used for the proposed production batch and any available finished-vial documents.';
  } else if (field('requirements') && param('report')) {
    field('requirements').value = 'Please confirm the sample identity, laboratory and batch relevance of report reference: ' + param('report') + '.';
  }
  if (purpose === 'Small vial for independent testing' && field('requirements')) field('requirements').value += '\nPlease confirm small-vial availability for independent testing, quantity and terms.';

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const labels = {company:'Company / name',email:'Email',country:'Destination country',product:'Product / specification',quantity:'Estimated quantity',frequency:'Purchase frequency',whatsapp:'WhatsApp',requirements:'Requirements',request_purpose:'Request type',source_url:'Product page'};
    const body = Object.entries(labels).filter(([key])=>data.has(key)).map(([key,label])=>label+': '+data.get(key)).join('\n');
    const subject = data.get('request_type') === 'COA documentation request' ? 'LotusBio COA documentation request' : 'LotusBio wholesale inquiry';
    let panel = form.querySelector('#email-fallback');
    if (!panel) {panel=document.createElement('div');panel.id='email-fallback';form.append(panel);}
    panel.replaceChildren();
    const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Sending your inquiry…';panel.append(status);
    const email=document.createElement('a');email.className='button';email.textContent='Open email draft';email.href='mailto:info@lotusbio.cn?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    const whatsapp=document.createElement('a');whatsapp.className='button';whatsapp.textContent='Open WhatsApp draft';whatsapp.href='https://wa.me/85265581902?text='+encodeURIComponent(body);whatsapp.target='_blank';whatsapp.rel='noopener';
    const copy=document.createElement('button');copy.type='button';copy.className='button';copy.textContent='Copy inquiry';copy.onclick=async()=>{try{await navigator.clipboard.writeText(body);status.textContent='Copied. Paste into an email to info@lotusbio.cn.';}catch{status.textContent='Copy is unavailable. Use the email or WhatsApp draft, or copy the fields manually.';}};
    panel.append(email,whatsapp,copy);
    const submit=form.querySelector('[type="submit"]');submit.disabled=true;
    const payload={subject,company:data.get('company'),email:data.get('email'),_replyto:data.get('email'),requirements:body};
    try {await window.sendLotusInquiry(payload);status.textContent='Your inquiry was accepted for delivery. Reply email: '+data.get('email')+'.';}
    catch {status.textContent='We could not confirm delivery. Your details remain in the form. Use an email or WhatsApp draft below.';}
    finally {submit.disabled=false;}
  });
});

// Native dialog keeps confirmation independent of any framework or hydration.
const gate = document.querySelector('#age-confirmation');
let accepted = false;
try { accepted = sessionStorage.getItem('lotusbio-rebuild-age') === 'accepted'; } catch {}
if (gate && !accepted) gate.showModal();
document.querySelector('#age-continue')?.addEventListener('click', () => {
  try { sessionStorage.setItem('lotusbio-rebuild-age', 'accepted'); } catch {}
  gate.close();
});
document.querySelector('#age-leave')?.addEventListener('click', () => { location.href = 'https://www.google.com/'; });
gate?.addEventListener('cancel', event => event.preventDefault());


// Keep the browser tab icon aligned with the green product-box brand mark.
const LOTUSBIO_FAVICON = '/assets/favicon.png';
(() => {
  let icon = document.querySelector('link[rel~="icon"]');
  if (!icon) {
    icon = document.createElement('link');
    icon.rel = 'icon';
    document.head.append(icon);
  }
  icon.type = 'image/png';
  icon.href = LOTUSBIO_FAVICON;
})();

// Use the transparent high-resolution LotusBio logo across shared site chrome.
const LOTUSBIO_SITE_LOGO = '/assets/logo.png';
(() => {
  document.querySelectorAll('img[src="/assets/logo.jpg"]').forEach((img) => {
    img.src = LOTUSBIO_SITE_LOGO;
    img.width = 1600;
    img.height = 486;
  });
})();

// Show both WhatsApp accounts as named contact cards.
(() => {
  const style = document.createElement('style');
  style.textContent = `
    .lb-support{grid-column:1/-1;min-width:0}
    .lb-support .lb-support-title{font-size:20px;line-height:1.3;letter-spacing:0;text-transform:none;margin:0 0 16px;color:inherit}
    .lb-support-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    .lb-support .lb-support-card{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;align-items:center;padding:20px;border:1px solid #d6e6df;border-radius:14px;background:#f4faf7;color:#112737;min-width:0}
    .lb-support .lb-support-avatar{display:block;width:52px;height:52px;max-width:none;margin:0;padding:7px;border-radius:50%;background:#fff;object-fit:contain;filter:none;opacity:1}
    .lb-support .lb-support-name{display:block;font-size:15px;font-weight:700;line-height:1.4}
    .lb-support .lb-support-role{display:block;margin-top:4px;font-size:12px;color:#526c63;line-height:1.4}
    .lb-support .lb-support-phone{display:block;grid-column:1/-1;margin:2px 0 0;font-size:16px;letter-spacing:.3px;color:#143e32;line-height:1.5}
    .lb-support .lb-support-button{display:flex;grid-column:1/-1;align-items:center;justify-content:center;gap:8px;margin:2px 0 0;padding:12px 14px;border-radius:8px;background:#176b4b;color:#fff;font-size:13px;font-weight:700;line-height:1.4;text-decoration:none}
    .lb-support .lb-support-button:hover{background:#105438;color:#fff}
    .lb-support .lb-support-phone:hover{text-decoration:underline;color:#176b4b}
    .lb-support a:focus-visible{outline:3px solid #199b89;outline-offset:4px}
    .inquiry .lb-support{margin-top:28px}
    .inquiry .lb-support-grid{grid-template-columns:1fr}
    .site-footer .lb-support{border-top:1px solid #ffffff25;padding-top:28px}
    @media(max-width:600px){.lb-support-grid{grid-template-columns:1fr}}
  `;
  document.head.append(style);
  const contacts = [
    {name:'LotusBio Support', role:'Customer service', phone:'+852 6558 1902', number:'85265581902'},
    {name:'LotusBio Support', role:'Customer service', phone:'+852 9273 4987', number:'85292734987'}
  ];
  function createContacts() {
    const section = document.createElement('section');
    section.className = 'lb-support';
    section.setAttribute('aria-label', 'WhatsApp customer service contacts');
    const heading = document.createElement('h2');
    heading.className = 'lb-support-title';
    heading.textContent = 'Contact us on WhatsApp';
    const grid = document.createElement('div');
    grid.className = 'lb-support-grid';
    contacts.forEach(contact => {
      const card = document.createElement('article');
      card.className = 'lb-support-card';
      const avatar = document.createElement('img');
      avatar.className = 'lb-support-avatar';
      avatar.src = '/assets/favicon.png';
      avatar.alt = 'LotusBio logo';
      avatar.width = 52;
      avatar.height = 52;
      const identity = document.createElement('div');
      const name = document.createElement('strong');
      name.className = 'lb-support-name';
      name.textContent = contact.name;
      const role = document.createElement('span');
      role.className = 'lb-support-role';
      role.textContent = contact.role;
      identity.append(name, role);
      const phone = document.createElement('a');
      phone.className = 'lb-support-phone';
      phone.href = 'https://wa.me/' + contact.number;
      phone.target = '_blank';
      phone.rel = 'noopener noreferrer';
      phone.textContent = contact.phone;
      phone.setAttribute('aria-label', contact.name + ' on WhatsApp: ' + contact.phone);
      const button = phone.cloneNode(false);
      button.className = 'lb-support-button';
      button.textContent = 'Chat on WhatsApp ↗';
      card.append(avatar, identity, phone, button);
      grid.append(card);
    });
    section.append(heading, grid);
    return section;
  }
  document.querySelectorAll('a.contact[href="https://wa.me/85292734987"]').forEach(primary => primary.replaceWith(createContacts()));
})();


// Cross-link the independent catalog with the official Lotus Bio manufacturer site.
// Use one meaningful navigation link instead of duplicating manufacturer content.
(() => {
  document.querySelectorAll('header nav').forEach(nav => {
    if (nav.querySelector('a[href="https://lbiopeptides.com/"]')) return;
    const link = document.createElement('a');
    link.href = 'https://lbiopeptides.com/';
    link.textContent = 'Official Website';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'Lotus Bio official manufacturer website');
    nav.append(link);
  });
  document.querySelectorAll('.site-footer').forEach(footer => {
    if (footer.querySelector('a[href="https://lbiopeptides.com/"]')) return;
    const company = [...footer.querySelectorAll('div')].find(div => div.querySelector('h2')?.textContent.trim() === 'Company');
    if (!company) return;
    const link = document.createElement('a');
    link.href = 'https://lbiopeptides.com/';
    link.rel = 'noopener';
    link.textContent = 'Official Manufacturer Website';
    company.append(link);
  });
})();


// Carry the buyer's current selection into drafts and the two contact forms.
(() => {
  const panel = document.querySelector('.product-order[data-product]');
  const selector = document.querySelector('#quote-spec');
  const quantity = document.querySelector('#quote-qty');
  if (!panel || !selector || !quantity) return;
  const country = document.querySelector('#product-country');
  const purpose = document.querySelector('#product-purpose');
  const controls = document.createElement('div');
  controls.className = 'lb-direct-inquiry';
  const email = document.createElement('a');
  email.className = 'button dark'; email.textContent = 'Email product inquiry';
  email.dataset.productEmail = '';
  const whatsapp = document.createElement('a');
  whatsapp.className = 'button mint'; whatsapp.textContent = 'WhatsApp product inquiry';
  whatsapp.dataset.productWhatsapp = ''; whatsapp.target = '_blank'; whatsapp.rel = 'noopener noreferrer';
  const note = document.createElement('small');
  note.textContent = 'Review the draft before sending. Availability, shipping and the documents for your proposed batch require confirmation.';
  controls.append(email, whatsapp, note);
  document.querySelector('#add-quote').after(controls);
  function refresh() {
    const name = panel.dataset.product;
    const count = Number(quantity.value);
    const valid = Number.isInteger(count) && count >= 1 && count <= 100000;
    const sku = selector.value.split('·').pop().trim().toUpperCase();
    const price = window.LOTUS_LISTED_PRICES?.[sku];
    const unit = window.LOTUS_LISTED_PRICE_UNITS?.[sku] === 'unit' ? 'unit' : 'box';
    const documents = window.lotusDocumentContext?.(name, selector.value) || '';
    const intent = purpose?.value || 'Product quotation';
    const priceText = typeof price === 'number' && valid
      ? '\nListed unit price: USD ' + price.toFixed(2) + ' / ' + unit + '\nListed subtotal: USD ' + (price * count).toFixed(2)
      : '\nListed price: Please confirm';
    const body = 'Lotus Bio product inquiry\nProduct: ' + name + '\nSpecification: ' + selector.value +
      '\nQuantity: ' + (valid ? count : '[enter a valid quantity]') + ' ' + unit + '(s)' + priceText +
      '\nDestination country: ' + (country?.value.trim() || '[please specify]') + '\nRequest: ' + intent +
      '\n' + documents + '\nShipping excluded. Please confirm availability, material lot, applicable batch documents and final quotation.' +
      (intent === 'Small vial for independent testing' ? '\nPlease confirm whether a small vial can be supplied for independent testing and the quantity and terms.' : '');
    document.querySelectorAll('[data-product-email]').forEach(a => a.href = 'mailto:info@lotusbio.cn?subject=' + encodeURIComponent(name + ' product inquiry') + '&body=' + encodeURIComponent(body));
    document.querySelectorAll('[data-product-whatsapp]').forEach(a => a.href = 'https://wa.me/85265581902?text=' + encodeURIComponent(body));
    document.querySelectorAll('[data-selection-request]').forEach(a => {
      const isCOA = a.hasAttribute('data-coa-request');
      const params = new URLSearchParams({product:name, spec:selector.value, quantity:valid ? count+' '+unit+'(s)' : '', country:country?.value.trim() || '', purpose:isCOA ? 'Raw-material COA and batch matching' : intent, source:location.pathname});
      a.href = (isCOA ? '/coas/' : '/wholesale/') + '?' + params.toString() + (isCOA ? '#request-coa' : '#inquiry');
    });
  }
  const targets = '[data-selection-request], [data-product-email], [data-product-whatsapp]';
  document.querySelectorAll(targets).forEach(a => a.addEventListener('click', e => {
    if (!quantity.reportValidity() || !Number.isInteger(Number(quantity.value))) {
      e.preventDefault(); document.querySelector('#quote-status').textContent = 'Enter a whole quantity between 1 and 100000.'; quantity.focus();
    } else refresh();
  }));
  selector.addEventListener('change', refresh);
  quantity.addEventListener('input', refresh);
  country?.addEventListener('input', refresh);
  purpose?.addEventListener('change', refresh);
  document.addEventListener('lotus-prices-ready', refresh);
  refresh();
})();

// The visible contact buttons beside a form use the same current fields as submission.
document.querySelectorAll('form[data-inquiry]').forEach(form => {
  const section = form.closest('section');
  if (!section) return;
  const links = [...section.querySelectorAll('a[href^="mailto:info@lotusbio.cn"], a[href^="https://wa.me/"]')];
  const destinations = new Map(links.map(a => [a, a.href.startsWith('https://wa.me/') ? new URL(a.href).pathname : null]));
  const refresh = () => {
    const data = new FormData(form);
    const labels = {product:'Product / specification',quantity:'Estimated quantity',country:'Destination country',request_purpose:'Request type',company:'Company / name',email:'Reply email',whatsapp:'WhatsApp',requirements:'Requirements',source_url:'Product page'};
    const body = 'Lotus Bio inquiry\n' + Object.entries(labels).filter(([key]) => data.get(key)).map(([key,label]) => label + ': ' + data.get(key)).join('\n');
    links.forEach(a => {
      const number = destinations.get(a);
      a.href = number ? 'https://wa.me' + number + '?text=' + encodeURIComponent(body) : 'mailto:info@lotusbio.cn?subject=Lotus%20Bio%20inquiry&body=' + encodeURIComponent(body);
    });
  };
  form.addEventListener('input', refresh); form.addEventListener('change', refresh); refresh();
});

(() => {
  const input = document.querySelector('#product-report-search');
  if (!input) return;
  const cards = [...document.querySelectorAll('[data-report-search]')];
  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => { card.hidden = !card.dataset.reportSearch.toLowerCase().includes(query); if (!card.hidden) visible++; });
    document.querySelector('#product-report-count').textContent = visible + ' products';
    document.querySelector('#product-report-empty').hidden = visible !== 0;
  });
})();
