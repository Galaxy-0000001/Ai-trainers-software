/** A payment's Greenlite amount: what was typed, with the other currency in grey below. */
import { formatCurrency } from '../../utils/format';

export default function GreenliteAmount({ payment }) {
  const usdFirst = payment.withdrawalCurrency === 'USD';
  const main = usdFirst ? formatCurrency(payment.withdrawalAmountUsd, 'USD') : formatCurrency(payment.withdrawalAmount, 'INR');
  const other = usdFirst ? formatCurrency(payment.withdrawalAmount, 'INR') : formatCurrency(payment.withdrawalAmountUsd, 'USD');
  const hasOther = (usdFirst ? payment.withdrawalAmount : payment.withdrawalAmountUsd) !== null;

  return (
    <div className="tabular-nums">
      <p className="font-semibold text-slate-900">{main}</p>
      {hasOther && <p className="text-xs text-slate-400">≈ {other}</p>}
    </div>
  );
}
