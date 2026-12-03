/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle, Printer } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { PosCopy, SettledReceiptSummary, calculateLineGross } from './posTypes.ts';

interface PosReceiptModalProps {
  receipt: SettledReceiptSummary | null;
  establishmentName: string;
  onClose: () => void;
  copy: PosCopy;
}

export const PosReceiptModal: React.FC<PosReceiptModalProps> = ({
  receipt,
  establishmentName,
  onClose,
  copy,
}) => {
  const { t, formatCurrency } = useI18n();

  if (!receipt) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071A3D]/65 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="text-center mb-4">
          <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2.5">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('pos.settleSuccess')}
          </h3>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
            {establishmentName} · {receipt.branchName}
          </p>
        </div>

        {/* Thermal 80mm Receipt Card */}
        <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-dashed border-[#0A2A6B]/30 dark:border-[#8A9AB8]/30 text-xs space-y-3">
          <div className="text-center border-b border-dashed border-[#E4D8C5] dark:border-[#203B70] pb-2.5">
            <p className="font-black text-sm text-[#0A2A6B] dark:text-[#F6EFE3]">
              {copy.receiptTitle}
            </p>
            <p className="text-[11px] font-bold text-[#FF7A00] mt-0.5 tabular-nums" dir="ltr">
              #{receipt.orderNumber} · {receipt.timestamp}
            </p>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
              {receipt.cashierName} · {receipt.customerName}
              {receipt.tableNumber ? ` · ${receipt.tableNumber}` : ''}
            </p>
          </div>

          <div className="space-y-1.5 border-b border-dashed border-[#E4D8C5] dark:border-[#203B70] pb-2.5">
            {receipt.items.map((item) => (
              <div key={item.lineId} className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] block truncate">
                    {item.quantity}× {item.name}
                  </span>
                  {(item.selectedModifiers.length > 0 || item.notes) && (
                    <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] block truncate">
                      {[...item.selectedModifiers, item.notes].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </div>
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0 tabular-nums" dir="ltr">
                  {formatCurrency(calculateLineGross(item))}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{t('common.subtotal')}</span>
              <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                {formatCurrency(receipt.subtotal)}
              </span>
            </div>
            {receipt.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                <span>{copy.discount}</span>
                <span className="tabular-nums" dir="ltr">-{formatCurrency(receipt.discountAmount)}</span>
              </div>
            )}
            {receipt.serviceCharge > 0 && (
              <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
                <span>{copy.serviceCharge}</span>
                <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                  {formatCurrency(receipt.serviceCharge)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{t('common.tax')} (14%)</span>
              <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                {formatCurrency(receipt.tax)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3] pt-1.5 border-t border-dashed border-[#E4D8C5] dark:border-[#203B70]">
              <span>{t('common.total')}</span>
              <span className="text-[#FF7A00] tabular-nums" dir="ltr">
                {formatCurrency(receipt.total)}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-dashed border-[#E4D8C5] dark:border-[#203B70] space-y-1 text-[11px]">
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{t('pos.settlePayment')}</span>
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] uppercase">
                {receipt.paymentMethod}
              </span>
            </div>
            {receipt.paymentMethod === 'split' && (
              <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
                <span>{copy.splitCashPortion} / {copy.splitCardPortion}</span>
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                  {formatCurrency(receipt.splitCashAmount || 0)} + {formatCurrency(receipt.splitCardAmount || 0)}
                </span>
              </div>
            )}
            {receipt.changeDue > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                <span>{copy.changeDue}</span>
                <span className="tabular-nums" dir="ltr">{formatCurrency(receipt.changeDue)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="sm:w-1/2 py-2.5 px-3 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] text-xs font-bold flex items-center justify-center gap-1.5 hover:border-[#FF7A00] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{copy.printReceipt}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="sm:w-1/2 py-2.5 px-3 bg-[#0A2A6B] hover:bg-[#082258] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:hover:bg-[#E9DEC8] dark:text-[#0A2A6B] rounded-xl text-xs font-black cursor-pointer"
          >
            {t('pos.readyNext')}
          </button>
        </div>
      </div>
    </div>
  );
};
