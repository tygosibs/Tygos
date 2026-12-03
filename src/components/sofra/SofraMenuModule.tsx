/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  QrCode,
  Palette,
  ShoppingBag,
  Bell,
  Receipt,
  Plus,
  Minus,
  CheckCircle2,
  Search,
  Sun,
  Moon,
  Clock,
  Flame,
  ExternalLink,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  SOFRA_DISHES_CATALOG,
  SOFRA_THEMES_CATALOG,
  SofraDishItem,
  SofraThemeCategory,
} from '../../data/sofraThemes.ts';
import { SanforAssistantWidget } from './SanforAssistantWidget.tsx';
import { buildShareableHashUrl } from '../../config/appEnvironment.ts';

const SOFRA_LOGO_SRC = '/assets/soufra/soufra_QR_logo_218efa08.png';

interface CartEntry {
  dish: SofraDishItem;
  qty: number;
  selectedModifier?: string;
}

export const SofraMenuModule: React.FC = () => {
  const { currentEstablishment, setActiveView } = useAuth();
  const {
    activeSofraThemeId,
    setActiveSofraThemeId,
    activeSofraTableNumber,
    setActiveSofraTableNumber,
    floorTables,
    triggerTableServiceCall,
    submitSofraOrFloorOrder,
  } = useBusiness();
  const { language, formatCurrency, dir } = useI18n();
  const isAr = language === 'ar';

  useEffect(() => {
    const syncTableFromHash = () => {
      const hash = window.location.hash || '';
      const queryIndex = hash.indexOf('?');
      if (queryIndex !== -1) {
        const params = new URLSearchParams(hash.slice(queryIndex + 1));
        const tableParam = params.get('table');
        if (tableParam && tableParam.trim()) {
          setActiveSofraTableNumber(tableParam.trim());
        }
      }
    };
    syncTableFromHash();
    window.addEventListener('hashchange', syncTableFromHash);
    return () => window.removeEventListener('hashchange', syncTableFromHash);
  }, [setActiveSofraTableNumber]);

  const [subTab, setSubTab] = useState<'guest_preview' | 'themes_studio'>('guest_preview');
  const [previewDarkMode, setPreviewDarkMode] = useState<boolean>(false);
  const [orderMode, setOrderMode] = useState<'dine_in' | 'take_away' | 'delivery'>('dine_in');
  const [guestName, setGuestName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dishSearch, setDishSearch] = useState('');
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // 75-Theme Studio filters
  const [themeCategory, setThemeCategory] = useState<SofraThemeCategory>('all');
  const [themeSearch, setThemeSearch] = useState('');

  const activeTheme =
    SOFRA_THEMES_CATALOG.find((t) => t.id === activeSofraThemeId) || SOFRA_THEMES_CATALOG[45];
  const palette = previewDarkMode ? activeTheme.darkPalette : activeTheme.lightPalette;

  const categories = useMemo(() => {
    const map = new Map<string, { ar: string; en: string }>();
    SOFRA_DISHES_CATALOG.forEach((d) => {
      map.set(d.categoryEn, { ar: d.categoryAr, en: d.categoryEn });
    });
    return Array.from(map.entries());
  }, []);

  const filteredDishes = useMemo(() => {
    return SOFRA_DISHES_CATALOG.filter((d) => {
      const matchCat = selectedCategory === 'all' || d.categoryEn === selectedCategory;
      const matchSearch =
        !dishSearch.trim() ||
        d.nameAr.toLowerCase().includes(dishSearch.toLowerCase()) ||
        d.nameEn.toLowerCase().includes(dishSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCategory, dishSearch]);

  const filteredThemes = useMemo(() => {
    return SOFRA_THEMES_CATALOG.filter((th) => {
      const catOk = themeCategory === 'all' || th.category === themeCategory;
      const q = themeSearch.trim().toLowerCase();
      const searchOk =
        !q ||
        th.nameAr.toLowerCase().includes(q) ||
        th.nameEn.toLowerCase().includes(q) ||
        String(th.number) === q;
      return catOk && searchOk;
    });
  }, [themeCategory, themeSearch]);

  const cartItems = Object.values(cart);
  const cartTotal = cartItems.reduce((sum, entry) => sum + entry.dish.price * entry.qty, 0);
  const cartCount = cartItems.reduce((sum, entry) => sum + entry.qty, 0);

  const addDishToCart = (dish: SofraDishItem, mod?: string) => {
    setCart((prev) => {
      const existing = prev[dish.id];
      return {
        ...prev,
        [dish.id]: {
          dish,
          qty: (existing?.qty || 0) + 1,
          selectedModifier: mod || existing?.selectedModifier || dish.modifiersAr[0],
        },
      };
    });
  };

  const updateCartQty = (dishId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[dishId];
      if (!existing) return prev;
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) {
        const clone = { ...prev };
        delete clone[dishId];
        return clone;
      }
      return { ...prev, [dishId]: { ...existing, qty: nextQty } };
    });
  };

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;
    const ticket = submitSofraOrFloorOrder({
      source: 'sofra_qr',
      orderMode,
      tableNumber: orderMode === 'dine_in' ? activeSofraTableNumber : undefined,
      customerName:
        guestName.trim() ||
        (orderMode === 'dine_in'
          ? isAr
            ? `ضيف طاولة ${activeSofraTableNumber}`
            : `Table ${activeSofraTableNumber} Guest`
          : isAr
          ? 'عميل سفرة QR'
          : 'Sofra QR Guest'),
      items: cartItems.map((c) => ({
        id: c.dish.id,
        nameAr: c.dish.nameAr,
        nameEn: c.dish.nameEn,
        quantity: c.qty,
        unitPrice: c.dish.price,
        notes: c.selectedModifier,
      })),
    });
    setCart({});
    setStatusBanner(
      isAr
        ? `تم إرسال الطلب #${ticket.orderNumber} بنجاح إلى شاشة المطبخ والكاشير وإشعارات الكابتن.`
        : `Order #${ticket.orderNumber} dispatched to Kitchen KDS, POS, and Captain notifications.`
    );
  };

  const shareUrl = buildShareableHashUrl(
    `#/sofra_menu?table=${encodeURIComponent(activeSofraTableNumber)}`
  );

  return (
    <div className="space-y-6" dir={dir}>
      {/* Top Studio Header Bar */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <img
            src={SOFRA_LOGO_SRC}
            alt="سفرة QR"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-xl object-contain bg-[#F6EFE3] dark:bg-[#071A3D] p-1.5 border border-[#E4D8C5] dark:border-[#203B70] shrink-0"
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'سفرة QR · منيو الضيف واستوديو الـ 75 ثيم' : 'Sofra QR · Guest Menu & 75-Theme Studio'}
            </h1>
            <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
              {isAr
                ? `الثيم النشط الآن (#${activeTheme.number}): ${activeTheme.nameAr} · مربوط مباشرة مع الكابتن والمطبخ KDS`
                : `Active Theme (#${activeTheme.number}): ${activeTheme.nameEn} · Synced live with Captain Floor & KDS`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('guest_preview')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              subTab === 'guest_preview'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{isAr ? 'معاينة منيو الضيف' : 'Guest QR Menu'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('themes_studio')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              subTab === 'themes_studio'
                ? 'bg-[#FF7A00] text-[#FFFDF8]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>{isAr ? `اختيار من ${SOFRA_THEMES_CATALOG.length} تصميم` : `Browse ${SOFRA_THEMES_CATALOG.length} Themes`}</span>
          </button>

          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-[#FF7A00]" />
            <span>{isAr ? `باركود طاولة ${activeSofraTableNumber}` : `Table ${activeSofraTableNumber} QR`}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('floor_ops')}
            className="px-3.5 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#0A2A6B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>{isAr ? 'شاشة الصالة والكابتن' : 'Open Floor & KDS'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 1: LIVE GUEST MENU WITH ACTIVE THEME ENGINE */}
      {subTab === 'guest_preview' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive Menu Surface Rendered With Active Theme Palette */}
          <div
            style={{
              backgroundColor: palette.bg,
              color: palette.text,
              borderColor: palette.border,
            }}
            className="xl:col-span-8 rounded-2xl border p-4 sm:p-6 space-y-6 transition-colors"
          >
            {/* Menu Top Banner & Quick Service Triggers */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: palette.border }}>
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold" style={{ color: palette.accent }}>
                  <span>{isAr ? activeTheme.nameAr : activeTheme.nameEn}</span>
                  <span>·</span>
                  <span>{currentEstablishment?.name || 'TYGOS Hospitality'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black mt-1" style={{ color: palette.heading }}>
                  {isAr ? 'قائمة الطعام والطلب الفوري' : 'Digital Table Menu & Instant Ordering'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Preview Theme Day / Night toggle */}
                <button
                  type="button"
                  onClick={() => setPreviewDarkMode(!previewDarkMode)}
                  style={{ backgroundColor: palette.card, color: palette.heading, borderColor: palette.border }}
                  className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {previewDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{previewDarkMode ? (isAr ? 'معاينة نهاري' : 'Day Menu') : (isAr ? 'معاينة ليلي' : 'Night Menu')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerTableServiceCall(activeSofraTableNumber, 'call_captain');
                    setStatusBanner(
                      isAr
                        ? `تم إرسال نداء الكابتن لطاولة ${activeSofraTableNumber} فوراً.`
                        : `Captain summoned to table ${activeSofraTableNumber}.`
                    );
                  }}
                  style={{ backgroundColor: palette.accent, color: '#FFFDF8' }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{isAr ? 'نداء الكابتن' : 'Call Captain'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerTableServiceCall(activeSofraTableNumber, 'request_bill');
                    setStatusBanner(
                      isAr
                        ? `تم إرسال طلب الفاتورة لطاولة ${activeSofraTableNumber} إلى الكاشير والكابتن.`
                        : `Bill request sent for table ${activeSofraTableNumber}.`
                    );
                  }}
                  style={{ backgroundColor: palette.card, color: palette.heading, borderColor: palette.border }}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>{isAr ? 'طلب الفاتورة' : 'Request Bill'}</span>
                </button>
              </div>
            </div>

            {/* Mode & Table Picker + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(['dine_in', 'take_away', 'delivery'] as const).map((modeKey) => (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setOrderMode(modeKey)}
                    style={{
                      backgroundColor: orderMode === modeKey ? palette.heading : palette.card,
                      color: orderMode === modeKey ? palette.bg : palette.heading,
                      borderColor: palette.border,
                    }}
                    className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                  >
                    {modeKey === 'dine_in'
                      ? isAr
                        ? 'في الصالة'
                        : 'Dine-In'
                      : modeKey === 'take_away'
                      ? isAr
                        ? 'تيك أواي'
                        : 'Take-Away'
                      : isAr
                      ? 'ديلفري'
                      : 'Delivery'}
                  </button>
                ))}

                {orderMode === 'dine_in' && (
                  <select
                    value={activeSofraTableNumber}
                    onChange={(e) => setActiveSofraTableNumber(e.target.value)}
                    style={{
                      backgroundColor: palette.card,
                      color: palette.heading,
                      borderColor: palette.border,
                    }}
                    className="px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none"
                  >
                    {floorTables.map((tbl) => (
                      <option key={tbl.id} value={tbl.tableNumber}>
                        {isAr ? `طاولة ${tbl.tableNumber}` : `Table ${tbl.tableNumber}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 absolute start-3 top-2.5 opacity-60" />
                <input
                  type="text"
                  value={dishSearch}
                  onChange={(e) => setDishSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث عن طبق...' : 'Search dish...'}
                  style={{
                    backgroundColor: palette.card,
                    color: palette.heading,
                    borderColor: palette.border,
                  }}
                  className="w-full ps-8 pe-3 py-2 rounded-xl border text-xs focus:outline-none"
                />
              </div>
            </div>

            {/* Category Filter Strip */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                style={{
                  backgroundColor: selectedCategory === 'all' ? palette.accent : palette.card,
                  color: selectedCategory === 'all' ? '#FFFDF8' : palette.heading,
                  borderColor: palette.border,
                }}
                className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
              >
                {isAr ? 'كل الأصناف' : 'All Menu'}
              </button>
              {categories.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedCategory(key)}
                  style={{
                    backgroundColor: selectedCategory === key ? palette.accent : palette.card,
                    color: selectedCategory === key ? '#FFFDF8' : palette.heading,
                    borderColor: palette.border,
                  }}
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                >
                  {isAr ? label.ar : label.en}
                </button>
              ))}
            </div>

            {/* Dishes Grid Adapting Cleanly to Layout Style */}
            <div
              className={`grid gap-4 ${
                activeTheme.layoutVariant === 'compact-ledger'
                  ? 'grid-cols-1'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {filteredDishes.map((dish) => {
                const inCart = cart[dish.id];
                const isCompact = activeTheme.layoutVariant === 'compact-ledger';
                return (
                  <div
                    key={dish.id}
                    style={{
                      backgroundColor: palette.card,
                      borderColor: palette.border,
                    }}
                    className={`rounded-2xl border overflow-hidden flex ${
                      isCompact ? 'flex-row items-center gap-4 p-3' : 'flex-col justify-between'
                    }`}
                  >
                    <div className={isCompact ? 'w-24 h-24 rounded-xl overflow-hidden shrink-0' : 'h-44 w-full overflow-hidden'}>
                      <img
                        src={dish.image}
                        alt={isAr ? dish.nameAr : dish.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className={`flex-1 flex flex-col justify-between ${isCompact ? '' : 'p-4 space-y-3'}`}>
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-black" style={{ color: palette.heading }}>
                            {isAr ? dish.nameAr : dish.nameEn}
                          </h3>
                          <div className="text-end shrink-0 font-mono tabular-nums">
                            {dish.oldPrice && (
                              <span className="text-[11px] line-through opacity-55 me-1.5" dir="ltr">
                                {formatCurrency(dish.oldPrice)}
                              </span>
                            )}
                            <span className="text-sm font-black" style={{ color: palette.accent }} dir="ltr">
                              {formatCurrency(dish.price)}
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] mt-1 leading-relaxed opacity-85">
                          {isAr ? dish.descAr : dish.descEn}
                        </p>

                        <div className="flex items-center gap-3 mt-2 text-[11px] opacity-75">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{dish.prepMinutes} {isAr ? 'د' : 'm'}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3 h-3" />
                            <span>{dish.calories} {isAr ? 'سعر' : 'kcal'}</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] opacity-75 truncate">
                          {isAr ? dish.modifiersAr[0] : dish.modifiersEn[0]}
                        </span>

                        {inCart ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQty(dish.id, -1)}
                              style={{ backgroundColor: palette.bg, color: palette.heading, borderColor: palette.border }}
                              className="p-1.5 rounded-lg border cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono font-black text-xs w-5 text-center" style={{ color: palette.heading }}>
                              {inCart.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(dish.id, 1)}
                              style={{ backgroundColor: palette.accent, color: '#FFFDF8' }}
                              className="p-1.5 rounded-lg cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addDishToCart(dish)}
                            style={{ backgroundColor: palette.accent, color: '#FFFDF8' }}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{isAr ? 'إضافة للطلب' : 'Add'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Order Summary & Direct Dispatch to KDS + POS */}
          <div className="xl:col-span-4 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 sticky top-20 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#FF7A00]" />
                <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'سلة طلب الضيف' : 'Guest Order Basket'}
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                {cartCount} {isAr ? 'أصناف' : 'items'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'اسم الضيف (اختياري):' : 'Guest Name (Optional):'}
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isAr ? 'مثال: أ. كريم أو عائلة محمود' : 'e.g. Kareem'}
                className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none"
              />
            </div>

            {cartItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6B665E] dark:text-[#8A9AB8] border border-dashed border-[#E4D8C5] dark:border-[#203B70] rounded-xl">
                {isAr
                  ? 'اختر أي وجبة من القائمة لتجربة إرسال طلب حقيقي للمطبخ والكابتن.'
                  : 'Add dishes from the menu to send a live order straight to Kitchen KDS.'}
              </div>
            ) : (
              <div className="divide-y divide-[#E4D8C5] dark:divide-[#203B70] max-h-64 overflow-y-auto">
                {cartItems.map((entry) => (
                  <div key={entry.dish.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
                        {entry.qty} × {isAr ? entry.dish.nameAr : entry.dish.nameEn}
                      </p>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                        {entry.selectedModifier}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(entry.dish.price * entry.qty)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#E4D8C5] dark:border-[#203B70] space-y-3">
              <div className="flex items-center justify-between text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                <span>{isAr ? 'الإجمالي المستحق' : 'Order Total'}</span>
                <span className="font-mono text-[#FF7A00]" dir="ltr">
                  {formatCurrency(cartTotal)}
                </span>
              </div>

              <button
                type="button"
                disabled={cartItems.length === 0}
                onClick={handlePlaceOrder}
                className={`w-full py-3 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  cartItems.length > 0
                    ? 'bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8]'
                    : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] cursor-not-allowed'
                }`}
              >
                {isAr
                  ? 'تأكيد الطلب وإرساله للمطبخ والكابتن'
                  : 'Send Order to Kitchen KDS & POS'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: 75+ VISUAL MENU THEMES GALLERY */
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-5 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'مكتبة الـ 75 تصميم وهوية لمنيو سفرة QR' : 'Complete 75-Theme Visual Menu Gallery'}
              </h2>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isAr
                  ? 'جميع التصميمات من منظومة سفرة QR (45 تخطيطاً تفاعلياً + 30 باليتة تراثية وعالمية) متاحة لكل المنشآت بدون قيود.'
                  : 'All 45 layout architectures + 30 curated hospitality palettes — switch instantaneously with zero friction.'}
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#6B665E] absolute start-3 top-2.5" />
              <input
                type="text"
                value={themeSearch}
                onChange={(e) => setThemeSearch(e.target.value)}
                placeholder={isAr ? 'ابحث باسم التصميم أو رقمه (1..75)...' : 'Search theme by name or #1..75...'}
                className="w-full ps-9 pe-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'الكل (75)', 'All (75)'],
                ['editorial-classic', 'كلاسيك ومجلات', 'Editorial'],
                ['visual-cards', 'بطاقات وبنتو', 'Visual & Bento'],
                ['compact-express', 'طلب سريع وواتساب', 'Express & Chat'],
                ['interactive-3d', 'تفاعلي 3D', 'Interactive 3D'],
                ['heritage-palettes', '30 باليتة تراثية وعالمية', '30 Heritage Palettes'],
              ] as const
            ).map(([catKey, arLabel, enLabel]) => (
              <button
                key={catKey}
                type="button"
                onClick={() => setThemeCategory(catKey)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  themeCategory === catKey
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8] border border-[#E4D8C5] dark:border-[#203B70]'
                }`}
              >
                {isAr ? arLabel : enLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredThemes.map((th) => {
              const isSelected = th.id === activeSofraThemeId;
              const p = th.isDarkDefault ? th.darkPalette : th.lightPalette;
              return (
                <div
                  key={th.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between space-y-4 transition-all ${
                    isSelected
                      ? 'border-2 border-[#FF7A00] bg-[#FFF5EC]/50 dark:bg-[#192D5A]'
                      : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3]/40 dark:bg-[#071A3D]'
                  }`}
                >
                  {/* Visual Swatch Mini Preview */}
                  <div
                    style={{ backgroundColor: p.bg, borderColor: p.border }}
                    className="h-24 rounded-xl border p-3 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        style={{ color: p.heading }}
                        className="text-[11px] font-black truncate"
                      >
                        #{th.number} · {isAr ? th.nameAr : th.nameEn}
                      </span>
                      <span
                        style={{ backgroundColor: p.accent }}
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        style={{ backgroundColor: p.card, borderColor: p.border }}
                        className="flex-1 h-8 rounded-lg border px-2 flex items-center justify-between"
                      >
                        <span style={{ color: p.text }} className="text-[10px] font-bold">
                          Truffle Steak
                        </span>
                        <span style={{ color: p.accent }} className="text-[10px] font-black font-mono">
                          $48
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? th.nameAr : th.nameEn}
                    </h3>
                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] leading-snug">
                      {isAr ? th.descriptionAr : th.descriptionEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSofraThemeId(th.id);
                      setPreviewDarkMode(th.isDarkDefault);
                      setSubTab('guest_preview');
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      isSelected
                        ? 'bg-[#FF7A00] text-[#FFFDF8]'
                        : 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                    }`}
                  >
                    {isSelected
                      ? isAr
                        ? 'مُفعّل حالياً ✓'
                        : 'Currently Active ✓'
                      : isAr
                      ? 'تفعيل ومعاينة التصميم'
                      : 'Activate & Preview'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Table QR Code Popup Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-6 space-y-4 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? `رمز QR لطاولة ${activeSofraTableNumber}` : `Table ${activeSofraTableNumber} QR`}
              </h3>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B665E] hover:text-[#0A2A6B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white inline-flex items-center justify-center border border-[#E4D8C5]">
              <QRCodeSVG value={shareUrl} size={184} fgColor="#0A2A6B" bgColor="#FFFFFF" />
            </div>

            <p className="text-[11px] font-mono text-[#6B665E] dark:text-[#8A9AB8] break-all" dir="ltr">
              {shareUrl}
            </p>

            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-xs font-bold cursor-pointer"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {/* Floating Sanfor El-Shatoor Companion Bot inside Sofra QR */}
      <SanforAssistantWidget contextRole="guest_menu" />
    </div>
  );
};
