/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ChefHat,
  Scale,
  Package,
  ShoppingBag,
  DollarSign,
  Receipt,
  Users,
  HeartHandshake,
  MessageSquare,
  ShieldAlert,
  ChevronDown,
  LogOut,
  Search,
  Menu,
  X,
  Shield,
  HelpCircle,
  UserCircle2,
  QrCode,
  MonitorCheck,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { TygosLogo } from '../brand/TygosLogo.tsx';
import { LanguageSelector } from '../common/LanguageSelector.tsx';
import { ThemeSwitcher } from '../common/ThemeSwitcher.tsx';
import { NotificationsBell } from '../common/NotificationsBell.tsx';
import { ConnectivityStatus } from '../common/ConnectivityStatus.tsx';
import { UserRole } from '../../types/index.ts';

interface NavGroup {
  groupTitleAr: string;
  groupTitleEn: string;
  items: {
    id: string;
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
    roles: UserRole[];
  }[];
}

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    currentEstablishment,
    activeView,
    setActiveView,
    logout,
    switchRole,
    activeSupportSession,
    endSupportSession,
    setIsSearchOpen,
  } = useAuth();
  const role: UserRole = currentUser?.role || 'tenant_admin';
  const { language, dir } = useI18n();
  const isAr = language === 'ar';
  const {
    setIsAuditReportModalOpen,
    setIsHelpOpen,
    privilegedRequests,
  } = useBusiness();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const pendingRequestsCount = privilegedRequests.filter((r) => r.status === 'pending').length;

  const roleLabels: Record<UserRole, { ar: string; en: string }> = {
    super_admin: { ar: 'مدير المنظومة', en: 'System Admin' },
    tenant_admin: { ar: 'صاحب المنشأة', en: 'Owner' },
    general_manager: { ar: 'المدير العام', en: 'General Manager' },
    financial_manager: { ar: 'المدير المالي', en: 'Finance Director' },
    financial_accountant: { ar: 'المحاسب المالي', en: 'Accountant' },
    cost_accountant: { ar: 'محاسب التكاليف', en: 'Cost Controller' },
    tax_accountant: { ar: 'محاسب الضرائب', en: 'Tax Specialist' },
    store_manager: { ar: 'مدير المخازن', en: 'Store Manager' },
    cashier: { ar: 'الكاشير', en: 'Cashier' },
    hr_manager: { ar: 'مدير الموارد البشرية', en: 'HR Manager' },
    public_relations: { ar: 'علاقات الضيوف', en: 'Guest Relations' },
    kitchen_manager: { ar: 'الشيف الرئيسي', en: 'Head Chef' },
    bar_manager: { ar: 'مدير المشروبات', en: 'Bar Manager' },
    waiter: { ar: 'مضيف الصالة', en: 'Waiter' },
  };

  const navGroups: NavGroup[] = [
    {
      groupTitleAr: 'البداية والتشغيل اليومي',
      groupTitleEn: 'Daily Operations',
      items: [
        ...(role === 'super_admin'
          ? [
              {
                id: 'super_admin',
                labelAr: 'إدارة المنشآت',
                labelEn: 'Establishments',
                icon: ShieldAlert,
                roles: ['super_admin'] as UserRole[],
              },
            ]
          : []),
        {
          id: 'landing',
          labelAr: 'صفحات الهبوط والباقات',
          labelEn: 'Landing & Packages',
          icon: Globe,
          roles: [
            'super_admin',
            'tenant_admin',
            'general_manager',
            'financial_manager',
            'financial_accountant',
            'cost_accountant',
            'store_manager',
            'cashier',
            'hr_manager',
            'public_relations',
            'kitchen_manager',
            'bar_manager',
            'waiter',
          ],
        },
        {
          id: 'dashboard',
          labelAr: 'الرئيسية والاختصارات',
          labelEn: 'Home & Overview',
          icon: LayoutDashboard,
          roles: [
            'tenant_admin',
            'general_manager',
            'financial_manager',
            'financial_accountant',
            'cost_accountant',
            'store_manager',
            'super_admin',
          ],
        },
        {
          id: 'pos',
          labelAr: 'الكاشير والطلبات',
          labelEn: 'POS & Orders',
          icon: UtensilsCrossed,
          roles: ['cashier', 'waiter', 'general_manager', 'tenant_admin', 'super_admin'],
        },
        {
          id: 'sofra_menu',
          labelAr: 'منيو سفرة QR والـ 75 ثيم',
          labelEn: 'Sofra QR & 75+ Themes',
          icon: QrCode,
          roles: [
            'tenant_admin',
            'general_manager',
            'waiter',
            'cashier',
            'public_relations',
            'kitchen_manager',
            'super_admin',
          ],
        },
        {
          id: 'floor_ops',
          labelAr: 'الصالة والكابتن والمطبخ KDS',
          labelEn: 'Floor, Captain & KDS',
          icon: MonitorCheck,
          roles: [
            'tenant_admin',
            'general_manager',
            'waiter',
            'cashier',
            'public_relations',
            'kitchen_manager',
            'bar_manager',
            'super_admin',
          ],
        },
        {
          id: 'crm',
          labelAr: 'العملاء وبرامج الولاء',
          labelEn: 'Guests & Loyalty',
          icon: HeartHandshake,
          roles: ['tenant_admin', 'general_manager', 'public_relations', 'cashier', 'super_admin'],
        },
      ],
    },
    {
      groupTitleAr: 'المطبخ والتكاليف والمخازن',
      groupTitleEn: 'Kitchen & Stock',
      items: [
        {
          id: 'menu',
          labelAr: 'المنيو ومكونات الأطباق',
          labelEn: 'Menu & Recipes',
          icon: ChefHat,
          roles: ['tenant_admin', 'general_manager', 'kitchen_manager', 'bar_manager', 'cost_accountant', 'super_admin'],
        },
        {
          id: 'cost_control',
          labelAr: 'التكاليف والهالك',
          labelEn: 'Costs & Waste',
          icon: Scale,
          roles: ['tenant_admin', 'general_manager', 'cost_accountant', 'financial_manager', 'super_admin'],
        },
        {
          id: 'inventory',
          labelAr: 'المخازن والجرد',
          labelEn: 'Warehouses',
          icon: Package,
          roles: ['tenant_admin', 'general_manager', 'store_manager', 'cost_accountant', 'kitchen_manager', 'super_admin'],
        },
        {
          id: 'purchasing',
          labelAr: 'المشتريات والموردين',
          labelEn: 'Purchasing & Vendors',
          icon: ShoppingBag,
          roles: ['tenant_admin', 'general_manager', 'store_manager', 'financial_manager', 'financial_accountant', 'super_admin'],
        },
      ],
    },
    {
      groupTitleAr: 'المالية والموظفين والتواصل',
      groupTitleEn: 'Finance, Staff & Chat',
      items: [
        {
          id: 'finance',
          labelAr: 'الحسابات والأرباح',
          labelEn: 'Finance & Accounts',
          icon: DollarSign,
          roles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'super_admin'],
        },
        {
          id: 'tax',
          labelAr: 'الضرائب والفواتير',
          labelEn: 'Taxes & Invoices',
          icon: Receipt,
          roles: ['tenant_admin', 'financial_manager', 'tax_accountant', 'super_admin'],
        },
        {
          id: 'hr',
          labelAr: 'الموظفين والرواتب',
          labelEn: 'Staff & Payroll',
          icon: Users,
          roles: ['tenant_admin', 'general_manager', 'hr_manager', 'super_admin'],
        },
        {
          id: 'chat',
          labelAr: 'محادثات فريق العمل',
          labelEn: 'Team Chat',
          icon: MessageSquare,
          roles: [
            'tenant_admin',
            'general_manager',
            'kitchen_manager',
            'bar_manager',
            'cashier',
            'waiter',
            'store_manager',
            'hr_manager',
            'financial_accountant',
            'super_admin',
          ],
        },
      ],
    },
  ];

  const currentRoleLabel = roleLabels[role]?.[isAr ? 'ar' : 'en'] || role;

  return (
    <div
      className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8] transition-colors"
      dir={dir}
    >
      {/* Active Support Banner (only if super admin launched support) */}
      {activeSupportSession && (
        <div className="bg-[#FF7A00] text-[#FFFDF8] px-3 sm:px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="truncate max-w-full">
            {isAr
              ? `جلسة دعم نشطة للمنشأة: ${activeSupportSession.targetEstablishmentName}`
              : `Active Support Session: ${activeSupportSession.targetEstablishmentName}`}
          </span>
          <button
            onClick={endSupportSession}
            className="px-3 py-1 rounded-lg bg-[#0A2A6B] text-[#FFFDF8] text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            {isAr ? 'إنهاء الجلسة' : 'End Session'}
          </button>
        </div>
      )}

      {/* Clean 3-Zone Top Header (Strict Zero-Overflow on Mobile/Tablet/Desktop) */}
      <header className="h-16 w-full max-w-full border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8]/95 dark:bg-[#0D1F44]/95 backdrop-blur-md sticky top-0 z-40 px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Zone 1: Menu + App Icon + TYGOS + Establishment Name */}
        <div className="min-w-0 flex items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#F6EFE3] dark:hover:bg-[#12264E] cursor-pointer shrink-0 min-h-[38px] min-w-[38px] flex items-center justify-center"
            aria-label={isAr ? 'القائمة' : 'Toggle Menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveView(role === 'super_admin' ? 'super_admin' : 'dashboard')}
            className="cursor-pointer flex items-center gap-2 shrink-0"
          >
            <TygosLogo variant="compact" />
          </button>

          {currentEstablishment && role !== 'super_admin' && (
            <span className="hidden xl:inline-block text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8] ps-3 border-s border-[#E4D8C5] dark:border-[#203B70] truncate max-w-[200px]">
              {currentEstablishment.name}
            </span>
          )}
        </div>

        {/* Zone 2: Clean Search Trigger */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-2 lg:mx-4 min-w-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#6B665E] dark:text-[#8A9AB8] hover:border-[#0A2A6B] dark:hover:border-[#F6EFE3] transition-colors cursor-pointer min-w-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Search className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
              <span className="truncate">{isAr ? 'ابحث عن وجبة، مورد، فاتورة أو قسم...' : 'Search dishes, suppliers, invoices...'}</span>
            </div>
          </button>
        </div>

        {/* Zone 3: Role Notifications Bell, Language Globe, Day/Night & Account Menu */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <NotificationsBell />
          <LanguageSelector variant="header" />
          <ThemeSwitcher showLabel />

          {/* Clean Consolidated Account, Tools & Role Menu */}
          <div ref={accountMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen(!accountMenuOpen)}
              aria-label={currentRoleLabel}
              className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 text-xs font-bold rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] text-[#0A2A6B] dark:text-[#F6EFE3] cursor-pointer transition-colors min-h-[38px]"
            >
              <UserCircle2 className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline whitespace-nowrap">{currentRoleLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60 hidden sm:inline" />
            </button>

            {accountMenuOpen && (
              <div className="fixed inset-x-3 top-[68px] sm:inset-auto sm:absolute sm:end-0 sm:mt-2 w-auto sm:w-72 max-h-[78vh] overflow-y-auto bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl p-3 z-50 text-xs space-y-3">
                {/* User Summary */}
                <div className="pb-2.5 border-b border-[#E4D8C5] dark:border-[#203B70]">
                  <p className="font-bold text-sm text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {currentUser?.fullName || currentRoleLabel}
                  </p>
                  <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                    {currentRoleLabel}
                  </p>
                </div>

                {/* Quick Tool Cards inside dropdown */}
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsHelpOpen(true);
                      setAccountMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] text-[#0A2A6B] dark:text-[#F6EFE3] font-semibold cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4" />
                      {isAr ? 'دليل الاستخدام والشرح' : 'User Guide & Help'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsAuditReportModalOpen(true);
                      setAccountMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] text-[#0A2A6B] dark:text-[#F6EFE3] font-semibold cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      {isAr ? 'سجل المراجعة والأمان' : 'Security & Audit Log'}
                    </span>
                    {pendingRequestsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FF7A00] text-[#FFFDF8] text-[10px] font-bold">
                        {pendingRequestsCount}
                      </span>
                    )}
                  </button>

                  <div className="pt-1">
                    <ConnectivityStatus />
                  </div>
                </div>

                {/* Role Switcher */}
                <div className="pt-2 border-t border-[#E4D8C5] dark:border-[#203B70]">
                  <span className="text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8] block mb-1.5">
                    {isAr ? 'تجربة حساب موظف آخر:' : 'Switch Account View:'}
                  </span>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {Object.entries(roleLabels).map(([rKey, rObj]) => (
                      <button
                        key={rKey}
                        type="button"
                        onClick={() => {
                          switchRole(rKey as UserRole);
                          setAccountMenuOpen(false);
                        }}
                        className={`w-full text-start px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer ${
                          role === rKey
                            ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold'
                            : 'text-[#2E2A26] dark:text-[#C9D2E8] hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D]'
                        }`}
                      >
                        <span>{isAr ? rObj.ar : rObj.en}</span>
                        {role === rKey && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sign out */}
                <div className="pt-2 border-t border-[#E4D8C5] dark:border-[#203B70]">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-700 dark:text-rose-300 font-bold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 rtl:rotate-180" />
                    <span>{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Clickable Backdrop Overlay: Click anywhere outside sidebar to close */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="lg:hidden fixed inset-0 z-40 bg-[#071A3D]/55 backdrop-blur-xs cursor-pointer"
          />
        )}

        {/* Grouped Card-Style Sidebar Navigation (Zero top gap, explicit X close button) */}
        <aside
          className={`w-72 lg:w-64 border-e border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#0D1F44] flex flex-col justify-between shrink-0 p-4 overflow-y-auto ${
            mobileMenuOpen
              ? 'fixed inset-y-0 start-0 z-50 shadow-2xl flex'
              : 'hidden lg:flex z-30'
          }`}
        >
          <div className="space-y-4">
            {/* Sidebar Drawer Top Bar with Explicit Close (X) Button */}
            <div className="lg:hidden flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <TygosLogo variant="compact" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={isAr ? 'إغلاق القائمة الجانبية' : 'Close Sidebar'}
                title={isAr ? 'إغلاق القائمة' : 'Close'}
                className="p-2 rounded-xl bg-[#F6EFE3] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {navGroups.map((group, gIdx) => {
              const visibleItems = group.items.filter((item) => item.roles.includes(role));
              if (visibleItems.length === 0) return null;
              return (
                <div key={gIdx} className="space-y-1.5">
                  <div className="px-2.5 text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8]">
                    {isAr ? group.groupTitleAr : group.groupTitleEn}
                  </div>
                  <div className="space-y-1">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveView(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] shadow-xs'
                              : 'text-[#2E2A26] dark:text-[#C9D2E8] hover:bg-[#F6EFE3] dark:hover:bg-[#12264E]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{isAr ? item.labelAr : item.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clean Help Guide Button (No duplicate chat widget) */}
          <div className="mt-6 pt-4 border-t border-[#E4D8C5] dark:border-[#203B70]">
            <button
              type="button"
              onClick={() => {
                setIsHelpOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-[#F6EFE3] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#0A2A6B] dark:hover:border-[#F6EFE3] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{isAr ? 'دليل الاستخدام والشرح' : 'User Guide & Help'}</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 w-full max-w-[1440px] mx-auto p-3 sm:p-6 lg:p-8 overflow-y-auto overflow-x-clip relative">
          {children}
        </main>
      </div>

      {/* Simple Clean Footer */}
      <footer className="py-3 px-4 sm:px-6 bg-[#FFFDF8] dark:bg-[#0D1F44] border-t border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#6B665E] dark:text-[#8A9AB8] flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-start">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">TYGOS</span>
          <span>· {isAr ? 'منظومة إدارة المطاعم والفنادق والضيافة' : 'Hospitality Management Platform'}</span>
        </div>
        <span>{isAr ? 'جميع الحقوق محفوظة' : 'All Rights Reserved'}</span>
      </footer>
    </div>
  );
};
