import { contact, whatsappUrl, isIndianMobile } from './data.js';
import { initLanguage } from './language.js';
import { initLocationSelects } from './locations.js';
const form = document.querySelector('#feedback-form');
initLocationSelects(form);
form.addEventListener('submit',event => {
  event.preventDefault();
  if (!isIndianMobile(form.elements.mobile.value)) {
    form.elements.mobile.setCustomValidity('Enter a valid Indian mobile number.');
    form.elements.mobile.reportValidity();
    return;
  }
  const values = new FormData(form);
  const message = [
    'Hello ' + contact.owner + ', I would like to share service / parts feedback.',
    'Feedback type: ' + values.get('category'),
    'Name: ' + values.get('name'),
    'Mobile: ' + values.get('mobile'),
    'Email: ' + (values.get('email') || 'Not provided'),
    'State: ' + (values.get('state') || ''),
    'District: ' + (values.get('district') || ''),
    'Mandal: ' + (values.get('mandal') || ''),
    'Feedback: ' + values.get('message')
  ].join('\n');
  const result = document.querySelector('#form-result');
  result.hidden = false;
  result.replaceChildren();
  const notice = document.createElement('p');
  notice.textContent = 'Your feedback is ready. Continue in WhatsApp to share it with the showroom.';
  result.append(notice);
  const link = document.createElement('a');
  link.className = 'button primary lead-submit';
  link.href = whatsappUrl(contact.whatsapp,message);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Continue to WhatsApp ↗';
  result.append(link);
});
form.elements.mobile.addEventListener('input',() => form.elements.mobile.setCustomValidity(''));
initLanguage();


