/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BellRing,
  Check,
  ChefHat,
  Flame,
  Coffee,
  UtensilsCrossed,
  QrCode,
  Users,
  Plus,
  ExternalLink,
  Copy,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { SOFRA_DISHES_CATALOG } from '../../data/sofraThemes.ts';
import { KdsStationId, SofraFloorTable } from '../../domain/types.ts';
import { SanforAssistantWidget } from './SanforAssistantWidget.tsx';
import { buildShareableHashUrl } from '../../config/appEnvironment.ts';

type FloorTabKey = 'captain' | 'host' | 'kds' | 'qr_tables';

export const FloorOperationsModule: React.FC = () => {
  const { currentUser, setActiveView } = useAuth();
  const {
    floorTables,
    addFloorTable,
    seatGuestOnTable,
    serviceCalls,
    resolveServiceCall,
    kitchenTickets,
    submitSofraOrFloorOrder,
    advanceKitchenTicketStatus,
    setActiveSofraTableNumber,
  } = useBusiness();
  const { language, formatCurrency, dir } = useI18n();
  const isAr = language === 'ar';

  const defaultTab: FloorTabKey =
    currentUser?.role === 'kitchen_manager' || currentUser?.role === 'bar_manager'
      ? 'kds'
      : currentUser?.role === 'public_relations'
      ? 'host'
      : 'captain';

  const [activeTab, setActiveTab] = useState<FloorTabKey>(defaultTab);
  const [selectedHall, setSelectedHall] = useState<string>('all');
  const [selectedTableForOrder, setSelectedTableForOrder] = useState<SofraFloorTable | null>(null);
  const [seatModalTable, setSeatModalTable] = useState<SofraFloorTable | null>(null);
  const [seatGuestName, setSeatGuestName] = useState('');
  const [seatGuestCount, setSeatGuestCount] = useState(2);

  // New Table creation state
  const [newTableNo, setNewTableNo] = useState('');
  const [newHallName, setNewHallName] = useState(isAr ? 'الصالة الرئيسية' : 'Main Dining');
  const [newSeats, setNewSeats] = useState(4);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const halls = Array.from(new Set(floorTables.map((t) => t.hallNameAr)));
  const visibleTables =
    selectedHall === 'all'
      ? floorTables
      : floorTables.filter((t) => t.hallNameAr === selectedHall);

  const openCalls = serviceCalls.filter((c) => c.status === 'open');
  const emptyTablesCount = floorTables.filter((t) => t.status === 'empty').length;
  const occupiedCount = floorTables.filter((t) => t.status === 'occupied').length;
  const billCount = floorTables.filter((t) => t.status === 'bill_requested').length;

  const stationLabels: Record<KdsStationId, { ar: string; en: string }> = {
    kitchen_hot: { ar: 'المطبخ الساخن', en: 'Hot Kitchen' },
    grill: { ar: 'محطة الشواية', en: 'Grill Station' },
    bar_drinks: { ar: 'البار والقهوة', en: 'Coffee & Bar' },
    bakery_pastry: { ar: 'الفرن والمخبوزات', en: 'Oven & Pastry' },
  };

  const handleQuickCaptainAddDish = (dishId: string) => {
    if (!selectedTableForOrder) return;
    const dish = SOFRA_DISHES_CATALOG.find((d) => d.id === dishId);
    if (!dish) return;
    submitSofraOrFloorOrder({
      source: 'captain',
      orderMode: 'dine_in',
      tableNumber: selectedTableForOrder.tableNumber,
      customerName:
        selectedTableForOrder.guestName ||
        (isAr ? `ضيف ${selectedTableForOrder.tableNumber}` : `Guest ${selectedTableForOrder.tableNumber}`),
      items: [
        {
          id: dish.id,
          nameAr: dish.nameAr,
          nameEn: dish.nameEn,
          quantity: 1,
          unitPrice: dish.price,
        },
      ],
    });
    setSelectedTableForOrder(null);
  };

  const statusBadge = (status: SofraFloorTable['status']) => {
    switch (status) {
      case 'empty':
        return {
          ar: 'متاحة للتسكين',
          en: 'Available',
          cls: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/15',
        };
      case 'occupied':
        return {
          ar: 'مشغولة الآن',
          en: 'Occupied',
          cls: 'text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#0A2A6B]/10 dark:bg-[#F6EFE3]/15',
        };
      case 'bill_requested':
        return {
          ar: 'طلب الفاتورة',
          en: 'Bill Requested',
          cls: 'text-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12]',
        };
      case 'reserved':
        return {
          ar: 'محجوزة',
          en: 'Reserved',
          cls: 'text-sky-700 dark:text-sky-300 bg-sky-500/15',
        };
      default:
        return {
          ar: 'تحتاج تنظيف',
          en: 'Needs Prep',
          cls: 'text-rose-700 dark:text-rose-300 bg-rose-500/15',
        };
    }
  };

  return (
    <div className="space-y-6" dir={dir}>
      {/* Unified Floor & KDS Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
            {isAr ? 'عمليات الصالة والكابتن والهوست وشاشات المطبخ KDS' : 'Floor Operations, Captain, Host & Kitchen KDS'}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {isAr
              ? 'ربط فوري بين منيو سفرة QR ونداءات الطاولات ومهام الكابتن وتسكين الضيوف ومحطات المطبخ.'
              : 'Real-time coordination connecting Sofra QR guest orders, Captain service calls, Host seating, and Kitchen KDS.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['captain', isAr ? `الكابتن (${openCalls.length} نداء)` : `Captain (${openCalls.length})`],
              ['host', isAr ? `الهوست والاستقبال (${emptyTablesCount} متاح)` : `Host (${emptyTablesCount} Free)`],
              ['kds', isAr ? `شاشات المطبخ (${kitchenTickets.length})` : `Kitchen KDS (${kitchenTickets.length})`],
              ['qr_tables', isAr ? `الطاولات ورموز QR (${floorTables.length})` : `Tables QR (${floorTables.length})`],
            ] as const
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setActiveTab(tabKey)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                activeTab === tabKey
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* CAPTAIN FLOOR SCREEN */}
      {activeTab === 'captain' && (
        <div className="space-y-5">
          {/* Open Service Calls Bar */}
          {openCalls.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#FFF5EC] dark:bg-[#2A1B12] border border-[#FF7A00]/50 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-[#FF7A00]">
                <BellRing className="w-4 h-4" />
                <span>{isAr ? 'نداءات الضيوف المفتوحة في جلستك الآن:' : 'Active Guest Service Calls:'}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {openCalls.map((call) => (
                  <div
                    key={call.id}
                    className="p-3 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {isAr ? `طاولة ${call.tableNumber}` : `Table ${call.tableNumber}`} ·{' '}
                        {call.callType === 'request_bill'
                          ? isAr
                            ? 'طلب الفاتورة'
                            : 'Check Requested'
                          : call.callType === 'clean_table'
                          ? isAr
                            ? 'تجهيز وتنظيف'
                            : 'Clean Table'
                          : isAr
                          ? 'نداء كابتن'
                          : 'Waiter Call'}
                      </p>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                        {call.hallNameAr} · {call.note || call.createdAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => resolveServiceCall(call.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تمت الاستجابة' : 'Resolve'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hall Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedHall('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                selectedHall === 'all'
                  ? 'bg-[#FF7A00] text-[#FFFDF8]'
                  : 'bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3]'
              }`}
            >
              {isAr ? 'كل الصالات' : 'All Halls'}
            </button>
            {halls.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setSelectedHall(h)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  selectedHall === h
                    ? 'bg-[#FF7A00] text-[#FFFDF8]'
                    : 'bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3]'
                }`}
              >
                {h}
              </button>
            ))}
          </div>

          {/* Tables Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visibleTables.map((tbl) => {
              const badge = statusBadge(tbl.status);
              return (
                <div
                  key={tbl.id}
                  className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] space-y-3 flex flex-col justify-between shadow-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                        {tbl.tableNumber}
                      </span>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${badge.cls}`}>
                        {isAr ? badge.ar : badge.en}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#2E2A26] dark:text-[#C9D2E8]">
                      {tbl.guestName || (isAr ? 'طاولة شاغرة' : 'Open Table')}
                    </p>
                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? tbl.hallNameAr : tbl.hallNameEn} · {tbl.seats} {isAr ? 'مقاعد' : 'seats'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-2">
                    <span className="font-mono font-black text-xs text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(tbl.openAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedTableForOrder(tbl)}
                      className="px-3 py-1.5 rounded-xl bg-[#0A2A6B] dark:bg-[#F6EFE3] text-[#FFFDF8] dark:text-[#0A2A6B] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إضافة طلب للطاولة' : 'Add Dish'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* HOST / RECEPTION FLOOR SCREEN */}
      {activeTab === 'host' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                {isAr ? 'طاولات جاهزة للتسكين الآن' : 'Ready for Seating'}
              </p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                {emptyTablesCount}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                {isAr ? 'طاولات مشغولة حالياً' : 'Currently Seated'}
              </p>
              <p className="text-2xl font-black text-[#0A2A6B] dark:text-[#F6EFE3] mt-1 font-mono">
                {occupiedCount}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] font-bold">
                {isAr ? 'في انتظار الفاتورة والمغادرة' : 'Turning Soon (Bill Req)'}
              </p>
              <p className="text-2xl font-black text-[#FF7A00] mt-1 font-mono">{billCount}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {floorTables.map((tbl) => {
              const badge = statusBadge(tbl.status);
              return (
                <div
                  key={tbl.id}
                  className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
                      <span className="font-black text-sm text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {tbl.tableNumber} ({tbl.seats} {isAr ? 'أفراد' : 'pax'})
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${badge.cls}`}>
                      {isAr ? badge.ar : badge.en}
                    </span>
                  </div>

                  <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
                    {isAr ? tbl.hallNameAr : tbl.hallNameEn}
                    {tbl.guestName ? ` · ${tbl.guestName}` : ''}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    {tbl.status === 'empty' || tbl.status === 'reserved' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSeatModalTable(tbl);
                          setSeatGuestName('');
                          setSeatGuestCount(Math.min(4, tbl.seats));
                        }}
                        className="flex-1 py-2 rounded-xl bg-[#FF7A00] text-[#FFFDF8] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تسكين ضيوف الآن' : 'Seat Party'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => seatGuestOnTable(tbl.id, '', 0, true)}
                        className="flex-1 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تجهيز وإتاحة الطاولة' : 'Mark Clean & Ready'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* KITCHEN DEPARTMENTS KDS SCREEN */}
      {activeTab === 'kds' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {kitchenTickets.map((ticket) => {
            const stLabel = stationLabels[ticket.station];
            const StationIcon =
              ticket.station === 'bar_drinks'
                ? Coffee
                : ticket.station === 'grill'
                ? Flame
                : ticket.station === 'bakery_pastry'
                ? UtensilsCrossed
                : ChefHat;

            return (
              <div
                key={ticket.id}
                className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E4D8C5] dark:border-[#203B70]">
                    <div className="flex items-center gap-2">
                      <StationIcon className="w-4 h-4 text-[#FF7A00]" />
                      <span className="font-black text-sm text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                        #{ticket.orderNumber}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? stLabel.ar : stLabel.en}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {ticket.tableNumber
                        ? `${isAr ? 'طاولة' : 'Table'} ${ticket.tableNumber}`
                        : ticket.customerName}
                    </span>
                    <span className="text-[11px] font-mono text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                      {ticket.createdAt} ·{' '}
                      {ticket.source === 'sofra_qr' ? 'Sofra QR' : 'Captain POS'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {ticket.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-xs"
                      >
                        <p className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                          {it.quantity} × {isAr ? it.nameAr : it.nameEn}
                        </p>
                        {it.notes && (
                          <p className="text-[11px] text-[#FF7A00] mt-0.5">{it.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center gap-2">
                  {ticket.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => advanceKitchenTicketStatus(ticket.id, 'preparing')}
                      className="flex-1 py-2 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-xs font-bold cursor-pointer"
                    >
                      {isAr ? 'بدء التحضير الآن' : 'Start Prep'}
                    </button>
                  )}
                  {ticket.status === 'preparing' && (
                    <button
                      type="button"
                      onClick={() => advanceKitchenTicketStatus(ticket.id, 'ready')}
                      className="flex-1 py-2 rounded-xl bg-[#FF7A00] text-[#FFFDF8] text-xs font-bold cursor-pointer"
                    >
                      {isAr ? 'جاهز + تنبيه الكابتن' : 'Mark Ready + Notify'}
                    </button>
                  )}
                  {ticket.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => advanceKitchenTicketStatus(ticket.id, 'served')}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      {isAr ? 'تم التسليم للضيف ✓' : 'Served ✓'}
                    </button>
                  )}
                  {ticket.status === 'served' && (
                    <div className="w-full py-2 text-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {isAr ? 'مكتمل ومسلّم' : 'Completed'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLES & QR CODE GENERATOR TAB */}
      {activeTab === 'qr_tables' && (
        <div className="space-y-5">
          {/* Add Table Card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTableNo.trim()) return;
              addFloorTable(newTableNo, newHallName, newHallName, newSeats);
              setNewTableNo('');
            }}
            className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1">
                {isAr ? 'رقم الطاولة' : 'Table Number'}
              </label>
              <input
                type="text"
                value={newTableNo}
                onChange={(e) => setNewTableNo(e.target.value)}
                placeholder="T08 / VIP-2"
                className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1">
                {isAr ? 'الصالة / القسم' : 'Hall / Section'}
              </label>
              <input
                type="text"
                value={newHallName}
                onChange={(e) => setNewHallName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1">
                {isAr ? 'عدد المقاعد' : 'Seats'}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={newSeats}
                onChange={(e) => setNewSeats(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3]"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>{isAr ? 'إضافة وتوليد QR' : 'Add Table QR'}</span>
            </button>
          </form>

          {/* QR Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {floorTables.map((tbl) => {
              const tableLink = buildShareableHashUrl(
                `#/sofra_menu?table=${encodeURIComponent(tbl.tableNumber)}`
              );
              return (
                <div
                  key={tbl.id}
                  className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col items-center text-center space-y-3"
                >
                  <div>
                    <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {tbl.tableNumber}
                    </h3>
                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? tbl.hallNameAr : tbl.hallNameEn} · {tbl.seats} {isAr ? 'مقاعد' : 'seats'}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-[#E4D8C5]">
                    <QRCodeSVG value={tableLink} size={120} fgColor="#0A2A6B" bgColor="#FFFFFF" />
                  </div>

                  <div className="w-full flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(tableLink);
                        setCopiedId(tbl.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedId === tbl.id ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveSofraTableNumber(tbl.tableNumber);
                        setActiveView('sofra_menu');
                      }}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-[#0A2A6B] dark:bg-[#F6EFE3] text-[#FFFDF8] dark:text-[#0A2A6B] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{isAr ? 'فتح المنيو' : 'Open'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Captain Order Modal */}
      {selectedTableForOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr
                ? `إضافة صنف سريع — طاولة ${selectedTableForOrder.tableNumber}`
                : `Quick Captain Add — Table ${selectedTableForOrder.tableNumber}`}
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {SOFRA_DISHES_CATALOG.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => handleQuickCaptainAddDish(dish.id)}
                  className="w-full p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] flex items-center justify-between text-xs cursor-pointer"
                >
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? dish.nameAr : dish.nameEn}
                  </span>
                  <span className="font-mono font-black text-[#FF7A00]" dir="ltr">
                    {formatCurrency(dish.price)}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSelectedTableForOrder(null)}
              className="w-full py-2 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Quick Host Seating Modal */}
      {seatModalTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              seatGuestOnTable(seatModalTable.id, seatGuestName, seatGuestCount);
              setSeatModalTable(null);
            }}
            className="w-full max-w-sm bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? `تسكين ضيوف — طاولة ${seatModalTable.tableNumber}` : `Seat Guests — ${seatModalTable.tableNumber}`}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'اسم الضيف / الحجز' : 'Guest / Reservation Name'}
                </label>
                <input
                  type="text"
                  value={seatGuestName}
                  onChange={(e) => setSeatGuestName(e.target.value)}
                  placeholder={isAr ? 'عائلة أحمد' : 'Walk-in Party'}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'عدد الضيوف' : 'Party Size'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={seatModalTable.seats}
                  value={seatGuestCount}
                  onChange={(e) => setSeatGuestCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSeatModalTable(null)}
                className="flex-1 py-2 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-xs font-bold cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#FF7A00] text-[#FFFDF8] text-xs font-bold cursor-pointer"
              >
                {isAr ? 'تأكيد التسكين' : 'Confirm Seating'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contextual Sanfor Bot inside Floor/Host Screens */}
      <SanforAssistantWidget
        contextRole={activeTab === 'host' ? 'host_reception' : 'captain_floor'}
      />
    </div>
  );
};
