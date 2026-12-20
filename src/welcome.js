import { localizePage } from './lib/i18n.js';

localizePage();

const lang = chrome.i18n.getUILanguage();
const money = new Intl.NumberFormat(lang, { style: 'currency', currency: 'USD' });
const pct = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 });
const int = new Intl.NumberFormat(lang);
const date = new Intl.DateTimeFormat(lang, { year: 'numeric', month: '2-digit', day: '2-digit' });

const rows = [
  ['Notebook A5', 1240, 6188.6, 0.124, new Date(2026, 10, 30)],
  ['Gel pen (pack of 10)', 3075, 11962.75, 0.087, new Date(2026, 10, 30)],
  ['Desk organizer', 412, 7395.4, -0.031, new Date(2026, 10, 30)],
];

const tbody = document.querySelector('#sample tbody');
for (const [name, units, revenue, growth, when] of rows) {
  const tr = document.createElement('tr');
  for (const value of [name, int.format(units), money.format(revenue), pct.format(growth), date.format(when)]) {
    const td = document.createElement('td');
    td.textContent = value;
    tr.appendChild(td);
  }
  tbody.appendChild(tr);
}
