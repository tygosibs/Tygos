/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { LanguageCode, useI18n } from '../../i18n/I18nContext.tsx';

interface LanguageSelectorProps {
  variant?: 'header' | 'login' | 'compact';
  className?: string;
}

interface LanguageOption {
  code: LanguageCode;
  shortCode: string;
  nativeName: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'ar', shortCode: 'AR', nativeName: 'العربية' },
  { code: 'en', shortCode: 'EN', nativeName: 'English' },
  { code: 'fr', shortCode: 'FR', nativeName: 'Français' },
  { code: 'nl', shortCode: 'NL', nativeName: 'Nederlands' },
  { code: 'tr', shortCode: 'TR', nativeName: 'Türkçe' },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { language, setLanguage } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentOption = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={language === 'ar' ? 'تغيير اللغة' : 'Change Language'}
        aria-expanded={isOpen}
        title={currentOption.nativeName}
        className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] hover:bg-[#EFE6D8] dark:hover:bg-[#173062] text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] transition-colors cursor-pointer shrink-0 min-h-[38px]"
      >
        <Globe className="w-4 h-4 shrink-0" />
        {variant === 'login' && (
          <span className="text-[11px] font-bold hidden sm:inline whitespace-nowrap">{currentOption.nativeName}</span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-x-3 top-[68px] sm:inset-auto sm:absolute sm:end-0 sm:top-full sm:mt-2 w-auto sm:w-48 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl shadow-xl p-1.5 z-50 text-xs">
          <div className="px-2.5 py-1 text-[10px] font-bold text-[#6B665E] dark:text-[#8A9AB8] border-b border-[#E4D8C5] dark:border-[#203B70] mb-1">
            {language === 'ar' ? 'اختيار اللغة' : 'Select Language'}
          </div>
          {LANGUAGES.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => handleSelect(opt.code)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                language === opt.code
                  ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-bold'
                  : 'text-[#2E2A26] dark:text-[#C9D2E8] hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D]'
              }`}
            >
              <span>{opt.nativeName}</span>
              {language === opt.code && <Check className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
