import { swarajModelGroups, contact, whatsappUrl, isIndianMobile } from './data.js';
import { initLanguage } from './language.js';
import { initLocationSelects } from './locations.js';

const form = document.querySelector('#lead-form');
const type = new URLSearchParams(location.search).get('type') || document.body.dataset.type || 'callback';
const config = {
  callback: { title:'How can I help you?', kicker:'Request a call back', intro:'Tell us a little about your requirement. Gopi can follow up using the contact details you provide.', kind:'Call back' },
  demo: { title:'How can I help you?', kicker:'Book a demo', intro:'Share your location and preferred tractor model to enquire about a demonstration.', kind:'Tractor demo' }
}[type] || { title:'How can we help you?', kicker:'Customer enquiry', intro:'Share your requirements with the Poolapalli showroom.', kind:'Enquiry' };
document.title = config.kicker + ' | Poolapalli Tractor Showroom';
document.querySelector('#page-title').textContent = config.title;
document.querySelector('#page-kicker').textContent = config.kicker;
document.querySelector('#page-intro').textContent = config.intro;
document.querySelector('#lead-submit').textContent = config.kind;
const model = form.elements.model;
const modelField = document.querySelector('#model-field');
function updateModelOptions() {
  const category = form.elements.category.value;
  modelField.hidden = category !== 'Tractor' && category !== 'Harvesters';
  model.required = !modelField.hidden;
  model.replaceChildren(new Option(category === 'Harvesters' ? 'Harvester Model' : 'Tractor Model',''));
  if (category === 'Harvesters') model.add(new Option('8200 Combine Harvester','8200 Combine Harvester'));
  if (category === 'Tractor') {
    for (const group of swarajModelGroups) {
      const optgroup = document.createElement('optgroup');
      optgroup.label = group.label;
      for (const name of group.models) optgroup.append(new Option('Swaraj ' + name,name));
      model.add(optgroup);
    }
    model.add(new Option('Not sure yet','Not sure yet'));
  }
}
form.querySelectorAll('[name="category"]').forEach(input => input.addEventListener('change',updateModelOptions));
updateModelOptions();
const state = form.elements.state, district = form.elements.district, mandal = form.elements.mandal;
initLocationSelects(form);
form.elements.mobile.addEventListener('input', () => form.elements.mobile.setCustomValidity(''));
form.addEventListener('submit',event => {
  event.preventDefault();
  if (!isIndianMobile(form.elements.mobile.value)) {
    form.elements.mobile.setCustomValidity('Enter a valid Indian mobile number.');
    form.elements.mobile.reportValidity();
    return;
  }
  const values = new FormData(form);
  const category = values.get('category') || config.kind;
  const message = [
    'Hello ' + contact.owner + ', I would like to make a ' + category.toLowerCase() + ' enquiry.',
    'Enquiry type: ' + category,
    ...(values.get('model') ? [(category === 'Harvesters' ? 'Harvester model: ' : 'Tractor model: ') + values.get('model')] : []),
    'Name: ' + values.get('name'),
    'Mobile: ' + values.get('mobile'),
    'Email: ' + (values.get('email') || 'Not provided'),
    'State: ' + (values.get('state') || ''),
    'District: ' + (values.get('district') || ''),
    'Mandal: ' + (values.get('mandal') || ''),
    'Message: ' + (values.get('message') || 'Please contact me about this enquiry.')
  ].join('\n');
  const link = whatsappUrl(contact.whatsapp,message);
  const result = document.querySelector('#form-result');
  result.hidden = false;
  result.replaceChildren();
  const notice = document.createElement('p');
  notice.textContent = link ? 'Your enquiry is ready. Continue in WhatsApp to send it to the showroom.' : 'WhatsApp contact is not configured. Please use the email or phone shown below.';
  result.append(notice);
  if (link) {
    const anchor = document.createElement('a');
    anchor.className = 'button lead-submit';
    anchor.href = link;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = 'Continue to WhatsApp ↗';
    result.append(anchor);
  }
});
document.querySelector('#lead-email').href = 'mailto:' + contact.email;
document.querySelector('#lead-email').textContent = contact.email;
document.querySelector('#lead-phone').href = 'tel:' + contact.phone;
document.querySelector('#lead-phone').textContent = contact.phone;
initLanguage();


