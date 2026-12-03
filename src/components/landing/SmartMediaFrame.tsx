/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Image as ImageIcon, Play } from 'lucide-react';
import { parseMediaSource } from '../../lib/mediaEmbed.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';

interface SmartMediaFrameProps {
  url: string;
  alt: string;
  aspectClass?: string;
  radiusPx?: number;
  borderColor?: string;
  cardBgColor?: string;
  fallbackImageUrl?: string;
}

export const SmartMediaFrame: React.FC<SmartMediaFrameProps> = ({
  url,
  alt,
  aspectClass = 'aspect-[16/10]',
  radiusPx = 18,
  borderColor,
  cardBgColor,
  fallbackImageUrl = '/assets/aistudio/Tygos_program_logo_5b286131.png',
}) => {
  const { language } = useI18n();
  const isAr = language === 'ar';
  const [imgFailed, setImgFailed] = useState(false);

  const source = parseMediaSource(url || fallbackImageUrl);

  if (!source) {
    return (
      <div
        style={{ borderRadius: `${radiusPx}px`, borderColor, backgroundColor: cardBgColor }}
        className={`w-full ${aspectClass} border flex flex-col items-center justify-center p-6 text-center opacity-80`}
      >
        <ImageIcon className="w-8 h-8 mb-2 opacity-60" />
        <span className="text-xs font-bold">{isAr ? 'معاينة العرض' : 'Showcase Preview'}</span>
      </div>
    );
  }

  if (source.kind === 'video') {
    return (
      <div
        style={{ borderRadius: `${radiusPx}px`, borderColor, backgroundColor: '#071A3D' }}
        className={`relative w-full ${aspectClass} overflow-hidden border shadow-lg`}
      >
        {source.platform === 'direct_video' ? (
          <video
            src={source.embedUrl}
            controls
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <iframe
            src={source.embedUrl}
            title={alt}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        )}
        <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#071A3D]/85 text-[#F6EFE3] border border-white/15 pointer-events-none">
          <Play className="w-3 h-3 text-[#FF7A00]" />
          <span>{isAr ? source.platformLabelAr : source.platformLabelEn}</span>
        </span>
      </div>
    );
  }

  const displaySrc = imgFailed ? fallbackImageUrl : source.embedUrl;

  return (
    <div
      style={{ borderRadius: `${radiusPx}px`, borderColor, backgroundColor: cardBgColor }}
      className={`relative w-full ${aspectClass} overflow-hidden border shadow-lg flex items-center justify-center p-3 sm:p-5`}
    >
      <img
        src={displaySrc}
        alt={alt}
        onError={() => {
          if (!imgFailed) setImgFailed(true);
        }}
        className="max-w-full max-h-full w-auto h-auto object-contain select-none"
      />
    </div>
  );
};
