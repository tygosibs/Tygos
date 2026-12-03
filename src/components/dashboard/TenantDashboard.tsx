/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Wallet,
  Package,
  ChefHat,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  TrendingDown,
  Sliders,
  Lightbulb,
  UtensilsCrossed,
  Scale,
  Users,
  Receipt,
  HeartHandshake,
  MessageSquare,
  Shield,
  BarChart3,
  QrCode,
  MonitorCheck,
  MapPin,
  Plus,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { DiagnosticQueryId } from '../../domain/types.ts';
import { MOCK_TABLES } from '../../data/mockData.ts';

const CHAT_ICON_SRC = '/assets/aistudio/Tygos_chat_icon_f27f2f19.png';

const DIAGNOSTIC_QUESTIONS: {
  id: DiagnosticQueryId;
  labelAr: string;
  labelEn: string;
}[] = [
  { id: 'why_profit_decreased', labelAr: 'انخفاض صافي الربح', labelEn: 'Profit Decreased' },
  { id: 'why_profit_increased', labelAr: 'ارتفاع صافي الربح', labelEn: 'Profit Increased' },
  { id: 'why_food_cost_increased', labelAr: 'ارتفاع تكلفة الطعام', labelEn: 'Food Cost Up' },
  { id: 'why_beverage_cost_increased', labelAr: 'ارتفاع تكلفة المشروبات', labelEn: 'Beverage Cost Up' },
  { id: 'why_waste_increased', labelAr: 'زيادة الهالك والفاقد', labelEn: 'Waste Increased' },
  { id: 'why_sales_up_profit_down', labelAr: 'زيادة المبيعات مع نقص الربح', labelEn: 'Sales Up, Profit Down' },
  { id: 'why_revenue_decreased', labelAr: 'تراجع الإيرادات', labelEn: 'Revenue Decreased' },
  { id: 'why_gross_margin_improved', labelAr: 'تحسن هامش الربح', labelEn: 'Gross Margin Up' },
  { id: 'why_inventory_variance_increased', labelAr: 'عجز وفروقات المخزون', labelEn: 'Inventory Variance' },
];

export const TenantDashboard: React.FC = () => {
  const {
    currentEstablishment,
    setActiveView,
    branchRecords,
    activeBranchId,
    setActiveBranchId,
    requestAdditionalBranches,
  } = useAuth();
  const { t, formatCurrency, formatNumber, isRtl, language } = useI18n();
  const {
    recommendations,
    selectedDiagnosticId,
    setSelectedDiagnosticId,
    selectedDiagnostic,
    setIsAssistantOpen,
    sendAssistantQuery,
    setIsSimulationModalOpen,
    setIsAuditReportModalOpen,
    pushOperationalNotification,
  } = useBusiness();

  const isAr = language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCity, setNewBranchCity] = useState(currentEstablishment?.city || '');
  const [branchRequestSent, setBranchRequestSent] = useState(false);

  const estBranches = branchRecords.filter(
    (b) => b.establishmentId === (currentEstablishment?.id || 'est-1')
  );

  const handleRequestNewBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEstablishment || !newBranchName.trim()) return;
    requestAdditionalBranches(currentEstablishment.id, [
      {
        name: newBranchName.trim(),
        city: newBranchCity.trim() || currentEstablishment.city,
        address: currentEstablishment.address,
      },
    ]);
    pushOperationalNotification({
      titleAr: `طلب فتح فرع جديد: ${newBranchName.trim()} (${currentEstablishment.name})`,
      titleEn: `New Branch Expansion Request: ${newBranchName.trim()}`,
      bodyAr: 'بانتظار موافقة السوبر أدمن لتفعيل الفرع الإضافي.',
      bodyEn: 'Awaiting Super Admin approval to activate additional branch.',
      severity: 'warning',
      category: 'platform',
      targetRoles: ['super_admin'],
      targetView: 'super_admin',
    });
    setNewBranchName('');
    setBranchRequestSent(true);
    setTimeout(() => setBranchRequestSent(false), 3000);
  };

  const openTablesCount = MOCK_TABLES.filter((tb) => tb.status === 'occupied').length;
  const waitingPaymentCount = MOCK_TABLES.filter((tb) => tb.status === 'waiting_payment').length;

  // Clean Card-Based Navigation Hub (Cards containing clear action buttons)
  const departmentCards = [
    {
      titleAr: 'المبيعات وخدمة الضيوف',
      titleEn: 'Sales & Guest Service',
      descAr: 'استقبال الطلبات، متابعة الطاولات، برامج الولاء، وتواصل فريق العمل.',
      descEn: 'POS orders, floor tables, guest loyalty, and internal staff chat.',
      buttons: [
        {
          labelAr: 'فتح شاشة الكاشير والطلبات',
          labelEn: 'Open POS & Orders',
          icon: UtensilsCrossed,
          onClick: () => setActiveView('pos'),
          variant: 'primary' as const,
        },
        {
          labelAr: 'منيو سفرة QR والـ 75 ثيم',
          labelEn: 'Sofra QR & 75+ Themes',
          icon: QrCode,
          onClick: () => setActiveView('sofra_menu'),
          variant: 'cta' as const,
        },
        {
          labelAr: 'الصالة والكابتن والمطبخ KDS',
          labelEn: 'Floor, Captain & KDS',
          icon: MonitorCheck,
          onClick: () => setActiveView('floor_ops'),
          variant: 'secondary' as const,
        },
        {
          labelAr: 'العملاء وبرامج الولاء',
          labelEn: 'Guests & Loyalty',
          icon: HeartHandshake,
          onClick: () => setActiveView('crm'),
          variant: 'secondary' as const,
        },
        {
          labelAr: 'محادثات فريق العمل',
          labelEn: 'Team Chat',
          icon: MessageSquare,
          onClick: () => setActiveView('chat'),
          variant: 'secondary' as const,
        },
      ],
    },
    {
      titleAr: 'المطبخ والوصفات والتكاليف',
      titleEn: 'Kitchen, Recipes & Costs',
      descAr: 'حساب تكلفة كل طبق بدقة، ضبط مكونات المنيو، ومتابعة الهالك.',
      descEn: 'Manage dish ingredients, true recipe costing, and waste reduction.',
      buttons: [
        {
          labelAr: 'المنيو ومكونات الأطباق',
          labelEn: 'Menu & Recipes',
          icon: ChefHat,
          onClick: () => setActiveView('menu'),
          variant: 'primary' as const,
        },
        {
          labelAr: 'مراقبة التكاليف والهالك',
          labelEn: 'Costs & Waste',
          icon: Scale,
          onClick: () => setActiveView('cost_control'),
          variant: 'secondary' as const,
        },
        {
          labelAr: 'حاسبة اختبار الأسعار والأرباح',
          labelEn: 'Price & Profit Calculator',
          icon: Sliders,
          onClick: () => setIsSimulationModalOpen(true),
          variant: 'cta' as const,
        },
      ],
    },
    {
      titleAr: 'المخازن والمشتريات والموردين',
      titleEn: 'Warehouses & Purchasing',
      descAr: 'مراقبة أرصدة المستودعات، التحويلات، وفواتير الشراء من الموردين.',
      descEn: 'Stock balances, inter-warehouse transfers, and supplier invoices.',
      buttons: [
        {
          labelAr: 'المخازن والجرد',
          labelEn: 'Warehouses & Stock',
          icon: Package,
          onClick: () => setActiveView('inventory'),
          variant: 'primary' as const,
        },
        {
          labelAr: 'المشتريات والموردين',
          labelEn: 'Purchasing & Suppliers',
          icon: ShoppingBag,
          onClick: () => setActiveView('purchasing'),
          variant: 'secondary' as const,
        },
        {
          labelAr: 'سجل المراجعة والأمان',
          labelEn: 'Audit & Security Log',
          icon: Shield,
          onClick: () => setIsAuditReportModalOpen(true),
          variant: 'secondary' as const,
        },
      ],
    },
    {
      titleAr: 'المالية والضرائب والموظفين',
      titleEn: 'Finance, Tax & Staff',
      descAr: 'الحسابات والأرباح، الفواتير الضريبية، شؤون الموظفين والرواتب.',
      descEn: 'Accounts, profit statements, tax invoices, and staff payroll.',
      buttons: [
        {
          labelAr: 'الحسابات والأرباح',
          labelEn: 'Finance & Accounts',
          icon: DollarSign,
          onClick: () => setActiveView('finance'),
          variant: 'primary' as const,
        },
        {
          labelAr: 'الضرائب والفواتير',
          labelEn: 'Taxes & Invoices',
          icon: Receipt,
          onClick: () => setActiveView('tax'),
          variant: 'secondary' as const,
        },
        {
          labelAr: 'الموظفين والرواتب',
          labelEn: 'Staff & Payroll',
          icon: Users,
          onClick: () => setActiveView('hr'),
          variant: 'secondary' as const,
        },
      ],
    },
  ];

  const getButtonClass = (variant: 'primary' | 'secondary' | 'cta') => {
    if (variant === 'cta') {
      return 'bg-[#FF7A00] hover:bg-[#E66D00] text-[#FFFDF8] shadow-xs';
    }
    if (variant === 'primary') {
      return 'bg-[#0A2A6B] hover:bg-[#10398C] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:hover:bg-[#FFFDF8] dark:text-[#0A2A6B] shadow-xs';
    }
    return 'bg-[#F6EFE3] hover:bg-[#EFE6D8] text-[#0A2A6B] dark:bg-[#071A3D] dark:hover:bg-[#173062] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]';
  };

  return (
    <div className="space-y-8">
      {/* 1. Clean Top Welcome & Summary Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E4D8C5] dark:border-[#203B70]">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('dashboard.title', isAr ? 'لوحة الإدارة الرئيسية' : 'Executive Dashboard')}
          </h1>
          <p className="text-sm text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {currentEstablishment?.name || (isAr ? 'منشأة الضيافة' : 'Hospitality Branch')} ·{' '}
            {currentEstablishment?.city || ''}
          </p>
        </div>

        {/* Single Clear Calculator Action */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsSimulationModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#E66D00] text-[#FFFDF8] text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Sliders className="w-4 h-4" />
            <span>{isAr ? 'حاسبة تجربة الأسعار والأرباح' : 'Price & Profit Simulator'}</span>
          </button>
        </div>
      </div>

      {/* 2. Quick Business Numbers (6 Clean Summary Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('dashboard.todaysSales')}</span>
            <DollarSign className="w-4 h-4 text-[#FF7A00]" />
          </div>
          <div className="text-xl font-black mt-2 font-mono text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatCurrency(4680.5)}
          </div>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 block font-medium">
            {isAr ? '+14.2% عن أمس' : '+14.2% vs yesterday'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('dashboard.orders')}</span>
            <ShoppingBag className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-xl font-black mt-2 font-mono text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatNumber(128)}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {openTablesCount} {t('dashboard.occupied')} · {waitingPaymentCount} {t('dashboard.waitingPayment')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('dashboard.avgTicket')}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-black mt-2 font-mono text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatCurrency(36.56)}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {isAr ? `${formatNumber(194)} ضيف اليوم` : `${formatNumber(194)} Guests`}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('dashboard.cashAndBank')}</span>
            <Wallet className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-xl font-black mt-2 font-mono text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatCurrency(24850.0)}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {isAr ? 'خزائن وحسابات مطابقة' : 'Matched Registers'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{t('dashboard.inventoryValue')}</span>
            <Package className="w-4 h-4 text-[#FF7A00]" />
          </div>
          <div className="text-xl font-black mt-2 font-mono text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {formatCurrency(41230.0)}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {isAr ? 'موزعة على 3 مخازن' : 'Across 3 Warehouses'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
            <span>{isAr ? 'التكلفة الأساسية' : 'Prime Cost'}</span>
            <ChefHat className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-xl font-black mt-2 font-mono text-rose-700 dark:text-rose-400" dir="ltr">
            58.4%
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1 block">
            {isAr ? 'طعام 31.4% + عمالة 27%' : 'Food 31.4% + Labor 27%'}
          </span>
        </div>
      </div>

      {/* 3. CARD-BASED COMMAND HUB: Every Section Organized as a Card with Clear Buttons Inside */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3]">
            {isAr ? 'أقسام المنظومة والوصول السريع' : 'System Modules & Quick Actions'}
          </h2>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
            {isAr
              ? 'اختر القسم الذي تريد العمل عليه مباشرة من البطاقات التالية:'
              : 'Jump straight to any workflow from the organized department cards below:'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {departmentCards.map((card, cIdx) => (
            <div
              key={cIdx}
              className="p-5 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col justify-between space-y-5 shadow-xs"
            >
              <div>
                <h3 className="text-base font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? card.titleAr : card.titleEn}
                </h3>
                <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1.5 leading-relaxed">
                  {isAr ? card.descAr : card.descEn}
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70]">
                {card.buttons.map((btn, bIdx) => {
                  const Icon = btn.icon;
                  return (
                    <button
                      key={bIdx}
                      type="button"
                      onClick={btn.onClick}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-all ${getButtonClass(
                        btn.variant
                      )}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{isAr ? btn.labelAr : btn.labelEn}</span>
                      </span>
                      <ArrowIcon className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PROFIT & COST DIAGNOSTIC CARD (9 Business Questions in Clean Plain Language) */}
      <section className="p-6 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] space-y-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <div>
            <h2 className="text-lg font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'تحليل أسباب زيادة أو نقص الأرباح والتكاليف' : 'Why Did Profit or Costs Change?'}
            </h2>
            <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
              {isAr
                ? 'اختر أي سؤال لمعرفة السبب الفعلي بالأرقام والمبالغ وفواتير الشراء وسجلات المخازن.'
                : 'Select any business question to view exact monetary drivers and invoice evidence.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sendAssistantQuery(isAr ? selectedDiagnostic.questionAr : selectedDiagnostic.questionEn);
                setIsAssistantOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#E66D00] text-[#FFFDF8] text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <img src={CHAT_ICON_SRC} alt="Tigo" className="w-4 h-4 object-contain" />
              <span>{isAr ? 'مناقشة هذا السبب مع تيجو' : 'Discuss this with Tigo'}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Clean Segmented Buttons for the 9 Diagnostic Questions */}
        <div className="flex flex-wrap gap-2">
          {DIAGNOSTIC_QUESTIONS.map((q) => {
            const isSelected = selectedDiagnosticId === q.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedDiagnosticId(q.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] shadow-xs'
                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#0A2A6B] dark:hover:border-[#F6EFE3]'
                }`}
              >
                {isAr ? q.labelAr : q.labelEn}
              </button>
            );
          })}
        </div>

        {/* Selected Diagnostic Summary + Drivers List (Clean Hairline Dividers, Zero Nested Card Clutter) */}
        <div className="pt-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span
                  className={
                    selectedDiagnostic.status === 'critical'
                      ? 'text-rose-700 dark:text-rose-400'
                      : selectedDiagnostic.status === 'warning'
                      ? 'text-[#FF7A00]'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }
                >
                  {selectedDiagnostic.status === 'critical'
                    ? isAr
                      ? 'تحتاج تدخل سريع'
                      : 'Needs Attention'
                    : selectedDiagnostic.status === 'warning'
                    ? isAr
                      ? 'تحت المتابعة'
                      : 'WatchClosely'
                    : isAr
                    ? 'أداء ممتاز'
                    : 'Positive Gain'}
                </span>
                <span aria-hidden="true" className="text-[#6B665E] dark:text-[#8A9AB8]">·</span>
                <span className="text-[#6B665E] dark:text-[#8A9AB8]">
                  {selectedDiagnostic.period}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? selectedDiagnostic.questionAr : selectedDiagnostic.questionEn}
              </h3>
              <p className="text-xs font-semibold text-[#2E2A26] dark:text-[#C9D2E8]">
                {isAr ? selectedDiagnostic.headlineDeltaAr : selectedDiagnostic.headlineDeltaEn}
              </p>
            </div>

            <div className="text-start sm:text-end shrink-0">
              <div
                className={`text-2xl font-black font-mono ${
                  selectedDiagnostic.status === 'critical'
                    ? 'text-rose-700 dark:text-rose-400'
                    : selectedDiagnostic.status === 'warning'
                    ? 'text-[#FF7A00]'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
                dir="ltr"
              >
                {selectedDiagnostic.headlineMetric}
              </div>
              <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] block mt-0.5">
                {selectedDiagnostic.benchmarkTarget}
              </span>
            </div>
          </div>

          {/* Factors Breakdown */}
          <div className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
            {selectedDiagnostic.contributingFactors.map((factor, idx) => {
              const isPos = factor.direction === 'positive';
              return (
                <div key={factor.factorId || idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isPos ? (
                        <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                      <span className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {isAr ? factor.nameAr : factor.nameEn}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="text-[#6B665E] dark:text-[#8A9AB8]">
                        {isAr ? `نسبة الأثر: ${factor.percentageContribution}%` : `Share: ${factor.percentageContribution}%`}
                      </span>
                      <span
                        className={`font-bold ${
                          isPos ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                        }`}
                        dir="ltr"
                      >
                        {factor.impactAmount >= 0
                          ? `+${formatCurrency(factor.impactAmount)}`
                          : formatCurrency(factor.impactAmount)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#2E2A26] dark:text-[#C9D2E8] leading-relaxed">
                    {isAr ? factor.descriptionAr : factor.descriptionEn}
                  </p>
                  <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                    <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? 'الدليل من السجلات:' : 'Record Proof:'}
                    </strong>{' '}
                    {isAr ? factor.evidenceNotesAr : factor.evidenceNotesEn}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Executive Conclusion & Direct Action Buttons */}
          <div className="pt-4 border-t border-[#E4D8C5] dark:border-[#203B70] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#FF7A00]" />
                <span>{isAr ? 'الخلاصة والإجراء المقترح:' : 'Summary & Next Step:'}</span>
              </span>
              <p className="text-xs text-[#2E2A26] dark:text-[#C9D2E8] leading-relaxed">
                {isAr ? selectedDiagnostic.managementConclusionAr : selectedDiagnostic.managementConclusionEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedDiagnostic.recommendedActionRoute && (
                <button
                  type="button"
                  onClick={() => setActiveView(selectedDiagnostic.recommendedActionRoute!)}
                  className="px-4 py-2 rounded-xl bg-[#0A2A6B] dark:bg-[#F6EFE3] text-[#FFFDF8] dark:text-[#0A2A6B] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <span>
                    {isAr
                      ? selectedDiagnostic.recommendedActionLabelAr
                      : selectedDiagnostic.recommendedActionLabelEn}
                  </span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSimulationModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#E66D00] text-[#FFFDF8] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{isAr ? 'تجربة الحل في الحاسبة' : 'Test Fix in Simulator'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Practical Recommendations Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#FF7A00]" />
            <h2 className="text-lg font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'توصيات لتحسين الأرباح اليوم' : 'Actionable Profit Recommendations'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-5 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#FF7A00]">
                  {rec.priority === 'high'
                    ? isAr
                      ? 'أولوية عالية'
                      : 'High Priority'
                    : isAr
                    ? 'متابعة مهمة'
                    : 'Important Review'}
                </div>

                <h3 className="text-sm font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? rec.titleAr : rec.titleEn}
                </h3>

                <p className="text-xs text-[#2E2A26] dark:text-[#C9D2E8] leading-relaxed">
                  {isAr ? rec.issueDescriptionAr : rec.issueDescriptionEn}
                </p>

                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold pt-1">
                  {isAr ? rec.expectedFinancialImpactAr : rec.expectedFinancialImpactEn}
                </p>
              </div>

              {rec.actionRoute && (
                <button
                  type="button"
                  onClick={() => setActiveView(rec.actionRoute!)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0A2A6B] dark:bg-[#F6EFE3] text-[#FFFDF8] dark:text-[#0A2A6B] text-xs font-bold flex items-center justify-between cursor-pointer hover:opacity-90"
                >
                  <span>{isAr ? 'الانتقال للتنفيذ' : 'Open Section'}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. Multi-Branch Portfolio & Super Admin Approval Request */}
      <section className="p-5 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF7A00]" />
              <span>
                {isAr
                  ? `فروع المنشأة (${estBranches.length}) — التوسع بموافقة السوبر أدمن`
                  : `Establishment Branches (${estBranches.length}) — Super Admin Approved`}
              </span>
            </h2>
            <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
              {isAr
                ? 'يمكنك التبديل بين الفروع المفعلة أو تقديم طلب فتح فرع جديد ليتم اعتماده من السوبر أدمن.'
                : 'Switch active branch context or submit a new branch expansion request for Super Admin approval.'}
            </p>
          </div>

          <form onSubmit={handleRequestNewBranch} className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="text"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder={isAr ? 'اسم الفرع الجديد...' : 'New branch name...'}
              className="px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] min-w-[170px]"
            />
            <input
              type="text"
              value={newBranchCity}
              onChange={(e) => setNewBranchCity(e.target.value)}
              placeholder={isAr ? 'المدينة' : 'City'}
              className="px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] w-28"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'طلب فتح فرع' : 'Request Branch'}</span>
            </button>
          </form>
        </div>

        {branchRequestSent && (
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? 'تم إرسال طلب الفرع الجديد إلى السوبر أدمن للاعتماد والتفعيل.'
                : 'Branch request submitted to Super Admin for approval.'}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {estBranches.map((br) => {
            const isActiveBranch = activeBranchId === br.id;
            const isApproved = br.status === 'active';
            return (
              <div
                key={br.id}
                onClick={() => isApproved && setActiveBranchId(br.id)}
                className={`p-3.5 rounded-xl border text-xs transition-all ${
                  isApproved ? 'cursor-pointer' : 'opacity-85'
                } ${
                  isActiveBranch
                    ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12]'
                    : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] font-bold text-[#FF7A00]" dir="ltr">
                    {br.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      br.status === 'active'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : br.status === 'pending_approval'
                        ? 'bg-[#FF7A00]/15 text-[#FF7A00]'
                        : 'bg-rose-500/15 text-rose-600'
                    }`}
                  >
                    {br.status === 'pending_approval' && <Clock className="w-3 h-3" />}
                    <span>
                      {br.status === 'active'
                        ? isAr
                          ? 'مفعّل'
                          : 'Active'
                        : br.status === 'pending_approval'
                        ? isAr
                          ? 'بانتظار السوبر أدمن'
                          : 'Pending Admin'
                        : isAr
                        ? 'مرفوض'
                        : 'Rejected'}
                    </span>
                  </span>
                </div>
                <p className="font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">{br.name}</p>
                <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] truncate mt-0.5">
                  {br.city} · {br.address}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
