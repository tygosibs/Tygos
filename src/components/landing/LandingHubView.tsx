/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  Layers,
  ShieldCheck,
  ExternalLink,
  Share2,
  Calculator,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useTheme } from '../../theme/ThemeContext.tsx';
import { TYGOS_PACKAGES_CATALOG, getPackageSpec } from '../../data/tygosPackages.ts';
import { LandingPageKey, TygosPackageId } from '../../domain/types.ts';
import { TygosLogo } from '../brand/TygosLogo.tsx';
import { LanguageSelector } from '../common/LanguageSelector.tsx';
import { ThemeSwitcher } from '../common/ThemeSwitcher.tsx';
import { PackageThumbnail } from './PackageThumbnail.tsx';
import { SmartMediaFrame } from './SmartMediaFrame.tsx';
import { buildShareableHashUrl } from '../../config/appEnvironment.ts';

interface LandingHubViewProps {
  onStartRegister: (packages: TygosPackageId[]) => void;
  onOpenLogin: () => void;
}

export const LandingHubView: React.FC<LandingHubViewProps> = ({
  onStartRegister,
  onOpenLogin,
}) => {
  const {
    currentUser,
    currentEstablishment,
    activeLandingPage,
    setActiveLandingPage,
    setActiveView,
  } = useAuth();
  const {
    landingCmsConfig,
    tenantPackageMatrix,
    setPackagesForEstablishment,
    toggleTenantPackage,
  } = useBusiness();
  const { language, dir } = useI18n();
  const { theme } = useTheme();
  const isAr = language === 'ar';
  const isDark = theme === 'dark';

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activatedToast, setActivatedToast] = useState<string | null>(null);

  const colors = isDark ? landingCmsConfig.darkColors : landingCmsConfig.lightColors;
  const typo = landingCmsConfig.typography;

  const headingFont =
    language === 'ar'
      ? `"${typo.arHeadingFont}", "Cairo", sans-serif`
      : `"${typo.enHeadingFont}", "Plus Jakarta Sans", sans-serif`;
  const bodyFont =
    language === 'ar'
      ? `"${typo.arBodyFont}", "Cairo", sans-serif`
      : `"${typo.enBodyFont}", "Plus Jakarta Sans", sans-serif`;

  const currentPageKey: LandingPageKey = activeLandingPage || 'hub';
  const pageContent = landingCmsConfig.pages[currentPageKey] || landingCmsConfig.pages.hub;
  const isDedicatedPackage = currentPageKey !== 'hub';
  const activePkgSpec = isDedicatedPackage
    ? getPackageSpec(currentPageKey as TygosPackageId)
    : null;

  const visiblePackages = TYGOS_PACKAGES_CATALOG.filter(
    (pkg) => landingCmsConfig.pages[pkg.id]?.visible !== false
  );

  const activeTenantRow = currentEstablishment
    ? tenantPackageMatrix.find((r) => r.establishmentId === currentEstablishment.id)
    : undefined;

  const copyShareUrl = (key: LandingPageKey) => {
    const hashPath = key === 'hub' ? '#/landing' : `#/landing/${key}`;
    const fullUrl = buildShareableHashUrl(hashPath);
    navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubscribeOrActivate = (pkgIds: TygosPackageId[]) => {
    if (currentUser && currentEstablishment) {
      const targetId = pkgIds[0];
      if (targetId && activeTenantRow && !activeTenantRow.packages[targetId]) {
        toggleTenantPackage(currentEstablishment.id, targetId);
      } else if (pkgIds.length > 0 && !activeTenantRow) {
        setPackagesForEstablishment(currentEstablishment.id, pkgIds);
      }
      const spec = targetId ? getPackageSpec(targetId) : null;
      setActivatedToast(
        isAr
          ? `تم فتح ${spec?.name.ar || 'الباقات'} على حسابك (${currentEstablishment.code}) مباشرة دون إعادة تسجيل.`
          : `${spec?.name.en || 'Modules'} unlocked automatically on ${currentEstablishment.code}.`
      );
      setTimeout(() => setActivatedToast(null), 3500);
      if (spec) {
        setActiveView(spec.primaryTargetView);
      } else {
        setActiveView('dashboard');
      }
    } else {
      onStartRegister(pkgIds);
    }
  };

  const cardBaseStyle: React.CSSProperties = {
    backgroundColor: colors.cardHex,
    borderColor: colors.borderHex,
    borderRadius: `${landingCmsConfig.cardRadiusPx}px`,
  };

  const getLocalizedCopy = () => {
    if (language === 'ar') {
      return {
        kicker: pageContent.kickerAr,
        headline: pageContent.headlineAr,
        subtitle: pageContent.subtitleAr,
        cta: pageContent.ctaLabelAr,
      };
    }
    if (language === 'en') {
      return {
        kicker: pageContent.kickerEn,
        headline: pageContent.headlineEn,
        subtitle: pageContent.subtitleEn,
        cta: pageContent.ctaLabelEn,
      };
    }
    // For fr, nl, tr use translated package catalog copy when on a package page, else EN CMS copy
    if (activePkgSpec) {
      return {
        kicker: `TYGOS · ${activePkgSpec.name[language]}`,
        headline: activePkgSpec.tagline[language],
        subtitle: activePkgSpec.summary[language],
        cta: activePkgSpec.name[language],
      };
    }
    return {
      kicker: pageContent.kickerEn,
      headline: pageContent.headlineEn,
      subtitle: pageContent.subtitleEn,
      cta: pageContent.ctaLabelEn,
    };
  };

  const copy = getLocalizedCopy();

  return (
    <div
      dir={dir}
      style={{
        backgroundColor: colors.bgHex,
        color: colors.textHex,
        fontFamily: bodyFont,
        fontWeight: typo.bodyWeight,
        fontSize: `${typo.bodyScale}%`,
      }}
      className="min-h-screen w-full max-w-full overflow-x-clip transition-colors"
    >
      {/* Top Sticky Navigation Bar */}
      <header
        style={{
          backgroundColor: colors.cardHex,
          borderColor: colors.borderHex,
        }}
        className="sticky top-0 z-40 border-b backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveLandingPage('hub')}
              className="shrink-0 cursor-pointer"
            >
              <TygosLogo variant="compact" />
            </button>

            {isDedicatedPackage && (
              <button
                type="button"
                onClick={() => setActiveLandingPage('hub')}
                style={{
                  borderColor: colors.borderHex,
                  color: colors.headingHex,
                  backgroundColor: colors.bgHex,
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer hover:opacity-90"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{isAr ? 'كل الباقات' : 'All Packages'}</span>
              </button>
            )}
          </div>

          {/* Zone 3: Language Globe + Theme + Workspace/Login */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <LanguageSelector variant="header" />
            <ThemeSwitcher />

            {currentUser ? (
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                style={{ backgroundColor: colors.headingHex, color: colors.cardHex }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? 'مساحة العمل' : 'Workspace'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                style={{ backgroundColor: colors.accentHex, color: '#FFFDF8' }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap shadow-xs"
              >
                <span>{isAr ? 'دخول' : 'Log In'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-navigation bar: Hub + 7 Package Switcher Chips (wraps cleanly without overflowing) */}
        <div
          style={{ borderColor: colors.borderHex, backgroundColor: colors.bgHex }}
          className="border-t"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveLandingPage('hub')}
              style={
                currentPageKey === 'hub'
                  ? { backgroundColor: colors.headingHex, color: colors.cardHex }
                  : { backgroundColor: colors.cardHex, color: colors.headingHex, borderColor: colors.borderHex }
              }
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAr ? 'الرئيسية · المنظومة' : 'Main Hub'}
            </button>

            {visiblePackages.map((pkg) => {
              const isSelected = currentPageKey === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setActiveLandingPage(pkg.id)}
                  style={
                    isSelected
                      ? { backgroundColor: colors.accentHex, color: '#FFFDF8', borderColor: colors.accentHex }
                      : { backgroundColor: colors.cardHex, color: colors.headingHex, borderColor: colors.borderHex }
                  }
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  {pkg.name[language]}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {activatedToast && (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{activatedToast}</span>
          </div>
        </div>
      )}

      {/* HERO SECTION (Supports translucent background image overlay + Showcased Image/Video) */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: colors.borderHex }}>
        {pageContent.heroBgImageUrl && (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center pointer-events-none"
              style={{
                backgroundImage: `url("${pageContent.heroBgImageUrl}")`,
                opacity: pageContent.heroBgOpacity,
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDark
                  ? 'linear-gradient(135deg, rgba(7,26,61,0.82), rgba(7,26,61,0.68))'
                  : 'linear-gradient(135deg, rgba(246,239,227,0.84), rgba(246,239,227,0.68))',
              }}
            />
          </>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{
                  backgroundColor: colors.cardHex,
                  borderColor: colors.borderHex,
                  color: colors.accentHex,
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-black"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.kicker}</span>
              </span>

              {isDedicatedPackage && (
                <button
                  type="button"
                  onClick={() => copyShareUrl(currentPageKey)}
                  style={{
                    backgroundColor: colors.cardHex,
                    borderColor: colors.borderHex,
                    color: colors.headingHex,
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                >
                  {copiedKey === currentPageKey ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedKey === currentPageKey
                      ? isAr
                        ? 'تم نسخ رابط الباقة'
                        : 'Link Copied'
                      : isAr
                      ? 'نسخ رابط الصفحة'
                      : 'Share Page URL'}
                  </span>
                </button>
              )}
            </div>

            <h1
              style={{
                color: colors.headingHex,
                fontFamily: headingFont,
                fontWeight: typo.headingWeight,
                fontSize: `calc(clamp(1.65rem, 3.6vw, 2.85rem) * ${typo.headingScale / 100})`,
              }}
              className="leading-tight tracking-tight"
            >
              {copy.headline}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed max-w-2xl opacity-90">
              {copy.subtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleSubscribeOrActivate(
                    isDedicatedPackage ? [currentPageKey as TygosPackageId] : ['sofra_qr', 'pos_service']
                  )
                }
                style={{
                  backgroundColor: colors.accentHex,
                  color: '#FFFDF8',
                }}
                className="px-5 py-3 rounded-xl font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg cursor-pointer hover:opacity-95 transition-opacity"
              >
                <span>
                  {currentUser && activePkgSpec
                    ? isAr
                      ? `فتح / تفعيل ${activePkgSpec.name.ar} في حسابي`
                      : `Open ${activePkgSpec.name.en} in My Account`
                    : copy.cta}
                </span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
              </button>

              {isDedicatedPackage ? (
                <button
                  type="button"
                  onClick={() => setActiveLandingPage('hub')}
                  style={{
                    backgroundColor: colors.cardHex,
                    color: colors.headingHex,
                    borderColor: colors.borderHex,
                  }}
                  className="px-4 py-3 rounded-xl border font-bold text-xs sm:text-sm cursor-pointer"
                >
                  {isAr ? 'استعراض باقي الباقات السبع' : 'Browse All 7 Modules'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('landing-section-packages')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  style={{
                    backgroundColor: colors.cardHex,
                    color: colors.headingHex,
                    borderColor: colors.borderHex,
                  }}
                  className="px-4 py-3 rounded-xl border font-bold text-xs sm:text-sm cursor-pointer"
                >
                  {isAr ? 'استكشاف الباقات السبع' : 'Explore 7 Modules'}
                </button>
              )}
            </div>

            {isDedicatedPackage && activePkgSpec && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3">
                {activePkgSpec.highlights[language].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: colors.cardHex,
                      borderColor: colors.borderHex,
                    }}
                    className="p-3 rounded-xl border flex items-start gap-2 text-xs"
                  >
                    <CheckCircle2
                      style={{ color: colors.accentHex }}
                      className="w-4 h-4 shrink-0 mt-0.5"
                    />
                    <span className="font-semibold leading-snug">{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-3">
            {isDedicatedPackage && activePkgSpec && (
              <PackageThumbnail
                pkgId={activePkgSpec.id}
                accentHex={colors.accentHex}
                headingHex={colors.headingHex}
              />
            )}

            <SmartMediaFrame
              url={pageContent.showcaseMediaUrl}
              alt={copy.headline}
              radiusPx={landingCmsConfig.cardRadiusPx}
              borderColor={colors.borderHex}
              cardBgColor={colors.cardHex}
              aspectClass={isDedicatedPackage ? 'aspect-[16/8]' : 'aspect-[16/10]'}
            />
          </div>
        </div>
      </section>

      {/* DEDICATED PACKAGE LINKED MODULES STRIP */}
      {isDedicatedPackage && activePkgSpec && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8">
          <div style={cardBaseStyle} className="border p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  style={{ color: colors.headingHex, fontFamily: headingFont }}
                  className="text-base sm:text-lg font-black"
                >
                  {isAr
                    ? `تكامل باقة ${activePkgSpec.name.ar} مع باقي المنظومة`
                    : `${activePkgSpec.name.en} · Connected Modules`}
                </h2>
                <p className="text-xs opacity-80">
                  {activePkgSpec.monthlyFromLabel[language]}
                </p>
              </div>
              <span
                style={{ color: colors.accentHex }}
                className="text-xs font-mono font-bold"
                dir="ltr"
              >
                #/landing/{activePkgSpec.slug}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activePkgSpec.connectedToIds.map((relId) => {
                const relPkg = getPackageSpec(relId);
                return (
                  <button
                    key={relId}
                    type="button"
                    onClick={() => setActiveLandingPage(relId)}
                    style={{
                      backgroundColor: colors.bgHex,
                      borderColor: colors.borderHex,
                    }}
                    className="p-3.5 rounded-xl border text-start hover:opacity-95 cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div style={{ color: colors.headingHex }} className="text-xs font-black truncate">
                        {relPkg.name[language]}
                      </div>
                      <div className="text-[11px] opacity-80 truncate">
                        {relPkg.tagline[language]}
                      </div>
                    </div>
                    <ExternalLink style={{ color: colors.accentHex }} className="w-4 h-4 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* DYNAMIC ORDERED LANDING SECTIONS FROM SUPER ADMIN CMS */}
      {landingCmsConfig.sections
        .filter((sec) => sec.visible)
        .map((section) => {
          return (
            <section
              key={section.id}
              id={`landing-section-${section.id}`}
              className="relative overflow-hidden py-8 sm:py-12 border-b"
              style={{ borderColor: colors.borderHex }}
            >
              {section.backgroundImageUrl && (
                <>
                  <div
                    className="absolute inset-0 bg-cover bg-center pointer-events-none"
                    style={{
                      backgroundImage: `url("${section.backgroundImageUrl}")`,
                      opacity: section.backgroundOpacity,
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: isDark
                        ? 'rgba(7,26,61,0.75)'
                        : 'rgba(246,239,227,0.78)',
                    }}
                  />
                </>
              )}

              <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 space-y-6">
                <div className="max-w-2xl space-y-1.5">
                  <h2
                    style={{
                      color: colors.headingHex,
                      fontFamily: headingFont,
                      fontWeight: typo.headingWeight,
                    }}
                    className="text-xl sm:text-2xl font-black"
                  >
                    {isAr ? section.labelAr : section.labelEn}
                  </h2>
                  <p className="text-xs sm:text-sm opacity-85">
                    {isAr ? section.subtitleAr : section.subtitleEn}
                  </p>
                </div>

                {/* SECTION: 7 MODULAR PACKAGES */}
                {section.id === 'packages' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {visiblePackages.map((pkg, idx) => {
                      const isBentoWide =
                        (landingCmsConfig.layoutEngine === 'magic-bento' ||
                          landingCmsConfig.layoutEngine === 'tygos-signature') &&
                        idx === 5; // ERP Full spans 2 cols cleanly on lg
                      const isActiveInTenant = activeTenantRow?.packages[pkg.id];
                      return (
                        <div
                          key={pkg.id}
                          style={cardBaseStyle}
                          className={`border p-4 flex flex-col justify-between gap-4 transition-transform ${
                            landingCmsConfig.tilt3D ? 'hover:-translate-y-1 shadow-md' : 'shadow-xs'
                          } ${landingCmsConfig.shineEffect ? 'hover:ring-2 hover:ring-[#FF7A00]/40' : ''} ${
                            isBentoWide ? 'lg:col-span-2' : ''
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                style={{
                                  backgroundColor: colors.bgHex,
                                  color: colors.headingHex,
                                  borderColor: colors.borderHex,
                                }}
                                className="px-2 py-0.5 rounded-lg border text-[10px] font-black"
                              >
                                {isAr ? `الباقة ${pkg.order}` : `Package ${pkg.order}`}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {isActiveInTenant && (
                                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
                                    {isAr ? 'مفعّلة' : 'Active'}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => copyShareUrl(pkg.id)}
                                  title={isAr ? 'نسخ رابط الباقة' : 'Copy Package URL'}
                                  style={{
                                    backgroundColor: colors.bgHex,
                                    borderColor: colors.borderHex,
                                    color: colors.headingHex,
                                  }}
                                  className="p-1.5 rounded-lg border cursor-pointer"
                                >
                                  {copiedKey === pkg.id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <PackageThumbnail
                              pkgId={pkg.id}
                              accentHex={colors.accentHex}
                              headingHex={colors.headingHex}
                              compact
                            />

                            <div>
                              <h3
                                style={{ color: colors.headingHex, fontFamily: headingFont }}
                                className="text-base sm:text-lg font-black"
                              >
                                {pkg.name[language]}
                              </h3>
                              <p
                                style={{ color: colors.accentHex }}
                                className="text-xs font-bold mt-0.5"
                              >
                                {pkg.tagline[language]}
                              </p>
                              <p className="text-xs opacity-85 mt-1.5 leading-relaxed">
                                {pkg.summary[language]}
                              </p>
                            </div>

                            <ul className="space-y-1 text-[11px]">
                              {pkg.highlights[language].slice(0, 3).map((hl, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2
                                    style={{ color: colors.accentHex }}
                                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                  />
                                  <span>{hl}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-3 border-t flex flex-wrap items-center gap-2" style={{ borderColor: colors.borderHex }}>
                            <button
                              type="button"
                              onClick={() => setActiveLandingPage(pkg.id)}
                              style={{
                                backgroundColor: colors.bgHex,
                                color: colors.headingHex,
                                borderColor: colors.borderHex,
                              }}
                              className="flex-1 py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              {isAr ? 'صفحة الباقة' : 'View Page'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSubscribeOrActivate([pkg.id])}
                              style={{
                                backgroundColor: colors.accentHex,
                                color: '#FFFDF8',
                              }}
                              className="flex-1 py-2 px-3 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap"
                            >
                              {currentUser
                                ? isAr
                                  ? 'فتح في حسابي'
                                  : 'Open Module'
                                : isAr
                                ? 'اشترك الآن'
                                : 'Start Now'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* SECTION: INTERCONNECTION & MATH EQUATIONS */}
                {section.id === 'interconnection' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[
                      {
                        step: '01',
                        titleAr: 'الطلب من سفرة QR أو الكاشير',
                        titleEn: 'Sofra QR or POS Order',
                        eqAr: 'صافي الطلب + 14% ضريبة = الإجمالي المستحق',
                        eqEn: 'Subtotal + 14% VAT = Total Due',
                        icon: <Layers className="w-5 h-5" />,
                      },
                      {
                        step: '02',
                        titleAr: 'المطبخ KDS وخصم المخزون',
                        titleEn: 'KDS Prep & Stock Depletion',
                        eqAr: 'عدد الوجبات × مكونات الوصفة = الخصم التلقائي',
                        eqEn: 'Qty × Recipe BOM = Auto Stock Deduction',
                        icon: <Calculator className="w-5 h-5" />,
                      },
                      {
                        step: '03',
                        titleAr: 'الحسابات والضرائب (حساباتي)',
                        titleEn: 'Hisabati Finance & Tax',
                        eqAr: 'صافي الضريبة = ضريبة المخرجات − ضريبة المدخلات',
                        eqEn: 'Net VAT = Output VAT − Input VAT',
                        icon: <CheckCircle2 className="w-5 h-5" />,
                      },
                      {
                        step: '04',
                        titleAr: 'الربحية وتكلفة الطبق (أونرز)',
                        titleEn: 'Recipe Margin & Owners BI',
                        eqAr: 'هامش الربح الفعلي = سعر البيع − التكلفة الشاملة',
                        eqEn: 'Gross Margin = Selling Price − True Cost',
                        icon: <Sparkles className="w-5 h-5" />,
                      },
                    ].map((card) => (
                      <div key={card.step} style={cardBaseStyle} className="border p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span style={{ color: colors.accentHex }} className="font-mono text-xs font-black">
                            #{card.step}
                          </span>
                          <span style={{ color: colors.headingHex }}>{card.icon}</span>
                        </div>
                        <h3 style={{ color: colors.headingHex }} className="text-sm font-black">
                          {isAr ? card.titleAr : card.titleEn}
                        </h3>
                        <div
                          style={{
                            backgroundColor: colors.bgHex,
                            borderColor: colors.borderHex,
                          }}
                          className="p-2 rounded-lg border text-[11px] font-bold"
                        >
                          {isAr ? card.eqAr : card.eqEn}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* SECTION: SINGLE ACCOUNT UNIFIED REGISTRATION */}
                {section.id === 'single_account' && (
                  <div
                    style={cardBaseStyle}
                    className="border p-5 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="inline-flex items-center gap-1.5 text-xs font-black" style={{ color: colors.accentHex }}>
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>{isAr ? 'حساب واحد للمنشأة · توسع تلقائي' : 'One Venue Account · Auto-Expand'}</span>
                      </div>
                      <h3
                        style={{ color: colors.headingHex, fontFamily: headingFont }}
                        className="text-lg sm:text-xl font-black"
                      >
                        {isAr
                          ? 'ابدأ بباقة واحدة فقط — وأضف باقي الباقات وقتما تشاء دون تسجيل حساب جديد'
                          : 'Start with any package — expand to the entire suite automatically from your existing code'}
                      </h3>
                      <p className="text-xs sm:text-sm opacity-85 leading-relaxed">
                        {isAr
                          ? 'سواء سجلت من صفحة سفرة QR أو الكاشير أو الحسابات، يتم ربط منشأتك بكود واحد موحد. وعند تفعيل أي باقة جديدة، تظهر شاشاتها وتتشابك أرقامها تلقائياً.'
                          : 'Whether you onboard from Sofra QR, POS, or Finance, your establishment gets a single master code that unlocks new modules automatically.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartRegister(isDedicatedPackage ? [currentPageKey as TygosPackageId] : ['sofra_qr'])}
                      style={{ backgroundColor: colors.accentHex, color: '#FFFDF8' }}
                      className="px-5 py-3 rounded-xl font-black text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 cursor-pointer shadow-md"
                    >
                      <span>{isAr ? 'سجّل منشأتك الآن مجاناً' : 'Register One Unified Account'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                )}
              </div>
            </section>
          );
        })}

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-3 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-80">
        <div className="flex items-center gap-2">
          <img
            src="/assets/aistudio/Tygos_icon_9e90f87f.png"
            alt="TYGOS"
            className="w-6 h-6 object-contain"
          />
          <span style={{ color: colors.headingHex }} className="font-black">
            TYGOS Hospitality Ecosystem
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {TYGOS_PACKAGES_CATALOG.map((pkg) => (
            <button
              key={pkg.id}
              type="button"
              onClick={() => setActiveLandingPage(pkg.id)}
              className="hover:underline cursor-pointer"
            >
              {pkg.name[language]}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
};
