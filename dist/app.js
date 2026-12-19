import { contact, tractors, swarajModelGroups, makeEnquiry, whatsappUrl, isIndianMobile, filterTractors } from './data.js';
import { initLanguage } from './language.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icons = {
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  wa: '<path d="M20 11.5a8 8 0 0 1-12 7L3 20l1.5-4.5A8 8 0 1 1 20 11.5Z"/><path d="M9 7c-2 3 3 8 6 7l1-2-3-1-1 1-2-2 1-1-1-2Z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || '') + '</svg>';
}
$$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

const menu = $('.menu-toggle');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open navigation');
  $('.navigation').classList.remove('open');
  const group = $('.nav-group');
  if (group) group.open = false;
}
menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') return closeMenu();
  menu.setAttribute('aria-expanded', 'true');
  menu.setAttribute('aria-label', 'Close navigation');
  $('.navigation').classList.add('open');
});
$$('.navigation a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.addEventListener('resize', () => { if (innerWidth > 850) closeMenu(); });

const slides = [
  { image:'field744.webp', name:'Swaraj 744 FE', alt:'Blue Swaraj 744 FE ploughing a field' },
  { image:'field735.webp', name:'Swaraj 735 FE', alt:'Blue Swaraj 735 FE beside a flowering field' },
  { image:'field744xt.webp', name:'Swaraj 744 XT', alt:'Blue Swaraj 744 XT in a cultivated field' }
];
let slide = 0;
const bars = $('#slide-bars');
slides.forEach((item, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Show ' + item.name);
  button.addEventListener('click', () => showSlide(index));
  bars.append(button);
});
function showSlide(index) {
  slide = (index + slides.length) % slides.length;
  const item = slides[slide];
  const image = $('#hero-image');
  image.src = '/images/' + item.image;
  image.alt = item.alt;
  $('#slide-number').textContent = String(slide + 1).padStart(2, '0');
  $('#hero-caption').textContent = item.name + ' · Field imagery';
  [...bars.children].forEach((button, i) => {
    button.classList.toggle('active', i === slide);
    button.setAttribute('aria-pressed', String(i === slide));
  });
}
$('#prev-slide').addEventListener('click', () => showSlide(slide - 1));
$('#next-slide').addEventListener('click', () => showSlide(slide + 1));
showSlide(0);

const dialog = $('#detail-dialog');
let lastFocus;
let restoreFocus = true;
function openDialog(html) {
  if (!dialog.open) lastFocus = document.activeElement;
  $('#dialog-content').innerHTML = html;
  if (!dialog.open) dialog.showModal();
  $('.close-dialog').focus();
}
$('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  if (restoreFocus && lastFocus?.isConnected) lastFocus.focus();
  restoreFocus = true;
});

const form = $('#enquiry-form');
const modelSelect = form.elements.model;
const homeModelField = $('#home-model-field');
function updateHomeModels() {
  if (!form.elements.category || !modelSelect || !homeModelField) return;
  const category = form.elements.category.value;
  homeModelField.hidden = category !== 'Tractor' && category !== 'Harvesters';
  modelSelect.required = !homeModelField.hidden;
  modelSelect.replaceChildren(new Option(category === 'Harvesters' ? 'Harvester Model' : 'Tractor Model', ''));
  if (category === 'Harvesters') modelSelect.add(new Option('8200 Combine Harvester', '8200 Combine Harvester'));
  if (category === 'Tractor') {
    for (const group of swarajModelGroups) {
      const optgroup = document.createElement('optgroup'); optgroup.label = group.label;
      for (const name of group.models) optgroup.append(new Option('Swaraj ' + name, name));
      modelSelect.add(optgroup);
    }
    modelSelect.add(new Option('Not sure yet', 'Not sure yet'));
  }
}
form.querySelectorAll('[name="category"]').forEach(input => input.addEventListener('change', updateHomeModels));
updateHomeModels();
function goToEnquiry(model = '', message = '') {
  if (dialog.open) { restoreFocus = false; dialog.close(); }
  if (model) modelSelect.value = model;
  if (message && !form.elements.message.value) form.elements.message.value = message;
  location.hash = 'enquiry';
  form.elements.name.focus({ preventScroll:true });
}

let activeFilter = 'all';
let featuredIndex = 0;
function renderFeature() {
  const visible = filterTractors(tractors, activeFilter);
  const item = visible[featuredIndex] || visible[0];
  const index = tractors.indexOf(item);
  $('#feature-stage').innerHTML =
    '<div class="feature-art"><span class="feature-watermark" aria-hidden="true">' + item.name.split(' ')[0] + '</span>' +
    '<img src="/images/' + item.image + '" alt="Swaraj ' + item.name + ' tractor">' +
    '<span class="feature-art-label">Swaraj collection / ' + String(index + 1).padStart(2,'0') + '</span></div>' +
    '<div class="feature-info"><div class="feature-kicker"><i></i> Featured model</div>' +
    '<h3>Swaraj ' + item.name + '</h3><p>' + item.use + '.</p>' +
    '<div class="feature-specs"><div><small>Power category</small><strong>' + item.hp + '</strong></div>' +
    '<div><small>Hydraulic lift</small><strong>' + item.lift + '</strong></div></div>' +
    '<div class="feature-actions"><button type="button" class="button primary" data-feature-enquire="' + index + '">Enquire about model ↗</button>' +
    '<button type="button" class="inline-link" data-feature-detail="' + index + '">Full specifications ↗</button></div>' +
    '<div class="feature-controls"><span>' + String(featuredIndex + 1).padStart(2,'0') + ' / ' + String(visible.length).padStart(2,'0') + '</span>' +
    '<div><button type="button" data-feature-step="-1" aria-label="Previous featured model">←</button>' +
    '<button type="button" data-feature-step="1" aria-label="Next featured model">→</button></div></div></div>';
}
function renderProducts() {
  renderFeature();
  $('#product-grid').innerHTML = filterTractors(tractors, activeFilter).map(item => {
    const index = tractors.indexOf(item);
    return '<article class="product-card"><div class="product-image"><img src="/images/' + item.image + '" alt="Swaraj ' + item.name + ' tractor" loading="lazy"><span>' + item.hp + '</span></div>' +
      '<div class="product-copy"><h3>Swaraj ' + item.name + '</h3><p>' + item.use + '.</p>' +
      '<div class="product-spec"><span>' + item.engine + '</span><span>' + item.drive + '</span></div>' +
      '<div class="product-actions"><button type="button" data-enquire="' + index + '">Enquire Now ↗</button><button type="button" data-detail="' + index + '">View specs</button></div></div></article>';
  }).join('');
}
$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  featuredIndex = 0;
  $$('[data-filter]').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  renderProducts();
}));
function showSpecs(index) {
    const item = tractors[index];
    const specs = [['Power category',item.hp],['Engine displacement',item.engine],['Hydraulic lift',item.lift],['Drive',item.drive],['Brakes',item.brakes]];
    openDialog('<img class="dialog-image" src="/images/' + item.image + '" alt="Swaraj ' + item.name + '"><div class="dialog-body"><h2>Swaraj ' + item.name + '</h2><p>' + item.use + '.</p>' +
      '<div class="spec-table">' + specs.map(([key,value]) => '<div><strong>' + key + '</strong>' + value + '</div>').join('') + '</div>' +
      '<p>Confirm the configuration and availability when enquiring.</p><a class="inline-link" href="' + item.source + '" target="_blank" rel="noopener noreferrer">Manufacturer specifications ↗</a><br>' +
      '<button type="button" class="button primary" id="dialog-enquire">Enquire about this model ↗</button></div>');
    $('#dialog-enquire').addEventListener('click', () => goToEnquiry(item.name));
}
$('#feature-stage').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.featureEnquire !== undefined) goToEnquiry(tractors[+button.dataset.featureEnquire].name);
  if (button.dataset.featureDetail !== undefined) showSpecs(+button.dataset.featureDetail);
  if (button.dataset.featureStep !== undefined) {
    const count = filterTractors(tractors, activeFilter).length;
    featuredIndex = (featuredIndex + Number(button.dataset.featureStep) + count) % count;
    renderFeature();
    const controls = $('#feature-stage').querySelectorAll('[data-feature-step]');
    controls[Number(button.dataset.featureStep) < 0 ? 0 : 1]?.focus();
  }
});
$('#product-grid').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.enquire !== undefined) goToEnquiry(tractors[+button.dataset.enquire].name);
  if (button.dataset.detail !== undefined) showSpecs(+button.dataset.detail);
});
renderProducts();

const showroom = [
  { title:'Tractor display entrance', image:'showroom-glass.jpg' },
  { title:'Office and reception', image:'showroom-office.jpg' },
  { title:'Tractor display range', image:'showroom-range.webp' }
];
const deliveries = [
  { title:'A key handover', image:'key-handover.webp', source:'https://www.youtube.com/watch?v=nslN5znBXzg' },
  { title:'A decorated tractor', image:'delivery-illustration.webp', source:'https://www.youtube.com/watch?v=B1egNteZYlA' }
];
function photoGallery(selector, items, kind) {
  const container = $(selector);
  container.innerHTML = items.map((item, index) =>
    '<button type="button" class="photo-tile" data-photo="' + index + '"><img src="/images/' + item.image + '" alt="' + item.title + ' · illustrative photograph" loading="lazy">' +
    '<span><strong>' + item.title + '</strong><b aria-hidden="true">↗</b></span></button>').join('');
  container.addEventListener('click', event => {
    const button = event.target.closest('[data-photo]');
    if (!button) return;
    function showPhoto(index) {
      const item = items[index];
      openDialog('<img class="dialog-image" src="/images/' + item.image + '" alt="' + item.title + '"><div class="dialog-body"><h2>' + item.title + '</h2>' +
        '<p>Illustrative ' + kind + ' photograph. This does not document the Poolapalli dealership or its customers.</p>' +
        (item.source ? '<a class="inline-link" href="' + item.source + '" target="_blank" rel="noopener noreferrer">Video source ↗</a><br>' : '') +
        '<button type="button" class="button primary" id="next-photo">Next photograph →</button></div>');
      $('#next-photo').addEventListener('click', () => showPhoto((index + 1) % items.length));
    }
    showPhoto(+button.dataset.photo);
  });
}
photoGallery('#showroom-gallery', showroom, 'showroom');
photoGallery('#delivery-gallery', deliveries, 'delivery');

const farming = [
  ['Paddy fields','paddy-field.webp','Discuss wet-field traction, tyre configuration and implement compatibility.'],
  ['Ploughing','field-landscape.webp','Match the plough size to soil conditions and tractor power.'],
  ['Rotavator work','rotavation.webp','Check PTO power and implement width for the desired seedbed.'],
  ['Cultivation','field717.webp','Consider row spacing and soil conditions when choosing a cultivator.'],
  ['Trailer transport','haulage.webp','Discuss load limits, braking and the route before choosing a trailer.'],
  ['Village roads','farm-transport.webp','Match the tractor and load to the road and local requirements.']
];
$('#farming-grid').innerHTML = farming.map(([name, image], index) =>
  '<button class="farm-tile" type="button" data-farm="' + index + '"><img src="/images/' + image + '" alt="Illustrative ' + name + ' image" loading="lazy"><span>' +
  '<small>FIELD ' + String(index + 1).padStart(2,'0') + '</small><strong>' + name + '</strong><b aria-hidden="true">↗</b></span></button>').join('');
$('#farming-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-farm]');
  if (!button) return;
  const [name, image, description] = farming[+button.dataset.farm];
  openDialog('<img class="dialog-image" src="/images/' + image + '" alt="Illustrative ' + name + '"><div class="dialog-body"><h2>' + name + '</h2><p>' + description + '</p><button type="button" class="button primary" id="farm-enquire">Discuss your needs ↗</button></div>');
  $('#farm-enquire').addEventListener('click', () => goToEnquiry('Not sure yet', 'I would like to discuss ' + name.toLowerCase() + ' for my farm.'));
});
$$('[data-demo]').forEach(button => button.addEventListener('click', () =>
  goToEnquiry('Not sure yet', 'I would like to ask about a tractor demonstration.')));

function contactLink(container, text, href, external = false) {
  const link = document.createElement('a');
  link.className = 'inline-link';
  link.textContent = text;
  link.href = href;
  if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
  container.append(link);
}
const wa = whatsappUrl(contact.whatsapp, '');
const utilityCall = $('#utility-call');
if (contact.phone) utilityCall.href = 'tel:' + contact.phone;
else utilityCall.hidden = true;
for (const container of [$('#contact-links'), $('#footer-contact')].filter(Boolean)) {
  if (contact.email) contactLink(container, 'Email Gopi ↗', 'mailto:' + contact.email);
  if (contact.phone) contactLink(container, 'Call Gopi ↗', 'tel:' + contact.phone);
  if (wa) contactLink(container, 'WhatsApp Gopi ↗', wa, true);
}
if (contact.mapsDirectionsUrl) {
  $('#map-link').href = contact.mapsDirectionsUrl;
  $('#map-link').textContent = 'Get directions ↗';
  $('#map-note').textContent = 'Directions to the configured showroom location.';
}
$('#load-map').addEventListener('click', () => {
  const preview = $('#map-preview');
  const button = $('#load-map');
  if (!preview.firstChild) {
    const frame = document.createElement('iframe');
    frame.title = 'Google Maps search area for Poolapalli Y Junction';
    frame.src = 'https://maps.google.com/maps?q=Poolapalli%20Y%20Junction%2C%20Andhra%20Pradesh%2C%20India&output=embed';
    frame.className = 'map-preview';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    preview.append(frame);
  }
  preview.hidden = !preview.hidden;
  button.setAttribute('aria-expanded', String(!preview.hidden));
  button.textContent = preview.hidden ? 'View area map' : 'Hide area map';
});
$$('[data-whatsapp]').forEach(button => button.addEventListener('click', () => {
  if (wa) {
    window.open(whatsappUrl(contact.whatsapp, 'Hello ' + contact.owner + ', I would like to enquire about a Swaraj tractor.'), '_blank', 'noopener,noreferrer');
  } else {
    openDialog('<div class="dialog-body"><h2>WhatsApp enquiries</h2><p>The WhatsApp contact is awaiting confirmation. You can prepare and copy your enquiry in the form.</p><button type="button" class="button primary" id="prepare-enquiry">Prepare enquiry ↗</button></div>');
    $('#prepare-enquiry').addEventListener('click', () => goToEnquiry());
  }
}));
form.elements.mobile.addEventListener('input', () => form.elements.mobile.setCustomValidity(''));
['name','location'].forEach(key => form.elements[key].addEventListener('input', () => form.elements[key].setCustomValidity('')));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!isIndianMobile(form.elements.mobile.value)) {
    form.elements.mobile.setCustomValidity('Enter a valid 10-digit Indian mobile number, optionally with +91.');
    form.elements.mobile.reportValidity();
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  for (const key of ['name','location']) {
    if (!String(data[key]).trim()) {
      form.elements[key].setCustomValidity('Please enter a value.');
      form.elements[key].reportValidity();
      return;
    }
  }
  const message = makeEnquiry(data);
  const url = whatsappUrl(contact.whatsapp, message);
  const result = $('#form-result');
  result.hidden = false;
  result.replaceChildren();
  const heading = document.createElement('strong');
  heading.textContent = url ? 'Your enquiry is ready to share.' : 'Enquiry prepared. WhatsApp contact is awaiting confirmation.';
  result.append(heading);
  const preview = document.createElement('textarea');
  preview.readOnly = true;
  preview.rows = 6;
  preview.value = message;
  preview.setAttribute('aria-label', 'Prepared enquiry');
  result.append(preview);
  if (url) contactLink(result, 'Open WhatsApp ↗', url, true);
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'inline-link';
  copy.textContent = 'Copy enquiry';
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(message); copy.textContent = 'Copied'; }
    catch { preview.focus(); preview.select(); copy.textContent = 'Select and copy text'; }
  });
  result.append(copy);
  result.scrollIntoView({ block:'nearest', behavior:'smooth' });
});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold:.08 });
  $$('.section-heading, .about-grid, .guidance-grid, .enquiry-grid').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}
$$('[data-nav-filter]').forEach(link => link.addEventListener('click', () => {
  const filter = $$('[data-filter]').find(button => button.dataset.filter === link.dataset.navFilter);
  filter?.click();
}));
$$('[data-nav-model]').forEach(link => link.addEventListener('click', () => {
  const all = $$('[data-filter]').find(button => button.dataset.filter === 'all');
  all?.click();
  const index = tractors.findIndex(item => item.name === link.dataset.navModel);
  if (index >= 0) { featuredIndex = index; renderFeature(); }
}));
if (document.createTreeWalker) initLanguage();
