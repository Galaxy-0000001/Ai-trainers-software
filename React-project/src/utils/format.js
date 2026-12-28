import { CURRENCY, LOCALE } from '../config';

const moneyFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 2,
});

export function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '—';
  return moneyFormatter.format(Number(value));
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString(LOCALE);
}

/** '2026-12-18' -> '18 Dec 2026' */
export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString(LOCALE, { day: '2-digit', month: 'short', year: 'numeric' });
}

/** '2026-12-17' -> '17 Dec' */
export function formatCheckInDate(value) {
  if (!value) return 'No date';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
}

export function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().slice(0, 10);
}

const compactMoneyFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** ₹1.2L style, for chart axes. */
export function formatMoneyCompact(value) {
  return compactMoneyFormatter.format(Number(value || 0));
}

export function formatPercent(ratio) {
  return `${Math.round((ratio || 0) * 100)}%`;
}

/** Placeholder spellings (lowercase, letters and digits only) -> the value they stand for. */
const TEMPLATE_KEYS = {
  name: 'name',
  trainername: 'name',
  week: 'week',
  weekdate: 'week',
  weekcovered: 'week',
  date: 'date',
  receiveddate: 'date',
  amount: 'amount',
  receivedamount: 'amount',
  checkindate: 'checkInDate',
  lastcheckindate: 'checkInDate',
};
const TEMPLATE_FALLBACKS = {
  name: 'Trainer',
  week: 'dates not specified',
  date: 'not specified',
  amount: '—',
  checkInDate: 'not specified',
};
const TEMPLATE_PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

/** '{{Week covered}}', '{{week-covered}}' and '{{WEEK_COVERED}}' all mean the same value. */
const templateKey = (placeholder) =>
  TEMPLATE_KEYS[placeholder.toLowerCase().replace(/[^a-z0-9]/g, '')];

function findPlaceholders(template, matches) {
  const found = [...String(template || '').matchAll(TEMPLATE_PLACEHOLDER)]
    .filter(([, placeholder]) => matches(templateKey(placeholder)))
    .map(([text]) => text);
  return [...new Set(found)];
}

/** Placeholders the app does not recognise, e.g. a typo such as '{{nmae}}'. */
export function unknownTemplatePlaceholders(template) {
  return findPlaceholders(template, (key) => !key);
}

/** Placeholders in the template that `values` has nothing to fill with. */
export function missingTemplatePlaceholders(template, values = {}) {
  return findPlaceholders(template, (key) => !key || !values[key]);
}

export function renderWhatsappTemplate(template, values = {}) {
  if (!template) return '';
  return template.replace(TEMPLATE_PLACEHOLDER, (text, placeholder) => {
    const key = templateKey(placeholder);
    return key ? values[key] || TEMPLATE_FALLBACKS[key] : text;
  });
}

/** '2026-12' -> 'Dec 26' */
export function formatMonth(yearMonth) {
  const date = new Date(`${yearMonth}-01T00:00:00`);
  return date.toLocaleDateString(LOCALE, { month: 'short', year: '2-digit' });
}

/** Accepts a full URL, 'linkedin.com/in/x' or just 'x', and returns a link. */
export function linkedinUrl(value) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (/linkedin\.com/i.test(value)) return `https://${value.replace(/^\/+/, '')}`;
  return `https://www.linkedin.com/in/${value.replace(/^\/?(in\/)?/, '')}`;
}

const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

/** formatMoney for an amount in a given currency: 'INR' -> ₹, 'USD' -> $ */
export function formatCurrency(value, currency = 'INR') {
  if (currency !== 'USD') return formatMoney(value);
  if (value === null || value === undefined || value === '') return '—';
  return usdFormatter.format(Number(value));
}

/** A change with its sign: +₹50,000 / −$20 / +50 */
export function formatChange(value, format = formatNumber) {
  if (value === null || value === undefined) return '—';
  const number = Number(value);
  if (number === 0) return format(0);
  return `${number > 0 ? '+' : '−'}${format(Math.abs(number))}`;
}

/** A full timestamp -> '18 Dec 2026, 4:05 pm' (in the browser's time zone) */
export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(LOCALE, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** 1 -> '1st', 2 -> '2nd', 11 -> '11th', 23 -> '23rd' */
export function ordinal(number) {
  const lastTwo = number % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${number}th`;
  return `${number}${{ 1: 'st', 2: 'nd', 3: 'rd' }[number % 10] ?? 'th'}`;
}
