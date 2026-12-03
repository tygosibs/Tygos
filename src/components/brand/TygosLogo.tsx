/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type LogoVariant = 'full' | 'symbol' | 'compact' | 'sidebar' | 'login' | 'splash';

interface TygosLogoProps {
  variant?: LogoVariant;
  className?: string;
  showSubtitle?: boolean;
}

// App Icon (Tiger Head)
const APP_ICON_SRC = '/assets/aistudio/Tygos_icon_9e90f87f.png';
// Program Logo (Tiger Head + TYGOS Wordmark for social sharing & login hero)
const PROGRAM_LOGO_SRC = '/assets/aistudio/Tygos_program_logo_5b286131.png';

export const TygosLogo: React.FC<TygosLogoProps> = ({
  variant = 'compact',
  className = '',
  showSubtitle = false,
}) => {
  if (variant === 'symbol') {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <img
          src={APP_ICON_SRC}
          alt="TYGOS"
          referrerPolicy="no-referrer"
          className="w-9 h-9 object-contain select-none"
        />
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img
          src={APP_ICON_SRC}
          alt="TYGOS"
          referrerPolicy="no-referrer"
          className="w-10 h-10 object-contain select-none shrink-0"
        />
        <div className="flex flex-col">
          <span className="text-lg font-extrabold tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            TYGOS
          </span>
          {showSubtitle && (
            <span className="text-[11px] font-medium text-[#6B665E] dark:text-[#8A9AB8]">
              إدارة الضيافة والمطاعم
            </span>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <img
          src={APP_ICON_SRC}
          alt="TYGOS"
          referrerPolicy="no-referrer"
          className="w-9 h-9 object-contain select-none shrink-0"
        />
        <span className="text-lg font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
          TYGOS
        </span>
      </div>
    );
  }

  if (variant === 'login') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <div className="px-5 py-3 rounded-2xl bg-[#F6EFE3] border border-[#E4D8C5] shadow-sm mb-3">
          <img
            src={PROGRAM_LOGO_SRC}
            alt="TYGOS Hospitality Management"
            referrerPolicy="no-referrer"
            className="w-36 h-36 sm:w-40 sm:h-40 object-contain select-none"
          />
        </div>
        <p className="text-xs font-semibold text-[#6B665E] dark:text-[#8A9AB8]">
          منظومة إدارة المطاعم والكافيهات والفنادق
        </p>
      </div>
    );
  }

  if (variant === 'splash') {
    return (
      <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
        <div className="p-6 rounded-3xl bg-[#F6EFE3] border border-[#E4D8C5] shadow-lg">
          <img
            src={PROGRAM_LOGO_SRC}
            alt="TYGOS"
            referrerPolicy="no-referrer"
            className="w-40 h-40 object-contain select-none"
          />
        </div>
      </div>
    );
  }

  // Full default variant
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src={APP_ICON_SRC}
        alt="TYGOS"
        referrerPolicy="no-referrer"
        className="w-11 h-11 object-contain select-none shrink-0"
      />
      <div className="flex flex-col">
        <span className="text-xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
          TYGOS
        </span>
        {showSubtitle && (
          <span className="text-xs font-medium text-[#6B665E] dark:text-[#8A9AB8]">
            منظومة إدارة الضيافة
          </span>
        )}
      </div>
    </div>
  );
};
