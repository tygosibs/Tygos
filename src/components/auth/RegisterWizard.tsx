/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Shield,
  Building2,
  UserCheck,
  FileText,
  Layers,
  Plus,
  Trash2,
  MapPin,
  Clock,
} from 'lucide-react';
import { BranchDraftInput, useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { TYGOS_PACKAGES_CATALOG } from '../../data/tygosPackages.ts';
import { TygosPackageId } from '../../domain/types.ts';
import { BusinessType } from '../../types/index.ts';
import { TygosLogo } from '../brand/TygosLogo.tsx';
import { LanguageSelector } from '../common/LanguageSelector.tsx';
import { ThemeSwitcher } from '../common/ThemeSwitcher.tsx';

export const RegisterWizard: React.FC<{
  onCancel: () => void;
  initialPackages?: TygosPackageId[];
}> = ({ onCancel, initialPackages }) => {
  const {
    registerEstablishment,
    registeredSuccessEst,
    setRegisteredSuccessEst,
    setActiveView,
    starterPackages,
  } = useAuth();
  const { setPackagesForEstablishment, pushOperationalNotification } = useBusiness();
  const { t, dir, language } = useI18n();

  const [step, setStep] = useState<number>(1);
  const [selectedPackages, setSelectedPackages] = useState<TygosPackageId[]>(
    initialPackages && initialPackages.length > 0
      ? initialPackages
      : starterPackages.length > 0
      ? starterPackages
      : ['sofra_qr']
  );
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const isAr = language === 'ar';

  // Form State
  const [formData, setFormData] = useState({
    ownerName: isAr ? 'أحمد محمود المنصور' : 'Alexander Vance',
    businessName: isAr ? 'مطعم وكافيه الأفق الأزرق' : 'The Azure Horizon Grand Bistro',
    businessType: 'restaurant_cafe' as BusinessType,
    nationalId: 'EG-298010412039',
    crNumber: 'CR-9041284',
    taxNumber: 'TX-502-918-223',
    address: isAr ? 'شارع كورنيش النيل، برج الأفق' : 'Nile Corniche Avenue, Suite 10',
    city: isAr ? 'القاهرة' : 'Cairo',
    state: isAr ? 'محافظة القاهرة' : 'Cairo Governorate',
    country: isAr ? 'مصر' : 'Egypt',
    phone: '+20 100 482 9182',
    secondaryPhone: '',
    email: 'alexander@azurebistro.com',
    username: 'alex_azure',
    password: 'Password@2026',
    confirmPassword: 'Password@2026',
    language: 'ar' as const,
    currency: 'EGP',
    timezone: 'UTC+2 (Cairo)',
    notes: isAr ? 'الفرع الرئيسي بسعة 120 ضيفاً.' : 'Primary flagship branch with 120 covers.',
    termsAccepted: true,
    privacyAccepted: true,
  });

  const [branches, setBranches] = useState<BranchDraftInput[]>([
    {
      name: isAr ? 'الفرع الرئيسي' : 'Main Flagship Branch',
      city: isAr ? 'القاهرة' : 'Cairo',
      address: isAr ? 'شارع كورنيش النيل' : 'Nile Corniche Avenue',
      phone: '+20 100 482 9182',
    },
  ]);

  const addBranchesBatch = (countToAdd: number) => {
    setBranches((prev) => {
      const next = [...prev];
      for (let i = 0; i < countToAdd; i++) {
        const num = next.length + 1;
        next.push({
          name: isAr ? `فرع ${num}` : `Branch ${num}`,
          city: formData.city || (isAr ? 'القاهرة' : 'Cairo'),
          address: formData.address || '',
          phone: formData.phone || '',
        });
      }
      return next;
    });
  };

  const [error, setError] = useState<string>('');

  const businessTypes: { value: BusinessType; key: string; prefix: string }[] = [
    { value: 'restaurant', key: 'businessType.restaurant', prefix: 'R' },
    { value: 'cafe', key: 'businessType.cafe', prefix: 'C' },
    { value: 'restaurant_cafe', key: 'businessType.restaurant_cafe', prefix: 'RC' },
    { value: 'take_away', key: 'businessType.take_away', prefix: 'T' },
    { value: 'fast_food', key: 'businessType.fast_food', prefix: 'T' },
    { value: 'bakery', key: 'businessType.bakery', prefix: 'BK' },
    { value: 'pastry', key: 'businessType.pastry', prefix: 'PS' },
    { value: 'hotel', key: 'businessType.hotel', prefix: 'H' },
    { value: 'resort', key: 'businessType.resort', prefix: 'V' },
    { value: 'tourist_village', key: 'businessType.tourist_village', prefix: 'V' },
    { value: 'food_beverage_outlet', key: 'businessType.food_beverage_outlet', prefix: 'FB' },
    { value: 'other', key: 'businessType.other', prefix: 'O' },
  ];

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!formData.ownerName || !formData.businessName || !formData.nationalId) {
        setError(t('validation.required', 'Please fill in all mandatory fields.'));
        return;
      }
    }
    if (step === 2) {
      if (!formData.address || !formData.city || !formData.country || !formData.phone || !formData.email) {
        setError(t('validation.required', 'Please complete the mandatory address and contact numbers.'));
        return;
      }
    }
    setStep(step + 1);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError(t('validation.passwordMismatch', 'Passwords do not match.'));
      return;
    }
    if (!formData.termsAccepted) {
      setError(t('validation.termsRequired', 'You must accept the Terms & Conditions.'));
      return;
    }
    if (!formData.privacyAccepted) {
      setError(t('validation.privacyRequired', 'You must accept the Privacy Policy.'));
      return;
    }

    const newEst = registerEstablishment({
      ...formData,
      branches,
    });
    setPackagesForEstablishment(
      newEst.id,
      selectedPackages.length > 0 ? selectedPackages : ['sofra_qr']
    );
    pushOperationalNotification({
      titleAr: `طلب تسجيل منشأة جديدة (${newEst.name}) — ${branches.length} فرع`,
      titleEn: `New Establishment Signup (${newEst.name}) — ${branches.length} Branches`,
      bodyAr: `بانتظار موافقة السوبر أدمن لتفعيل الكود ${newEst.code} وفروعه (${branches.length}).`,
      bodyEn: `Awaiting Super Admin approval for ${newEst.code} with ${branches.length} branch(es).`,
      severity: 'warning',
      category: 'platform',
      targetRoles: ['super_admin'],
      targetView: 'super_admin',
    });
  };

  const handleFinishAndEnter = () => {
    setRegisteredSuccessEst(null);
    setActiveView('dashboard');
  };

  const inputClass =
    'w-full px-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-sm text-[#2E2A26] dark:text-[#F6EFE3] focus:border-[#0A2A6B] dark:focus:border-[#FF7A00] focus:outline-none';
  const labelClass = 'block text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-1';

  // If registered successfully, show Establishment Code Flow
  if (registeredSuccessEst) {
    return (
      <div
        dir={dir}
        className="min-h-screen flex items-center justify-center p-4 bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8]"
      >
        <div className="w-full max-w-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-8 shadow-xl relative overflow-hidden text-center">
          <div className="absolute top-0 start-0 end-0 h-1.5 bg-[#FF7A00]" />

          <div className="mx-auto w-16 h-16 rounded-full bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#FF7A00] flex items-center justify-center mb-5">
            <CheckCircle2 className="w-9 h-9 text-[#FF7A00]" />
          </div>

          <h2 className="text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3] mb-2">
            {t('registration.successTitle', 'Establishment Registered Successfully')}
          </h2>
          <p className="text-sm text-[#6B665E] dark:text-[#8A9AB8] max-w-md mx-auto mb-6">
            {isAr
              ? 'تم تجهيز مساحة العمل الخاصة بمنشأتك بنجاح. احتفظ بكود المنشأة أدناه لتسجيل الدخول.'
              : 'Your hospitality workspace is ready. Save your establishment code below to log in.'}
          </p>

          {/* Pending Super Admin Approval Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FFF5EC] dark:bg-[#2A1B12] border border-[#FF7A00]/50 text-[#FF7A00] text-xs font-bold mb-4">
            <Clock className="w-4 h-4 shrink-0" />
            <span>
              {isAr
                ? `الحساب والفروع (${registeredSuccessEst.branchesCount}) بانتظار موافقة السوبر أدمن للتفعيل الرسمي`
                : `Account & ${registeredSuccessEst.branchesCount} branch(es) awaiting Super Admin approval`}
            </span>
          </div>

          {/* Generated Code Badge */}
          <div className="p-6 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl mb-6 text-center">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8] block mb-1">
              {t('registration.codeGenerated', 'Official Establishment Code')}
            </span>
            <div
              className="text-4xl font-black tracking-wider text-[#0A2A6B] dark:text-[#F6EFE3]"
              dir="ltr"
            >
              {registeredSuccessEst.code}
            </div>
            <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-2">
              <span>{isAr ? 'تصنيف النشاط:' : 'Category:'} </span>
              <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">{registeredSuccessEst.prefix}</strong>
              <span> · {isAr ? 'عدد الفروع المسجلة:' : 'Branches:'} </span>
              <strong className="text-[#FF7A00]">{registeredSuccessEst.branchesCount}</strong>
            </p>
          </div>

          {/* Registration Details Summary */}
          <div className="grid grid-cols-2 gap-3 text-start p-4 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-xs mb-8">
            <div>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('registration.businessName', 'Business Name')}</span>
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{registeredSuccessEst.name}</span>
            </div>
            <div>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('registration.ownerName', 'Owner')}</span>
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{registeredSuccessEst.ownerName}</span>
            </div>
            <div>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('registration.rootUsername', 'Username')}</span>
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">{formData.username}</span>
            </div>
            <div>
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('registration.primaryPhone', 'Phone')}</span>
              <span className="font-semibold text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">{registeredSuccessEst.phone}</span>
            </div>
            <div className="col-span-2">
              <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('registration.email', 'Email')}</span>
              <span className="font-semibold text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">{registeredSuccessEst.email}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFinishAndEnter}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-[#FFFDF8] bg-[#FF7A00] hover:bg-[#E66E00] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t('registration.continueToDashboard', 'Continue to Dashboard')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={dir}
      className="min-h-screen w-full max-w-full overflow-x-clip py-6 px-3 sm:px-4 bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8] flex flex-col items-center justify-center"
    >
      <div className="w-full max-w-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 sm:p-8 shadow-xl relative">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E4D8C5] dark:border-[#203B70]">
          <TygosLogo variant="compact" />
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSelector variant="header" />
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-1.5 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-lg hover:border-[#FF7A00] transition-colors cursor-pointer"
            >
              {t('common.back', 'Back')}
            </button>
          </div>
        </div>

        {/* Wizard Steps Tracker */}
        <div className="py-5 flex items-center justify-between gap-2 border-b border-[#E4D8C5] dark:border-[#203B70] mb-6">
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step >= 1
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'bg-[#EFE6D5] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
              }`}
            >
              1
            </div>
            <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hidden sm:inline">
              {t('registration.step1', 'Establishment')}
            </span>
          </div>
          <div className="h-0.5 flex-1 bg-[#E4D8C5] dark:bg-[#203B70]" />
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step >= 2
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'bg-[#EFE6D5] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
              }`}
            >
              2
            </div>
            <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hidden sm:inline">
              {t('registration.step2', 'Location & Contact')}
            </span>
          </div>
          <div className="h-0.5 flex-1 bg-[#E4D8C5] dark:bg-[#203B70]" />
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step >= 3
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'bg-[#EFE6D5] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
              }`}
            >
              3
            </div>
            <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] hidden sm:inline">
              {t('registration.step3', 'Account & Security')}
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-[#FFF5EC] dark:bg-[#2A1B12] border border-[#FF7A00] rounded-xl text-[#FF7A00] text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          {/* Step 1: Business Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#FF7A00]" />
                <span>{t('registration.step1', 'Establishment & Ownership Details')}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>{t('registration.ownerName', 'Owner Full Name')} *</label>
                  <input
                    type="text"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>{t('registration.businessName', 'Business Name')} *</label>
                  <input
                    type="text"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>{t('registration.businessType', 'Business Type')} *</label>
                <select
                  value={formData.businessType}
                  onChange={(e) =>
                    setFormData({ ...formData, businessType: e.target.value as BusinessType })
                  }
                  className={`${inputClass} cursor-pointer`}
                >
                  {businessTypes.map((tItem) => (
                    <option key={tItem.value} value={tItem.value}>
                      {t(tItem.key, tItem.value)} ({tItem.prefix})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>{t('registration.nationalId', 'National ID')} *</label>
                  <input
                    type="text"
                    value={formData.nationalId}
                    onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                    required
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('registration.crNumber', 'Commercial Reg. (CR)')}</label>
                  <input
                    type="text"
                    value={formData.crNumber}
                    onChange={(e) => setFormData({ ...formData, crNumber: e.target.value })}
                    placeholder={t('registration.optional', 'Optional')}
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('registration.taxNumber', 'Tax Card Number')}</label>
                  <input
                    type="text"
                    value={formData.taxNumber}
                    onChange={(e) => setFormData({ ...formData, taxNumber: e.target.value })}
                    placeholder={t('registration.optional', 'Optional')}
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
              </div>
              {/* Modular 7-Package Selector (Single Account Auto-Expand) */}
              <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                    <Layers className="w-4 h-4 text-[#FF7A00]" />
                    <span>
                      {isAr
                        ? 'باقات البداية (حساب واحد قابل للتوسع أوتوماتيكياً)'
                        : 'Starter Modules (One Account Auto-Expands Anytime)'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-[#FF7A00]">
                    {selectedPackages.length} / 7
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TYGOS_PACKAGES_CATALOG.map((pkg) => {
                    const checked = selectedPackages.includes(pkg.id);
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() =>
                          setSelectedPackages((prev) =>
                            prev.includes(pkg.id)
                              ? prev.length > 1
                                ? prev.filter((id) => id !== pkg.id)
                                : prev
                              : [...prev, pkg.id]
                          )
                        }
                        className={`px-2.5 py-2 rounded-lg border text-start text-[11px] font-bold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#0A2A6B] text-[#FFFDF8] border-[#0A2A6B] dark:bg-[#FF7A00] dark:border-[#FF7A00]'
                            : 'bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] border-[#E4D8C5] dark:border-[#203B70]'
                        }`}
                      >
                        {pkg.name[language]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Location & Contact */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#FF7A00]" />
                <span>{t('registration.step2', 'Geographic Location & Contact Details')}</span>
              </h3>

              <div>
                <label className={labelClass}>{t('registration.address', 'Full Street Address')} *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>{t('registration.city', 'City')} *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('registration.state', 'State / Governorate')} *</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('registration.country', 'Country')} *</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>{t('registration.primaryPhone', 'Primary Phone')} *</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('registration.secondaryPhone', 'Secondary Phone')}</label>
                  <input
                    type="text"
                    value={formData.secondaryPhone}
                    onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })}
                    placeholder={t('registration.optional', 'Optional')}
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('registration.email', 'Email')} *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Multi-Branch Builder (1, 2, 3, or 10+ Branches - Super Admin Approved) */}
              <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#FF7A00]" />
                      <span>
                        {isAr
                          ? `فروع المنشأة (${branches.length}) — تفتح بموافقة السوبر أدمن`
                          : `Registered Branches (${branches.length}) — Super Admin Approved`}
                      </span>
                    </h4>
                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr
                        ? 'يمكنك تسجيل فرع، فرعين، 3 أو حتى 10+ فروع في نفس الحساب.'
                        : 'Register 1, 2, 3, or 10+ branches under one establishment account.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => addBranchesBatch(1)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FF7A00] text-[#FFFDF8] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إضافة فرع' : 'Add Branch'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addBranchesBatch(2)}
                      className="px-2 py-1.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] text-[11px] font-bold cursor-pointer"
                    >
                      +2
                    </button>
                    <button
                      type="button"
                      onClick={() => addBranchesBatch(5)}
                      className="px-2 py-1.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] text-[11px] font-bold cursor-pointer"
                    >
                      +5
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pe-1">
                  {branches.map((br, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                    >
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={br.name}
                          onChange={(e) =>
                            setBranches((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item
                              )
                            )
                          }
                          placeholder={isAr ? `اسم الفرع ${idx + 1}` : `Branch ${idx + 1} Name`}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="text"
                          value={br.city}
                          onChange={(e) =>
                            setBranches((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, city: e.target.value } : item
                              )
                            )
                          }
                          placeholder={isAr ? 'المدينة' : 'City'}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={br.address}
                          onChange={(e) =>
                            setBranches((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, address: e.target.value } : item
                              )
                            )
                          }
                          placeholder={isAr ? 'عنوان الفرع' : 'Branch Address'}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        {branches.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setBranches((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/15 cursor-pointer"
                            title={t('common.delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Account Credentials & Preferences */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#FF7A00]" />
                <span>{t('registration.step3', 'Account Credentials & Preferences')}</span>
              </h3>

              <div>
                <label className={labelClass}>{t('registration.rootUsername', 'Administrator Username')} *</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  dir="ltr"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>{t('auth.password', 'Password')} *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      dir="ltr"
                      className={`${inputClass} pe-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle Password Visibility"
                      className="absolute end-3 top-2.5 text-[#6B665E] dark:text-[#8A9AB8]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{t('auth.confirmPassword', 'Confirm Password')} *</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                      dir="ltr"
                      className={`${inputClass} pe-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label="Toggle Confirm Password Visibility"
                      className="absolute end-3 top-2.5 text-[#6B665E] dark:text-[#8A9AB8]"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>{t('registration.preferredLanguage', 'Preferred Language')}</label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value as any })}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="ar">العربية (الافتراضية)</option>
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="nl">Nederlands</option>
                    <option value="tr">Türkçe</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>{t('registration.baseCurrency', 'Base Currency')}</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="EGP">EGP (ج.م)</option>
                    <option value="SAR">SAR (ر.س)</option>
                    <option value="AED">AED (د.إ)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="TRY">TRY (₺)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>{t('registration.timeZone', 'Time Zone')}</label>
                  <input
                    type="text"
                    value={formData.timezone}
                    onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#2E2A26] dark:text-[#C9D2E8]">
                  <input
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                    className="rounded border-[#E4D8C5] dark:border-[#203B70] accent-[#0A2A6B]"
                  />
                  <span>{t('registration.terms', 'I agree to the Terms of Service')}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#2E2A26] dark:text-[#C9D2E8]">
                  <input
                    type="checkbox"
                    checked={formData.privacyAccepted}
                    onChange={(e) => setFormData({ ...formData, privacyAccepted: e.target.checked })}
                    className="rounded border-[#E4D8C5] dark:border-[#203B70] accent-[#0A2A6B]"
                  />
                  <span>{t('registration.privacy', 'I acknowledge the Data Privacy Policy')}</span>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 pt-4 border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                <span>{t('common.back', 'Back')}</span>
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 text-xs font-bold text-[#FFFDF8] bg-[#0A2A6B] hover:bg-[#082258] dark:bg-[#F6EFE3] dark:hover:bg-[#E9DEC8] dark:text-[#0A2A6B] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{t('common.continue', 'Continue')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            ) : (
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold text-[#FFFDF8] bg-[#FF7A00] hover:bg-[#E66E00] rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <Shield className="w-4 h-4" />
                <span>{t('registration.complete', 'Complete Registration')}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
