/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Shield,
  CheckCircle,
  XCircle,
  Lock,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const PrivilegedAccessModal: React.FC = () => {
  const {
    isAccessModalOpen,
    setIsAccessModalOpen,
    privilegedRequests,
    submitPrivilegedAccessRequest,
    approvePrivilegedAccessRequest,
    rejectPrivilegedAccessRequest,
    targetAccessResource,
  } = useBusiness();
  const { currentUser } = useAuth();
  const role = currentUser?.role || 'tenant_admin';
  const { language } = useI18n();

  const isAr = language === 'ar';
  const isSupervisor = ['tenant_admin', 'general_manager', 'super_admin'].includes(role);

  const [resource, setResource] = useState(targetAccessResource?.key || 'HR_PAYROLL_MASTER');
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState(15);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  if (!isAccessModalOpen) return null;

  const resourceOptions = [
    {
      key: 'HR_PAYROLL_MASTER',
      labelAr: 'كشف الرواتب والأجور المعتمد',
      labelEn: 'Approved Staff Payroll Register',
    },
    {
      key: 'FINANCIAL_PROFIT_LEDGER',
      labelAr: 'ملخص الأرباح والحسابات العامة',
      labelEn: 'Financial Profits & General Accounts',
    },
    {
      key: 'RECIPE_COST_OVERRIDE',
      labelAr: 'تعديل تكاليف الوصفات المعتمدة',
      labelEn: 'Approved Recipe Cost Adjustment',
    },
    {
      key: 'AUDIT_MASTER_TRAIL',
      labelAr: 'سجل المراجعة والرقابة الإدارية',
      labelEn: 'Management Review & Audit Log',
    },
  ];

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const selected = resourceOptions.find((r) => r.key === resource) || resourceOptions[0];
    submitPrivilegedAccessRequest(
      selected.key,
      selected.labelAr,
      selected.labelEn,
      reason.trim(),
      duration
    );
    setReason('');
  };

  const handleConfirmReject = (requestId: string) => {
    if (!rejectionReason.trim()) return;
    rejectPrivilegedAccessRequest(requestId, rejectionReason.trim());
    setRejectId(null);
    setRejectionReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#2E2A26] dark:text-[#C9D2E8]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'طلبات التصريح المؤقت للبيانات الحساسة' : 'Temporary Access Approval Center'}
              </h3>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isAr
                  ? 'يتيح للموظف طلب إذن مؤقت من المدير لمراجعة البيانات الحساسة دون مشاركة كلمات المرور.'
                  : 'Allows team members to request time-limited approval from a manager safely.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAccessModalOpen(false)}
            className="p-2 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto max-h-[75vh] space-y-6 text-xs">
          {privilegedRequests.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-xs">
                {isAr ? 'الطلبات الحالية وسجل الموافقات' : 'Current Requests & Approvals'}
              </h4>

              <div className="space-y-2.5">
                {privilegedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                          {isAr ? req.targetResourceLabelAr : req.targetResourceLabelEn}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                            req.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : req.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-[#FFF5EC] text-[#FF7A00] border border-[#FF7A00]/40'
                          }`}
                        >
                          {req.status === 'approved'
                            ? isAr ? 'مقبول' : 'Approved'
                            : req.status === 'rejected'
                            ? isAr ? 'مرفوض' : 'Rejected'
                            : isAr ? 'قيد المراجعة' : 'Pending'}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1">
                        {isAr ? 'مقدم الطلب:' : 'Requester:'}{' '}
                        <strong className="text-[#2E2A26] dark:text-[#F6EFE3]">{req.requesterName}</strong> ·{' '}
                        {isAr ? 'المدة:' : 'Duration:'} {req.requestedDurationMinutes} {isAr ? 'دقيقة' : 'mins'}
                      </p>
                      <p className="text-[11px] text-[#0A2A6B] dark:text-[#C9D2E8] mt-0.5">
                        {isAr ? 'السبب:' : 'Reason:'} "{req.justificationReason}"
                      </p>

                      {req.temporarySessionId && (
                        <div className="mt-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg" dir="ltr">
                          {req.temporarySessionId} ({req.expiresAt})
                        </div>
                      )}

                      {req.rejectionReason && (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                          {isAr ? 'سبب الرفض:' : 'Rejection Note:'} "{req.rejectionReason}"
                        </p>
                      )}
                    </div>

                    {isSupervisor && req.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        {rejectId === req.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              placeholder={isAr ? 'سبب الرفض...' : 'Reason...'}
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              className="px-2 py-1 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded text-xs"
                            />
                            <button
                              onClick={() => handleConfirmReject(req.id)}
                              className="px-2.5 py-1 bg-rose-600 text-white rounded font-bold cursor-pointer"
                            >
                              {isAr ? 'تأكيد' : 'Confirm'}
                            </button>
                            <button
                              onClick={() => setRejectId(null)}
                              className="px-2 py-1 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded cursor-pointer"
                            >
                              {isAr ? 'إلغاء' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => approvePrivilegedAccessRequest(req.id)}
                              className="px-3 py-1.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>{isAr ? 'موافقة' : 'Approve'}</span>
                            </button>
                            <button
                              onClick={() => setRejectId(req.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{isAr ? 'رفض' : 'Reject'}</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Request Form */}
          <form
            onSubmit={handleSubmitRequest}
            className="p-4 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] space-y-4"
          >
            <h4 className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-xs flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#FF7A00]" />
              <span>{isAr ? 'تقديم طلب تصريح مؤقت جديد' : 'New Temporary Access Request'}</span>
            </h4>

            <div className="space-y-1.5">
              <label className="text-[11px] text-[#0A2A6B] dark:text-[#F6EFE3] font-bold">
                {isAr ? 'القسم أو البيان المطلوب مراجعته:' : 'Section Requested:'}
              </label>
              <select
                value={resource}
                onChange={(e) => setResource(e.target.value)}
                className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#0A2A6B]"
              >
                {resourceOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {isAr ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-[#0A2A6B] dark:text-[#F6EFE3] font-bold">
                {isAr ? 'سبب الطلب:' : 'Reason for Request:'}
              </label>
              <textarea
                rows={2}
                placeholder={
                  isAr
                    ? 'اكتب سبب الطلب باختصار (مثال: مراجعة تكلفة وصفة الأسبوع الماضي...)'
                    : 'Briefly state why access is needed...'
                }
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#0A2A6B]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-[#0A2A6B] dark:text-[#F6EFE3] font-bold">
                {isAr ? 'المدة المطلوبة:' : 'Duration:'}
              </label>
              <div className="flex flex-wrap gap-2">
                {[15, 30, 60, 120].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDuration(mins)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      duration === mins
                        ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                        : 'bg-[#FFFDF8] dark:bg-[#12264E] text-[#6B665E] dark:text-[#8A9AB8] border border-[#E4D8C5] dark:border-[#203B70]'
                    }`}
                  >
                    {mins} {isAr ? 'دقيقة' : 'mins'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!reason.trim()}
              className={`w-full py-2.5 rounded-xl font-bold transition-colors cursor-pointer ${
                reason.trim()
                  ? 'bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] shadow-xs'
                  : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
              }`}
            >
              {isAr ? 'إرسال الطلب للمشرف' : 'Send Request to Manager'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
