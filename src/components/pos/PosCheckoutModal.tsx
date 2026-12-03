/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Banknote,
  Building,
  CreditCard,
  Delete,
  Split,
  Smartphone,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { PosCopy, PosPaymentMethod } from './posTypes.ts';

interface PosCheckoutModalProps {
  isOpen: boolean;
  totalDue: number;
  paymentMethod: PosPaymentMethod;
  onSelectMethod: (method: PosPaymentMethod) => void;
  onClose: () => void;
  onConfirm: (details: {
    paymentMethod: PosPaymentMethod;
    amountTendered: number;
    changeDue: number;
    splitCashAmount?: number;
    splitCardAmount?: number;
  }) => void;
  copy: PosCopy;
}

export const PosCheckoutModal: React.FC<PosCheckoutModalProps> = ({
  isOpen,
  totalDue,
  paymentMethod,
  onSelectMethod,
  onClose,
  onConfirm,
  copy,
}) => {
  const { t, formatCurrency } = useI18n();
  const [tenderInput, setTenderInput] = useState<string>('');
  const [splitCashInput, setSplitCashInput] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setTenderInput(totalDue.toFixed(2));
      setSplitCashInput((totalDue / 2).toFixed(2));
    }
  }, [isOpen, totalDue]);

  if (!isOpen) return null;

  const numericTender = parseFloat(tenderInput) || 0;
  const numericSplitCash = Math.min(totalDue, Math.max(0, parseFloat(splitCashInput) || 0));
  const splitCardPortion = Number(Math.max(0, totalDue - numericSplitCash).toFixed(2));

  const effectiveTender =
    paymentMethod === 'cash'
      ? numericTender
      : totalDue;

  const changeDue =
    paymentMethod === 'cash' ? Math.max(0, Number((numericTender - totalDue).toFixed(2))) : 0;
  const remainingDue =
    paymentMethod === 'cash' ? Math.max(0, Number((totalDue - numericTender).toFixed(2))) : 0;

  const canConfirm = paymentMethod !== 'cash' || numericTender >= totalDue;

  const handlePadPress = (val: string) => {
    const setTarget = paymentMethod === 'split' ? setSplitCashInput : setTenderInput;
    const current = paymentMethod === 'split' ? splitCashInput : tenderInput;

    if (val === 'C') {
      setTarget('0');
      return;
    }
    if (val === 'BACK') {
      const next = current.length <= 1 ? '0' : current.slice(0, -1);
      setTarget(next);
      return;
    }
    if (val === '.') {
      if (current.includes('.')) return;
      setTarget(current === '' ? '0.' : `${current}.`);
      return;
    }
    if (current === '0' || current === '0.00' || current === totalDue.toFixed(2)) {
      if (current === totalDue.toFixed(2) && val !== '00') {
        setTarget(val);
        return;
      }
    }
    setTarget(current === '0' ? val : `${current}${val}`);
  };

  const handleQuickAdd = (delta: number) => {
    const base = delta === 0 ? totalDue : (parseFloat(tenderInput) || 0) + delta;
    setTenderInput(base.toFixed(2));
  };

  const methods: { id: PosPaymentMethod; label: string; icon: React.ReactNode }[] = [
    { id: 'cash', label: copy.paymentCash, icon: <Banknote className="w-4 h-4" /> },
    { id: 'card', label: copy.paymentCard, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'wallet', label: copy.paymentWallet, icon: <Smartphone className="w-4 h-4" /> },
    { id: 'split', label: copy.paymentSplit, icon: <Split className="w-4 h-4" /> },
    { id: 'room', label: copy.paymentRoom, icon: <Building className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071A3D]/65 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <div>
            <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('pos.settlePayment')}
            </h3>
            <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              {copy.netTotal}:{' '}
              <strong className="text-[#FF7A00] tabular-nums" dir="ltr">
                {formatCurrency(totalDue)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
          {/* Tender Method & Breakdown */}
          <div className="md:col-span-6 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-2 text-xs">
              {methods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMethod(m.id)}
                  className={`p-3 rounded-xl border flex items-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === m.id
                      ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] font-bold'
                      : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3]'
                  }`}
                >
                  {m.icon}
                  <span className="truncate">{m.label}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'cash' && (
              <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2.5">
                <label className="block text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8]">
                  {copy.amountTendered}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={tenderInput}
                  onChange={(e) => setTenderInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums focus:outline-none focus:border-[#FF7A00]"
                  dir="ltr"
                />

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(0)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-[11px] font-bold cursor-pointer"
                  >
                    {copy.exactAmount}
                  </button>
                  {[50, 100, 200, 500].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleQuickAdd(amt)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] cursor-pointer tabular-nums"
                      dir="ltr"
                    >
                      +{amt}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between text-xs">
                  <span className="text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                    {remainingDue > 0 ? copy.remainingDue : copy.changeDue}
                  </span>
                  <span
                    className={`text-base font-black tabular-nums ${
                      remainingDue > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                    dir="ltr"
                  >
                    {formatCurrency(remainingDue > 0 ? remainingDue : changeDue)}
                  </span>
                </div>
              </div>
            )}

            {paymentMethod === 'split' && (
              <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2.5 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8] mb-1">
                    {copy.splitCashPortion}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    max={totalDue}
                    value={splitCashInput}
                    onChange={(e) => setSplitCashInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-black text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums focus:outline-none focus:border-[#FF7A00]"
                    dir="ltr"
                  />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E4D8C5] dark:border-[#203B70]">
                  <span className="text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                    {copy.splitCardPortion}
                  </span>
                  <span className="text-base font-black text-[#FF7A00] tabular-nums" dir="ltr">
                    {formatCurrency(splitCardPortion)}
                  </span>
                </div>
              </div>
            )}

            {(paymentMethod === 'card' || paymentMethod === 'wallet' || paymentMethod === 'room') && (
              <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-center space-y-1">
                <span className="text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8] block">
                  {copy.netTotal}
                </span>
                <span className="text-2xl font-black text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                  {formatCurrency(totalDue)}
                </span>
              </div>
            )}
          </div>

          {/* Interactive Touch Numpad (NexoPOS style) */}
          <div className="md:col-span-6 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-3">
            <div className="grid grid-cols-3 gap-2" dir="ltr">
              {['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '00'].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePadPress(key)}
                  className="h-11 sm:h-12 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePadPress('C')}
                className="h-11 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm font-black text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
              >
                C
              </button>
              <button
                type="button"
                onClick={() => handlePadPress('BACK')}
                className="col-span-2 h-11 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Delete className="w-4 h-4" />
                <span>DEL</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={onClose}
            className="sm:w-1/3 py-3 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() =>
              onConfirm({
                paymentMethod,
                amountTendered: effectiveTender,
                changeDue,
                splitCashAmount: paymentMethod === 'split' ? numericSplitCash : undefined,
                splitCardAmount: paymentMethod === 'split' ? splitCardPortion : undefined,
              })
            }
            className={`sm:w-2/3 py-3 text-xs font-black rounded-xl transition-all ${
              canConfirm
                ? 'bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] shadow-md cursor-pointer'
                : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
            }`}
          >
            {copy.confirmPayment}
          </button>
        </div>
      </div>
    </div>
  );
};
