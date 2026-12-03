/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useSync } from '../../sync/SyncContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { SyncStatus } from '../../types/index.ts';

export const ConnectivityStatus: React.FC = () => {
  const {
    status,
    isOnline,
    pendingCount,
    pendingQueue,
    toggleOnlineStatus,
    triggerManualSync,
  } = useSync();
  const { t, language } = useI18n();
  const isAr = language === 'ar';

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const effectiveStatus: SyncStatus = status;

  const getStatusConfig = () => {
    switch (effectiveStatus) {
      case 'synchronizing':
        return {
          icon: <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0A2A6B] dark:text-[#F6EFE3]" />,
          label: isAr ? 'جاري الحفظ...' : 'Syncing...',
        };
      case 'offline':
        return {
          icon: <WifiOff className="w-3.5 h-3.5 text-[#FF7A00]" />,
          label: isAr ? 'عمل محلي' : 'Offline Mode',
        };
      case 'pending_changes':
        return {
          icon: <Clock className="w-3.5 h-3.5 text-[#FF7A00]" />,
          label: `${pendingCount} ${isAr ? 'بانتظار الحفظ' : 'Pending'}`,
        };
      case 'sync_error':
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />,
          label: isAr ? 'تنبيه مزامنة' : 'Sync Alert',
        };
      case 'synced':
      case 'online':
      default:
        return {
          icon: <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          label: isAr ? 'متصل' : 'Connected',
        };
    }
  };

  const badge = getStatusConfig();

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Connectivity Status"
        className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] text-[#0A2A6B] dark:text-[#F6EFE3] transition-colors cursor-pointer shrink-0"
      >
        {badge.icon}
        <span className="hidden lg:inline whitespace-nowrap">{badge.label}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-x-3 top-[68px] sm:inset-auto sm:absolute sm:end-0 sm:mt-2 w-auto sm:w-80 max-w-[calc(100vw-24px)] bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl p-4 z-50 text-[#2E2A26] dark:text-[#C9D2E8]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
            <h4 className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'حالة الاتصال وحفظ العمليات' : 'Connection & Auto-Save'}
            </h4>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] p-1 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 p-3 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isOnline ? (isAr ? 'النظام متصل' : 'Online') : (isAr ? 'العمل بدون إنترنت' : 'Working Offline')}
              </p>
              <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isOnline
                  ? isAr ? 'العمليات تحفظ بشكل طبيعي' : 'Operations saving normally'
                  : isAr ? 'تحفظ الطلبات محلياً لحين عودة الإنترنت' : 'Saved locally until online'}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleOnlineStatus}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] cursor-pointer"
            >
              {isOnline ? (isAr ? 'تبديل' : 'Switch') : (isAr ? 'إعادة الاتصال' : 'Reconnect')}
            </button>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] font-semibold">
                {isAr ? 'عمليات بانتظار المزامنة' : 'Pending Sync'} ({pendingCount})
              </span>
              <button
                type="button"
                onClick={triggerManualSync}
                className="text-[11px] text-[#FF7A00] hover:underline flex items-center gap-1 font-bold cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{t('sync.forceSync', isAr ? 'تحديث الآن' : 'Sync Now')}</span>
              </button>
            </div>

            {pendingQueue.length === 0 ? (
              <div className="py-3 text-center text-xs text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-center gap-1.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{isAr ? 'جميع السجلات محدثة بالكامل' : 'All records are up to date'}</span>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {pendingQueue.map((item) => (
                  <div
                    key={item.id}
                    className="p-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-lg text-[11px]"
                  >
                    <p className="font-semibold text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
