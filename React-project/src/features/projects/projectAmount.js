/** Helpers for a project's "total paid amount", which is kept in INR and USD. */
import { convert } from '../../hooks/useExchangeRate';

/** The stored total in `currency`, or null if it was never recorded in it. */
export function totalIn(project, currency) {
  if (!project) return 0;
  return currency === 'USD' ? project.amountReceivedUsd : project.amountReceived;
}

/** Form values for the amount field: the total in the currency last used. */
export function amountFormValues(project) {
  const currency = project?.amountCurrency ?? 'INR';
  return { amountReceived: totalIn(project, currency) ?? 0, amountCurrency: currency };
}

/**
 * When the currency picker changes, show the same total in the new currency:
 * the stored figure if there is one, else a conversion of what is typed.
 */
export function switchCurrency(form, project, nextCurrency, usdInr) {
  const { amountReceived, amountCurrency } = form.values;
  if (nextCurrency === amountCurrency) return;
  const stored = project ? totalIn(project, nextCurrency) : null;
  const converted = convert(amountReceived, amountCurrency, usdInr);
  const next = stored ?? (converted === null ? amountReceived : Math.round(converted * 100) / 100);
  form.setValue('amountCurrency', nextCurrency);
  form.setValue('amountReceived', next);
}
