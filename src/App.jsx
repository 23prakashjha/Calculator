import { useState, useMemo } from 'react';
import {
  Calculator,
  IndianRupee,
  DollarSign,
  Euro,
  PoundSterling,
  Percent,
  Calendar,
  RotateCcw,
  Sparkles,
  Home,
  Car,
  Wallet,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Landmark,
} from 'lucide-react';

const CURRENCIES = {
  INR: { symbol: '₹', label: 'INR', icon: IndianRupee, max: 10000000, step: 50000, defaultAmt: 1500000 },
  USD: { symbol: '$', label: 'USD', icon: DollarSign, max: 1000000, step: 5000, defaultAmt: 150000 },
  EUR: { symbol: '€', label: 'EUR', icon: Euro, max: 1000000, step: 5000, defaultAmt: 120000 },
  GBP: { symbol: '£', label: 'GBP', icon: PoundSterling, max: 1000000, step: 5000, defaultAmt: 100000 },
};

const PRESETS = [
  { name: 'Home Loan', icon: Home, amount: 5000000, rate: 8.5, tenure: 20, unit: 'years' },
  { name: 'Car Loan', icon: Car, amount: 800000, rate: 9.2, tenure: 5, unit: 'years' },
  { name: 'Personal Loan', icon: Wallet, amount: 300000, rate: 12.5, tenure: 3, unit: 'years' },
];

export default function App() {
  const [currency, setCurrency] = useState('INR');
  const [amount, setAmount] = useState(1500000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(10);
  const [tenureUnit, setTenureUnit] = useState('years'); // 'years' | 'months'
  const [showSchedule, setShowSchedule] = useState(false);

  const currConfig = CURRENCIES[currency];

  const handleCurrencyChange = (newCurr) => {
    setCurrency(newCurr);
    setAmount(CURRENCIES[newCurr].defaultAmt);
  };

  const handleTenureUnitChange = (unit) => {
    if (unit === tenureUnit) return;
    if (unit === 'months') {
      setTenure((prev) => Math.min(360, Math.round(prev * 12)));
    } else {
      setTenure((prev) => Math.max(1, Math.round(prev / 12)));
    }
    setTenureUnit(unit);
  };

  const applyPreset = (preset) => {
    setCurrency('INR');
    setAmount(preset.amount);
    setRate(preset.rate);
    setTenureUnit(preset.unit);
    setTenure(preset.tenure);
  };

  const handleReset = () => {
    setAmount(currConfig.defaultAmt);
    setRate(8.5);
    setTenureUnit('years');
    setTenure(10);
  };

  const { emi, totalInterest, totalPayable, principalPercent, interestPercent, yearlySchedule } =
    useMemo(() => {
      const P = Math.max(0, Number(amount) || 0);
      const annualRate = Math.max(0, Number(rate) || 0);
      const N = tenureUnit === 'years' ? (Number(tenure) || 1) * 12 : Number(tenure) || 1;

      if (P === 0 || N === 0) {
        return {
          emi: 0,
          totalInterest: 0,
          totalPayable: 0,
          principalPercent: 100,
          interestPercent: 0,
          yearlySchedule: [],
        };
      }

      const r = annualRate / 12 / 100;
      let monthlyEmi = 0;

      if (r === 0) {
        monthlyEmi = P / N;
      } else {
        const factor = Math.pow(1 + r, N);
        monthlyEmi = (P * r * factor) / (factor - 1);
      }

      const total = monthlyEmi * N;
      const interest = Math.max(0, total - P);
      const pPct = total > 0 ? (P / total) * 100 : 100;
      const iPct = total > 0 ? (interest / total) * 100 : 0;

      // Build yearly amortization schedule
      const schedule = [];
      let balance = P;
      let yearPrincipal = 0;
      let yearInterest = 0;

      for (let m = 1; m <= N; m++) {
        const interestForMonth = balance * r;
        const principalForMonth = Math.min(balance, monthlyEmi - interestForMonth);
        balance = Math.max(0, balance - principalForMonth);
        yearPrincipal += principalForMonth;
        yearInterest += interestForMonth;

        if (m % 12 === 0 || m === N) {
          schedule.push({
            year: Math.ceil(m / 12),
            principalPaid: Math.round(yearPrincipal),
            interestPaid: Math.round(yearInterest),
            balance: Math.round(balance),
          });
          yearPrincipal = 0;
          yearInterest = 0;
        }
      }

      return {
        emi: Math.round(monthlyEmi),
        totalInterest: Math.round(interest),
        totalPayable: Math.round(total),
        principalPercent: pPct,
        interestPercent: iPct,
        yearlySchedule: schedule,
      };
    }, [amount, rate, tenure, tenureUnit]);

  const formatMoney = (val) => {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    return `${currConfig.symbol}${val.toLocaleString(locale)}`;
  };

  const maxTenure = tenureUnit === 'years' ? 30 : 360;
  const amountPct = Math.min(100, (amount / currConfig.max) * 100);
  const ratePct = Math.min(100, ((rate - 1) / (25 - 1)) * 100);
  const tenurePct = Math.min(100, ((tenure - 1) / (maxTenure - 1)) * 100);

  // SVG Donut Chart calculations
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const interestStroke = (interestPercent / 100) * circumference;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#050816] via-[#0b1129] to-[#060918] px-4 py-8 sm:px-6 lg:px-8">
      {/* Subtle Dot-Grid Pattern */}
      <div
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(rgba(165, 180, 252, 0.25) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      {/* Top Spotlight Beam */}
      <div className="pointer-events-none fixed inset-x-0 -top-40 h-96 bg-gradient-to-b from-indigo-500/15 via-fuchsia-500/5 to-transparent blur-3xl" />
      {/* Animated Aurora Background Glows */}
      <div className="animate-float-slow pointer-events-none fixed -top-44 -left-44 h-[30rem] w-[30rem] rounded-full bg-fuchsia-600/25 blur-[120px]" />
      <div className="animate-float-slow-reverse pointer-events-none fixed top-1/4 -right-44 h-[30rem] w-[30rem] rounded-full bg-cyan-500/25 blur-[120px]" />
      <div className="animate-float-slow pointer-events-none fixed -bottom-44 left-1/3 h-[30rem] w-[30rem] rounded-full bg-indigo-600/30 blur-[120px]" />
      <div className="animate-float-slow-reverse pointer-events-none fixed bottom-10 right-1/4 h-72 w-72 rounded-full bg-violet-500/20 blur-[100px]" />

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-medium text-fuchsia-300">
              <Sparkles className="h-3.5 w-3.5" />
              Smart Loan & EMI Planner
            </div>
            <h1 className="flex items-center justify-center gap-3 text-3xl font-extrabold tracking-tight text-white sm:justify-start sm:text-4xl">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
                <Landmark className="h-6 w-6 text-white" />
              </span>
              <span className="bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
                LoanCraft
              </span>
            </h1>
          </div>

          {/* Currency Selector */}
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-1 backdrop-blur-md">
            {Object.entries(CURRENCIES).map(([key, cfg]) => {
              const active = currency === key;
              return (
                <button
                  key={key}
                  onClick={() => handleCurrencyChange(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cfg.symbol} {cfg.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Quick Presets */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Presets:
            </span>
            {PRESETS.map((preset) => {
              const Icon = preset.icon;
              return (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:-translate-y-0.5 hover:border-indigo-500/50 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <Icon className="h-3.5 w-3.5 text-indigo-400" />
                  {preset.name}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-700 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Inputs */}
          <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_60px_-15px_rgba(79,70,229,0.25)] ring-1 ring-white/5 backdrop-blur-2xl lg:col-span-7 sm:p-8">
            {/* Loan Amount */}
            <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-950/45 p-4 transition hover:border-indigo-500/40">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">Loan Amount</label>
                <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
                  <span className="mr-1.5 text-sm font-semibold text-indigo-400">
                    {currConfig.symbol}
                  </span>
                  <input
                    type="number"
                    min={10000}
                    max={currConfig.max}
                    step={currConfig.step}
                    value={amount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAmount(val === '' ? '' : Math.max(0, Number(val)));
                    }}
                    onBlur={() => {
                      if (amount === '') setAmount(0);
                    }}
                    className="w-28 bg-transparent text-right text-sm font-semibold text-white outline-none tabular-nums"
                  />
                </div>
              </div>
              <input
                type="range"
                min={10000}
                max={currConfig.max}
                step={currConfig.step}
                value={Math.min(amount, currConfig.max)}
                onChange={(e) => setAmount(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #6366f1 ${amountPct}%, #1e293b ${amountPct}%)`,
                }}
                className="emi-slider w-full"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>{formatMoney(10000)}</span>
                <span>{formatMoney(currConfig.max)}</span>
              </div>
            </div>

            {/* Interest Rate */}
            <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-950/45 p-4 transition hover:border-indigo-500/40">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">
                  Interest Rate (% p.a.)
                </label>
                <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
                  <input
                    type="number"
                    min={1}
                    max={25}
                    step={0.1}
                    value={rate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRate(val === '' ? '' : Math.min(30, Math.max(0, Number(val))));
                    }}
                    onBlur={() => {
                      if (rate === '') setRate(0);
                    }}
                    className="w-16 bg-transparent text-right text-sm font-semibold text-white outline-none tabular-nums"
                  />
                  <Percent className="ml-1.5 h-3.5 w-3.5 text-indigo-400" />
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                step={0.1}
                value={Math.min(Math.max(rate, 1), 25)}
                onChange={(e) => setRate(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #6366f1 ${ratePct}%, #1e293b ${ratePct}%)`,
                }}
                className="emi-slider w-full"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>1%</span>
                <span>25%</span>
              </div>
            </div>

            {/* Loan Tenure */}
            <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-950/45 p-4 transition hover:border-indigo-500/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-slate-300">Loan Tenure</label>
                  <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs">
                    <button
                      onClick={() => handleTenureUnitChange('years')}
                      className={`rounded-md px-2 py-0.5 font-medium transition cursor-pointer ${
                        tenureUnit === 'years'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Yr
                    </button>
                    <button
                      onClick={() => handleTenureUnitChange('months')}
                      className={`rounded-md px-2 py-0.5 font-medium transition cursor-pointer ${
                        tenureUnit === 'months'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Mo
                    </button>
                  </div>
                </div>

                <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
                  <input
                    type="number"
                    min={1}
                    max={maxTenure}
                    value={tenure}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTenure(val === '' ? '' : Math.min(maxTenure, Math.max(1, Number(val))));
                    }}
                    onBlur={() => {
                      if (tenure === '') setTenure(1);
                    }}
                    className="w-16 bg-transparent text-right text-sm font-semibold text-white outline-none tabular-nums"
                  />
                  <Calendar className="ml-1.5 h-3.5 w-3.5 text-indigo-400" />
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={maxTenure}
                step={1}
                value={Math.min(Math.max(tenure, 1), maxTenure)}
                onChange={(e) => setTenure(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #6366f1 ${tenurePct}%, #1e293b ${tenurePct}%)`,
                }}
                className="emi-slider w-full"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>1 {tenureUnit === 'years' ? 'Year' : 'Month'}</span>
                <span>
                  {maxTenure} {tenureUnit === 'years' ? 'Years' : 'Months'}
                </span>
              </div>
            </div>

            {/* Yearly Schedule Toggle */}
            <div className="pt-2">
              <button
                onClick={() => setShowSchedule((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-indigo-500/40 hover:text-white cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-cyan-400" />
                  Yearly Repayment Schedule
                </span>
                {showSchedule ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Results & Visual Breakdown */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_60px_-15px_rgba(6,182,212,0.2)] ring-1 ring-white/5 backdrop-blur-2xl lg:col-span-5 sm:p-8">
            {/* Monthly EMI Hero */}
            <div className="relative overflow-hidden rounded-2xl border border-indigo-400/40 bg-gradient-to-br from-indigo-600/30 via-slate-900/90 to-cyan-500/20 p-6 text-center shadow-[0_0_40px_-10px_rgba(99,102,241,0.45)] ring-1 ring-white/10">
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
                Monthly EMI
              </p>
              <p className="mt-2 break-all bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl tabular-nums">
                {formatMoney(emi)}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                for {tenure}{' '}
                {tenureUnit === 'years'
                  ? tenure === 1
                    ? 'year'
                    : 'years'
                  : tenure === 1
                    ? 'month'
                    : 'months'}{' '}
                at {rate}% p.a.
              </p>
            </div>

            {/* Donut Chart */}
            <div className="flex items-center justify-center gap-6 py-2">
              <div className="relative flex h-40 w-40 items-center justify-center">
                <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 160 160">
                  {/* Principal Track */}
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="transparent"
                    stroke="#6366f1"
                    strokeWidth="16"
                  />
                  {/* Interest Arc */}
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="transparent"
                    stroke="#22d3ee"
                    strokeWidth="16"
                    strokeDasharray={`${interestStroke} ${circumference}`}
                    strokeLinecap="round"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="block text-[11px] font-medium text-slate-400">Interest</span>
                  <span className="text-lg font-bold text-cyan-400 tabular-nums">
                    {interestPercent.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />
                  <div>
                    <p className="text-xs text-slate-400">Principal</p>
                    <p className="font-semibold text-white tabular-nums">
                      {principalPercent.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
                  <div>
                    <p className="text-xs text-slate-400">Total Interest</p>
                    <p className="font-semibold text-white tabular-nums">
                      {interestPercent.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Breakdown */}
            <div className="space-y-2.5 border-t border-slate-800/80 pt-4 text-sm">
              <div className="flex items-start justify-between gap-4 text-slate-300">
                <span className="shrink-0">Principal Amount</span>
                <span className="break-all text-right font-semibold text-white tabular-nums">
                  {formatMoney(Number(amount) || 0)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 text-slate-300">
                <span className="shrink-0">Total Interest</span>
                <span className="break-all text-right font-semibold text-cyan-400 tabular-nums">
                  {formatMoney(totalInterest)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-slate-800/80 pt-2.5 text-base font-bold text-white">
                <span className="shrink-0">Total Payable</span>
                <span className="break-all text-right tabular-nums">{formatMoney(totalPayable)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Yearly Repayment Schedule */}
        {showSchedule && yearlySchedule.length > 0 && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 shadow-2xl backdrop-blur-xl">
            <div className="border-b border-slate-800/80 px-6 py-4">
              <h2 className="text-base font-semibold text-white">Yearly Repayment Schedule</h2>
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-900/95 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Year</th>
                    <th className="px-6 py-3">Principal Paid</th>
                    <th className="px-6 py-3">Interest Paid</th>
                    <th className="px-6 py-3 text-right">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {yearlySchedule.map((row) => (
                    <tr key={row.year} className="transition hover:bg-slate-800/40">
                      <td className="px-6 py-3 font-medium text-white">Year {row.year}</td>
                      <td className="px-6 py-3 tabular-nums text-indigo-300">
                        {formatMoney(row.principalPaid)}
                      </td>
                      <td className="px-6 py-3 tabular-nums text-cyan-300">
                        {formatMoney(row.interestPaid)}
                      </td>
                      <td className="px-6 py-3 text-right tabular-nums font-medium text-white">
                        {formatMoney(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
