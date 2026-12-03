/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  PieChart,
  Sliders,
  Lightbulb,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { MOCK_COST_KPIS } from '../../data/mockData.ts';
import { TheoreticalVsActualVariance } from '../../domain/types.ts';

export const CostControlModule: React.FC = () => {
  const { t, formatCurrency, language } = useI18n();
  const { setActiveView } = useAuth();
  const {
    consumptionVariances,
    setSelectedDiagnosticId,
    setIsSimulationModalOpen,
    setIsAssistantOpen,
    sendAssistantQuery,
  } = useBusiness();
  const [selectedCostCenter, setSelectedCostCenter] = useState<string>('ALL');
  const [selectedVariance, setSelectedVariance] = useState<TheoreticalVsActualVariance | null>(
    consumptionVariances[0] || null
  );

  const isAr = language === 'ar';

  const costCenters = [
    { name: t('common.all'), code: 'ALL' },
    { name: isAr ? 'المطبخ الساخن' : 'Kitchen Hot Line', code: 'CC-01' },
    { name: isAr ? 'تجهيز اللحوم' : 'Butchery & Prep', code: 'CC-02' },
    { name: isAr ? 'البار والمشروبات' : 'Lounge & Bar', code: 'CC-03' },
    { name: isAr ? 'المخبز والحلويات' : 'Bakehouse & Pastry', code: 'CC-04' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('cost.title')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('cost.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSelectedDiagnosticId('why_food_cost_increased');
              setActiveView('dashboard');
            }}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <PieChart className="w-4 h-4 text-[#FF7A00]" />
            <span>{isAr ? 'تحليل أسباب التكلفة والأرباح' : 'Profit & Cost Diagnostics'}</span>
          </button>
          <button
            onClick={() => setIsSimulationModalOpen(true)}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#0A2A6B] hover:bg-[#082258] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:hover:bg-[#E9DEC8] dark:text-[#0A2A6B] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            <span>{isAr ? 'حاسبة اختبار الأسعار والأرباح' : 'Price & Margin Calculator'}</span>
          </button>
          <button
            onClick={() => {
              setIsAssistantOpen(true);
              sendAssistantQuery(isAr ? 'لماذا زادت تكلفة الطعام؟' : 'Why did food cost increase?');
            }}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#00BFFF]" />
            <span>{isAr ? 'اسأل تايجوس' : 'Ask TYGOS'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MOCK_COST_KPIS.map((kpi, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">{kpi.title}</span>
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                  kpi.status === 'normal'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] border border-[#FF7A00]/40'
                }`}
              >
                {kpi.status === 'normal' ? (isAr ? 'مستقر' : 'Normal') : (isAr ? 'يحتاج متابعة' : 'Attention')}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                {kpi.currentPercent}%
              </span>
              <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
                {isAr ? 'المستهدف:' : 'Target:'} {kpi.targetPercent}%
              </span>
            </div>

            <div className="mt-2 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{isAr ? 'إجمالي الشهر:' : 'Month to Date:'}</span>
              <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3]" dir="ltr">
                {formatCurrency(kpi.monthlyAmount)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Theoretical vs Actual Consumption Table */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('cost.theoreticalVsActual')}
            </h3>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
              {isAr
                ? 'مقارنة استهلاك المبيعات المتوقع وفق الوصفات بالصرف الفعلي من المستودع لمعرفة أسباب الفروقات.'
                : 'Comparing expected recipe consumption from sales against actual stock withdrawals.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {costCenters.map((cc) => (
              <button
                key={cc.code}
                onClick={() => setSelectedCostCenter(cc.code)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCostCenter === cc.code
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
                }`}
              >
                {cc.name}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
              <tr>
                <th className="py-3 px-4 text-start">{t('menu.ingredient')}</th>
                <th className="py-3 px-3 text-start">{t('common.unit')}</th>
                <th className="py-3 px-3 text-end">{t('cost.theoretical')}</th>
                <th className="py-3 px-3 text-end">{t('cost.actual')}</th>
                <th className="py-3 px-3 text-end">{t('cost.varianceQty')}</th>
                <th className="py-3 px-3 text-end">{t('cost.varianceValue')}</th>
                <th className="py-3 px-3 text-end">{t('cost.waste')}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'السبب المرجح' : 'Likely Cause'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
              {consumptionVariances.map((v) => {
                const isSelected = selectedVariance?.ingredientId === v.ingredientId;
                return (
                  <tr
                    key={v.ingredientId}
                    onClick={() => setSelectedVariance(v)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#F6EFE3] dark:bg-[#071A3D]'
                        : 'hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start">
                      {isAr ? v.ingredientNameAr : v.ingredientNameEn}
                    </td>
                    <td className="py-3 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-start">
                      {v.unit}
                    </td>
                    <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                      {v.theoreticalConsumption}
                    </td>
                    <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                      {v.actualConsumption}
                    </td>
                    <td className="py-3 px-3 text-end font-bold text-[#FF7A00]" dir="ltr">
                      +{v.varianceQuantity.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 text-end font-bold text-rose-600 dark:text-rose-400" dir="ltr">
                      {formatCurrency(v.varianceCostValue)}
                    </td>
                    <td className="py-3 px-3 text-end text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                      {v.recordedWasteQuantity} {v.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] border border-[#FF7A00]/40">
                        {v.potentialCauses[0]?.cause.replace('_', ' ') || 'Variance'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Selected Variance Root Cause Deep Dive Card */}
        {selectedVariance && (
          <div className="p-5 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#FF7A00]" />
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'تحليل أسباب الفرق لصنف:' : 'Variance Details for:'}{' '}
                  {isAr ? selectedVariance.ingredientNameAr : selectedVariance.ingredientNameEn}
                </span>
              </div>
              <span className="font-bold text-rose-600 dark:text-rose-400" dir="ltr">
                {isAr ? 'الأثر المالي:' : 'Impact:'} {formatCurrency(selectedVariance.varianceCostValue)} (+{selectedVariance.variancePercentage.toFixed(1)}%)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedVariance.potentialCauses.map((pc, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-[11px]">
                      {pc.cause.replace('_', ' ')}
                    </span>
                    <span className="font-bold text-[#FF7A00] text-[11px]" dir="ltr">
                      {pc.probabilityScore}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] leading-relaxed">
                    {isAr ? pc.evidenceNotesAr : pc.evidenceNotesEn}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-3.5 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] text-[#2E2A26] dark:text-[#C9D2E8]">
                <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'الإجراء الموصى به:' : 'Recommended Action:'}
                </strong>{' '}
                {isAr ? selectedVariance.recommendedAuditActionAr : selectedVariance.recommendedAuditActionEn}
              </span>
              <button
                onClick={() => {
                  setIsAssistantOpen(true);
                  sendAssistantQuery(
                    isAr
                      ? `ما هو سبب انحراف استهلاك ${selectedVariance.ingredientNameAr}؟`
                      : `Why is there variance in ${selectedVariance.ingredientNameEn}?`
                  );
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] font-bold text-xs cursor-pointer shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF]" />
                <span>{isAr ? 'اسأل تايجوس' : 'Ask TYGOS'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
