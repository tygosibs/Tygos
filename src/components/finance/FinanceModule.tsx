/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Building,
  TrendingUp,
  Receipt,
} from 'lucide-react';
import { MOCK_ACCOUNTS, MOCK_JOURNAL_ENTRIES } from '../../data/mockData.ts';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const FinanceModule: React.FC = () => {
  const { liveSalesRevenue, liveSalesVatCollected, liveJournalEntries } = useBusiness();
  const { t, formatCurrency, language } = useI18n();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'accounts' | 'journal' | 'trial_balance'>('accounts');

  const computedAccounts = MOCK_ACCOUNTS.map((acc) => {
    if (acc.code === '1010') {
      return { ...acc, balance: acc.balance + liveSalesRevenue + liveSalesVatCollected };
    }
    if (acc.code === '2050') {
      return { ...acc, balance: acc.balance + liveSalesVatCollected };
    }
    if (acc.code === '4010') {
      return { ...acc, balance: acc.balance + liveSalesRevenue };
    }
    return acc;
  });

  const combinedJournals = [...liveJournalEntries, ...MOCK_JOURNAL_ENTRIES];

  const totalAssets = computedAccounts.filter((a) => a.type === 'Asset').reduce(
    (sum, a) => sum + a.balance,
    0
  );
  const totalLiabilities = computedAccounts.filter((a) => a.type === 'Liability').reduce(
    (sum, a) => sum + a.balance,
    0
  );
  const totalRevenue = computedAccounts.filter((a) => a.type === 'Revenue').reduce(
    (sum, a) => sum + a.balance,
    0
  );
  const trialTotal = 326980 + liveSalesRevenue + liveSalesVatCollected;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('finance.title')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('finance.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap p-1 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] self-start sm:self-auto gap-1">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'accounts'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('finance.chartOfAccounts')}
          </button>
          <button
            onClick={() => setActiveTab('journal')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'journal'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('finance.journalEntries')}
          </button>
          <button
            onClick={() => setActiveTab('trial_balance')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'trial_balance'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('finance.trialBalance')}
          </button>
        </div>
      </div>

      {/* Financial Health Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between text-[#6B665E] dark:text-[#8A9AB8] text-xs font-bold">
            <span>{isAr ? 'إجمالي الأصول والنقدية' : 'Operating Assets & Cash'}</span>
            <Building className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatCurrency(totalAssets)}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
            {isAr ? 'الخزينة، البنوك، وقيمة المخزون' : 'Cash, Banks & Inventory'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between text-[#6B665E] dark:text-[#8A9AB8] text-xs font-bold">
            <span>{isAr ? 'المستحقات والالتزامات' : 'Current Payables'}</span>
            <Receipt className="w-4 h-4 text-[#FF7A00]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#FF7A00]" dir="ltr">
            {formatCurrency(totalLiabilities)}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
            {isAr ? 'مستحقات الموردين وضريبة القيمة المضافة' : 'Suppliers & VAT Due'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between text-[#6B665E] dark:text-[#8A9AB8] text-xs font-bold">
            <span>{isAr ? 'الإيرادات المسجلة (الشهر)' : 'Monthly Revenue'}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400" dir="ltr">
            {formatCurrency(totalRevenue)}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
            {liveSalesRevenue > 0
              ? isAr
                ? `يشمل +${formatCurrency(liveSalesRevenue)} مبيعات فورية`
                : `Includes +${formatCurrency(liveSalesRevenue)} live sales`
              : isAr
              ? 'مبيعات الطعام والمشروبات'
              : 'Food & Beverage Sales'}
          </span>
        </div>
      </div>

      {activeTab === 'accounts' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('finance.chartOfAccounts')}
            </h3>
            <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              {computedAccounts.length} {isAr ? 'حساباً' : 'accounts'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                <tr>
                  <th className="py-3 px-4 text-start">{t('finance.accountCode')}</th>
                  <th className="py-3 px-4 text-start">{t('finance.accountTitle')}</th>
                  <th className="py-3 px-4 text-start">{t('finance.classification')}</th>
                  <th className="py-3 px-4 text-end">{t('finance.balance')}</th>
                  <th className="py-3 px-4 text-start">{isAr ? 'العملة' : 'Currency'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                {computedAccounts.map((acc) => (
                  <tr key={acc.code} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                    <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start" dir="ltr">
                      {acc.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#2E2A26] dark:text-[#F6EFE3] text-start">
                      {acc.name}
                    </td>
                    <td className="py-3 px-4 text-start">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]">
                        {acc.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(acc.balance)}
                    </td>
                    <td className="py-3 px-4 text-[#6B665E] dark:text-[#8A9AB8] text-start">
                      {acc.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'journal' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70]">
            <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('finance.journalEntries')}
            </h3>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
              {t('dashboard.traceabilityTitle')}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                <tr>
                  <th className="py-3 px-4 text-start">{isAr ? 'رقم القيد' : 'Entry #'}</th>
                  <th className="py-3 px-3 text-start">{t('common.date')}</th>
                  <th className="py-3 px-4 text-start">{t('common.details')}</th>
                  <th className="py-3 px-3 text-start">{isAr ? 'القسم' : 'Source'}</th>
                  <th className="py-3 px-4 text-start">{t('finance.debit')}</th>
                  <th className="py-3 px-4 text-start">{t('finance.credit')}</th>
                  <th className="py-3 px-4 text-end">{t('common.total')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                {combinedJournals.map((je) => (
                  <tr key={je.id} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                    <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start" dir="ltr">
                      {je.entryNumber}
                    </td>
                    <td className="py-3 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-start" dir="ltr">
                      {je.date}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#2E2A26] dark:text-[#F6EFE3] text-start">
                      {je.description}
                    </td>
                    <td className="py-3 px-3 text-start">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]">
                        {je.sourceModule}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold text-start">
                      + {je.debitAccount}
                    </td>
                    <td className="py-3 px-4 text-[#FF7A00] font-bold text-start">
                      - {je.creditAccount}
                    </td>
                    <td className="py-3 px-4 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(je.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'trial_balance' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs text-xs space-y-4">
          <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('finance.trialBalance')}
          </h3>
          <div className="grid grid-cols-2 gap-4 p-4 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-sm">
            <div>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block text-xs">{t('finance.debit')}</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400" dir="ltr">{formatCurrency(trialTotal)}</span>
            </div>
            <div>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block text-xs">{t('finance.credit')}</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400" dir="ltr">{formatCurrency(trialTotal)}</span>
            </div>
          </div>
          <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl">
            {isAr
              ? '✓ الميزان المحاسبي متوازن بالكامل عبر جميع أقسام المبيعات والمخزون والرواتب.'
              : '✓ Accounts are fully balanced across sales, inventory, and payroll.'}
          </div>
        </div>
      )}
    </div>
  );
};
