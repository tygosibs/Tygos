/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCheck,
  AlertTriangle,
  Info,
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { UserRole } from '../../types/index.ts';

const ROLE_SCOPE_TITLES: Record<UserRole, { ar: string; en: string }> = {
  super_admin: { ar: 'إشعارات إدارة المنظومة', en: 'Platform Admin Alerts' },
  tenant_admin: { ar: 'إشعارات المالك والإدارة', en: 'Owner Alerts' },
  general_manager: { ar: 'إشعارات المدير العام', en: 'GM Operational Alerts' },
  financial_manager: { ar: 'إشعارات الإدارة المالية', en: 'Finance Director Alerts' },
  financial_accountant: { ar: 'إشعارات المحاسب المالي', en: 'Accountant Session Alerts' },
  cost_accountant: { ar: 'إشعارات محاسب التكاليف', en: 'Cost Control Alerts' },
  tax_accountant: { ar: 'إشعارات الضرائب والفواتير', en: 'Tax & E-Invoice Alerts' },
  store_manager: { ar: 'إشعارات المخازن والجرد', en: 'Warehouse & Stock Alerts' },
  cashier: { ar: 'إشعارات جلسة الكاشير', en: 'Cashier Terminal Alerts' },
  hr_manager: { ar: 'إشعارات الموارد البشرية', en: 'HR & Shift Alerts' },
  public_relations: { ar: 'إشعارات الضيوف والولاء', en: 'Guest Relations Alerts' },
  kitchen_manager: { ar: 'إشعارات الشيف والمطبخ', en: 'Kitchen Station Alerts' },
  bar_manager: { ar: 'إشعارات المشروبات والبار', en: 'Bar Station Alerts' },
  waiter: { ar: 'إشعارات جلسة الكابتن والصالة', en: 'Captain Floor Session Alerts' },
};

export const NotificationsBell: React.FC = () => {
  const { currentUser, setActiveView } = useAuth();
  const {
    operationalNotifications,
    markNotificationRead,
    markAllNotificationsReadForRole,
  } = useBusiness();
  const { language, dir } = useI18n();
  const isAr = language === 'ar';
  const role: UserRole = currentUser?.role || 'tenant_admin';

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Strictly scoped notifications for the current user role & active session
  const scopedNotifications = useMemo(() => {
    return operationalNotifications.filter((n) => n.targetRoles.includes(role));
  }, [operationalNotifications, role]);

  const unreadCount = useMemo(
    () => scopedNotifications.filter((n) => !n.isRead).length,
    [scopedNotifications]
  );

  const scopeTitle = ROLE_SCOPE_TITLES[role] || ROLE_SCOPE_TITLES.tenant_admin;
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isAr ? scopeTitle.ar : scopeTitle.en}
        aria-expanded={isOpen}
        title={isAr ? scopeTitle.ar : scopeTitle.en}
        className="relative flex items-center justify-center p-2 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] text-[#0A2A6B] dark:text-[#F6EFE3] transition-colors cursor-pointer shrink-0 min-h-[38px] min-w-[38px]"
      >
        {unreadCount > 0 ? (
          <BellRing className="w-4 h-4 text-[#FF7A00]" />
        ) : (
          <Bell className="w-4 h-4" />
        )}
        {unreadCount > 0 && (
          <span
            className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF7A00] text-[#FFFDF8] text-[10px] font-black flex items-center justify-center font-mono tabular-nums ring-2 ring-[#FFFDF8] dark:ring-[#0D1F44]"
            dir="ltr"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="fixed inset-x-3 top-[68px] sm:inset-auto sm:absolute sm:end-0 sm:top-full sm:mt-2 w-auto sm:w-96 max-h-[75vh] flex flex-col bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl z-50 overflow-hidden text-xs"
          dir={dir}
        >
          {/* Scoped Header */}
          <div className="px-4 py-3 bg-[#F6EFE3] dark:bg-[#071A3D] border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
                {isAr ? scopeTitle.ar : scopeTitle.en}
              </p>
              <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] truncate">
                {currentUser?.fullName || ''}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsReadForRole(role)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] text-[11px] font-bold cursor-pointer shrink-0"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{isAr ? 'قراءة الكل' : 'Mark Read'}</span>
              </button>
            )}
          </div>

          {/* Scoped Alerts List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
            {scopedNotifications.length === 0 ? (
              <div className="p-6 text-center text-[#6B665E] dark:text-[#8A9AB8]">
                {isAr
                  ? 'لا توجد تنبيهات جديدة لدورك أو جلستك الحالية.'
                  : 'No new alerts for your current role or session.'}
              </div>
            ) : (
              scopedNotifications.map((notif) => {
                const Icon =
                  notif.severity === 'urgent'
                    ? ShieldAlert
                    : notif.severity === 'warning'
                    ? AlertTriangle
                    : Info;
                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(notif.id);
                      if (notif.targetView) {
                        setActiveView(notif.targetView);
                      }
                      setIsOpen(false);
                    }}
                    className={`w-full text-start p-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                      notif.isRead
                        ? 'bg-[#FFFDF8] dark:bg-[#12264E] opacity-75 hover:opacity-100'
                        : 'bg-[#F6EFE3]/70 dark:bg-[#0D1F44] hover:bg-[#EFE6D8] dark:hover:bg-[#173062]'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                        notif.severity === 'urgent'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          : notif.severity === 'warning'
                          ? 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                          : 'bg-[#0A2A6B]/10 dark:bg-[#F6EFE3]/15 text-[#0A2A6B] dark:text-[#F6EFE3]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
                          {isAr ? notif.titleAr : notif.titleEn}
                        </span>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#FF7A00] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#2E2A26] dark:text-[#C9D2E8] leading-snug">
                        {isAr ? notif.bodyAr : notif.bodyEn}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-[#6B665E] dark:text-[#8A9AB8] pt-0.5">
                        <span dir="ltr" className="font-mono tabular-nums">
                          {notif.timestamp}
                          {notif.sessionHallTag ? ` · ${notif.sessionHallTag}` : ''}
                        </span>
                        {notif.targetView && (
                          <span className="inline-flex items-center gap-1 font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                            <span>{isAr ? 'فتح القسم' : 'Open'}</span>
                            <ArrowIcon className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
