import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { once } from 'node:events';
import { contact, tractors, makeEnquiry, whatsappUrl, isIndianMobile, filterTractors } from '../public/data.js';
import { createApp } from '../server.js';

test('contact configuration has expected fields', () => {
  assert.equal(contact.owner, 'Gopi');
  assert.equal(typeof contact.email, 'string');
  assert.equal(typeof contact.whatsapp, 'string');
  assert.equal(typeof contact.phone, 'string');
  assert.equal(typeof contact.mapsDirectionsUrl, 'string');
});
test('catalogue filters match power categories', () => {
  assert.equal(filterTractors(tractors, 'all').length, 4);
  assert.deepEqual(filterTractors(tractors, 'low').map(t=>t.name), ['735 FE']);
  assert.deepEqual(filterTractors(tractors, 'mid').map(t=>t.name), ['843 XT']);
  assert.deepEqual(filterTractors(tractors, 'high').map(t=>t.name), ['744 FE','855 FE']);
  assert.deepEqual(filterTractors(tractors, 'unknown'), []);
});
test('mobile validation accepts common Indian formats', () => {
  for (const value of ['9876543210','+91 98765 43210','919876543210']) assert.equal(isIndianMobile(value), true);
  for (const value of ['','123','1234567890','98765432100','abcdefghij']) assert.equal(isIndianMobile(value), false);
});
test('enquiries are encoded and never routed to a missing number', () => {
  const msg=makeEnquiry({name:'Demo',mobile:'9876543210',model:'744 FE',location:'Village',message:'A & B'});
  assert.match(msg,/Model: 744 FE/);
  assert.equal(whatsappUrl('',msg),'');
  const url=whatsappUrl('919876543210',msg);
  assert.equal(new URL(url).searchParams.get('text'),msg);
});
test('all local image references exist', async () => {
  const html=await readFile('src/legacy/home.html','utf8');
  const app=await readFile('public/app.js','utf8');
  const names=new Set([...html.matchAll(/\/images\/([^"'\s]+)/g)].map(m=>m[1]));
  for (const m of app.matchAll(/['"]([\w-]+\.(?:webp|jpg|png))['"]/g)) names.add(m[1]);
  for (const t of tractors) names.add(t.image);
  for (const name of names) await access(path.join('public/images',name));
  assert.ok(names.size >= 15);
});
test('page, assets and error responses are served correctly', async () => {
  const server=createApp().listen(0,'127.0.0.1');
  await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  try {
    for (const url of ['/','/app.js','/data.js','/styles.css','/images/field744.webp','/fonts/fonts.css']) {
      const response=await fetch(base+url);
      assert.equal(response.status,200,url);
      assert.ok((await response.arrayBuffer()).byteLength>0,url);
    }
    assert.equal((await fetch(base+'/missing.webp')).status,404);
    assert.equal((await fetch(base+'/',{method:'POST'})).status,405);
  } finally { server.close(); }
});


test('responsive styles cover mobile, tablet and reduced motion', async () => {
  const css=await readFile('public/styles.css','utf8');
  assert.match(css,/@media\s*\(max-width:\s*520px\)/);
  assert.match(css,/@media\s*\(max-width:\s*850px\)/);
  assert.match(css,/prefers-reduced-motion:\s*reduce/);
});

test('page sections, forms and accessible controls are present', async () => {
  const html = await readFile('src/legacy/home.html','utf8');
  for (const id of ['home','about','tractors','showroom','deliveries','farming','guidance','enquiry','detail-dialog','load-map']) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  for (const name of ['name','mobile','location','model','message']) {
    assert.match(html, new RegExp('name="' + name + '"'));
  }
  assert.match(html,/aria-expanded="false"/);
  assert.match(html,/Illustrative photographs/);
  assert.match(html,/Search area on Maps/);
});

test('local WebP and JPEG assets have valid file signatures', async () => {
  const { readdir } = await import('node:fs/promises');
  for (const name of await readdir('public/images')) {
    const bytes = await readFile(path.join('public/images',name));
    if (name.endsWith('.webp')) {
      assert.equal(bytes.toString('ascii',0,4),'RIFF',name);
      assert.equal(bytes.toString('ascii',8,12),'WEBP',name);
    } else if (name.endsWith('.jpg')) {
      assert.equal(bytes[0],0xff,name);
      assert.equal(bytes[1],0xd8,name);
    }
  }
});
