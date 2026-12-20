/**
 * Amount in USD + dollar price -> amount in INR (USD × price), the same way in
 * every form. The INR box is filled automatically but can still be edited.
 *
 *   <UsdInrFields form={form} names={{ usd: 'amountUsd', price: 'dollarPrice', inr: 'amountInr' }} required />
 */
import { Calculator } from 'lucide-react';
import AffixInput from './AffixInput';

export default function UsdInrFields({ form, names, required = false, labels = {}, disabled = false }) {
  const { usd, price, inr } = names;

  const field = (name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
    disabled,
  });

  /** Typing the $ amount or the dollar price fills the ₹ amount ($ × price). */
  function handleConversionInput(event) {
    form.handleChange(event);
    const next = { ...form.values, [event.target.name]: event.target.value };
    const total = Number(next[usd]) * Number(next[price]);
    if (next[usd] === '' || next[price] === '' || !Number.isFinite(total)) return;
    form.setValue(inr, String(Math.round(total * 100) / 100));
  }

  const conversionField = (name) => ({ ...field(name), onChange: handleConversionInput });
  const canConvert = form.values[usd] !== '' && form.values[price] !== '';

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <AffixInput label={labels.usd ?? 'Amount in USD'} prefix="$" required={required} disabled={disabled} placeholder="0.00" step="0.01" {...conversionField(usd)} />
        <AffixInput label="Dollar price" prefix="₹" suffix="/ $" disabled={disabled} placeholder="e.g. 92.47" step="0.0001" {...conversionField(price)} />
      </div>
      <AffixInput
        label={labels.inr ?? 'Amount in INR'}
        prefix="₹"
        required={required}
        disabled={disabled}
        placeholder="0.00"
        step="0.01"
        highlight={canConvert}
        hint={
          canConvert ? (
            <span className="flex items-center gap-1 text-emerald-700">
              <Calculator className="size-3.5" aria-hidden="true" />${form.values[usd]} × ₹{form.values[price]} · you can still edit it
            </span>
          ) : (
            'Fill USD amount and dollar price to calculate, or type it'
          )
        }
        {...field(inr)}
      />
    </>
  );
}
