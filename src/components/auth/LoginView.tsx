/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, ArrowRight, UserPlus, Users, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { TygosLogo } from '../brand/TygosLogo.tsx';
import { LanguageSelector } from '../common/LanguageSelector.tsx';
import { ThemeSwitcher } from '../common/ThemeSwitcher.tsx';
import { UserRole } from '../../types/index.ts';

export const LoginView: React.FC<{ onOpenRegister: () => void }> = ({ onOpenRegister }) => {
  const { login, switchRole, openLandingPage } = useAuth();
  const { t, dir, language } = useI18n();

  const [prefix, setPrefix] = useState('R');
  const [number, setNumber] = useState('0001');
  const [identifier, setIdentifier] = useState('alex_owner');
  const [password, setPassword] = useState('••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const isAr = language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(prefix, number, identifier, password);
  };

  const prefixes = [
    { code: 'R', label: isAr ? 'مطعم (R)' : 'Restaurant (R)' },
    { code: 'C', label: isAr ? 'مقهى (C)' : 'Café (C)' },
    { code: 'RC', label: isAr ? 'مطعم ومقهى (RC)' : 'Restaurant & Café (RC)' },
    { code: 'T', label: isAr ? 'وجبات سريعة (T)' : 'Take Away & Fast Food (T)' },
    { code: 'H', label: isAr ? 'فندق (H)' : 'Hotel (H)' },
    { code: 'V', label: isAr ? 'منتجع سياحي (V)' : 'Resort & Village (V)' },
    { code: 'SYS', label: isAr ? 'الإدارة العامة للمنصة (SYS)' : 'Platform Control (SYS)' },
  ];

  const quickRoles: { role: UserRole; title: string; hint: string }[] = [
    {
      role: 'super_admin',
      title: isAr ? 'إدارة المنصة' : 'Platform Admin',
      hint: isAr ? 'متابعة كافة المنشآت' : 'All Establishments',
    },
    {
      role: 'tenant_admin',
      title: isAr ? 'مالك المنشأة' : 'Owner / Admin',
      hint: isAr ? 'إدارة كاملة للمطعم' : 'Full Establishment Control',
    },
    {
      role: 'general_manager',
      title: isAr ? 'المدير العام' : 'General Manager',
      hint: isAr ? 'متابعة العمليات اليومية' : 'Daily Operations',
    },
    {
      role: 'cashier',
      title: isAr ? 'كاشير نقطة البيع' : 'POS Cashier',
      hint: isAr ? 'إصدار الطلبات والفواتير' : 'Orders & Billing',
    },
    {
      role: 'kitchen_manager',
      title: isAr ? 'شيف المطبخ' : 'Kitchen Chef',
      hint: isAr ? 'الوصفات والتحضير' : 'Recipes & Prep',
    },
    {
      role: 'cost_accountant',
      title: isAr ? 'محاسب التكاليف' : 'Cost Controller',
      hint: isAr ? 'مراقبة الهالك والأرباح' : 'Costs & Margins',
    },
    {
      role: 'financial_manager',
      title: isAr ? 'المدير المالي' : 'Finance Manager',
      hint: isAr ? 'الحسابات والضرائب' : 'Accounts & Tax',
    },
    {
      role: 'waiter',
      title: isAr ? 'مضيف الصالة' : 'Floor Waiter',
      hint: isAr ? 'خدمة الطاولات' : 'Table Service',
    },
  ];

  return (
    <div
      dir={dir}
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8] flex flex-col items-center justify-center p-3 sm:p-6 transition-colors"
    >
      {/* Top Bar: Theme & Language */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 mb-4">
        <ThemeSwitcher showLabel />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openLandingPage('hub')}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF7A00]" />
            <span>{isAr ? 'الباقات الـ7' : '7 Packages'}</span>
          </button>
          <LanguageSelector variant="login" />
        </div>
      </div>

      <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 sm:p-8 shadow-xl">
        {/* Brand Hero Logo */}
        <div className="mb-6">
          <TygosLogo variant="login" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Establishment Code Card */}
          <div>
            <label className="block text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1.5">
              {t('auth.establishmentCode', 'Establishment Code')}
            </label>
            <div className="flex items-center gap-2">
              <div className="w-32 sm:w-40 shrink-0">
                <select
                  value={prefix}
                  onChange={(e) => {
                    setPrefix(e.target.value);
                    if (e.target.value === 'SYS') {
                      setNumber('0000');
                      setIdentifier('tygos_super');
                    }
                  }}
                  className="w-full px-2.5 py-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] focus:border-[#0A2A6B] dark:focus:border-[#FF7A00] focus:outline-none cursor-pointer"
                >
                  {prefixes.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  maxLength={6}
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="0001"
                  dir="ltr"
                  className="w-full px-3 py-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-sm font-bold tracking-widest text-[#2E2A26] dark:text-[#F6EFE3] focus:border-[#0A2A6B] dark:focus:border-[#FF7A00] focus:outline-none"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1.5">
              {isAr ? 'رمز المنشأة:' : 'Selected ID:'}{' '}
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                {prefix}.{number}
              </span>
            </p>
          </div>

          {/* Username / Email / Phone */}
          <div>
            <label className="block text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1.5">
              {t('auth.username', 'Username / Email / Phone')}
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-sm text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:border-[#0A2A6B] dark:focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          {/* Password with Eye */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {t('auth.password', 'Password')}
              </label>
              <span className="text-[11px] font-semibold text-[#FF7A00] hover:underline cursor-pointer">
                {t('auth.forgotPassword', 'Forgot Password?')}
              </span>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                dir="ltr"
                className="w-full px-3.5 py-2.5 pe-11 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-sm text-[#2E2A26] dark:text-[#F6EFE3] focus:border-[#0A2A6B] dark:focus:border-[#FF7A00] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t('auth.hidePassword', 'Hide Password') : t('auth.showPassword', 'Show Password')}
                className="absolute end-3 top-2.5 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] p-0.5 rounded cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between text-xs text-[#6B665E] dark:text-[#8A9AB8] pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#E4D8C5] dark:border-[#203B70] accent-[#0A2A6B]"
              />
              <span>{t('auth.remember', 'Remember establishment')}</span>
            </label>
            <div className="flex items-center gap-1 text-[11px] font-medium text-[#0A2A6B] dark:text-[#C9D2E8]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>{isAr ? 'دخول محمي' : 'Protected Login'}</span>
            </div>
          </div>

          {/* CTA Login Submit Button */}
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl font-bold text-sm text-[#FFFDF8] bg-[#FF7A00] hover:bg-[#E66E00] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <span>{t('auth.enterWorkspace', 'Log In to Workspace')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </form>

        {/* Register Card */}
        <div className="mt-5 pt-4 border-t border-[#E4D8C5] dark:border-[#203B70] text-center">
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mb-2">
            {t('auth.newEstablishmentPrompt', 'New hospitality establishment?')}
          </p>
          <button
            type="button"
            onClick={onOpenRegister}
            className="w-full py-2.5 px-3 rounded-xl bg-[#0A2A6B] hover:bg-[#082258] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:hover:bg-[#E9DEC8] dark:text-[#0A2A6B] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('auth.register', 'Register New Establishment')}</span>
          </button>
        </div>

        {/* Quick Access by Job Role */}
        <div className="mt-6 pt-4 border-t border-[#E4D8C5] dark:border-[#203B70]">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-2.5">
            <Users className="w-3.5 h-3.5 text-[#FF7A00]" />
            <span>{isAr ? 'دخول سريع لتجربة الصلاحيات' : 'Quick Role Preview'}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quickRoles.map((qr) => (
              <button
                key={qr.role}
                type="button"
                onClick={() => switchRole(qr.role)}
                className="p-2.5 text-start bg-[#F6EFE3] dark:bg-[#071A3D] hover:bg-[#EFE6D5] dark:hover:bg-[#173062] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] rounded-xl text-[11px] transition-colors cursor-pointer"
              >
                <div className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{qr.title}</div>
                <div className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] truncate">{qr.hint}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
