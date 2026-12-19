/**
 * Commission calculator: payable = base amount × percent ÷ 100.
 * Base can be total withdrawn, total received in bank, or any amount typed in.
 */
import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import FormField from '../../components/ui/FormField';
import { cn } from '../../utils/cn';
import { formatMoney } from '../../utils/format';

const BASES = [
  { value: 'withdrawn', label: 'Total withdrawn' },
  { value: 'received', label: 'Total received in bank' },
  { value: 'custom', label: 'Custom amount' },
];

function Result({ label, value, className }) {
  return (
    <div className="rounded-xl bg-white/70 p-4 ring-1 ring-slate-200/70">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className={cn('mt-1 text-xl font-bold tabular-nums', className ?? 'text-slate-900')}>{value}</dd>
    </div>
  );
}

export default function CommissionCalculator({ totals }) {
  const [percent, setPercent] = useState('');
  const [base, setBase] = useState('withdrawn');
  const [customAmount, setCustomAmount] = useState('');

  const baseAmount = {
    withdrawn: totals.totalWithdrawn,
    received: totals.totalReceived,
    custom: Number(customAmount) || 0,
  }[base];

  const payable = (baseAmount * (Number(percent) || 0)) / 100;
  const balance = payable - totals.totalCommissionPaid;

  return (
    <Card className="bg-gradient-to-br from-indigo-50/80 via-white to-white">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <Calculator className="size-4 text-indigo-600" /> Commission calculator
          </span>
        }
        description="Work out the commission payable on the trainer's withdrawals."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          label="Commission %"
          name="percent"
          type="number"
          inputMode="decimal"
          min="0"
          max="100"
          step="0.1"
          placeholder="Enter %"
          value={percent}
          onChange={(event) => setPercent(event.target.value)}
        />
        <FormField
          label="Calculate on"
          name="base"
          as="select"
          options={BASES}
          value={base}
          onChange={(event) => setBase(event.target.value)}
        />
        {base === 'custom' && (
          <FormField
            label="Amount"
            name="customAmount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={customAmount}
            onChange={(event) => setCustomAmount(event.target.value)}
          />
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Result label="Base amount" value={formatMoney(baseAmount)} />
        <Result label={`Payable (${percent || 0}%)`} value={formatMoney(payable)} className="text-indigo-700" />
        {base !== 'custom' && (
          <>
            <Result label="Already paid" value={formatMoney(totals.totalCommissionPaid)} />
            <Result
              label={balance >= 0 ? 'Still to pay' : 'Paid extra'}
              value={formatMoney(Math.abs(balance))}
              className={balance > 0 ? 'text-amber-600' : 'text-emerald-600'}
            />
          </>
        )}
      </dl>
    </Card>
  );
}
