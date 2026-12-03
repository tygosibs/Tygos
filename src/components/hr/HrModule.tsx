/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  Clock,
  Search,
} from 'lucide-react';
import { MOCK_EMPLOYEES } from '../../data/mockData.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { formatCurrency, formatPercent } from '../../i18n/formatters.ts';

export const HrModule: React.FC = () => {
  const { t, language } = useI18n();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'employees' | 'payroll' | 'shifts'>('employees');
  const [laborFilter, setLaborFilter] = useState<'all' | 'direct' | 'indirect'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEmployees = MOCK_EMPLOYEES.filter((emp) => {
    const matchesLabor = laborFilter === 'all' || emp.laborType === laborFilter;
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLabor && matchesSearch;
  });

  const totalDirectPayroll = MOCK_EMPLOYEES.filter((e) => e.laborType === 'direct').reduce(
    (sum, e) => sum + e.baseSalary,
    0
  );

  const totalIndirectPayroll = MOCK_EMPLOYEES.filter((e) => e.laborType === 'indirect').reduce(
    (sum, e) => sum + e.baseSalary,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('hr.title', 'Human Resources & Staff Payroll')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('hr.subtitle', 'Staff directory, shift schedules, attendance, and payroll management.')}
          </p>
        </div>

        <div className="flex p-1 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('employees')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'employees'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('hr.staffDirectory', 'Staff Directory')}
          </button>
          <button
            onClick={() => setActiveTab('payroll')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'payroll'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('hr.payrollRun', 'Monthly Payroll')}
          </button>
          <button
            onClick={() => setActiveTab('shifts')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'shifts'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('hr.shifts', 'Shifts & Attendance')}
          </button>
        </div>
      </div>

      {/* Labor Allocation KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{isAr ? 'رواتب طاقم التشغيل المباشر' : 'Direct Operations Staff'}</span>
            <Users className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatCurrency(totalDirectPayroll, language)} / mo
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {t('hr.directCogsDesc', 'Chefs, Waiters, Baristas & Cashiers')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{isAr ? 'رواتب الإدارة والإشراف' : 'Management & Admin Staff'}</span>
            <Briefcase className="w-4 h-4 text-[#FF7A00]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#FF7A00]" dir="ltr">
            {formatCurrency(totalIndirectPayroll, language)} / mo
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {t('hr.indirectSgaDesc', 'Managers, Accounting & HR')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('hr.attendanceRate', 'Attendance Rate')}</span>
            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400" dir="ltr">
            {formatPercent(98.4, language)}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">
            {t('hr.biometricSync', 'Biometric clock-in verified')}
          </span>
        </div>
      </div>

      {activeTab === 'employees' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
              <input
                type="text"
                placeholder={t('hr.searchPlaceholder', 'Search staff name or role...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setLaborFilter('all')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                  laborFilter === 'all'
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
                }`}
              >
                {t('hr.allStaff', 'All Staff')}
              </button>
              <button
                onClick={() => setLaborFilter('direct')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                  laborFilter === 'direct'
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
                }`}
              >
                {t('hr.directStaff', 'Operations')}
              </button>
              <button
                onClick={() => setLaborFilter('indirect')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                  laborFilter === 'indirect'
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
                }`}
              >
                {t('hr.indirectStaff', 'Admin')}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                <tr>
                  <th className="py-3 px-4 text-start">{t('admin.tableCode', 'Code')}</th>
                  <th className="py-3 px-4 text-start">{t('hr.employeeName', 'Employee Name')}</th>
                  <th className="py-3 px-4 text-start">{t('hr.department', 'Department')}</th>
                  <th className="py-3 px-4 text-start">{t('hr.position', 'Position')}</th>
                  <th className="py-3 px-3 text-start">{t('hr.laborType', 'Team Type')}</th>
                  <th className="py-3 px-3 text-end">{t('hr.baseSalary', 'Base Salary')}</th>
                  <th className="py-3 px-3 text-end">{t('hr.attendanceRate', 'Attendance')}</th>
                  <th className="py-3 px-4 text-center">{t('common.status', 'Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                    <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {emp.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#2E2A26] dark:text-[#F6EFE3]">
                      {emp.name}
                    </td>
                    <td className="py-3 px-4 text-[#2E2A26] dark:text-[#C9D2E8]">
                      {emp.department}
                    </td>
                    <td className="py-3 px-4 text-[#6B665E] dark:text-[#8A9AB8]">
                      {emp.position}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                          emp.laborType === 'direct'
                            ? 'bg-[#0A2A6B]/10 text-[#0A2A6B] dark:bg-[#F6EFE3]/15 dark:text-[#F6EFE3]'
                            : 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                        }`}
                      >
                        {emp.laborType === 'direct'
                          ? t('hr.directStaff', 'Operations')
                          : t('hr.indirectStaff', 'Admin')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(emp.baseSalary, language)}
                    </td>
                    <td className="py-3 px-3 text-end font-bold text-emerald-600 dark:text-emerald-400" dir="ltr">
                      {formatPercent(emp.attendanceRate, language)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'payroll' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs text-xs space-y-4">
          <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('hr.scheduledPayroll', 'Monthly Payroll Summary')}
          </h3>
          <div className="p-4 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] space-y-3">
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{t('hr.grossBase', 'Gross Base Salaries:')}</span>
              <span className="text-[#0A2A6B] dark:text-[#F6EFE3] font-bold" dir="ltr">
                {formatCurrency(16250, language)}
              </span>
            </div>
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{t('hr.advancesLoans', 'Less: Staff Advances & Loans:')}</span>
              <span className="text-[#FF7A00] font-bold" dir="ltr">
                -{formatCurrency(850, language)}
              </span>
            </div>
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{t('hr.serviceCharge', 'Add: Service Charge Distribution (12%):')}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold" dir="ltr">
                +{formatCurrency(2480, language)}
              </span>
            </div>
            <div className="flex justify-between text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3] pt-2.5 border-t border-[#E4D8C5] dark:border-[#203B70]">
              <span>{t('hr.netDisbursement', 'Net Payout Due:')}</span>
              <span className="text-[#FF7A00]" dir="ltr">
                {formatCurrency(17880, language)}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'shifts' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs text-xs space-y-3">
          <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('hr.activeStaffing', 'Active Floor Shifts')}
          </h3>
          <div className="space-y-2.5">
            {MOCK_EMPLOYEES.map((e) => (
              <div
                key={e.id}
                className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{e.name}</span>
                  <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">{e.position} · {e.department}</p>
                </div>
                <div className="text-end">
                  <span className="text-[#0A2A6B] dark:text-[#F6EFE3] font-bold" dir="ltr">{e.currentShift}</span>
                  <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    {t('hr.clockInVerified', 'Verified Clock-In')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
