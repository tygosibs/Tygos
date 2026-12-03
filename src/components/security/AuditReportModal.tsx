/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  FileText,
  Printer,
  Filter,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const AuditReportModal: React.FC = () => {
  const {
    isAuditReportModalOpen,
    setIsAuditReportModalOpen,
    auditEvents,
    hrIncidents,
  } = useBusiness();
  const { currentEstablishment } = useAuth();
  const { language } = useI18n();
  const [activeTab, setActiveTab] = useState<'audit_trail' | 'hr_incidents' | 'pdf_preview'>('audit_trail');
  const [filterAction, setFilterAction] = useState<string>('ALL');

  if (!isAuditReportModalOpen) return null;

  const isAr = language === 'ar';

  const filteredEvents = auditEvents.filter(
    (e) => filterAction === 'ALL' || e.action === filterAction
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-5xl max-h-[92vh] bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#2E2A26] dark:text-[#C9D2E8]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'سجل الرقابة وتقارير الإدارة' : 'Management Audit & Activity Reports'}
              </h3>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isAr
                  ? 'متابعة العمليات الحساسة، الموافقات، وملاحظات شؤون الموظفين بشكل منظم.'
                  : 'Track sensitive actions, approvals, and staff review records.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex p-1 bg-[#FFFDF8] dark:bg-[#12264E] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
              <button
                onClick={() => setActiveTab('audit_trail')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'audit_trail'
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
                }`}
              >
                {isAr ? 'سجل العمليات' : 'Activity Log'}
              </button>
              <button
                onClick={() => setActiveTab('hr_incidents')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'hr_incidents'
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
                }`}
              >
                {isAr ? 'مراجعة الموظفين' : 'Staff Reviews'}
              </button>
              <button
                onClick={() => setActiveTab('pdf_preview')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'pdf_preview'
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
                }`}
              >
                {isAr ? 'التقرير القابل للطباعة' : 'Printable Report'}
              </button>
            </div>

            <button
              onClick={() => setIsAuditReportModalOpen(false)}
              className="p-2 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
          {activeTab === 'audit_trail' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                  {isAr ? `إجمالي السجلات: ${filteredEvents.length}` : `Total Records: ${filteredEvents.length}`}
                </span>

                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8]" />
                  <select
                    value={filterAction}
                    onChange={(e) => setFilterAction(e.target.value)}
                    className="px-3 py-1.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#0A2A6B] dark:text-[#F6EFE3] font-semibold"
                  >
                    <option value="ALL">{isAr ? 'كل العمليات' : 'All Actions'}</option>
                    <option value="RECIPE_VERSION_CREATE">{isAr ? 'تحديث وصفة' : 'Recipe Update'}</option>
                    <option value="ACCESS_ESCALATION_REQUEST">{isAr ? 'طلب صلاحية مؤقتة' : 'Access Request'}</option>
                    <option value="ACCESS_ESCALATION_APPROVE">{isAr ? 'اعتماد صلاحية' : 'Access Approved'}</option>
                    <option value="ACCESS_ESCALATION_REJECT">{isAr ? 'رفض صلاحية' : 'Access Rejected'}</option>
                    <option value="HR_SENSITIVE_DATA_ATTEMPT">{isAr ? 'محاولة عرض بيانات محمية' : 'Protected Data Check'}</option>
                    <option value="INVENTORY_ADJUSTMENT">{isAr ? 'تسوية مخزون' : 'Stock Adjustment'}</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E4D8C5] dark:border-[#203B70] rounded-xl">
                <table className="w-full text-start text-xs">
                  <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                    <tr>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'التوقيت' : 'Time'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'المستخدم' : 'User'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'الإجراء' : 'Action'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'القسم' : 'Section'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'السبب / الملاحظة' : 'Note'}</th>
                      <th className="py-2.5 px-3 text-center">{isAr ? 'الحالة' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                    {filteredEvents.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                        <td className="py-2.5 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-[11px]" dir="ltr">
                          {ev.timestamp}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{ev.userFullName}</span>
                          <span className="block text-[10px] text-[#6B665E] dark:text-[#8A9AB8]">
                            {ev.userRole}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-lg text-[10px] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] font-bold">
                            {ev.action}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px]">
                          {ev.entity}
                        </td>
                        <td className="py-2.5 px-3 max-w-xs truncate text-[11px]">
                          {ev.reason || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                              ev.result === 'SUCCESS'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {ev.result === 'SUCCESS' ? (isAr ? 'مكتمل' : 'Done') : (isAr ? 'مرفوض' : 'Blocked')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'hr_incidents' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#FFF5EC] dark:bg-[#2A1B12] rounded-xl border border-[#FF7A00]/40 text-xs">
                <span className="font-bold text-[#FF7A00] block mb-1">
                  {isAr ? 'سياسة المراجعة العادلة' : 'Fair Management Review Policy'}
                </span>
                <p className="text-[11px] text-[#2E2A26] dark:text-[#F6EFE3]">
                  {isAr
                    ? 'تُعرض الملاحظات لمسؤول الموارد البشرية للتحقق والتوجيه ولا تُعتبر إدانة تلقائية لأي موظف.'
                    : 'Alerts are reviewed by HR for verification and coaching rather than automatic penalties.'}
                </p>
              </div>

              <div className="space-y-3">
                {hrIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#FF7A00]">{inc.incidentNumber}</span>
                        <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                          {isAr ? inc.titleAr : inc.titleEn}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        {inc.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? 'الموظف:' : 'Staff:'} <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]">{inc.employeeName}</strong> ·{' '}
                      {isAr ? 'المراجع:' : 'Reviewer:'} <span className="font-semibold">{inc.reviewedByHrUser}</span>
                    </p>

                    <p className="text-xs bg-[#FFFDF8] dark:bg-[#12264E] p-3 rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
                      {isAr ? inc.notesAr : inc.notesEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'pdf_preview' && (
            <div className="p-6 bg-[#FFFDF8] text-[#2E2A26] border border-[#E4D8C5] rounded-xl shadow-lg space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E4D8C5]">
                <div>
                  <h2 className="text-xl font-black tracking-tight text-[#0A2A6B]">TYGOS</h2>
                  <p className="text-xs font-bold text-[#6B665E]">
                    {isAr ? 'التقرير الإداري الرسمي للمراجعة والامتثال' : 'Official Management Review & Compliance Report'}
                  </p>
                </div>
                <div className="text-end text-xs text-[#6B665E]" dir="ltr">
                  <span className="font-bold text-[#0A2A6B]">{currentEstablishment?.code || 'R.0001'}</span>
                  <span className="block">{currentEstablishment?.name || 'Tygos Signature Flagship'}</span>
                  <span className="block">{new Date().toISOString().split('T')[0]}</span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-[#F6EFE3] rounded-lg border border-[#E4D8C5] space-y-1">
                  <span className="font-bold text-[#0A2A6B]">
                    {isAr ? '1. الملخص التنفيذي' : '1. Executive Summary'}
                  </span>
                  <p className="text-[#2E2A26] text-[11px]">
                    {isAr
                      ? 'يوثق هذا التقرير جميع الموافقات الإدارية، تعديلات الوصفات المعتمدة، ومراجعات البيانات المالية داخل المنشأة.'
                      : 'This report summarizes all management approvals, recipe updates, and financial reviews.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-[#0A2A6B]">
                    {isAr ? '2. أحدث العمليات المسجلة' : '2. Recent Activity Summary'}
                  </span>
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-[11px] border border-[#E4D8C5]">
                      <thead className="bg-[#F6EFE3] font-bold text-[#0A2A6B]">
                        <tr>
                          <th className="p-2 text-start">{isAr ? 'الوقت' : 'Time'}</th>
                          <th className="p-2 text-start">{isAr ? 'المسؤول' : 'User'}</th>
                          <th className="p-2 text-start">{isAr ? 'العملية' : 'Action'}</th>
                          <th className="p-2 text-start">{isAr ? 'النتيجة' : 'Status'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4D8C5]">
                        {auditEvents.slice(0, 4).map((e) => (
                          <tr key={e.id}>
                            <td className="p-2" dir="ltr">{e.timestamp}</td>
                            <td className="p-2">{e.userFullName}</td>
                            <td className="p-2">{e.action}</td>
                            <td className="p-2 font-bold">{e.result}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4D8C5] flex items-center justify-between text-xs text-[#6B665E]">
                <span>{isAr ? 'معتمد من نظام TYGOS لإدارة الضيافة' : 'Issued by TYGOS Hospitality Management'}</span>
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 bg-[#FF7A00] text-[#FFFDF8] rounded-xl font-bold flex items-center gap-2 hover:bg-[#E66E00] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{isAr ? 'طباعة / حفظ التقرير' : 'Print / Save PDF'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
