import { useMemo, useRef, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowRight, Calculator, Info, RotateCcw } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

interface InvestmentCalculatorProps {
  onDiscussPlan: () => void;
}

type ScenarioKey = 'conservative' | 'moderate' | 'optimistic';

interface BreakdownInputs {
  franchiseFee: string;
  interiorCivil: string;
  kitchenEquipment: string;
  furnitureFixtures: string;
  brandingSignage: string;
  initialInventory: string;
  workingCapital: string;
  otherSetup: string;
}

interface ScenarioInputs {
  initialInvestment: string;
  averageOrderValue: string;
  dailyOrders: string;
  operatingDays: string;
  foodCostPercent: string;
  monthlyRent: string;
  staffExpenses: string;
  utilityExpenses: string;
  royaltyMarketingAmount: string;
  royaltyMode: 'fixed' | 'percent';
  additionalExpenses: string;
}

const EMPTY_BREAKDOWN: BreakdownInputs = {
  franchiseFee: '',
  interiorCivil: '',
  kitchenEquipment: '',
  furnitureFixtures: '',
  brandingSignage: '',
  initialInventory: '',
  workingCapital: '',
  otherSetup: '',
};

const EMPTY_SCENARIO: ScenarioInputs = {
  initialInvestment: '',
  averageOrderValue: '',
  dailyOrders: '',
  operatingDays: '30',
  foodCostPercent: '',
  monthlyRent: '',
  staffExpenses: '',
  utilityExpenses: '',
  royaltyMarketingAmount: '',
  royaltyMode: 'fixed',
  additionalExpenses: '',
};

const BREAKDOWN_FIELDS: { key: keyof BreakdownInputs; label: string; color: string }[] = [
  { key: 'franchiseFee', label: 'Franchise Fee', color: '#173B2D' },
  { key: 'interiorCivil', label: 'Interior & Civil Work', color: '#245944' },
  { key: 'kitchenEquipment', label: 'Kitchen Equipment', color: '#39745B' },
  { key: 'furnitureFixtures', label: 'Furniture & Fixtures', color: '#E7B85E' },
  { key: 'brandingSignage', label: 'Branding & Signage', color: '#C6963F' },
  { key: 'initialInventory', label: 'Initial Inventory', color: '#7D9685' },
  { key: 'workingCapital', label: 'Working Capital', color: '#A7B5A1' },
  { key: 'otherSetup', label: 'Other Setup Costs', color: '#4A5A50' },
];

function toNum(val: string): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function formatINR(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(abs);
  return amount < 0 ? `-${formatted}` : formatted;
}

export function InvestmentCalculator({ onDiscussPlan }: InvestmentCalculatorProps) {
  const [breakdown, setBreakdown] = useState<BreakdownInputs>(EMPTY_BREAKDOWN);
  const [activeScenario, setActiveScenario] = useState<ScenarioKey>('moderate');
  const [scenarios, setScenarios] = useState<Record<ScenarioKey, ScenarioInputs>>({
    conservative: { ...EMPTY_SCENARIO },
    moderate: { ...EMPTY_SCENARIO },
    optimistic: { ...EMPTY_SCENARIO },
  });
  const trackedUsage = useRef(false);

  const current = scenarios[activeScenario];

  function markUsed() {
    if (!trackedUsage.current) {
      trackedUsage.current = true;
      trackEvent('investment_calculator_use', { scenario: activeScenario });
    }
  }

  const breakdownChartData = useMemo(() => {
    return BREAKDOWN_FIELDS.map((field) => ({
      name: field.label,
      value: toNum(breakdown[field.key]),
      color: field.color,
    })).filter((d) => d.value > 0);
  }, [breakdown]);

  const breakdownTotal = useMemo(
    () => breakdownChartData.reduce((acc, item) => acc + item.value, 0),
    [breakdownChartData],
  );

  function handleBreakdownChange(key: keyof BreakdownInputs, value: string) {
    markUsed();
    if (value !== '' && !/^\d*\.?\d*$/.test(value)) return;
    const nextBreakdown = { ...breakdown, [key]: value };
    setBreakdown(nextBreakdown);

    const nextTotal = BREAKDOWN_FIELDS.reduce((sum, f) => sum + toNum(nextBreakdown[f.key]), 0);
    if (nextTotal > 0) {
      setScenarios((prev) => ({
        conservative: { ...prev.conservative, initialInvestment: String(Math.round(nextTotal)) },
        moderate: { ...prev.moderate, initialInvestment: String(Math.round(nextTotal)) },
        optimistic: { ...prev.optimistic, initialInvestment: String(Math.round(nextTotal)) },
      }));
    }
  }

  function updateScenarioField<K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) {
    markUsed();
    if (key !== 'royaltyMode' && typeof value === 'string' && value !== '' && !/^\d*\.?\d*$/.test(value)) {
      return;
    }
    setScenarios((prev) => ({
      ...prev,
      [activeScenario]: {
        ...prev[activeScenario],
        [key]: value,
      },
    }));
  }

  function handleResetAll() {
    setBreakdown(EMPTY_BREAKDOWN);
    setScenarios({
      conservative: { ...EMPTY_SCENARIO },
      moderate: { ...EMPTY_SCENARIO },
      optimistic: { ...EMPTY_SCENARIO },
    });
  }

  const metrics = useMemo(() => {
    const initialInvestment = toNum(current.initialInvestment);
    const aov = toNum(current.averageOrderValue);
    const dailyOrders = toNum(current.dailyOrders);
    const operatingDays = Math.min(31, toNum(current.operatingDays));
    const foodCostPct = Math.min(100, toNum(current.foodCostPercent));
    const rent = toNum(current.monthlyRent);
    const staff = toNum(current.staffExpenses);
    const utilities = toNum(current.utilityExpenses);
    const royaltyRaw = toNum(current.royaltyMarketingAmount);
    const additional = toNum(current.additionalExpenses);

    const monthlyRevenue = aov * dailyOrders * operatingDays;
    const foodCost = monthlyRevenue * (foodCostPct / 100);
    const royaltyMarketing =
      current.royaltyMode === 'percent'
        ? monthlyRevenue * (Math.min(100, royaltyRaw) / 100)
        : royaltyRaw;

    const monthlyOperatingExpenses =
      foodCost + rent + staff + utilities + royaltyMarketing + additional;

    const operatingSurplus = monthlyRevenue - monthlyOperatingExpenses;
    const operatingMargin =
      monthlyRevenue > 0 ? (operatingSurplus / monthlyRevenue) * 100 : null;

    const recoveryMonths =
      initialInvestment > 0 && operatingSurplus > 0
        ? initialInvestment / operatingSurplus
        : null;

    const hasAnyInput =
      monthlyRevenue > 0 || monthlyOperatingExpenses > 0 || initialInvestment > 0;

    return {
      initialInvestment,
      monthlyRevenue,
      foodCost,
      royaltyMarketing,
      monthlyOperatingExpenses,
      operatingSurplus,
      operatingMargin,
      recoveryMonths,
      hasAnyInput,
    };
  }, [current]);

  return (
    <section id="calculator" className="py-20 lg:py-28 bg-[#F8F3E7] border-y border-[#173B2D]/12 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-medium text-[#4A5A50]">
              Financial Planning Workspace
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D] leading-tight">
              Investment &amp; Business Potential
            </h2>
            <p className="text-base leading-relaxed text-[#4A5A50]">
              Enter your own city-specific cost and demand assumptions to structure your capital
              plan and evaluate operating scenarios. Official commercial fees and setup quotes are
              shared directly by the TeaBerg Franchise Team.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#173B2D] border border-[#173B2D]/25 hover:bg-[#173B2D]/5 transition-colors self-start lg:self-end whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Inputs</span>
          </button>
        </div>

        {/* Part 1: Investment Breakdown + Interactive Allocation Chart */}
        <div className="bg-[#FFFDF7] border border-[#173B2D]/15 p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-1.5">
                <h3 className="font-serif text-2xl text-[#173B2D]">
                  1. Capital Allocation Planner (INR)
                </h3>
                <p className="text-sm text-[#4A5A50]">
                  Input estimated figures for each setup component to visualize your capital mix
                  and automatically populate Total Initial Investment below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {BREAKDOWN_FIELDS.map((field) => (
                  <div key={field.key}>
                    <label
                      htmlFor={`breakdown-${field.key}`}
                      className="flex items-center gap-2 text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      <span
                        className="w-2.5 h-2.5 shrink-0 inline-block"
                        style={{ backgroundColor: field.color }}
                        aria-hidden="true"
                      />
                      <span>{field.label} (₹)</span>
                    </label>
                    <input
                      id={`breakdown-${field.key}`}
                      type="text"
                      inputMode="decimal"
                      value={breakdown[field.key]}
                      onChange={(e) => handleBreakdownChange(field.key, e.target.value)}
                      placeholder="Enter estimate"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921] tabular-nums focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[#173B2D]/12 lg:pl-10 space-y-5">
              <div className="flex items-baseline justify-between border-b border-[#173B2D]/12 pb-3">
                <span className="text-xs font-medium text-[#4A5A50]">
                  Planned Initial Capital
                </span>
                <span className="font-serif text-2xl text-[#173B2D] tabular-nums">
                  {breakdownTotal > 0 ? formatINR(breakdownTotal) : 'Awaiting inputs'}
                </span>
              </div>

              {breakdownChartData.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={breakdownChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={88}
                          paddingAngle={2}
                        >
                          {breakdownChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: unknown) => [formatINR(Number(value) || 0), 'Allocation']}
                          contentStyle={{
                            backgroundColor: '#102A20',
                            border: '1px solid rgba(231,184,94,0.35)',
                            color: '#F8F3E7',
                            fontSize: '12px',
                          }}
                          itemStyle={{ color: '#F8F3E7' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 text-xs">
                    {breakdownChartData.map((item) => {
                      const pct = breakdownTotal > 0 ? (item.value / breakdownTotal) * 100 : 0;
                      return (
                        <div key={item.name} className="flex items-center justify-between gap-2">
                          <span className="text-[#4A5A50] truncate">{item.name}</span>
                          <span className="font-mono text-[#173B2D] tabular-nums shrink-0">
                            {formatINR(item.value)} ({pct.toFixed(1)}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center text-center p-6 bg-[#F8F3E7] border border-dashed border-[#173B2D]/20 space-y-2">
                  <Calculator className="w-6 h-6 text-[#173B2D]/60" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#173B2D]">
                    Interactive Allocation Chart
                  </p>
                  <p className="text-xs text-[#4A5A50] max-w-xs leading-relaxed">
                    Enter your planned component amounts on the left to visualize the investment
                    distribution. No figures are prefilled or assumed.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Part 2: Business Potential Calculator */}
        <div className="bg-[#FFFDF7] border border-[#173B2D]/15 p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#173B2D]/12 pb-6">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl text-[#173B2D]">
                2. Operating Scenario Simulator
              </h3>
              <p className="text-sm text-[#4A5A50]">
                Compare your own Conservative, Moderate, and Optimistic monthly operating
                assumptions.
              </p>
            </div>

            {/* Scenario Tabs */}
            <div
              role="tablist"
              aria-label="Operating assumption scenarios"
              className="inline-flex bg-[#F8F3E7] p-1 border border-[#173B2D]/15 self-start md:self-auto"
            >
              {(['conservative', 'moderate', 'optimistic'] as ScenarioKey[]).map((key) => {
                const active = activeScenario === key;
                const label =
                  key === 'conservative'
                    ? 'Conservative'
                    : key === 'moderate'
                      ? 'Moderate'
                      : 'Optimistic';
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveScenario(key)}
                    className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#173B2D] text-[#FFFDF7]'
                        : 'text-[#4A5A50] hover:text-[#173B2D]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* User Inputs */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="calc-investment"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Initial Investment (₹)
                </label>
                <input
                  id="calc-investment"
                  type="text"
                  inputMode="decimal"
                  value={current.initialInvestment}
                  onChange={(e) => updateScenarioField('initialInvestment', e.target.value)}
                  placeholder="e.g., enter planned capital"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-aov"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Average Order Value (₹)
                </label>
                <input
                  id="calc-aov"
                  type="text"
                  inputMode="decimal"
                  value={current.averageOrderValue}
                  onChange={(e) => updateScenarioField('averageOrderValue', e.target.value)}
                  placeholder="Enter your AOV estimate"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-orders"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Estimated Daily Orders
                </label>
                <input
                  id="calc-orders"
                  type="text"
                  inputMode="decimal"
                  value={current.dailyOrders}
                  onChange={(e) => updateScenarioField('dailyOrders', e.target.value)}
                  placeholder="Orders per day"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-days"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Monthly Operating Days (max 31)
                </label>
                <input
                  id="calc-days"
                  type="text"
                  inputMode="numeric"
                  value={current.operatingDays}
                  onChange={(e) => updateScenarioField('operatingDays', e.target.value)}
                  placeholder="30"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-foodcost"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Food &amp; Beverage Cost (%)
                </label>
                <input
                  id="calc-foodcost"
                  type="text"
                  inputMode="decimal"
                  value={current.foodCostPercent}
                  onChange={(e) => updateScenarioField('foodCostPercent', e.target.value)}
                  placeholder="e.g., % of revenue"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-rent"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Monthly Rent (₹)
                </label>
                <input
                  id="calc-rent"
                  type="text"
                  inputMode="decimal"
                  value={current.monthlyRent}
                  onChange={(e) => updateScenarioField('monthlyRent', e.target.value)}
                  placeholder="Local lease estimate"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-staff"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Monthly Staff Expenses (₹)
                </label>
                <input
                  id="calc-staff"
                  type="text"
                  inputMode="decimal"
                  value={current.staffExpenses}
                  onChange={(e) => updateScenarioField('staffExpenses', e.target.value)}
                  placeholder="Team payroll estimate"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-utilities"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Monthly Utilities (₹)
                </label>
                <input
                  id="calc-utilities"
                  type="text"
                  inputMode="decimal"
                  value={current.utilityExpenses}
                  onChange={(e) => updateScenarioField('utilityExpenses', e.target.value)}
                  placeholder="Power, water, gas, internet"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="calc-royalty"
                    className="text-xs font-medium text-[#1C2921]"
                  >
                    Royalty &amp; Marketing Fees
                  </label>
                  <div className="inline-flex border border-[#173B2D]/20 text-[11px]">
                    <button
                      type="button"
                      onClick={() => updateScenarioField('royaltyMode', 'fixed')}
                      className={`px-2 py-0.5 ${
                        current.royaltyMode === 'fixed'
                          ? 'bg-[#173B2D] text-white'
                          : 'text-[#4A5A50]'
                      }`}
                    >
                      ₹/mo
                    </button>
                    <button
                      type="button"
                      onClick={() => updateScenarioField('royaltyMode', 'percent')}
                      className={`px-2 py-0.5 ${
                        current.royaltyMode === 'percent'
                          ? 'bg-[#173B2D] text-white'
                          : 'text-[#4A5A50]'
                      }`}
                    >
                      % rev
                    </button>
                  </div>
                </div>
                <input
                  id="calc-royalty"
                  type="text"
                  inputMode="decimal"
                  value={current.royaltyMarketingAmount}
                  onChange={(e) => updateScenarioField('royaltyMarketingAmount', e.target.value)}
                  placeholder={
                    current.royaltyMode === 'fixed' ? 'Monthly fee (₹)' : 'Percentage (%)'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-additional"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Additional Operating Expenses (₹)
                </label>
                <input
                  id="calc-additional"
                  type="text"
                  inputMode="decimal"
                  value={current.additionalExpenses}
                  onChange={(e) => updateScenarioField('additionalExpenses', e.target.value)}
                  placeholder="Packaging, maintenance, local ads"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 tabular-nums focus:border-[#173B2D] focus:outline-none"
                />
              </div>
            </div>

            {/* Output Dashboard Panel */}
            <div className="lg:col-span-5 bg-[#102A20] text-[#F8F3E7] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#F8F3E7]/15 pb-3">
                  <span className="text-xs font-medium text-[#E7B85E]">
                    Illustrative Monthly Summary
                  </span>
                  <span className="text-xs text-[#A7B5A1] capitalize">
                    {activeScenario} scenario
                  </span>
                </div>

                <dl className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm text-[#A7B5A1]">Estimated Monthly Revenue</dt>
                    <dd className="font-mono text-xl text-[#FFFDF7] tabular-nums">
                      {metrics.hasAnyInput ? formatINR(metrics.monthlyRevenue) : '—'}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm text-[#A7B5A1]">Estimated Operating Expenses</dt>
                    <dd className="font-mono text-lg text-[#F8F3E7]/90 tabular-nums">
                      {metrics.hasAnyInput ? formatINR(metrics.monthlyOperatingExpenses) : '—'}
                    </dd>
                  </div>

                  {metrics.hasAnyInput && (
                    <div className="pl-3 border-l border-[#F8F3E7]/15 space-y-1 text-xs text-[#A7B5A1]">
                      <div className="flex justify-between">
                        <span>Food &amp; Beverage Cost</span>
                        <span className="font-mono tabular-nums">
                          {formatINR(metrics.foodCost)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Royalty &amp; Marketing</span>
                        <span className="font-mono tabular-nums">
                          {formatINR(metrics.royaltyMarketing)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#F8F3E7]/15 flex items-baseline justify-between gap-4">
                    <dt className="text-sm font-medium text-[#F8F3E7]">
                      {metrics.operatingSurplus < 0
                        ? 'Estimated Operating Loss'
                        : 'Estimated Operating Surplus'}
                    </dt>
                    <dd
                      className={`font-mono text-2xl font-semibold tabular-nums ${
                        !metrics.hasAnyInput
                          ? 'text-[#A7B5A1]'
                          : metrics.operatingSurplus < 0
                            ? 'text-red-300'
                            : 'text-[#E7B85E]'
                      }`}
                    >
                      {metrics.hasAnyInput ? formatINR(metrics.operatingSurplus) : '—'}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm text-[#A7B5A1]">Estimated Operating Margin</dt>
                    <dd className="font-mono text-base text-[#FFFDF7] tabular-nums">
                      {metrics.operatingMargin !== null
                        ? `${metrics.operatingMargin.toFixed(1)}%`
                        : '—'}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm text-[#A7B5A1]">
                      Indicative Investment Recovery Period
                    </dt>
                    <dd className="font-mono text-base text-[#FFFDF7] tabular-nums text-right">
                      {metrics.recoveryMonths !== null
                        ? `${metrics.recoveryMonths.toFixed(1)} months`
                        : 'Not applicable'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-4 pt-4 border-t border-[#F8F3E7]/15">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#A7B5A1]">
                  <Info className="w-4 h-4 text-[#E7B85E] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#F8F3E7]">
                      Illustrative estimates only. Actual business performance may vary.
                    </p>
                    <p>
                      Operating surplus is distinct from net profit. Taxes (including GST and
                      income tax), financing or loan interest, depreciation, licensing renewals,
                      and local operating fluctuations will affect actual financial outcomes.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent('franchise_cta_click', { location: 'investment_calculator' });
                    onDiscussPlan();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#E7B85E] text-[#102A20] text-sm font-semibold hover:bg-[#D9A748] transition-colors"
                >
                  <span>Discuss Your Investment Plan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
