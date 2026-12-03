/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Barcode,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Flame,
  MapPin,
  Minus,
  PauseCircle,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Truck,
  UserCheck,
  Utensils,
  X,
} from 'lucide-react';
import { MOCK_CUSTOMERS, MOCK_MENU_ITEMS } from '../../data/mockData.ts';
import { MenuItem, PosOrderMode } from '../../types/index.ts';
import { SofraFloorTable } from '../../domain/types.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useSync } from '../../sync/SyncContext.tsx';
import { PosCheckoutModal } from './PosCheckoutModal.tsx';
import { PosReceiptModal } from './PosReceiptModal.tsx';
import {
  PosHeldOrdersModal,
  PosItemCustomizeModal,
  PosShiftDrawerModal,
} from './PosModals.tsx';
import {
  HeldPosOrder,
  PosCartLine,
  PosPaymentMethod,
  RegisterShiftState,
  SettledReceiptSummary,
  calculateLineGross,
  getPosCopy,
  parseModifierExtraCost,
} from './posTypes.ts';

export const PosModule: React.FC = () => {
  const { addMockChange, isOnline } = useSync();
  const {
    currentUser,
    currentEstablishment,
    branchRecords,
    activeBranchId,
    setActiveBranchId,
  } = useAuth();
  const { floorTables, submitSofraOrFloorOrder } = useBusiness();
  const { t, formatCurrency, language } = useI18n();
  const isAr = language === 'ar';
  const copy = useMemo(() => getPosCopy(language), [language]);

  // Multi-branch resolution for active establishment
  const estBranches = useMemo(
    () =>
      branchRecords.filter(
        (b) =>
          b.establishmentId === (currentEstablishment?.id || 'est-1') &&
          b.status === 'active'
      ),
    [branchRecords, currentEstablishment?.id]
  );

  const selectedBranch =
    estBranches.find((b) => b.id === activeBranchId) || estBranches[0] || null;

  // POS Core State
  const [mode, setMode] = useState<PosOrderMode>('dine_in');
  const [selectedHall, setSelectedHall] = useState<string>('All');
  const [selectedTable, setSelectedTable] = useState<SofraFloorTable | null>(
    floorTables[0] || null
  );
  const [showFloorPicker, setShowFloorPicker] = useState<boolean>(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [itemSearch, setItemSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeFeedback, setBarcodeFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('walkin');
  const [deliveryPhone, setDeliveryPhone] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');

  // Cart & Modifiers State
  const [cart, setCart] = useState<PosCartLine[]>([
    {
      lineId: 'init-1',
      productId: 'prd-1',
      name: 'Tygos Prime Truffle Ribeye',
      quantity: 2,
      unitPrice: 48.0,
      extraModifierCost: 4.0,
      lineDiscountPercent: 0,
      department: 'Grill',
      selectedModifiers: ['Medium Rare', 'Extra Truffle Butter +$4'],
      notes: '',
    },
    {
      lineId: 'init-2',
      productId: 'prd-5',
      name: 'Signature Botanical Mocktail',
      quantity: 2,
      unitPrice: 12.0,
      extraModifierCost: 0,
      lineDiscountPercent: 0,
      department: 'Bar',
      selectedModifiers: ['Light Sweet'],
      notes: '',
    },
  ]);

  const [orderDiscountPercent, setOrderDiscountPercent] = useState<number>(0);
  const [includeServiceCharge, setIncludeServiceCharge] = useState<boolean>(false);
  const [kotToast, setKotToast] = useState<string | null>(null);

  // Register Shift & Held Orders
  const [shift, setShift] = useState<RegisterShiftState>({
    isOpen: true,
    shiftCode: 'SHF-01',
    openedAt: '09:00',
    openingFloat: 500,
    cashSales: 380,
    cardSales: 940,
    walletSales: 145,
    roomCharges: 0,
    ordersCount: 14,
  });

  const [heldOrders, setHeldOrders] = useState<HeldPosOrder[]>([]);

  // Modals & Mobile Ticket Sheet
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [editingLine, setEditingLine] = useState<PosCartLine | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>('card');
  const [settledReceipt, setSettledReceipt] = useState<SettledReceiptSummary | null>(
    null
  );
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const categories = useMemo(
    () => [
      'All',
      ...Array.from(new Set(MOCK_MENU_ITEMS.map((item) => item.category))),
    ],
    []
  );

  const halls = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set(floorTables.map((tb) => (isAr ? tb.hallNameAr : tb.hallNameEn)))
      ),
    ],
    [floorTables, isAr]
  );

  const filteredProducts = useMemo(
    () =>
      MOCK_MENU_ITEMS.filter((p) => {
        const matchesCat =
          selectedCategory === 'All' || p.category === selectedCategory;
        const q = itemSearch.trim().toLowerCase();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.barcode.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q);
        const matchesMode =
          mode === 'dine_in'
            ? p.availableDineIn
            : mode === 'take_away'
            ? p.availableTakeAway
            : p.availableDelivery;
        return matchesCat && matchesSearch && p.isAvailable && matchesMode;
      }),
    [selectedCategory, itemSearch, mode]
  );

  const filteredTables = useMemo(
    () =>
      floorTables.filter(
        (tb) =>
          selectedHall === 'All' ||
          (isAr ? tb.hallNameAr : tb.hallNameEn) === selectedHall
      ),
    [floorTables, selectedHall, isAr]
  );

  const selectedCustomer = useMemo(
    () => MOCK_CUSTOMERS.find((c) => c.id === selectedCustomerId) || null,
    [selectedCustomerId]
  );

  // Totals Math
  const rawSubtotal = useMemo(
    () =>
      Number(
        cart.reduce((sum, line) => sum + calculateLineGross(line), 0).toFixed(2)
      ),
    [cart]
  );
  const discountAmount = Number(
    ((rawSubtotal * orderDiscountPercent) / 100).toFixed(2)
  );
  const netAfterDiscount = Math.max(
    0,
    Number((rawSubtotal - discountAmount).toFixed(2))
  );
  const serviceCharge =
    mode === 'dine_in' && includeServiceCharge
      ? Number((netAfterDiscount * 0.12).toFixed(2))
      : 0;
  const taxableBase = Number((netAfterDiscount + serviceCharge).toFixed(2));
  const tax = Number((taxableBase * 0.14).toFixed(2));
  const total = Number((taxableBase + tax).toFixed(2));
  const totalItemsQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Handlers
  const addToCart = (product: MenuItem) => {
    const defaultMods = product.modifiers.slice(0, 1);
    const defaultExtra = defaultMods.reduce(
      (sum, m) => sum + parseModifierExtraCost(m),
      0
    );
    setCart((prev) => {
      const existing = prev.find(
        (line) =>
          line.productId === product.id &&
          line.lineDiscountPercent === 0 &&
          !line.notes &&
          line.selectedModifiers.join('|') === defaultMods.join('|')
      );
      if (existing) {
        return prev.map((line) =>
          line.lineId === existing.lineId
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
      }
      return [
        ...prev,
        {
          lineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          name: product.name,
          quantity: 1,
          unitPrice: product.sellingPrice,
          extraModifierCost: defaultExtra,
          lineDiscountPercent: 0,
          department: product.department,
          selectedModifiers: defaultMods,
          notes: '',
        },
      ];
    });
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim().toLowerCase();
    if (!code) return;
    const match = MOCK_MENU_ITEMS.find(
      (m) =>
        m.barcode.toLowerCase() === code || m.id.toLowerCase() === code
    );
    if (match) {
      addToCart(match);
      setBarcodeInput('');
      setBarcodeFeedback({ ok: true, text: `${copy.barcodeAdded}: ${match.name}` });
    } else {
      setBarcodeFeedback({ ok: false, text: copy.barcodeNotFound });
    }
    setTimeout(() => setBarcodeFeedback(null), 2600);
  };

  const updateLineQuantity = (lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.lineId !== lineId) return line;
          const nextQty = line.quantity + delta;
          return nextQty > 0 ? { ...line, quantity: nextQty } : null;
        })
        .filter(Boolean) as PosCartLine[]
    );
  };

  const removeLine = (lineId: string) => {
    setCart((prev) => prev.filter((line) => line.lineId !== lineId));
  };

  const saveCustomizedLine = (updated: PosCartLine) => {
    setCart((prev) =>
      prev.map((line) => (line.lineId === updated.lineId ? updated : line))
    );
    setEditingLine(null);
  };

  const getGuestDisplayName = (): string => {
    if (selectedCustomer) return selectedCustomer.name;
    if (mode === 'dine_in') {
      return (
        selectedTable?.guestName ||
        (isAr
          ? `طاولة ${selectedTable?.tableNumber || 'T01'}`
          : `Table ${selectedTable?.tableNumber || 'T01'}`)
      );
    }
    if (mode === 'delivery') {
      return deliveryPhone
        ? `${isAr ? 'ديلفري' : 'Delivery'} (${deliveryPhone})`
        : isAr
        ? 'طلب توصيل'
        : 'Delivery Order';
    }
    return copy.walkInGuest;
  };

  const handleHoldOrder = () => {
    if (cart.length === 0) return;
    const parked: HeldPosOrder = {
      id: `hold-${Date.now()}`,
      reference: `HLD-${Math.floor(100 + Math.random() * 899)}`,
      mode,
      tableNumber: mode === 'dine_in' ? selectedTable?.tableNumber : undefined,
      customerName: getGuestDisplayName(),
      deliveryPhone,
      deliveryAddress,
      discountPercent: orderDiscountPercent,
      includeServiceCharge,
      items: cart,
      savedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      totalEstimate: total,
    };
    setHeldOrders((prev) => [parked, ...prev]);
    setCart([]);
    setOrderDiscountPercent(0);
    setMobileCartOpen(false);
  };

  const handleResumeHeldOrder = (orderId: string) => {
    const target = heldOrders.find((o) => o.id === orderId);
    if (!target) return;
    setMode(target.mode);
    if (target.tableNumber) {
      const matchedTbl = floorTables.find(
        (tb) => tb.tableNumber === target.tableNumber
      );
      if (matchedTbl) setSelectedTable(matchedTbl);
    }
    setDeliveryPhone(target.deliveryPhone || '');
    setDeliveryAddress(target.deliveryAddress || '');
    setOrderDiscountPercent(target.discountPercent);
    setIncludeServiceCharge(target.includeServiceCharge);
    setCart(target.items);
    setHeldOrders((prev) => prev.filter((o) => o.id !== orderId));
    setHeldModalOpen(false);
  };

  const handleSendToKitchenOnly = () => {
    if (cart.length === 0) return;
    const ticket = submitSofraOrFloorOrder({
      source: 'cashier',
      orderMode: mode,
      tableNumber: mode === 'dine_in' ? selectedTable?.tableNumber : undefined,
      customerName: getGuestDisplayName(),
      discountAmount,
      serviceCharge,
      kitchenOnly: true,
      branchName: selectedBranch?.name || copy.mainBranch,
      items: cart.map((item) => ({
        id: item.productId,
        nameAr: item.name,
        nameEn: item.name,
        quantity: item.quantity,
        unitPrice: Number(
          (
            (item.unitPrice + item.extraModifierCost) *
            (1 - item.lineDiscountPercent / 100)
          ).toFixed(2)
        ),
        notes: [...item.selectedModifiers, item.notes].filter(Boolean).join(', '),
      })),
    });

    setKotToast(`#${ticket.orderNumber} — ${copy.kotDispatched}`);
    setTimeout(() => setKotToast(null), 3500);
  };

  const handleCompletePayment = (details: {
    paymentMethod: PosPaymentMethod;
    amountTendered: number;
    changeDue: number;
    splitCashAmount?: number;
    splitCardAmount?: number;
  }) => {
    if (cart.length === 0) return;
    const branchLabel = selectedBranch?.name || copy.mainBranch;
    const guestLabel = getGuestDisplayName();

    const ticket = submitSofraOrFloorOrder({
      source: 'cashier',
      orderMode: mode,
      tableNumber: mode === 'dine_in' ? selectedTable?.tableNumber : undefined,
      customerName: guestLabel,
      discountAmount,
      serviceCharge,
      paymentMethod: details.paymentMethod,
      kitchenOnly: false,
      branchName: branchLabel,
      items: cart.map((item) => ({
        id: item.productId,
        nameAr: item.name,
        nameEn: item.name,
        quantity: item.quantity,
        unitPrice: Number(
          (
            (item.unitPrice + item.extraModifierCost) *
            (1 - item.lineDiscountPercent / 100)
          ).toFixed(2)
        ),
        notes: [...item.selectedModifiers, item.notes].filter(Boolean).join(', '),
      })),
    });

    // Update shift register metrics
    setShift((prev) => {
      if (!prev.isOpen) return prev;
      const cashAdd =
        details.paymentMethod === 'cash'
          ? total
          : details.paymentMethod === 'split'
          ? details.splitCashAmount || 0
          : 0;
      const cardAdd =
        details.paymentMethod === 'card'
          ? total
          : details.paymentMethod === 'split'
          ? details.splitCardAmount || 0
          : 0;
      const walletAdd = details.paymentMethod === 'wallet' ? total : 0;
      const roomAdd = details.paymentMethod === 'room' ? total : 0;

      return {
        ...prev,
        cashSales: Number((prev.cashSales + cashAdd).toFixed(2)),
        cardSales: Number((prev.cardSales + cardAdd).toFixed(2)),
        walletSales: Number((prev.walletSales + walletAdd).toFixed(2)),
        roomCharges: Number((prev.roomCharges + roomAdd).toFixed(2)),
        ordersCount: prev.ordersCount + 1,
      };
    });

    addMockChange(
      'POS_ORDER',
      `Order #${ticket.orderNumber} (${selectedTable?.tableNumber || mode}) · ${branchLabel} · ${details.paymentMethod.toUpperCase()}`
    );

    setSettledReceipt({
      orderNumber: ticket.orderNumber,
      branchName: branchLabel,
      cashierName: currentUser?.fullName || 'Cashier',
      customerName: guestLabel,
      mode,
      tableNumber: mode === 'dine_in' ? selectedTable?.tableNumber : undefined,
      paymentMethod: details.paymentMethod,
      items: cart,
      subtotal: rawSubtotal,
      discountAmount,
      serviceCharge,
      tax,
      total,
      amountTendered: details.amountTendered,
      changeDue: details.changeDue,
      splitCashAmount: details.splitCashAmount,
      splitCardAmount: details.splitCardAmount,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });

    setPaymentModalOpen(false);
    setMobileCartOpen(false);
    setCart([]);
    setOrderDiscountPercent(0);
    setIncludeServiceCharge(false);
  };

  // Shared Ticket / Cart Renderer for Desktop Sidebar & Mobile Slide-Up Sheet
  const renderTicketBody = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Ticket Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
              {t('pos.currentOrder')}
            </h3>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] truncate">
              {selectedBranch?.name || copy.mainBranch}
              {mode === 'dine_in' && selectedTable
                ? ` · ${selectedTable.tableNumber}`
                : mode === 'take_away'
                ? ` · ${t('pos.takeAway')}`
                : ` · ${t('pos.delivery')}`}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleHoldOrder}
              className="px-2.5 py-1.5 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>{copy.holdOrder}</span>
            </button>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-bold cursor-pointer"
              >
                {t('pos.clear')}
              </button>
            )}
          </div>
        </div>

        {/* Line Items */}
        <div className="my-3 space-y-2 max-h-72 lg:max-h-80 overflow-y-auto pe-1">
          {cart.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              <Utensils className="w-8 h-8 text-[#E4D8C5] dark:text-[#203B70] mx-auto mb-2" />
              <p className="font-bold">{t('pos.emptyOrder')}</p>
              <p className="text-[11px] mt-0.5">{t('pos.selectItems')}</p>
            </div>
          ) : (
            cart.map((line) => {
              const lineTotal = calculateLineGross(line);
              return (
                <div
                  key={line.lineId}
                  className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] block truncate">
                        {line.name}
                      </span>
                      {(line.selectedModifiers.length > 0 ||
                        line.lineDiscountPercent > 0 ||
                        line.notes) && (
                        <p className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5 truncate">
                          {[
                            ...line.selectedModifiers,
                            line.lineDiscountPercent > 0
                              ? `-${line.lineDiscountPercent}%`
                              : '',
                            line.notes,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                    <span
                      className="font-black text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0 tabular-nums"
                      dir="ltr"
                    >
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 border-t border-[#E4D8C5] dark:border-[#203B70]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingLine(line)}
                        className="px-2 py-1 rounded-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[10px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] flex items-center gap-1 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3 h-3 text-[#FF7A00]" />
                        <span>{isAr ? 'خيارات' : 'Options'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.lineId)}
                        aria-label="Remove item"
                        className="p-1 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateLineQuantity(line.lineId, -1)}
                        className="w-7 h-7 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center justify-center hover:border-[#FF7A00] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-black w-5 text-center text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateLineQuantity(line.lineId, 1)}
                        className="w-7 h-7 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center justify-center hover:border-[#FF7A00] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Discount Controls + Summary + Dual Actions (KOT & Settle) */}
      <div className="pt-3 border-t border-[#E4D8C5] dark:border-[#203B70] space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8]">
            {copy.orderDiscount}
          </span>
          <div className="flex items-center gap-1">
            {[0, 5, 10, 15].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setOrderDiscountPercent(pct)}
                className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer tabular-nums ${
                  orderDiscountPercent === pct
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
                }`}
                dir="ltr"
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {mode === 'dine_in' && (
          <label className="flex items-center justify-between cursor-pointer select-none">
            <span className="text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8]">
              {copy.serviceCharge}
            </span>
            <input
              type="checkbox"
              checked={includeServiceCharge}
              onChange={(e) => setIncludeServiceCharge(e.target.checked)}
              className="accent-[#FF7A00] w-4 h-4 cursor-pointer"
            />
          </label>
        )}

        <div className="space-y-1 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('common.subtotal')}</span>
            <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
              {formatCurrency(rawSubtotal)}
            </span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
              <span>
                {copy.discount} ({orderDiscountPercent}%)
              </span>
              <span className="tabular-nums" dir="ltr">
                -{formatCurrency(discountAmount)}
              </span>
            </div>
          )}
          {serviceCharge > 0 && (
            <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
              <span>{copy.serviceCharge}</span>
              <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
                {formatCurrency(serviceCharge)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('common.tax')} (14%)</span>
            <span className="font-bold text-[#2E2A26] dark:text-[#F6EFE3] tabular-nums" dir="ltr">
              {formatCurrency(tax)}
            </span>
          </div>
          <div className="flex justify-between text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3] pt-1.5 border-t border-[#E4D8C5] dark:border-[#203B70]">
            <span>{t('pos.totalDue')}</span>
            <span className="text-[#FF7A00] tabular-nums" dir="ltr">
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleSendToKitchenOnly}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-colors ${
              cart.length > 0
                ? 'border-[#0A2A6B] dark:border-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] cursor-pointer'
                : 'border-[#E4D8C5] dark:border-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] opacity-50 cursor-not-allowed'
            }`}
          >
            <Flame className="w-4 h-4 text-[#FF7A00] shrink-0" />
            <span className="truncate">{copy.sendToKitchenKot}</span>
          </button>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => setPaymentModalOpen(true)}
            className={`py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
              cart.length > 0
                ? 'bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] cursor-pointer shadow-md'
                : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
            }`}
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span className="truncate">{t('pos.chargeAndSettle')}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-20 lg:pb-4 overflow-x-clip">
      {/* Top Cashier Utility Strip: Branch, Shift Register, Held Orders, Customer */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] p-3 sm:p-4 rounded-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Active Branch & Shift Drawer */}
          <div className="flex flex-wrap items-center gap-2">
            {estBranches.length > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs">
                <MapPin className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                <select
                  aria-label={copy.branchLabel}
                  value={selectedBranch?.id || ''}
                  onChange={(e) => setActiveBranchId(e.target.value)}
                  className="bg-transparent font-bold text-[#0A2A6B] dark:text-[#F6EFE3] focus:outline-none cursor-pointer max-w-[160px] truncate"
                >
                  {estBranches.map((br) => (
                    <option
                      key={br.id}
                      value={br.id}
                      className="bg-[#FFFDF8] dark:bg-[#12264E]"
                    >
                      {br.name} ({br.code})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShiftModalOpen(true)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                shift.isOpen
                  ? 'bg-[#F6EFE3] dark:bg-[#071A3D] border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00]'
                  : 'bg-[#FFF5EC] dark:bg-[#2A1B12] border-[#FF7A00]/50 text-[#FF7A00]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>{shift.isOpen ? copy.shiftOpen : copy.shiftClosed}</span>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] tabular-nums" dir="ltr">
                · {formatCurrency(shift.openingFloat + shift.cashSales)}
              </span>
            </button>
          </div>

          {/* Held Orders + Customer Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHeldModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] flex items-center gap-1.5 cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>
                {copy.heldOrders} ({heldOrders.length})
              </span>
            </button>

            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs">
              <UserCheck className="w-3.5 h-3.5 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="bg-transparent font-bold text-[#0A2A6B] dark:text-[#F6EFE3] focus:outline-none cursor-pointer max-w-[165px] truncate"
              >
                <option value="walkin" className="bg-[#FFFDF8] dark:bg-[#12264E]">
                  {copy.walkInGuest}
                </option>
                {MOCK_CUSTOMERS.map((cust) => (
                  <option
                    key={cust.id}
                    value={cust.id}
                    className="bg-[#FFFDF8] dark:bg-[#12264E]"
                  >
                    {cust.name} · {cust.loyaltyTier}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Mode Tabs + Active Table Trigger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
            <button
              type="button"
              onClick={() => setMode('dine_in')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'dine_in'
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
              }`}
            >
              <Utensils className="w-3.5 h-3.5 shrink-0" />
              <span>{t('pos.dineIn')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('take_away')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'take_away'
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>{t('pos.takeAway')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('delivery')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'delivery'
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
              }`}
            >
              <Truck className="w-3.5 h-3.5 shrink-0" />
              <span>{t('pos.delivery')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {mode === 'dine_in' && (
              <button
                type="button"
                onClick={() => setShowFloorPicker((prev) => !prev)}
                className="flex items-center gap-2 px-3.5 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#FF7A00]/50 rounded-xl text-[#0A2A6B] dark:text-[#F6EFE3] font-bold cursor-pointer"
              >
                <span>{t('pos.activeTable')}:</span>
                <strong className="text-[#FF7A00]" dir="ltr">
                  {selectedTable?.tableNumber || 'T01'}
                </strong>
                <span className="text-[#6B665E] dark:text-[#8A9AB8]">
                  · {showFloorPicker ? copy.hideTables : copy.tableMapToggle}
                </span>
                {showFloorPicker ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            {!isOnline && (
              <span className="px-2.5 py-1.5 text-xs font-bold bg-[#FFF5EC] text-[#FF7A00] border border-[#FF7A00]/40 rounded-lg">
                {t('common.offlineBanner')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* KOT Feedback Banner */}
      {kotToast && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between">
          <span>{kotToast}</span>
          <button
            type="button"
            onClick={() => setKotToast(null)}
            className="cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left/Main Catalog & Tables Area */}
        <div className="lg:col-span-8 space-y-4 min-w-0">
          {/* Collapsible Live Floor Tables Map (Synced with Sofra QR & Floor Ops) */}
          {mode === 'dine_in' && showFloorPicker && (
            <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] p-4 rounded-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {t('pos.floorPlan')} ({floorTables.length})
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {halls.map((hall) => (
                    <button
                      key={hall}
                      type="button"
                      onClick={() => setSelectedHall(hall)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        selectedHall === hall
                          ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                          : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
                      }`}
                    >
                      {hall === 'All' ? t('common.all') : hall}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                {filteredTables.map((tbl) => {
                  const isSelected = selectedTable?.id === tbl.id;
                  const statusText =
                    tbl.status === 'bill_requested'
                      ? t('dashboard.waitingPayment')
                      : tbl.status === 'occupied'
                      ? t('dashboard.occupied')
                      : t('dashboard.available');

                  return (
                    <button
                      key={tbl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTable(tbl);
                        setShowFloorPicker(false);
                      }}
                      className={`p-3 rounded-xl border text-start cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12]'
                          : tbl.status === 'bill_requested'
                          ? 'border-[#FF7A00]/40 bg-[#FFF5EC]/60 dark:bg-[#2A1B12]/40'
                          : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] hover:border-[#0A2A6B]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                          {tbl.tableNumber}
                        </span>
                        <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] tabular-nums" dir="ltr">
                          {tbl.seats}p
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-[#2E2A26] dark:text-[#F6EFE3] truncate mt-1.5">
                        {tbl.guestName || statusText}
                      </p>
                      {tbl.openAmount > 0 && (
                        <span className="text-[10px] font-black text-[#FF7A00] tabular-nums block mt-0.5" dir="ltr">
                          {formatCurrency(tbl.openAmount)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Delivery Guest Details Strip */}
          {mode === 'delivery' && (
            <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="tel"
                value={deliveryPhone}
                onChange={(e) => setDeliveryPhone(e.target.value)}
                placeholder={copy.deliveryPhone}
                className="px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#FF7A00]"
              />
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder={copy.deliveryAddress}
                className="px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          )}

          {/* Barcode Scan + Search + Category Tabs + Product Grid */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] p-4 rounded-2xl space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Instant Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
                <input
                  type="text"
                  placeholder={t('pos.fastSearch')}
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B]"
                />
              </div>

              {/* Barcode / SKU Scanner */}
              <form onSubmit={handleBarcodeSubmit} className="relative flex gap-1.5">
                <div className="relative flex-1">
                  <Barcode className="w-4 h-4 text-[#FF7A00] absolute start-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={copy.barcodePlaceholder}
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#FF7A00]"
                    dir="ltr"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-xs font-bold cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>

            {barcodeFeedback && (
              <div
                className={`px-3 py-2 rounded-xl text-xs font-bold ${
                  barcodeFeedback.ok
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {barcodeFeedback.text}
              </div>
            )}

            {/* Category Filter Strip */}
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                      : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
                  }`}
                >
                  {cat === 'All' ? t('common.all') : cat}
                </button>
              ))}
            </div>

            {/* Product Touch Grid (Clean Typographic Cards without Pill Clutter) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => addToCart(prod)}
                  className="p-3.5 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3]/70 dark:bg-[#071A3D]/70 hover:border-[#FF7A00] cursor-pointer transition-all flex flex-col justify-between group"
                >
                  <div>
                    <h4 className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3] group-hover:text-[#FF7A00] transition-colors">
                      {prod.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 truncate">
                      <span>{prod.department}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums" dir="ltr">{prod.barcode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{prod.foodCostPercentage}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E4D8C5] dark:border-[#203B70]">
                    <span
                      className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3] tabular-nums"
                      dir="ltr"
                    >
                      {formatCurrency(prod.sellingPrice)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add ${prod.name}`}
                      className="w-8 h-8 rounded-lg bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] group-hover:bg-[#FF7A00] group-hover:text-[#FFFDF8] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Ticket Column */}
        <div className="hidden lg:flex lg:col-span-4 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 flex-col sticky top-20">
          {renderTicketBody()}
        </div>
      </div>

      {/* Mobile & Tablet (< lg) Compact Bottom Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF8] dark:bg-[#12264E] border-t border-[#E4D8C5] dark:border-[#203B70] px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="flex items-center gap-2 text-start cursor-pointer min-w-0"
        >
          <span className="w-9 h-9 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
            {totalItemsQty}
          </span>
          <div className="min-w-0">
            <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] block truncate">
              {copy.viewTicket}
            </span>
            <strong className="text-sm font-black text-[#FF7A00] tabular-nums block" dir="ltr">
              {formatCurrency(total)}
            </strong>
          </div>
        </button>

        <button
          type="button"
          disabled={cart.length === 0}
          onClick={() => setPaymentModalOpen(true)}
          className={`px-4 py-2.5 rounded-xl font-black text-xs shrink-0 ${
            cart.length > 0
              ? 'bg-[#FF7A00] text-[#FFFDF8] cursor-pointer'
              : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
          }`}
        >
          {t('pos.chargeAndSettle')}
        </button>
      </div>

      {/* Mobile Slide-Up Ticket Sheet */}
      {mobileCartOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end bg-[#071A3D]/65 backdrop-blur-xs">
          <div className="w-full max-h-[85vh] bg-[#FFFDF8] dark:bg-[#12264E] border-t border-[#E4D8C5] dark:border-[#203B70] rounded-t-2xl p-4 overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderTicketBody()}
          </div>
        </div>
      )}

      {/* Supporting Interactive POS Modals */}
      <PosShiftDrawerModal
        isOpen={shiftModalOpen}
        shift={shift}
        onClose={() => setShiftModalOpen(false)}
        onOpenShift={(openingFloat) => {
          setShift({
            isOpen: true,
            shiftCode: `SHF-${Math.floor(10 + Math.random() * 89)}`,
            openedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            openingFloat,
            cashSales: 0,
            cardSales: 0,
            walletSales: 0,
            roomCharges: 0,
            ordersCount: 0,
          });
          setShiftModalOpen(false);
        }}
        onCloseShift={() => {
          setShift((prev) => ({ ...prev, isOpen: false }));
          setShiftModalOpen(false);
        }}
        copy={copy}
      />

      <PosHeldOrdersModal
        isOpen={heldModalOpen}
        heldOrders={heldOrders}
        onClose={() => setHeldModalOpen(false)}
        onResume={handleResumeHeldOrder}
        onDiscard={(id) =>
          setHeldOrders((prev) => prev.filter((o) => o.id !== id))
        }
        copy={copy}
      />

      <PosItemCustomizeModal
        line={editingLine}
        onClose={() => setEditingLine(null)}
        onSave={saveCustomizedLine}
        copy={copy}
      />

      <PosCheckoutModal
        isOpen={paymentModalOpen}
        totalDue={total}
        paymentMethod={paymentMethod}
        onSelectMethod={setPaymentMethod}
        onClose={() => setPaymentModalOpen(false)}
        onConfirm={handleCompletePayment}
        copy={copy}
      />

      <PosReceiptModal
        receipt={settledReceipt}
        establishmentName={currentEstablishment?.name || 'TYGOS Hospitality'}
        onClose={() => setSettledReceipt(null)}
        copy={copy}
      />
    </div>
  );
};
