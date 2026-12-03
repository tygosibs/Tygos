/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sliders,
  FileCode,
  CheckCircle2,
} from 'lucide-react';
import { MOCK_TAX_RECORDS } from '../../data/mockData.ts';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const TaxModule: React.FC = () => {
  const { liveSalesRevenue, liveSalesVatCollected, liveSalesOrdersCount } = useBusiness();
  const { t, formatCurrency, language } = useI18n();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'vat' | 'edocs' | 'settings'>('vat');

  const currentOutputVat = Number((2651.6 + liveSalesVatCollected).toFixed(2));
  const currentInputVat = 1148.0;
  const currentNetPayable = Number((currentOutputVat - currentInputVat).toFixed(2));

  const computedRecords = MOCK_TAX_RECORDS.map((rec, idx) => {
    if (idx !== MOCK_TAX_RECORDS.length - 1) return rec;
    const totalSales = Number((rec.totalSales + liveSalesRevenue).toFixed(2));
    const outputVat = Number((rec.outputVat + liveSalesVatCollected).toFixed(2));
    const taxPayable = Number((outputVat - rec.inputVat).toFixed(2));
    return { ...rec, totalSales, outputVat, taxPayable };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('tax.title')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('tax.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap p-1 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] self-start sm:self-auto gap-1">
          <button
            onClick={() => setActiveTab('vat')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'vat'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('tax.title')}
          </button>
          <button
            onClick={() => setActiveTab('edocs')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'edocs'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('tax.edocs')}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('tax.settings')}
          </button>
        </div>
      </div>

      {activeTab === 'vat' && (
        <div className="space-y-6">
          {/* Active Period Netting Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
              <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold block">
                {t('tax.outputVat')}
              </span>
              <div className="text-2xl font-black mt-2 text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                {formatCurrency(currentOutputVat)}
              </div>
              <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
                {isAr ? 'ضريبة المبيعات المحصلة (14%)' : 'Collected on Sales (14%)'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
              <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold block">
                {t('tax.inputVat')}
              </span>
              <div className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400" dir="ltr">
                {formatCurrency(currentInputVat)}
              </div>
              <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
                {isAr ? 'ضريبة فواتير الموردين' : 'Supplier Purchase VAT'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
              <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold block">
                {t('tax.netPayable')}
              </span>
              <div className="text-2xl font-black mt-2 text-[#FF7A00]" dir="ltr">
                {formatCurrency(currentNetPayable)}
              </div>
              <span className="text-[11px] text-[#FF7A00] font-bold mt-1 block" dir="ltr">
                {isAr ? 'تستحق في 30 نوفمبر 2026' : 'Due Nov 30, 2026'}
              </span>
            </div>
          </div>

          {/* Tax Periods Table */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {t('tax.title')}
              </h3>
              <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
                {isAr ? 'سجل الإقرارات الضريبية' : 'Tax Return Periods'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                  <tr>
                    <th className="py-3 px-4 text-start">{t('common.date')}</th>
                    <th className="py-3 px-3 text-end">{t('dashboard.todaysSales')}</th>
                    <th className="py-3 px-3 text-end">{t('tax.outputVat')}</th>
                    <th className="py-3 px-3 text-end">{t('navigation.purchasing')}</th>
                    <th className="py-3 px-3 text-end">{t('tax.inputVat')}</th>
                    <th className="py-3 px-3 text-end">{t('tax.netPayable')}</th>
                    <th className="py-3 px-4 text-center">{t('common.status')}</th>
                    <th className="py-3 px-4 text-start">{t('tax.edocs')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                  {computedRecords.map((rec, i) => (
                    <tr key={i} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                      <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start">
                        {rec.period}
                      </td>
                      <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                        {formatCurrency(rec.totalSales)}
                      </td>
                      <td className="py-3 px-3 text-end text-[#0A2A6B] dark:text-[#F6EFE3] font-bold" dir="ltr">
                        {formatCurrency(rec.outputVat)}
                      </td>
                      <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                        {formatCurrency(rec.totalPurchases)}
                      </td>
                      <td className="py-3 px-3 text-end text-emerald-600 dark:text-emerald-400 font-bold" dir="ltr">
                        {formatCurrency(rec.inputVat)}
                      </td>
                      <td className="py-3 px-3 text-end font-black text-[#FF7A00]" dir="ltr">
                        {formatCurrency(rec.taxPayable)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            rec.status === 'submitted'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : rec.status === 'reconciled'
                              ? 'bg-[#0A2A6B]/10 text-[#0A2A6B] dark:bg-[#F6EFE3]/15 dark:text-[#F6EFE3]'
                              : 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[#6B665E] dark:text-[#8A9AB8] text-start" dir="ltr">
                        {rec.eDocReference}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'edocs' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs text-xs space-y-4">
          <div className="flex items-center gap-2 text-[#0A2A6B] dark:text-[#F6EFE3] font-bold text-sm">
            <FileCode className="w-5 h-5 text-[#FF7A00]" />
            <span>{t('tax.edocs')}</span>
          </div>
          <p className="text-[#6B665E] dark:text-[#8A9AB8] leading-relaxed">
            {t('tax.subtitle')}
          </p>
          <div className="p-4 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] space-y-2.5">
            <div className="flex items-center justify-between text-[#2E2A26] dark:text-[#C9D2E8]">
              <span>{isAr ? 'حالة الختم الإلكتروني والفوترة:' : 'E-Invoicing Signature Status:'}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {isAr ? 'نشط ومعتمد' : 'Ready & Active'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#2E2A26] dark:text-[#C9D2E8]">
              <span>{isAr ? 'الفواتير المرسلة هذا الشهر:' : 'Invoices Sent This Month:'}</span>
              <span className="text-[#0A2A6B] dark:text-[#F6EFE3] font-bold">
                {(1492 + liveSalesOrdersCount).toLocaleString()} {isAr ? 'فاتورة' : 'invoices'}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs text-xs space-y-4">
          <div className="flex items-center gap-2 text-[#0A2A6B] dark:text-[#F6EFE3] font-bold text-sm">
            <Sliders className="w-4 h-4 text-[#FF7A00]" />
            <span>{t('tax.settings')}</span>
          </div>
          <p className="text-[#6B665E] dark:text-[#8A9AB8]">
            {isAr ? 'نسب الضرائب والرسوم المطبقة على الفواتير:' : 'Applied tax and fee rates:'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block text-[11px] font-bold">
                {isAr ? 'ضريبة القيمة المضافة' : 'Standard VAT Rate'}
              </span>
              <span className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">14.0%</span>
            </div>
            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block text-[11px] font-bold">
                {isAr ? 'رسوم السياحة' : 'Tourism Fee'}
              </span>
              <span className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">1.0%</span>
            </div>
            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block text-[11px] font-bold">
                {isAr ? 'رسوم الخدمة' : 'Service Charge'}
              </span>
              <span className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">12.0%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
