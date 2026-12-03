/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  X,
  Sliders,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const CostSimulationWorkspace: React.FC = () => {
  const {
    isSimulationModalOpen,
    setIsSimulationModalOpen,
    simulationScenario,
    simulationResult,
    updateSimulationParam,
    resetSimulation,
  } = useBusiness();
  const { language, formatCurrency } = useI18n();

  if (!isSimulationModalOpen) return null;

  const isAr = language === 'ar';
  const { baseline, simulated, delta } = simulationResult;
  const isPositiveImpact = delta.monthlyProfitDelta >= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#2E2A26] dark:text-[#C9D2E8]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'حاسبة اختبار الأسعار والأرباح' : 'Price & Margin Calculator'}
                </h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] border border-[#FF7A00]/40">
                  {isAr ? 'نتيجة تقديرية للمحاكاة' : 'Estimated Forecast'}
                </span>
              </div>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isAr
                  ? 'جرّب تأثير تغير أسعار الموردين أو تعديل أسعار البيع وتقليل الهالك على صافي أرباحك الشهرية.'
                  : 'Test how supplier costs, menu pricing, and waste reduction affect your monthly profit.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={resetSimulation}
              className="px-3 py-2 text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title={isAr ? 'إعادة ضبط' : 'Reset'}
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">{isAr ? 'إعادة ضبط' : 'Reset'}</span>
            </button>
            <button
              onClick={() => setIsSimulationModalOpen(false)}
              className="p-2 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-6 text-xs">
          {/* Top Live Impact Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {isAr ? 'تكلفة الوجبة الواحدة' : 'Portion Cost'}
              </span>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-xl font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                  {formatCurrency(simulated.unitCost)}
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    delta.unitCostDelta > 0 ? 'text-rose-600 dark:text-rose-400' : delta.unitCostDelta < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#6B665E]'
                  }`}
                  dir="ltr"
                >
                  {delta.unitCostDelta > 0 ? `+${delta.unitCostDelta}` : delta.unitCostDelta}
                </span>
              </div>
              <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
                {isAr ? 'الوضع الحالي:' : 'Current:'} {formatCurrency(baseline.unitCost)}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {isAr ? 'نسبة تكلفة الخامات' : 'Ingredient Cost %'}
              </span>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span
                  className={`text-xl font-black ${
                    simulated.foodCostPercent > 32 ? 'text-[#FF7A00]' : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                  dir="ltr"
                >
                  {simulated.foodCostPercent}%
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    delta.foodCostDeltaPercent > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                  dir="ltr"
                >
                  {delta.foodCostDeltaPercent > 0 ? `+${delta.foodCostDeltaPercent}%` : `${delta.foodCostDeltaPercent}%`}
                </span>
              </div>
              <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
                {isAr ? 'المعدل المثالي: 30%' : 'Ideal Target: 30%'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {isAr ? 'هامش الربح الإجمالي' : 'Gross Margin %'}
              </span>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-xl font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                  {simulated.grossMarginPercent}%
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    delta.grossMarginDeltaPercent >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                  dir="ltr"
                >
                  {delta.grossMarginDeltaPercent >= 0
                    ? `+${delta.grossMarginDeltaPercent}%`
                    : `${delta.grossMarginDeltaPercent}%`}
                </span>
              </div>
              <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
                {isAr ? 'سعر البيع المقترح:' : 'Proposed Price:'} {formatCurrency(simulated.sellingPrice)}
              </span>
            </div>

            <div
              className={`p-4 rounded-xl border ${
                isPositiveImpact
                  ? 'bg-[#F6EFE3] dark:bg-[#071A3D] border-emerald-500/50'
                  : 'bg-[#FFF5EC] dark:bg-[#2A1B12] border-[#FF7A00]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'الفرق في الربح الشهري' : 'Monthly Profit Impact'}
                </span>
                {isPositiveImpact ? (
                  <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-[#FF7A00]" />
                )}
              </div>
              <div
                className={`text-xl font-black mt-1.5 ${
                  isPositiveImpact ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#FF7A00]'
                }`}
                dir="ltr"
              >
                {delta.monthlyProfitDelta >= 0 ? `+${formatCurrency(delta.monthlyProfitDelta)}` : formatCurrency(delta.monthlyProfitDelta)}
              </div>
              <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
                {isAr ? 'التأثير السنوي:' : 'Annualized:'} {delta.annualizedImpact >= 0 ? `+${formatCurrency(delta.annualizedImpact)}` : formatCurrency(delta.annualizedImpact)}
              </span>
            </div>
          </div>

          {/* Interactive Simulation Controls */}
          <div className="bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl p-4 sm:p-5 space-y-5">
            <h4 className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#FF7A00]" />
              <span>{isAr ? 'حرّك المؤشرات لمشاهدة تغيّر الأرباح فوراً' : 'Adjust Sliders to Preview Profit Impact'}</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Ingredient Price Change */}
              <div className="space-y-2 p-3.5 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'تغير أسعار الموردين والمواد الخام' : 'Supplier Ingredient Price Change'}
                  </span>
                  <span className="font-black text-[#FF7A00]" dir="ltr">
                    {simulationScenario.ingredientPriceDeltaPercent > 0
                      ? `+${simulationScenario.ingredientPriceDeltaPercent}%`
                      : `${simulationScenario.ingredientPriceDeltaPercent}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-20"
                  max="30"
                  step="1"
                  value={simulationScenario.ingredientPriceDeltaPercent}
                  onChange={(e) =>
                    updateSimulationParam('ingredientPriceDeltaPercent', Number(e.target.value))
                  }
                  className="w-full accent-[#0A2A6B] dark:accent-[#FF7A00] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                  <span>-20%</span>
                  <span>0%</span>
                  <span>+30%</span>
                </div>
              </div>

              {/* 2. Selling Price Change */}
              <div className="space-y-2 p-3.5 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'تعديل سعر البيع في المنيو' : 'Menu Selling Price Adjustment'}
                  </span>
                  <span className="font-black text-[#FF7A00]" dir="ltr">
                    {simulationScenario.sellingPriceDeltaPercent > 0
                      ? `+${simulationScenario.sellingPriceDeltaPercent}%`
                      : `${simulationScenario.sellingPriceDeltaPercent}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="25"
                  step="1"
                  value={simulationScenario.sellingPriceDeltaPercent}
                  onChange={(e) =>
                    updateSimulationParam('sellingPriceDeltaPercent', Number(e.target.value))
                  }
                  className="w-full accent-[#0A2A6B] dark:accent-[#FF7A00] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                  <span>-15%</span>
                  <span>0%</span>
                  <span>+25%</span>
                </div>
              </div>

              {/* 3. Waste Reduction */}
              <div className="space-y-2 p-3.5 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'تقليل نسبة الهالك والفاقد' : 'Operational Waste Reduction'}
                  </span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400" dir="ltr">
                    -{simulationScenario.wasteReductionPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={simulationScenario.wasteReductionPercent}
                  onChange={(e) =>
                    updateSimulationParam('wasteReductionPercent', Number(e.target.value))
                  }
                  className="w-full accent-[#0A2A6B] dark:accent-[#FF7A00] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                  <span>0%</span>
                  <span>10%</span>
                  <span>20%</span>
                </div>
              </div>

              {/* 4. Labor Wage Fluctuation */}
              <div className="space-y-2 p-3.5 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'تغير تكلفة ساعات العمل والأجور' : 'Kitchen Labor Cost Adjustment'}
                  </span>
                  <span className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {simulationScenario.laborRateDeltaPercent > 0
                      ? `+${simulationScenario.laborRateDeltaPercent}%`
                      : `${simulationScenario.laborRateDeltaPercent}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-10"
                  max="20"
                  step="1"
                  value={simulationScenario.laborRateDeltaPercent}
                  onChange={(e) =>
                    updateSimulationParam('laborRateDeltaPercent', Number(e.target.value))
                  }
                  className="w-full accent-[#0A2A6B] dark:accent-[#FF7A00] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                  <span>-10%</span>
                  <span>0%</span>
                  <span>+20%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#6B665E] dark:text-[#8A9AB8] text-[11px]">
            <AlertCircle className="w-4 h-4 text-[#FF7A00] shrink-0" />
            <span>
              {isAr
                ? 'تعتمد الأرقام التقديرية على متوسط مبيعات شهرية بمعدل 1,850 وجبة.'
                : 'Estimates are based on an average volume of 1,850 monthly portions.'}
            </span>
          </div>

          <button
            onClick={() => setIsSimulationModalOpen(false)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] font-bold transition-colors cursor-pointer"
          >
            {isAr ? 'إغلاق الحاسبة' : 'Close Calculator'}
          </button>
        </div>
      </div>
    </div>
  );
};
