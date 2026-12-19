/* Set verified contact details before publishing. WhatsApp uses country code + number, digits only. */
export const contact = {
  owner: 'Gopi',
  location: 'Poolapalli Y Junction, Andhra Pradesh, India',
  email: 'tharun.esta@revantaai.com',
  whatsapp: '919014719422',
  phone: '+919014719422',
  mapsDirectionsUrl: ''
};
export const tractors = [
  {name:'735 FE', hp:'31–40 HP', engine:'2,734 cc', lift:'1,650 kg', brakes:'Oil-immersed', drive:'2WD', image:'prod735.webp', use:'Everyday cultivation, soil preparation and compatible trailer work', source:'https://www.swarajtractors.com/swaraj-735-fe-tractor'},
  {name:'744 FE', hp:'46–50 HP', engine:'3,307 cc', lift:'2,000 kg', brakes:'Oil-immersed', drive:'2WD', image:'prod744.webp', use:'Ploughing and heavier soil preparation with compatible implements', source:'https://www.swarajtractors.com/swaraj-744-fe-tractor'},
  {name:'855 FE', hp:'46–50 HP', engine:'3,478 cc', lift:'2,000 kg', brakes:'Oil-immersed', drive:'2WD', image:'prod855.webp', use:'Heavy cultivation, rotavation and agricultural haulage', source:'https://www.swarajtractors.com/swaraj-855-fe-tractor'},
  {name:'843 XT', hp:'45 HP', engine:'2,734 cc', lift:'1,800 kg', brakes:'Oil-immersed', drive:'2WD', image:'prod843xt.webp', use:'Puddling and compatible baling applications', source:'https://www.swarajtractors.com/swaraj-843-xt-tractor'}
];
export const swarajModelGroups = [
  {label:'Lightweight Compact Tractors',models:['Target 630 4WD','Target 625 2WD','Target 625 4WD']},
  {label:'Protek Tractors',models:['855 FE Protek']},
  {label:'11.18 kW (15 HP)',models:['717']},
  {label:'14.91–22.37 kW (20–30 HP)',models:['724 XM Orchard NT','724 XM Orchard','724 XM','825 XM','724 4WD']},
  {label:'22.37–29.82 kW (31–40 HP)',models:['735 FE','733 FE','735 FEeR','834 FE']},
  {label:'29.82–33.09 kW (41–45 HP)',models:['735 XT','843 XM','742 XT','735 XT 4WD','843 XT']},
  {label:'33.56–37.28 kW (46–50 HP)',models:['744 FE','855 FE','855 FE 4WD','744 XT','744 FE 4WD']},
  {label:'44.74–48.47 kW (61–65 HP)',models:['963 FE']},
  {label:'49.2–52.1 kW (66–70 HP)',models:['969 FE']}
];
export const swarajModels = swarajModelGroups.flatMap(group => group.models);
export function makeEnquiry(data) {
  const category = data.category || 'Tractor';
  return ['Hello Gopi, I would like to enquire about ' + category + '.', '',
    'Enquiry type: ' + category, 'Name: ' + data.name, 'Mobile: ' + data.mobile,
    ...(data.model ? ['Model: ' + data.model] : []),
    'Location: ' + data.location, 'Message: ' + (data.message || 'Please share more details.')].join('\n');
}
export function whatsappUrl(number, message) {
  const digits = number.replace(/\D/g,'');
  return digits.length >= 10 && digits.length <= 15 ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message) : '';
}


export function isIndianMobile(value) {
  return /^(?:\+91|91)?[6-9]\d{9}$/.test(value.trim().replace(/[\s()-]/g,''));
}
export function filterTractors(items, filter) {
  const categories = {low:'31–40 HP', mid:'41–45 HP', high:'46–50 HP'};
  return filter === 'all' ? items : items.filter(item => item.hp === categories[filter] || (filter === 'mid' && item.hp === '45 HP'));
}
