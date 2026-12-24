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
        <span className={cn('grid size-5 place-items-center rounded-lg', tone.icon)}>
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
  const [display, setDisplay] = useState('0');
  const [storedValue, setStoredValue] = useState(null);
  const [pendingOperator, setPendingOperator] = useState(null);
  const [waitingForNumber, setWaitingForNumber] = useState(false);

  const base = Number(amount) || 0;
  const rate = Number(percent) || 0;
  const ready = amount !== '' && percent !== '';
  const commission = Math.round(base * rate) / 100;
  const remaining = base - commission;
  const percentError = rate > 100 ? 'Percentage cannot be more than 100' : undefined;

  function reset() {
    setAmount('');
    setPercent('');
    clearCalculator();
  }

  function formatResult(value) {
    if (!Number.isFinite(value)) return 'Error';
    return String(Number(value.toPrecision(12)));
  }

  function inputDigit(digit) {
    setDisplay((current) => {
      if (waitingForNumber || current === '0' || current === 'Error') return digit;
      return current.length >= 16 ? current : `${current}${digit}`;
    });
    setWaitingForNumber(false);
  }

  function inputDecimal() {
    if (waitingForNumber) {
      setDisplay('0.');
      setWaitingForNumber(false);
      return;
    }
    setDisplay((current) => (current.includes('.') ? current : `${current}.`));
  }

  function clearCalculator() {
    setDisplay('0');
    setStoredValue(null);
    setPendingOperator(null);
    setWaitingForNumber(false);
  }

  function calculate(first, second, operator) {
    if (operator === '+') return first + second;
    if (operator === '-') return first - second;
    if (operator === '*') return first * second;
    if (operator === '/') return second === 0 ? Number.NaN : first / second;
    return second;
  }

  function chooseOperator(nextOperator) {
    const inputValue = Number(display);
    if (pendingOperator && !waitingForNumber) {
      const result = calculate(storedValue, inputValue, pendingOperator);
      const nextDisplay = formatResult(result);
      setDisplay(nextDisplay);
      setStoredValue(result);
    } else {
      setStoredValue(inputValue);
    }
    setPendingOperator(nextOperator);
    setWaitingForNumber(true);
  }

  function calculateResult() {
    if (pendingOperator === null || storedValue === null) return;
    const result = calculate(storedValue, Number(display), pendingOperator);
    setDisplay(formatResult(result));
    setStoredValue(null);
    setPendingOperator(null);
    setWaitingForNumber(true);
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="Commission calculator"
        description="Enter the amount received and the commission % to see the commission."
        actions={
          <Button variant="secondary" icon={RotateCcw} onClick={reset}>
            Clear
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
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

      <div className="flex justify-center">
        <div className="w-full max-w-sm rounded-3xl bg-indigo-600 p-5 shadow-xl" role="group" aria-label="Basic calculator">
          <div className="mb-4 grid grid-cols-4 gap-2">
            <div className="col-span-3 flex h-14 items-center overflow-hidden rounded-lg bg-white px-4 text-right text-2xl font-semibold tabular-nums text-slate-800">
              <span className="w-full truncate">{display}</span>
            </div>
            <button type="button" onClick={() => chooseOperator('/')} className="grid size-14 place-items-center rounded-lg bg-orange-500 text-3xl font-black text-white shadow-sm transition hover:bg-orange-400 active:scale-95" aria-label="Divide">
              ÷
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {['1', '2', '3'].map((digit) => (
              <button key={digit} type="button" onClick={() => inputDigit(digit)} className="h-12 rounded-xl bg-indigo-300 text-xl font-bold text-white shadow-sm transition hover:bg-indigo-200 active:scale-95">
                {digit}
              </button>
            ))}
            <button type="button" onClick={() => chooseOperator('+')} className="h-12 rounded-xl bg-amber-400 text-3xl font-bold text-white shadow-sm transition hover:bg-amber-300 active:scale-95" aria-label="Add">+</button>

            {['4', '5', '6'].map((digit) => (
              <button key={digit} type="button" onClick={() => inputDigit(digit)} className="h-12 rounded-xl bg-indigo-300 text-xl font-bold text-white shadow-sm transition hover:bg-indigo-200 active:scale-95">
                {digit}
              </button>
            ))}
            <button type="button" onClick={() => chooseOperator('*')} className="h-12 rounded-xl bg-amber-400 text-3xl font-bold text-white shadow-sm transition hover:bg-amber-300 active:scale-95" aria-label="Multiply">×</button>

            {['7', '8', '9'].map((digit) => (
              <button key={digit} type="button" onClick={() => inputDigit(digit)} className="h-12 rounded-xl bg-indigo-300 text-xl font-bold text-white shadow-sm transition hover:bg-indigo-200 active:scale-95">
                {digit}
              </button>
            ))}
            <button type="button" onClick={() => chooseOperator('-')} className="h-12 rounded-xl bg-amber-400 text-3xl font-bold text-white shadow-sm transition hover:bg-amber-300 active:scale-95" aria-label="Subtract">−</button>

            <button type="button" onClick={clearCalculator} className="h-12 rounded-xl bg-slate-300 text-lg font-bold text-slate-700 shadow-sm transition hover:bg-slate-200 active:scale-95">AC</button>
            <button type="button" onClick={() => inputDigit('0')} className="h-12 rounded-xl bg-indigo-300 text-xl font-bold text-white shadow-sm transition hover:bg-indigo-200 active:scale-95">0</button>
            <button type="button" onClick={inputDecimal} className="h-12 rounded-xl bg-amber-400 text-2xl font-bold text-white shadow-sm transition hover:bg-amber-300 active:scale-95" aria-label="Decimal point">.</button>
            <button type="button" onClick={calculateResult} className="h-12 rounded-xl bg-amber-400 text-3xl font-bold text-white shadow-sm transition hover:bg-amber-300 active:scale-95" aria-label="Calculate result">=</button>
          </div>
        </div>
      </div>
    </div>
  );
}
