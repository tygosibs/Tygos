/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

interface ThemeSwitcherProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  className = '',
  showLabel = true,
}) => {
  const { theme, setTheme } = useTheme();
  const { language } = useI18n();
  const isAr = language === 'ar';
  const isDark = theme === 'dark';

  return (
    <div
      role="group"
      aria-label={isAr ? 'تبديل الوضع النهاري والليلي' : 'Day and Night Mode Switcher'}
      className={`inline-flex items-center p-0.5 sm:p-1 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] shrink-0 ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        title={isAr ? 'الوضع النهاري' : 'Day Mode'}
        aria-pressed={!isDark}
        className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
          !isDark
            ? 'bg-[#0A2A6B] text-[#FFFDF8] shadow-xs'
            : 'text-[#8A9AB8] hover:text-[#F6EFE3]'
        }`}
      >
        <Sun className={`w-3.5 h-3.5 shrink-0 ${!isDark ? 'text-[#FF7A00]' : ''}`} />
        {showLabel && (
          <span className="hidden sm:inline whitespace-nowrap">
            {isAr ? 'نهاري' : 'Day'}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        title={isAr ? 'الوضع الليلي' : 'Night Mode'}
        aria-pressed={isDark}
        className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
          isDark
            ? 'bg-[#F6EFE3] text-[#0A2A6B] shadow-xs'
            : 'text-[#6B665E] hover:text-[#0A2A6B]'
        }`}
      >
        <Moon className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#FF7A00]' : ''}`} />
        {showLabel && (
          <span className="hidden sm:inline whitespace-nowrap">
            {isAr ? 'ليلي' : 'Night'}
          </span>
        )}
      </button>
    </div>
  );
};
