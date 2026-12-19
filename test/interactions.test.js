import test from 'node:test';
import assert from 'node:assert/strict';

class Element {
  constructor() {
    this.dataset = {};
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.value = '';
    this.isConnected = true;
    const classes = new Set();
    this.classList = {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle: (name, on) => on ? classes.add(name) : classes.delete(name)
    };
  }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  setAttribute(key, value) { this.attributes[key] = value; }
  getAttribute(key) { return this.attributes[key]; }
  append(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  get firstChild() { return this.children[0]; }
  focus() { document.activeElement = this; }
  select() {}
  querySelectorAll() { return []; }
  scrollIntoView() {}
  setCustomValidity(value) { this.validation = value; }
  reportValidity() { return !this.validation; }
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
  fire(type, event = {}) {
    for (const fn of [...(this.listeners[type] || [])]) fn({ target: this, preventDefault() {}, ...event });
  }
}

test('showroom controls, catalogue, galleries, map and enquiry work together', async () => {
  const elements = new Map();
  const get = key => {
    if (!elements.has(key)) elements.set(key, new Element());
    return elements.get(key);
  };
  const filters = ['all','low','mid','high'].map(filter => {
    const el = new Element(); el.dataset.filter = filter; return el;
  });
  const demo = new Element();
  const whatsapp = new Element();
  get('#map-preview').hidden = true;
  const form = get('#enquiry-form');
  form.elements = Object.fromEntries(['name','mobile','location','model','message'].map(key => [key,new Element()]));
  form.elements.model.add = option => form.elements.model.append(option);
  globalThis.document = {
    activeElement: null,
    querySelector: get,
    querySelectorAll: selector => selector === '[data-filter]' ? filters :
      selector === '[data-demo]' ? [demo] : selector === '[data-whatsapp]' ? [whatsapp] : [],
    createElement: () => new Element(),
    addEventListener() {}
  };
  let openedUrl = '';
  globalThis.window = { addEventListener() {}, open(url) { openedUrl = url; } };
  globalThis.innerWidth = 390;
  globalThis.location = { hash: '' };
  globalThis.Option = class { constructor(text, value) { this.text = text; this.value = value; } };
  globalThis.FormData = class {
    constructor(form) { this.form = form; }
    *[Symbol.iterator]() {
      for (const [key, field] of Object.entries(this.form.elements)) yield [key,field.value];
    }
  };
  await import('../public/app.js');
  get('.menu-toggle').fire('click');
  assert.equal(get('.menu-toggle').getAttribute('aria-expanded'),'true');
  assert.ok(get('.navigation').classList.contains('open'));
  get('.menu-toggle').fire('click');
  assert.equal(get('.menu-toggle').getAttribute('aria-expanded'),'false');
  get('#next-slide').fire('click');
  assert.equal(get('#hero-image').src,'/images/field735.webp');
  get('#prev-slide').fire('click');
  assert.equal(get('#slide-number').textContent,'01');
  filters[2].fire('click');
  assert.match(get('#product-grid').innerHTML,/843 XT/);
  assert.doesNotMatch(get('#product-grid').innerHTML,/735 FE/);
  assert.match(get('#feature-stage').innerHTML,/843 XT/);
  get('#feature-stage').fire('click',{target:{closest:()=>({dataset:{featureDetail:'3'}})}});
  assert.equal(get('#detail-dialog').open,true);
  get('.close-dialog').fire('click');
  const delegated = dataset => ({ closest: () => ({ dataset }) });
  get('#product-grid').fire('click',{target:delegated({detail:'3'})});
  assert.equal(get('#detail-dialog').open,true);
  assert.match(get('#dialog-content').innerHTML,/1,800 kg/);
  get('#dialog-enquire').fire('click');
  assert.equal(form.elements.model.value,'843 XT');
  assert.equal(location.hash,'enquiry');
  get('#showroom-gallery').fire('click',{target:delegated({photo:'0'})});
  assert.match(get('#dialog-content').innerHTML,/Tractor display entrance/);
  get('#next-photo').fire('click');
  assert.match(get('#dialog-content').innerHTML,/Office and reception/);
  get('.close-dialog').fire('click');
  get('#delivery-gallery').fire('click',{target:delegated({photo:'0'})});
  assert.match(get('#dialog-content').innerHTML,/key handover/);
  get('.close-dialog').fire('click');
  get('#farming-grid').fire('click',{target:delegated({farm:'2'})});
  get('#farm-enquire').fire('click');
  assert.match(form.elements.message.value,/rotavator work/);
  demo.fire('click');
  whatsapp.fire('click');
  assert.match(openedUrl,/^https:\/\/wa\.me\/919014719422\?text=/);
  get('#load-map').fire('click');
  assert.equal(get('#load-map').getAttribute('aria-expanded'),'true');
  assert.equal(get('#map-preview').children.length,1);
  get('#load-map').fire('click');
  assert.equal(get('#map-preview').hidden,true);
  form.elements.mobile.value = '123';
  form.fire('submit');
  assert.match(form.elements.mobile.validation,/valid/);
  Object.assign(form.elements.name,{value:'Test farmer'});
  Object.assign(form.elements.mobile,{value:'9876543210'});
  Object.assign(form.elements.location,{value:'Test village'});
  form.fire('submit');
  assert.equal(get('#form-result').hidden,false);
  assert.match(get('#form-result').children[1].value,/Model: Not sure yet/);
});
