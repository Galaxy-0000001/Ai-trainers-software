/**
 * Amount field with a small INR / USD picker in front (like a phone country code).
 * Below it, in grey, the same amount in the other currency at today's rate.
 *
 *   <MoneyInput label="Greenlite amount" name="amount" currencyName="currency"
 *     amount={values.amount} currency={values.currency} rate={rate?.usdInr}
 *     onChange={handleChange} onCurrencyChange={(c) => ...} error={errors.amount} />
 *
 * onCurrencyChange is optional; without it the picker is a normal field change.
 */
import { ArrowRightLeft } from 'lucide-react';
import { convert } from '../../hooks/useExchangeRate';
import { cn } from '../../utils/cn';
import { formatCurrency } from '../../utils/format';

const CURRENCIES = [
  { value: 'INR', symbol: '₹' },
  { value: 'USD', symbol: '$' },
];

export default function MoneyInput({
  label,
  name,
  currencyName,
  amount,
  currency,
  rate,
  onChange,
  onCurrencyChange,
  error,
  hint,
  required,
  min = '0',
  className,
}) {
  const other = currency === 'USD' ? 'INR' : 'USD';
  const converted = convert(amount, currency, rate);
  const id = `field-${name}`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </label>

      <div
        className={cn(
          'flex rounded-lg bg-white shadow-xs ring-1 ring-inset focus-within:ring-2 focus-within:ring-indigo-600',
          error ? 'ring-rose-400' : 'ring-slate-300',
        )}
      >
        <select
          name={currencyName}
          value={currency}
          aria-label={`${label} currency`}
          onChange={(event) => (onCurrencyChange ? onCurrencyChange(event.target.value) : onChange(event))}
          className="cursor-pointer rounded-l-lg border-0 border-r border-slate-200 bg-slate-50 py-2.5 pr-7 pl-3 text-sm font-semibold text-slate-700 focus:outline-none"
        >
          {CURRENCIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.symbol} {option.value}
            </option>
          ))}
        </select>
        <input
          id={id}
          name={name}
          type="number"
          inputMode="decimal"
          min={min}
          step="0.01"
          required={required}
          value={amount}
          onChange={onChange}
          className="block w-full min-w-0 rounded-r-lg border-0 bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {converted !== null ? (
        <div
          className={cn(
            'flex items-center justify-between gap-2 rounded-md px-2.5 py-1 text-xs ring-1 ring-inset',
            other === 'USD' ? 'bg-indigo-50 ring-indigo-200' : 'bg-emerald-50 ring-emerald-200',
          )}
          aria-live="polite"
          title={`Converted to ${other} at today's rate`}
        >
          <span className={cn('flex items-center gap-1.5 font-bold tabular-nums', other === 'USD' ? 'text-indigo-700' : 'text-emerald-700')}>
            <ArrowRightLeft className="size-3.5" aria-hidden="true" />≈ {formatCurrency(converted, other)}
          </span>
          <span className="text-[11px] whitespace-nowrap text-slate-500">1 USD = {formatCurrency(rate, 'INR')}</span>
        </div>
      ) : (
        <p className="text-xs text-slate-400 tabular-nums">
          {rate ? `1 USD = ${formatCurrency(rate, 'INR')}` : 'Loading today’s rate…'}
        </p>
      )}

      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
