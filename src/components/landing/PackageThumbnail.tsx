/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  QrCode,
  MonitorSmartphone,
  Calculator,
  Landmark,
  Users,
  Layers,
  Sparkles,
  CheckCircle2,
  Bell,
} from 'lucide-react';
import { TygosPackageId } from '../../domain/types.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useTheme } from '../../theme/ThemeContext.tsx';

interface PackageThumbnailProps {
  pkgId: TygosPackageId;
  accentHex?: string;
  headingHex?: string;
  compact?: boolean;
}

export const PackageThumbnail: React.FC<PackageThumbnailProps> = ({
  pkgId,
  accentHex = '#FF7A00',
  headingHex,
  compact = false,
}) => {
  const { language } = useI18n();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const isAr = language === 'ar';

  const bgSurface = isDark ? '#0B1A3A' : '#F6EFE3';
  const cardSurface = isDark ? '#152B58' : '#FFFDF8';
  const titleColor = headingHex || (isDark ? '#F6EFE3' : '#0A2A6B');
  const mutedColor = isDark ? '#8A9AB8' : '#6B665E';
  const borderCol = isDark ? '#24417D' : '#E4D8C5';

  return (
    <div
      style={{ backgroundColor: bgSurface, borderColor: borderCol }}
      className={`w-full aspect-[16/9] rounded-xl border overflow-hidden relative select-none flex flex-col justify-between ${
        compact ? 'p-2.5' : 'p-3.5'
      }`}
    >
      {/* Subtle Top Mini Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            style={{ backgroundColor: accentHex }}
            className="w-2 h-2 rounded-full"
          />
          <span
            style={{ color: titleColor }}
            className="text-[10px] font-black tracking-wide truncate"
          >
            TYGOS · {pkgId.toUpperCase()}
          </span>
        </div>
        <span
          style={{
            backgroundColor: cardSurface,
            borderColor: borderCol,
            color: mutedColor,
          }}
          className="text-[9px] font-bold px-1.5 py-0.5 rounded border"
          dir="ltr"
        >
          Live Preview
        </span>
      </div>

      {/* Tailored Visual Thumbnail Content */}
      {pkgId === 'sofra_qr' && (
        <div className="grid grid-cols-12 gap-2 items-center my-auto py-1">
          <div
            style={{ backgroundColor: cardSurface, borderColor: borderCol }}
            className="col-span-5 rounded-lg border p-2 flex flex-col items-center justify-center text-center"
          >
            <QrCode style={{ color: titleColor }} className="w-7 h-7 mb-1" />
            <span style={{ color: accentHex }} className="text-[9px] font-black">
              {isAr ? '75 تصميماً' : '75 Themes'}
            </span>
          </div>
          <div className="col-span-7 space-y-1.5">
            <div
              style={{ backgroundColor: cardSurface, borderColor: borderCol }}
              className="rounded-lg border px-2 py-1 flex items-center justify-between text-[9px]"
            >
              <span style={{ color: titleColor }} className="font-bold truncate">
                {isAr ? 'طاولة T01 · منيو الضيف' : 'Table T01 · Guest Menu'}
              </span>
              <span style={{ color: accentHex }} className="font-black">QR</span>
            </div>
            <div className="flex gap-1">
              <span
                style={{ backgroundColor: accentHex }}
                className="flex-1 text-center py-1 rounded text-[8px] font-black text-white truncate px-1"
              >
                {isAr ? 'نداء الكابتن' : 'Call Captain'}
              </span>
              <span
                style={{ backgroundColor: '#00BFFF' }}
                className="px-1.5 py-1 rounded text-[8px] font-black text-[#071A3D]"
              >
                {isAr ? 'سنفور' : 'Sanfor'}
              </span>
            </div>
          </div>
        </div>
      )}

      {pkgId === 'pos_service' && (
        <div className="grid grid-cols-3 gap-1.5 my-auto py-1">
          <div
            style={{ backgroundColor: cardSurface, borderColor: borderCol }}
            className="rounded-lg border p-2 space-y-1"
          >
            <MonitorSmartphone style={{ color: accentHex }} className="w-4 h-4" />
            <div style={{ color: titleColor }} className="text-[9px] font-black truncate">POS</div>
            <div style={{ color: mutedColor }} className="text-[8px] truncate">
              {isAr ? 'صالة / تيك أواي' : 'Dine / Takeaway'}
            </div>
          </div>
          <div
            style={{ backgroundColor: cardSurface, borderColor: borderCol }}
            className="rounded-lg border p-2 space-y-1"
          >
            <Bell style={{ color: '#00BFFF' }} className="w-4 h-4" />
            <div style={{ color: titleColor }} className="text-[9px] font-black truncate">
              {isAr ? 'كابتن وهست' : 'Captain/Host'}
            </div>
            <div style={{ color: mutedColor }} className="text-[8px] truncate">
              {isAr ? 'طاولات حية' : 'Live Floor'}
            </div>
          </div>
          <div
            style={{ backgroundColor: cardSurface, borderColor: borderCol }}
            className="rounded-lg border p-2 space-y-1"
          >
            <CheckCircle2 style={{ color: '#10B981' }} className="w-4 h-4" />
            <div style={{ color: titleColor }} className="text-[9px] font-black truncate">KDS</div>
            <div style={{ color: mutedColor }} className="text-[8px] truncate">
              {isAr ? 'شاشات المطبخ' : 'Kitchen Screen'}
            </div>
          </div>
        </div>
      )}

      {pkgId === 'takalifi' && (
        <div
          style={{ backgroundColor: cardSurface, borderColor: borderCol }}
          className="rounded-lg border p-2.5 my-auto space-y-1.5"
        >
          <div className="flex items-center justify-between text-[9px]">
            <span style={{ color: titleColor }} className="font-black flex items-center gap-1">
              <Calculator style={{ color: accentHex }} className="w-3.5 h-3.5" />
              {isAr ? 'تكلفة الوصفة مقابل السعر' : 'Recipe True Cost vs Price'}
            </span>
            <span className="font-black text-emerald-500" dir="ltr">29.4%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden flex">
            <div style={{ width: '38%', backgroundColor: titleColor }} />
            <div style={{ width: '24%', backgroundColor: accentHex }} />
            <div style={{ width: '38%', backgroundColor: '#10B981' }} />
          </div>
          <div className="flex justify-between text-[8px]" style={{ color: mutedColor }}>
            <span>{isAr ? 'خامات + هدر' : 'Raw + Waste'}</span>
            <span>{isAr ? 'تغليف وعمالة' : 'Prep & Pkg'}</span>
            <span>{isAr ? 'صافي الهامش' : 'Margin'}</span>
          </div>
        </div>
      )}

      {pkgId === 'hisabati' && (
        <div
          style={{ backgroundColor: cardSurface, borderColor: borderCol }}
          className="rounded-lg border p-2.5 my-auto space-y-1.5"
        >
          <div className="flex items-center justify-between text-[9px]">
            <span style={{ color: titleColor }} className="font-black flex items-center gap-1">
              <Landmark style={{ color: accentHex }} className="w-3.5 h-3.5" />
              {isAr ? 'القيود الآلية وضريبة القيمة المضافة' : 'Auto Ledger & VAT'}
            </span>
            <span style={{ color: accentHex }} className="font-black" dir="ltr">14% VAT</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="p-1 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black">
              {isAr ? 'إيراد متوازن' : 'Revenue'}
            </div>
            <div className="p-1 rounded bg-[#FF7A00]/10 text-[#FF7A00] text-[8px] font-black">
              {isAr ? 'صافي الضريبة' : 'Net VAT'}
            </div>
            <div className="p-1 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 text-[8px] font-black">
              {isAr ? 'ميزان المراجعة' : 'Trial Bal.'}
            </div>
          </div>
        </div>
      )}

      {pkgId === 'hr_crm' && (
        <div className="grid grid-cols-2 gap-2 my-auto py-1">
          <div
            style={{ backgroundColor: cardSurface, borderColor: borderCol }}
            className="rounded-lg border p-2 space-y-1"
          >
            <Users style={{ color: accentHex }} className="w-4 h-4" />
            <div style={{ color: titleColor }} className="text-[9px] font-black">
              {isAr ? 'الشفتات والرواتب' : 'Shifts & Payroll'}
            </div>
            <div style={{ color: mutedColor }} className="text-[8px]">
              {isAr ? 'عمالة مباشرة وإدارية' : 'Direct & Indirect'}
            </div>
          </div>
          <div
            style={{ backgroundColor: cardSurface, borderColor: borderCol }}
            className="rounded-lg border p-2 space-y-1"
          >
            <Sparkles style={{ color: '#A855F7' }} className="w-4 h-4" />
            <div style={{ color: titleColor }} className="text-[9px] font-black">
              {isAr ? 'ولاء الضيوف CRM' : 'Guest Loyalty'}
            </div>
            <div style={{ color: mutedColor }} className="text-[8px]">
              {isAr ? 'نقاط وتفضيلات VIP' : 'VIP Points & Tiers'}
            </div>
          </div>
        </div>
      )}

      {pkgId === 'erp_full' && (
        <div
          style={{ backgroundColor: cardSurface, borderColor: borderCol }}
          className="rounded-lg border p-2.5 my-auto flex items-center justify-between gap-2"
        >
          <div className="space-y-1">
            <div style={{ color: titleColor }} className="text-[9px] font-black flex items-center gap-1">
              <Layers style={{ color: accentHex }} className="w-3.5 h-3.5" />
              {isAr ? 'ربط الفروع والمخازن والحسابات' : 'All Modules Synced'}
            </div>
            <div style={{ color: mutedColor }} className="text-[8px]">
              POS + QR + Cost + Stock + Tax + HR
            </div>
          </div>
          <span
            style={{ backgroundColor: accentHex }}
            className="px-2 py-1 rounded text-[9px] font-black text-white shrink-0"
          >
            100% Sync
          </span>
        </div>
      )}

      {pkgId === 'owners_ai' && (
        <div
          style={{ backgroundColor: '#071A3D', borderColor: '#203B70' }}
          className="rounded-lg border p-2.5 my-auto flex items-center justify-between gap-2 text-[#F6EFE3]"
        >
          <div className="space-y-0.5">
            <div className="text-[9px] font-black flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#00BFFF] inline-block" />
              <span>{isAr ? 'المساعد الذكي تيجو (Tigo)' : 'Tigo Executive BI'}</span>
            </div>
            <div className="text-[8px] text-[#C9D2E8]">
              {isAr ? 'تشخيص الأرباح وحاسبة الأسعار' : 'Profit Drivers & Margin Lab'}
            </div>
          </div>
          <img
            src="/assets/aistudio/Tygos_chat_icon_f27f2f19.png"
            alt="Tigo"
            className="w-8 h-8 object-contain shrink-0"
          />
        </div>
      )}

      {/* Bottom Accent Line */}
      <div className="flex items-center justify-between text-[8px] font-bold" style={{ color: mutedColor }}>
        <span>{isAr ? 'باقة مرنة بحساب واحد' : 'Single-Account Modular'}</span>
        <span style={{ color: accentHex }} dir="ltr">tygos.app</span>
      </div>
    </div>
  );
};
