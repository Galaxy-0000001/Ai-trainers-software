/** Commission calculator: type an amount and a %, see the commission and what is left. */
import { useState } from 'react';
import { Calculator, HandCoins, RotateCcw, Wallet } from 'lucide-react';
import AffixInput from '../../components/ui/AffixInput';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import { cn } from '../../utils/cn';
import { formatMoney } from '../../utils/format';

const QUICK_PERCENTS = [5, 10, 15, 20, 25, 30];

function Result({ icon: Icon, label, value, detail, tone }) {
  return (
    <div className={cn('rounded-2xl p-5 ring-1', tone.box)}>
      <div className="flex items-center gap-2">
        <span className={cn('grid size-8 place-items-center rounded-lg', tone.icon)}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-slate-600">{label}</p>
      </div>
      <p className={cn('mt-3 text-xl font-bold tracking-tight tabular-nums', tone.value)}>{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}

export default function CommissionCalculatorPage() {
  const [amount, setAmount] = useState('');
  const [percent, setPercent] = useState('');

  const base = Number(amount) || 0;
  const rate = Number(percent) || 0;
  const ready = amount !== '' && percent !== '';
  const commission = Math.round(base * rate) / 100;
  const remaining = base - commission;
  const percentError = rate > 100 ? 'Percentage cannot be more than 100' : undefined;

  function reset() {
    setAmount('');
    setPercent('');
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        title="Commission calculator"
        description="Enter the amount received and the commission % to see the commission."
        actions={
          <Button variant="secondary" icon={RotateCcw} onClick={reset}>
            Clear
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="bg-gradient-to-br from-indigo-50/80 via-white to-white lg:col-span-3">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Calculator className="size-4 text-indigo-600" aria-hidden="true" /> Calculate
          </h2>

          <div className="grid grid-cols-1 gap-5">
            <AffixInput
              label="Amount"
              name="amount"
              prefix="₹"
              size="lg"
              placeholder="e.g. 62010"
              step="0.01"
              autoFocus
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />

            <div className="grid grid-cols-1 gap-2">
              <AffixInput
                label="Percentage"
                name="percent"
                prefix="%"
                size="lg"
                placeholder="e.g. 20"
                step="0.01"
                max="100"
                value={percent}
                error={percentError}
                onChange={(event) => setPercent(event.target.value)}
              />
              <div className="flex flex-wrap gap-2" role="group" aria-label="Quick percentages">
                {QUICK_PERCENTS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setPercent(String(value))}
                    className={cn(
                      'cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ring-1 transition',
                      Number(percent) === value && percent !== ''
                        ? 'bg-indigo-600 text-white ring-indigo-600'
                        : 'bg-white text-slate-600 ring-slate-300 hover:ring-indigo-400',
                    )}
                  >
                    {value}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 lg:col-span-2">
          <Result
            icon={HandCoins}
            label="Commission"
            value={ready && !percentError ? formatMoney(commission) : '—'}
            detail={ready && !percentError ? `${rate}% of ${formatMoney(base)}` : 'Enter an amount and a percentage'}
            tone={{ box: 'bg-indigo-50 ring-indigo-200', icon: 'bg-indigo-600 text-white', value: 'text-indigo-700' }}
          />
          <Result
            icon={Wallet}
            label="Amount after commission"
            value={ready && !percentError ? formatMoney(remaining) : '—'}
            detail={ready && !percentError ? `${formatMoney(base)} − ${formatMoney(commission)}` : undefined}
            tone={{ box: 'bg-emerald-50 ring-emerald-200', icon: 'bg-emerald-600 text-white', value: 'text-emerald-700' }}
          />
        </div>
      </div>
    </div>
  );
}
