const form = document.querySelector('#request-form');
const steps = [...document.querySelectorAll('.form-step')];
const labels = [...document.querySelectorAll('[data-step-label]')];
const backButton = document.querySelector('.back-button');
const nextButton = document.querySelector('.next-button');
const submitButton = document.querySelector('.submit-button');
const printButton = document.querySelector('.print-button');
const contactMethod = document.querySelector('#contact-method');
const contactTarget = document.querySelector('#contact-target');
const customerType = document.querySelector('#customer-type');
const businessFields = document.querySelector('#business-fields');
const creative = document.querySelector('#creative');
let currentStep = 0;

function showStep(index) {
  currentStep = index;
  steps.forEach((step, i) => { step.hidden = i !== index; });
  labels.forEach((label, i) => {
    label.classList.toggle('active', i === index);
    label.classList.toggle('complete', i < index);
    if (i === index) label.setAttribute('aria-current', 'step');
    else label.removeAttribute('aria-current');
  });
  backButton.hidden = index === 0;
  nextButton.hidden = index === steps.length - 1;
  submitButton.hidden = index !== steps.length - 1;
  printButton.hidden = index !== steps.length - 1;
}

function validateStep(index) {
  const ageFrom = document.querySelector('#age-from');
  const ageTo = document.querySelector('#age-to');
  ageFrom.setCustomValidity(index === 1 && ageTo.value !== '65+' && Number(ageFrom.value) > Number(ageTo.value)
    ? 'De minimumleeftijd mag niet hoger zijn dan de maximumleeftijd.' : '');
  for (const field of steps[index].querySelectorAll('input, select, textarea')) {
    if (!field.checkValidity()) {
      field.reportValidity();
      return false;
    }
  }
  return true;
}

nextButton.addEventListener('click', () => {
  if (validateStep(currentStep)) showStep(currentStep + 1);
});
backButton.addEventListener('click', () => showStep(currentStep - 1));

contactMethod.addEventListener('change', () => {
  const website = contactMethod.value === 'Website';
  document.querySelector('#contact-target-label').innerHTML = `${website ? 'Websitelink' : 'Telefoonnummer'} <span>*</span>`;
  contactTarget.type = website ? 'url' : 'tel';
  contactTarget.placeholder = website ? 'https://' : 'Telefoonnummer';
});

customerType.addEventListener('change', () => {
  const business = customerType.value === 'Ondernemer';
  businessFields.hidden = !business;
  businessFields.querySelectorAll('input').forEach(input => {
    input.required = business;
    input.disabled = !business;
  });
});
customerType.dispatchEvent(new Event('change'));

document.querySelectorAll('.choose-package').forEach(button => {
  button.addEventListener('click', () => {
    const option = [...form.elements.Pakket].find(input => input.value.startsWith(`${button.dataset.package} -`));
    option.checked = true;
    showStep(0);
    document.querySelector('#aanvragen').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelector('#headline').focus({ preventScroll: true });
  });
});

function getSummary() {
  const entries = [...new FormData(form).entries()]
    .filter(([name, value]) => name !== 'Akkoord' && typeof value === 'string' && value.trim());
  if (creative.files.length) {
    entries.push(['Geselecteerde bestanden (zelf toevoegen in WhatsApp)', [...creative.files].map(file => file.name).join(', ')]);
  }
  entries.push(['Akkoord met voorwaarden en privacyinformatie', 'Ja']);
  return entries;
}

function validateAll() {
  for (let i = 0; i < steps.length; i++) {
    showStep(i);
    if (!validateStep(i)) return false;
  }
  return true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!validateAll()) return;
  const lines = getSummary().map(([name, value]) => `${name}: ${value}`);
  const message = `Hallo ReclameVriend! Ik wil graag een advertentie aanvragen.\n\n${lines.join('\n')}\n\nIk voeg eventuele bestanden zelf toe aan dit gesprek.`;
  window.location.href = `https://wa.me/31640727258?text=${encodeURIComponent(message)}`;
});

printButton.addEventListener('click', () => {
  if (!validateAll()) return;
  const summary = document.querySelector('#print-summary');
  summary.replaceChildren();
  const title = document.createElement('h1');
  title.textContent = 'Aanvraag ReclameVriend';
  const intro = document.createElement('p');
  intro.textContent = 'Bewaar dit overzicht als PDF via het afdrukvenster. Voeg je bestanden zelf toe in WhatsApp.';
  const list = document.createElement('dl');
  getSummary().forEach(([name, value]) => {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = name;
    description.textContent = value;
    list.append(term, description);
  });
  summary.append(title, intro, list);
  window.print();
});

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  tabs.forEach(item => {
    const selected = item === tab;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});

function updateCountdown() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const remaining = Math.floor((midnight - now) / 1000);
  document.querySelector('#hours').textContent = String(Math.floor(remaining / 3600)).padStart(2, '0');
  document.querySelector('#minutes').textContent = String(Math.floor(remaining % 3600 / 60)).padStart(2, '0');
  document.querySelector('#seconds').textContent = String(remaining % 60).padStart(2, '0');
}
document.querySelector('#year').textContent = new Date().getFullYear();
showStep(0);
updateCountdown();
setInterval(updateCountdown, 1000);
