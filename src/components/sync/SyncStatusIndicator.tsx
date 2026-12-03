/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2, Clock, X } from 'lucide-react';
import { useSync } from '../../sync/SyncContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const SyncStatusIndicator: React.FC = () => {
  const { status, isOnline, pendingCount, pendingQueue, toggleOnlineStatus, triggerManualSync } =
    useSync();
  const { t, language } = useI18n();
  const isAr = language === 'ar';
  const [isOpen, setIsOpen] = useState(false);

  const getStatusBadge = () => {
    switch (status) {
      case 'synchronizing':
        return {
          icon: <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0A2A6B] dark:text-[#F6EFE3]" />,
          label: t('sync.syncing', 'Syncing'),
          color: 'text-[#0A2A6B] dark:text-[#F6EFE3] border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E]',
        };
      case 'offline':
        return {
          icon: <WifiOff className="w-3.5 h-3.5 text-[#FF7A00]" />,
          label: t('sync.offline', 'Offline Mode'),
          color: 'text-[#FF7A00] border-[#FF7A00]/50 bg-[#FFF5EC] dark:bg-[#2A1B12]',
        };
      case 'pending_changes':
        return {
          icon: <Clock className="w-3.5 h-3.5 text-[#FF7A00]" />,
          label: `${pendingCount} ${t('sync.pendingChanges', 'Pending')}`,
          color: 'text-[#FF7A00] border-[#FF7A00]/50 bg-[#FFF5EC] dark:bg-[#2A1B12]',
        };
      case 'synced':
      default:
        return {
          icon: <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          label: t('sync.synced', 'Connected'),
          color: 'text-emerald-700 dark:text-emerald-300 border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E]',
        };
    }
  };

  const badge = getStatusBadge();

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${badge.color}`}
      >
        {badge.icon}
        <span className="hidden sm:inline">{badge.label}</span>
      </button>

      {isOpen && (
        <div className="absolute end-0 mt-2 w-80 sm:w-96 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl p-4 z-50 text-[#2E2A26] dark:text-[#C9D2E8]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
            <h4 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'حالة الاتصال وحفظ الطلبات' : 'Connection & Order Sync'}
            </h4>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] p-1 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 p-3 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isOnline ? (isAr ? 'متصل الآن' : 'Online') : (isAr ? 'وضع العمل دون اتصال' : 'Offline Mode')}
              </p>
              <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                {isOnline
                  ? (isAr ? 'البيانات محدثة بشكل فوري' : 'All records are up to date')
                  : (isAr ? 'تُحفظ الطلبات على الجهاز مؤقتاً' : 'Orders are saved safely until reconnected')}
              </p>
            </div>
            <button
              onClick={toggleOnlineStatus}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] cursor-pointer"
            >
              {isOnline ? (isAr ? 'تجربة دون إنترنت' : 'Test Offline') : (isAr ? 'إعادة الاتصال' : 'Go Online')}
            </button>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                {isAr ? 'العمليات قيد الانتظار' : 'Pending Operations'} ({pendingCount})
              </span>
              <button
                onClick={triggerManualSync}
                className="text-[11px] text-[#FF7A00] flex items-center gap-1 font-bold cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                {isAr ? 'مزامنة الآن' : 'Sync Now'}
              </button>
            </div>

            {pendingQueue.length === 0 ? (
              <div className="py-4 text-center text-xs text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{isAr ? 'جميع السجلات محفوظة ومتزامنة.' : 'All records are synchronized.'}</span>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pe-1">
                {pendingQueue.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[11px] flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{item.description}</p>
                      <p className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8]">{item.timestamp}</p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] font-bold shrink-0">
                      {item.status}
                    </span>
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
