/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Clock, PauseCircle, Play, Trash2, X } from 'lucide-react';
import { MOCK_MENU_ITEMS } from '../../data/mockData.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  HeldPosOrder,
  PosCartLine,
  PosCopy,
  RegisterShiftState,
  parseModifierExtraCost,
} from './posTypes.ts';

interface ShiftDrawerModalProps {
  isOpen: boolean;
  shift: RegisterShiftState;
  onClose: () => void;
  onOpenShift: (openingFloat: number) => void;
  onCloseShift: () => void;
  copy: PosCopy;
}

export const PosShiftDrawerModal: React.FC<ShiftDrawerModalProps> = ({
  isOpen,
  shift,
  onClose,
  onOpenShift,
  onCloseShift,
  copy,
}) => {
  const { formatCurrency } = useI18n();
  const expectedCash = Number((shift.openingFloat + shift.cashSales).toFixed(2));
  const [floatInput, setFloatInput] = useState('500');
  const [countedCashInput, setCountedCashInput] = useState(expectedCash.toFixed(2));

  useEffect(() => {
    if (isOpen) {
      setCountedCashInput(expectedCash.toFixed(2));
    }
  }, [isOpen, expectedCash]);

  if (!isOpen) return null;

  const actualCash = parseFloat(countedCashInput) || 0;
  const variance = Number((actualCash - expectedCash).toFixed(2));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071A3D]/65 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FF7A00]" />
            <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {copy.shiftTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {shift.isOpen ? (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
                <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] block">{copy.openingFloat}</span>
                <strong className="text-sm text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                  {formatCurrency(shift.openingFloat)}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
                <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] block">{copy.paymentCash}</span>
                <strong className="text-sm text-emerald-600 dark:text-emerald-400 tabular-nums" dir="ltr">
                  +{formatCurrency(shift.cashSales)}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
                <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] block">{copy.paymentCard}</span>
                <strong className="text-sm text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                  {formatCurrency(shift.cardSales)}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
                <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] block">{copy.expectedCash}</span>
                <strong className="text-sm text-[#FF7A00] tabular-nums" dir="ltr">
                  {formatCurrency(expectedCash)}
                </strong>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2">
              <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {copy.actualCashCount}
              </label>
              <input
                type="number"
                step="0.01"
                value={countedCashInput}
                onChange={(e) => setCountedCashInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-black text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums focus:outline-none focus:border-[#FF7A00]"
                dir="ltr"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[#6B665E] dark:text-[#8A9AB8] font-bold">{copy.drawerVariance}</span>
                <span
                  className={`font-black tabular-nums ${
                    variance === 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : variance > 0
                      ? 'text-[#0A2A6B] dark:text-[#F6EFE3]'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                  dir="ltr"
                >
                  {variance > 0 ? `+${formatCurrency(variance)}` : formatCurrency(variance)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseShift}
              className="w-full py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] text-xs font-black cursor-pointer"
            >
              {copy.closeShiftBtn}
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1">
                {copy.openingFloat}
              </label>
              <input
                type="number"
                step="10"
                value={floatInput}
                onChange={(e) => setFloatInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] font-black text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums focus:outline-none focus:border-[#FF7A00]"
                dir="ltr"
              />
            </div>
            <button
              type="button"
              onClick={() => onOpenShift(Math.max(0, parseFloat(floatInput) || 0))}
              className="w-full py-2.5 rounded-xl bg-[#0A2A6B] hover:bg-[#082258] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-xs font-black cursor-pointer"
            >
              {copy.openShiftBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface HeldOrdersModalProps {
  isOpen: boolean;
  heldOrders: HeldPosOrder[];
  onClose: () => void;
  onResume: (orderId: string) => void;
  onDiscard: (orderId: string) => void;
  copy: PosCopy;
}

export const PosHeldOrdersModal: React.FC<HeldOrdersModalProps> = ({
  isOpen,
  heldOrders,
  onClose,
  onResume,
  onDiscard,
  copy,
}) => {
  const { formatCurrency } = useI18n();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071A3D]/65 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-2xl space-y-4 max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center gap-2">
            <PauseCircle className="w-4 h-4 text-[#FF7A00]" />
            <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {copy.heldOrders} ({heldOrders.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5">
          {heldOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              {copy.noHeldOrders}
            </div>
          ) : (
            heldOrders.map((order) => (
              <div
                key={order.id}
                className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
                    #{order.reference} · {order.customerName}
                  </div>
                  <div className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5 tabular-nums">
                    {order.savedAt} · {order.items.length} {copy.itemsCount}
                    {order.tableNumber ? ` · ${order.tableNumber}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-black text-[#FF7A00] tabular-nums" dir="ltr">
                    {formatCurrency(order.totalEstimate)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onResume(order.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>{copy.resumeOrder}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDiscard(order.id)}
                    aria-label={copy.discardOrder}
                    className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface ItemCustomizeModalProps {
  line: PosCartLine | null;
  onClose: () => void;
  onSave: (updated: PosCartLine) => void;
  copy: PosCopy;
}

export const PosItemCustomizeModal: React.FC<ItemCustomizeModalProps> = ({
  line,
  onClose,
  onSave,
  copy,
}) => {
  const [selectedMods, setSelectedMods] = useState<string[]>([]);
  const [lineDiscount, setLineDiscount] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (line) {
      setSelectedMods(line.selectedModifiers || []);
      setLineDiscount(line.lineDiscountPercent || 0);
      setNotes(line.notes || '');
    }
  }, [line]);

  if (!line) return null;

  const menuRef = MOCK_MENU_ITEMS.find((m) => m.id === line.productId);
  const availableModifiers = menuRef?.modifiers || [];

  const toggleMod = (mod: string) => {
    setSelectedMods((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const handleSave = () => {
    const extraModifierCost = selectedMods.reduce(
      (sum, m) => sum + parseModifierExtraCost(m),
      0
    );
    onSave({
      ...line,
      selectedModifiers: selectedMods,
      extraModifierCost,
      lineDiscountPercent: Math.min(100, Math.max(0, lineDiscount)),
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071A3D]/65 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
              {line.name}
            </h3>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
              {copy.customizeItem}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {availableModifiers.length > 0 && (
          <div className="space-y-2 text-xs">
            <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {copy.modifiersLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {availableModifiers.map((mod) => {
                const active = selectedMods.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleMod(mod)}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0A2A6B] text-[#FFFDF8] border-[#0A2A6B] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] dark:border-[#F6EFE3]'
                        : 'bg-[#F6EFE3] dark:bg-[#071A3D] border-[#E4D8C5] dark:border-[#203B70] text-[#2E2A26] dark:text-[#C9D2E8]'
                    }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5 text-xs">
          <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
            {copy.lineDiscountLabel}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[0, 5, 10, 15, 25].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setLineDiscount(pct)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer tabular-nums ${
                  lineDiscount === pct
                    ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                    : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3]'
                }`}
                dir="ltr"
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
            {copy.kitchenNoteLabel}
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={copy.kitchenNotePlaceholder}
            className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#FF7A00]"
          />
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] text-xs font-black cursor-pointer"
        >
          {copy.saveLineChanges}
        </button>
      </div>
    </div>
  );
};
