const API = 'https://lgd-json-api.vercel.app/api';
const stateNames = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
function option(select,label,value='') { select.add(new Option(label,value)); }
async function getRows(path) {
  const response = await fetch(API + path);
  if (!response.ok) throw new Error('Location data unavailable');
  const body = await response.json();
  return Array.isArray(body.data) ? body.data : [];
}
function codeOf(row, level) {
  return row.code ?? row.lgdCode ?? row[level + 'Code'] ?? row.id ?? row.name;
}
function nameOf(row, level) {
  return row.name ?? row[level + 'Name'] ?? row.label;
}
function showLocationStatus(message) {
  const status = document.querySelector('#location-status');
  if (status) status.textContent = message;
}
export async function initLocationSelects(form) {
  const state = form.elements.state, district = form.elements.district, mandal = form.elements.mandal;
  const stateCodes = new Map();
  for (const name of stateNames) option(state,name,name);
  try {
    const rows = await getRows('/states?limit=100');
    for (const row of rows) {
      const name = nameOf(row,'state');
      if (!name) continue;
      const code = String(codeOf(row,'state'));
      stateCodes.set(name.toLowerCase(),code);
    }
    if (stateCodes.size) {
      state.replaceChildren(new Option('State *',''));
      for (const row of rows) {
        const name = nameOf(row,'state');
        if (name) option(state,name,String(codeOf(row,'state')));
      }
    }
  } catch {
    showLocationStatus('The live district directory needs an internet connection.');
  }
  async function fill(path,select,placeholder,fallbackName) {
    select.replaceChildren(new Option(placeholder,''));
    select.disabled = true;
    try {
      let rows = await getRows(path + (path.includes('?') ? '&' : '?') + 'limit=100');
      const pages = rows.length >= 100 ? 100 : 1;
      for (let page=2; page<=pages; page++) {
        const more = await getRows(path + (path.includes('?') ? '&' : '?') + 'limit=100&page=' + page);
        rows.push(...more);
        if (more.length < 100) break;
      }
      for (const row of rows) {
        const name = nameOf(row,fallbackName);
        if (name) option(select,name,String(codeOf(row,fallbackName)));
      }
      if (!rows.length) throw new Error('No options');
      select.disabled = false;
    } catch {
      showLocationStatus('The live location directory is unavailable. Please try again when connected to the internet.');
    }
  }
  state.addEventListener('change', async () => {
    district.replaceChildren(new Option('District *',''));
    mandal.replaceChildren(new Option('Mandal *',''));
    district.disabled = true;
    mandal.disabled = true;
    if (!state.value) return;
    const code = stateCodes.get(state.selectedOptions[0]?.textContent.toLowerCase()) || state.value;
    await fill('/districts?stateCode=' + encodeURIComponent(code),district,'District *','district');
  });
  district.addEventListener('change', () => {
    mandal.replaceChildren(new Option('Mandal *',''));
    mandal.disabled = true;
    if (state.value && !district.disabled && district.value) fill('/subdistricts?districtCode=' + encodeURIComponent(district.value),mandal,'Mandal *','subdistrict');
  });
}
