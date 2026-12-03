/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Palette,
  Type,
  Layers,
  Image as ImageIcon,
  Eye,
  EyeOff,
  RotateCcw,
  ExternalLink,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Upload,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { TYGOS_PACKAGES_CATALOG } from '../../data/tygosPackages.ts';
import {
  ARABIC_FONT_OPTIONS,
  ENGLISH_FONT_OPTIONS,
  LANDING_SKINS_CATALOG,
} from '../../data/landingSkins.ts';
import { LandingColorSet, LandingPageKey } from '../../domain/types.ts';
import { SmartMediaFrame } from '../landing/SmartMediaFrame.tsx';

type StudioSubTab = 'content' | 'skins_typography' | 'sections' | 'colors';

// Relative luminance & WCAG contrast helper
function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function calcContrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 0;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export const LandingStudioTab: React.FC = () => {
  const { openLandingPage } = useAuth();
  const {
    landingCmsConfig,
    updateLandingCmsConfig,
    updateLandingPageOverride,
    updateLandingSection,
    reorderLandingSections,
    applyLandingSkinPreset,
    resetLandingCmsConfig,
  } = useBusiness();
  const { language, dir } = useI18n();
  const isAr = language === 'ar';

  const [subTab, setSubTab] = useState<StudioSubTab>('content');
  const [selectedPageKey, setSelectedPageKey] = useState<LandingPageKey>('hub');
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState(false);

  const pageKeys: Array<{ key: LandingPageKey; labelAr: string; labelEn: string }> = [
    { key: 'hub', labelAr: 'الرئيسية · المنظومة', labelEn: 'Main Hub' },
    ...TYGOS_PACKAGES_CATALOG.map((pkg) => ({
      key: pkg.id as LandingPageKey,
      labelAr: pkg.name.ar,
      labelEn: pkg.name.en,
    })),
  ];

  const activePageOverride =
    landingCmsConfig.pages[selectedPageKey] || landingCmsConfig.pages.hub;

  const handleImageFileUpload = (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMoveSection = (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= landingCmsConfig.sections.length) return;
    const ids = landingCmsConfig.sections.map((s) => s.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(targetIdx, 0, moved);
    reorderLandingSections(ids);
  };

  const handleDropSection = (targetId: string) => {
    if (!draggedSectionId || draggedSectionId === targetId) {
      setDraggedSectionId(null);
      return;
    }
    const ids = landingCmsConfig.sections.map((s) => s.id);
    const fromIdx = ids.indexOf(draggedSectionId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, moved);
    reorderLandingSections(ids);
    setDraggedSectionId(null);
  };

  const handleColorChange = (
    mode: 'lightColors' | 'darkColors',
    field: keyof LandingColorSet,
    value: string
  ) => {
    updateLandingCmsConfig({
      useCustomColors: true,
      [mode]: {
        ...landingCmsConfig[mode],
        [field]: value,
      },
    });
  };

  const handleReset = () => {
    resetLandingCmsConfig();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 2500);
  };

  const lightHeadingContrast = calcContrastRatio(
    landingCmsConfig.lightColors.headingHex,
    landingCmsConfig.lightColors.bgHex
  );
  const darkHeadingContrast = calcContrastRatio(
    landingCmsConfig.darkColors.headingHex,
    landingCmsConfig.darkColors.bgHex
  );

  return (
    <div className="space-y-5" dir={dir}>
      {/* Studio Top Bar */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
            {isAr
              ? 'استوديو إدارة صفحات الهبوط والباقات السبع'
              : 'Landing Hub & 7-Package Visual CMS Studio'}
          </h2>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
            {isAr
              ? 'تحكم كامل في النصوص، الوسائط والصور والفيديو، السكينز الـ 12، الخطوط العربية والإنجليزية، ترتيب الأقسام، وألوان النهار والليل.'
              : 'Full control over page copy, image/video showcases, 12 skins, AR/EN typography, section ordering, and Day/Night palettes.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl text-xs font-bold border border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'استعادة الألوان الرسمية' : 'Restore Official Colors'}</span>
          </button>

          <button
            type="button"
            onClick={() => openLandingPage(selectedPageKey)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{isAr ? 'معاينة حية للصفحة' : 'Live Page Preview'}</span>
          </button>
        </div>
      </div>

      {resetNotice && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {isAr
              ? 'تمت استعادة الهوية البصرية الرسمية والأقسام والخطوط الافتراضية لـ تايجوس بنجاح.'
              : 'Restored official TYGOS visual identity, sections, and typography defaults.'}
          </span>
        </div>
      )}

      {/* Sub-Editor Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            {
              id: 'content',
              icon: ImageIcon,
              ar: 'النصوص والصور والفيديو',
              en: 'Copy & Media',
            },
            {
              id: 'skins_typography',
              icon: Sparkles,
              ar: 'السكينز الـ 12 والخطوط',
              en: '12 Skins & Fonts',
            },
            {
              id: 'sections',
              icon: Layers,
              ar: 'ترتيب الأقسام والخلفيات',
              en: 'Sections & Overlays',
            },
            {
              id: 'colors',
              icon: Palette,
              ar: 'ألوان النهار والليل والتباين',
              en: 'Day/Night Palette',
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                  : 'bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{isAr ? tab.ar : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* 1. COPY & MEDIA EDITOR */}
      {subTab === 'content' && (
        <div className="space-y-4">
          {/* Page selector strip */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
            {pageKeys.map((item) => {
              const selected = selectedPageKey === item.key;
              const pageVisible = landingCmsConfig.pages[item.key]?.visible !== false;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedPageKey(item.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#FF7A00] text-[#FFFDF8]'
                      : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
                  }`}
                >
                  {!pageVisible && <EyeOff className="w-3 h-3 opacity-75" />}
                  <span>{isAr ? item.labelAr : item.labelEn}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Content Form */}
            <div className="lg:col-span-7 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
                <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'محتوى الصفحة والروابط والوسائط' : 'Page Copy & Media Settings'}
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    updateLandingPageOverride(selectedPageKey, {
                      visible: !activePageOverride.visible,
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
                    activePageOverride.visible
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {activePageOverride.visible ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isAr ? 'ظاهرة للزوار' : 'Visible'}</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مخفية' : 'Hidden'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'السطر التعريفي الصغير (عربي)' : 'Kicker (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={activePageOverride.kickerAr}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { kickerAr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'السطر التعريفي الصغير (إنجليزي)' : 'Kicker (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activePageOverride.kickerEn}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { kickerEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'العنوان الرئيسي (عربي)' : 'Headline (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={activePageOverride.headlineAr}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { headlineAr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'العنوان الرئيسي (إنجليزي)' : 'Headline (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activePageOverride.headlineEn}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { headlineEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'الوصف (عربي)' : 'Subtitle (Arabic)'}
                  </label>
                  <textarea
                    rows={3}
                    value={activePageOverride.subtitleAr}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { subtitleAr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'الوصف (إنجليزي)' : 'Subtitle (English)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={activePageOverride.subtitleEn}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { subtitleEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'نص زر الاشتراك CTA (عربي)' : 'CTA Button Label (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={activePageOverride.ctaLabelAr}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { ctaLabelAr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {isAr ? 'نص زر الاشتراك CTA (إنجليزي)' : 'CTA Button Label (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activePageOverride.ctaLabelEn}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, { ctaLabelEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                  />
                </div>
              </div>

              {/* Showcase Media URL (Image / YouTube / TikTok / Facebook / MP4) */}
              <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2.5">
                <label className="block font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr
                    ? 'رابط العرض التوضيحي (صورة أو فيديو YouTube / Shorts / TikTok / Facebook / MP4)'
                    : 'Showcase Media URL (Image or YouTube / Shorts / TikTok / Facebook / MP4)'}
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={activePageOverride.showcaseMediaUrl}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, {
                        showcaseMediaUrl: e.target.value,
                      })
                    }
                    placeholder="https://... or /assets/..."
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-mono text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'رفع صورة' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                          updateLandingPageOverride(selectedPageKey, {
                            showcaseMediaUrl: dataUrl,
                          })
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Translucent Hero Background Image + Opacity */}
              <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-2.5">
                <label className="block font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr
                    ? 'خلفية الهيرو الشفافة (صورة خلف النص مع التحكم بدرجة الشفافية)'
                    : 'Translucent Hero Background Image & Opacity'}
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={activePageOverride.heroBgImageUrl}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, {
                        heroBgImageUrl: e.target.value,
                      })
                    }
                    placeholder="https://... (optional hero backdrop)"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-mono text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'رفع خلفية' : 'Upload Backdrop'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                          updateLandingPageOverride(selectedPageKey, {
                            heroBgImageUrl: dataUrl,
                          })
                        )
                      }
                    />
                  </label>
                  {activePageOverride.heroBgImageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        updateLandingPageOverride(selectedPageKey, { heroBgImageUrl: '' })
                      }
                      className="px-2.5 py-2 rounded-xl bg-rose-500/15 text-rose-600 font-bold cursor-pointer"
                    >
                      {isAr ? 'مسح' : 'Clear'}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <span className="text-[11px] font-bold text-[#6B665E] dark:text-[#8A9AB8] whitespace-nowrap">
                    {isAr ? 'شفافية الخلفية:' : 'Backdrop Opacity:'}{' '}
                    {Math.round(activePageOverride.heroBgOpacity * 100)}%
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.05}
                    value={activePageOverride.heroBgOpacity}
                    onChange={(e) =>
                      updateLandingPageOverride(selectedPageKey, {
                        heroBgOpacity: parseFloat(e.target.value),
                      })
                    }
                    className="flex-1 accent-[#FF7A00]"
                  />
                </div>
              </div>
            </div>

            {/* Live Media Preview Card */}
            <div className="lg:col-span-5 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'معاينة فورية للوسائط' : 'Live Media Preview'}
                </span>
                <span className="text-[11px] font-mono text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                  {selectedPageKey === 'hub' ? '#/landing' : `#/landing/${selectedPageKey}`}
                </span>
              </div>
              <SmartMediaFrame
                url={activePageOverride.showcaseMediaUrl}
                alt={isAr ? activePageOverride.headlineAr : activePageOverride.headlineEn}
                radiusPx={landingCmsConfig.cardRadiusPx}
                borderColor="#E4D8C5"
                cardBgColor="#F6EFE3"
              />
              <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-xs space-y-1">
                <p className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? activePageOverride.headlineAr : activePageOverride.headlineEn}
                </p>
                <p className="text-[#6B665E] dark:text-[#8A9AB8] line-clamp-2">
                  {isAr ? activePageOverride.subtitleAr : activePageOverride.subtitleEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. 12 SKINS, 3D DEPTH & BILINGUAL TYPOGRAPHY */}
      {subTab === 'skins_typography' && (
        <div className="space-y-6">
          {/* 12 Skin Presets */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr
                    ? 'قوالب الهوية الـ 12 الجاهزة لصفحات الهبوط'
                    : '12 Pre-Designed Visual Skins'}
                </h3>
                <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
                  {isAr
                    ? 'اختر القالب لتحديث الألوان والخطوط والعمق ثلاثي الأبعاد فوراً.'
                    : 'Select any skin to immediately switch palette, typography, and depth.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {LANDING_SKINS_CATALOG.map((skin) => {
                const isSelected = landingCmsConfig.activeSkinId === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() => applyLandingSkinPreset(skin.id)}
                    className={`p-3.5 rounded-2xl border text-start cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12] ring-2 ring-[#FF7A00]/30'
                        : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] hover:border-[#0A2A6B]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {isAr ? skin.nameAr : skin.nameEn}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          style={{ backgroundColor: skin.lightColors.bgHex }}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                        />
                        <span
                          style={{ backgroundColor: skin.lightColors.headingHex }}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                        />
                        <span
                          style={{ backgroundColor: skin.lightColors.accentHex }}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] leading-relaxed">
                      {isAr ? skin.summaryAr : skin.summaryEn}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* 3D Tilt, Shine Effect, Corner Radius */}
            <div className="pt-3 border-t border-[#E4D8C5] dark:border-[#203B70] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] cursor-pointer">
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'عمق بطاقات 3D عند التمرير' : '3D Card Depth Tilt'}
                </span>
                <input
                  type="checkbox"
                  checked={landingCmsConfig.tilt3D}
                  onChange={(e) => updateLandingCmsConfig({ tilt3D: e.target.checked })}
                  className="w-4 h-4 accent-[#FF7A00]"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] cursor-pointer">
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'تأثير اللمعان الضوئي' : 'Card Light Shine'}
                </span>
                <input
                  type="checkbox"
                  checked={landingCmsConfig.shineEffect}
                  onChange={(e) => updateLandingCmsConfig({ shineEffect: e.target.checked })}
                  className="w-4 h-4 accent-[#FF7A00]"
                />
              </label>

              <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex items-center gap-3">
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] whitespace-nowrap">
                  {isAr ? 'استدارة الحواف:' : 'Corner Radius:'} {landingCmsConfig.cardRadiusPx}px
                </span>
                <input
                  type="range"
                  min={0}
                  max={28}
                  step={2}
                  value={landingCmsConfig.cardRadiusPx}
                  onChange={(e) =>
                    updateLandingCmsConfig({ cardRadiusPx: parseInt(e.target.value, 10) })
                  }
                  className="flex-1 accent-[#FF7A00]"
                />
              </div>
            </div>
          </div>

          {/* Bilingual Typography Controls */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <Type className="w-4 h-4 text-[#FF7A00]" />
              <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr
                  ? 'التحكم في الخطوط العربية والإنجليزية والأحجام والأوزان'
                  : 'Arabic & English Typography Settings'}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'خط العناوين العربي' : 'Arabic Heading Font'}
                </label>
                <select
                  value={landingCmsConfig.typography.arHeadingFont}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        arHeadingFont: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  {ARABIC_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {isAr ? f.labelAr : f.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'خط النصوص العربي' : 'Arabic Body Font'}
                </label>
                <select
                  value={landingCmsConfig.typography.arBodyFont}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        arBodyFont: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  {ARABIC_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {isAr ? f.labelAr : f.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'خط العناوين الإنجليزي' : 'English Heading Font'}
                </label>
                <select
                  value={landingCmsConfig.typography.enHeadingFont}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        enHeadingFont: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  {ENGLISH_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {isAr ? f.labelAr : f.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'خط النصوص الإنجليزي' : 'English Body Font'}
                </label>
                <select
                  value={landingCmsConfig.typography.enBodyFont}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        enBodyFont: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  {ENGLISH_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {isAr ? f.labelAr : f.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'وزن العناوين' : 'Heading Weight'}
                </label>
                <select
                  value={landingCmsConfig.typography.headingWeight}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        headingWeight: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  {[600, 700, 800, 900].map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'وزن النصوص' : 'Body Weight'}
                </label>
                <select
                  value={landingCmsConfig.typography.bodyWeight}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        bodyWeight: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  {[400, 500, 600, 700].map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
                <div className="flex justify-between font-bold mb-1">
                  <span>{isAr ? 'مقياس العنوان' : 'Heading Scale'}</span>
                  <span>{landingCmsConfig.typography.headingScale}%</span>
                </div>
                <input
                  type="range"
                  min={85}
                  max={130}
                  step={5}
                  value={landingCmsConfig.typography.headingScale}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        headingScale: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full accent-[#FF7A00]"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
                <div className="flex justify-between font-bold mb-1">
                  <span>{isAr ? 'مقياس النص' : 'Body Scale'}</span>
                  <span>{landingCmsConfig.typography.bodyScale}%</span>
                </div>
                <input
                  type="range"
                  min={88}
                  max={118}
                  step={2}
                  value={landingCmsConfig.typography.bodyScale}
                  onChange={(e) =>
                    updateLandingCmsConfig({
                      typography: {
                        ...landingCmsConfig.typography,
                        bodyScale: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full accent-[#FF7A00]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SECTIONS DRAG & DROP + OVERLAY MANAGER */}
      {subTab === 'sections' && (
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr
                ? 'ترتيب أقسام صفحة الهبوط بالسحب والإفلات والتحكم بالخلفيات'
                : 'Drag & Drop Landing Sections & Background Overlays'}
            </h3>
            <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
              {isAr
                ? 'اسحب البطاقات لإعادة ترتيب الأقسام أو استخدم أسهم الأعلى والأسفل، وحدد صورة خلفية شفافة لكل قسم.'
                : 'Drag cards (or use move arrows) to reorder sections, toggle visibility, and set translucent backgrounds.'}
            </p>
          </div>

          <div className="space-y-3">
            {landingCmsConfig.sections.map((sec, idx) => (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setDraggedSectionId(sec.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropSection(sec.id)}
                className={`p-4 rounded-2xl border bg-[#F6EFE3] dark:bg-[#071A3D] space-y-3 transition-all ${
                  draggedSectionId === sec.id
                    ? 'border-[#FF7A00] opacity-70'
                    : 'border-[#E4D8C5] dark:border-[#203B70]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-[#6B665E] cursor-grab shrink-0" />
                    <span className="font-black text-sm text-[#0A2A6B] dark:text-[#F6EFE3]">
                      #{idx + 1} · {isAr ? sec.labelAr : sec.labelEn}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveSection(idx, -1)}
                      className="p-1.5 rounded-lg border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === landingCmsConfig.sections.length - 1}
                      onClick={() => handleMoveSection(idx, 1)}
                      className="p-1.5 rounded-lg border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateLandingSection(sec.id, { visible: !sec.visible })}
                      className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                        sec.visible
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{sec.visible ? (isAr ? 'مفعّل' : 'Visible') : isAr ? 'مخفي' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? 'عنوان القسم (عربي)' : 'Section Title (Arabic)'}
                    </label>
                    <input
                      type="text"
                      value={sec.labelAr}
                      onChange={(e) => updateLandingSection(sec.id, { labelAr: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? 'عنوان القسم (إنجليزي)' : 'Section Title (English)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={sec.labelEn}
                      onChange={(e) => updateLandingSection(sec.id, { labelEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? 'شرح القسم (عربي)' : 'Section Subtitle (Arabic)'}
                    </label>
                    <input
                      type="text"
                      value={sec.subtitleAr}
                      onChange={(e) =>
                        updateLandingSection(sec.id, { subtitleAr: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? 'شرح القسم (إنجليزي)' : 'Section Subtitle (English)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={sec.subtitleEn}
                      onChange={(e) =>
                        updateLandingSection(sec.id, { subtitleEn: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70]"
                    />
                  </div>
                </div>

                {/* Section translucent image overlay */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    dir="ltr"
                    value={sec.backgroundImageUrl}
                    onChange={(e) =>
                      updateLandingSection(sec.id, { backgroundImageUrl: e.target.value })
                    }
                    placeholder={
                      isAr
                        ? 'رابط صورة خلفية شفافة للقسم (اختياري)'
                        : 'Optional translucent section background URL'
                    }
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-mono text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? 'رفع' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                          updateLandingSection(sec.id, { backgroundImageUrl: dataUrl })
                        )
                      }
                    />
                  </label>
                  <div className="flex items-center gap-2 min-w-[160px]">
                    <span className="text-[11px] font-bold">
                      {Math.round(sec.backgroundOpacity * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={0.85}
                      step={0.05}
                      value={sec.backgroundOpacity}
                      onChange={(e) =>
                        updateLandingSection(sec.id, {
                          backgroundOpacity: parseFloat(e.target.value),
                        })
                      }
                      className="w-28 accent-[#FF7A00]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DAY & NIGHT COLOR PICKERS + WCAG CONTRAST */}
      {subTab === 'colors' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          {(
            [
              {
                mode: 'lightColors' as const,
                titleAr: 'ألوان الوضع النهاري (Day Mode)',
                titleEn: 'Day Mode Palette',
                icon: Sun,
                contrast: lightHeadingContrast,
              },
              {
                mode: 'darkColors' as const,
                titleAr: 'ألوان الوضع الليلي (Night Mode)',
                titleEn: 'Night Mode Palette',
                icon: Moon,
                contrast: darkHeadingContrast,
              },
            ] as const
          ).map((panel) => {
            const Icon = panel.icon;
            const palette = landingCmsConfig[panel.mode];
            const contrastOk = panel.contrast >= 4.5;
            const fields: Array<{ key: keyof LandingColorSet; ar: string; en: string }> = [
              { key: 'bgHex', ar: 'الخلفية الرئيسية', en: 'Page Background' },
              { key: 'cardHex', ar: 'خلفية البطاقات', en: 'Card Surface' },
              { key: 'headingHex', ar: 'لون العناوين', en: 'Heading Color' },
              { key: 'textHex', ar: 'لون النصوص', en: 'Body Text' },
              { key: 'accentHex', ar: 'لون أزرار الـ CTA والتمييز', en: 'CTA & Accent' },
              { key: 'borderHex', ar: 'لون الحدود', en: 'Card Border' },
            ];

            return (
              <div
                key={panel.mode}
                className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#FF7A00]" />
                    <h3 className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? panel.titleAr : panel.titleEn}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                      contrastOk
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {contrastOk ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isAr ? 'تباين العنوان:' : 'Contrast:'} {panel.contrast.toFixed(1)}:1
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {fields.map((f) => (
                    <div
                      key={f.key}
                      className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-2"
                    >
                      <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {isAr ? f.ar : f.en}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="color"
                          value={palette[f.key]}
                          onChange={(e) => handleColorChange(panel.mode, f.key, e.target.value)}
                          className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={palette[f.key]}
                          onChange={(e) => handleColorChange(panel.mode, f.key, e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
