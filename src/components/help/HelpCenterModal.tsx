/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Search,
  AlertTriangle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const HelpCenterModal: React.FC = () => {
  const {
    isHelpOpen,
    setIsHelpOpen,
    helpArticles,
    selectedHelpArticle,
    setSelectedHelpArticle,
    setIsAssistantOpen,
  } = useBusiness();
  const { language } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');

  if (!isHelpOpen) return null;

  const isAr = language === 'ar';

  const filteredArticles = helpArticles.filter((art) => {
    const q = searchQuery.toLowerCase();
    const title = (isAr ? art.titleAr : art.titleEn).toLowerCase();
    const summary = (isAr ? art.summaryAr : art.summaryEn).toLowerCase();
    return title.includes(q) || summary.includes(q);
  });

  const activeArticle = selectedHelpArticle || helpArticles[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#2E2A26] dark:text-[#C9D2E8]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'دليل التشغيل والمساعدة' : 'Operations & Help Guide'}
              </h3>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isAr
                  ? 'شرح مبسط لخطوات العمل اليومية، متابعة المخزون، وحساب التكاليف في منشأتك.'
                  : 'Simple guides for daily operations, inventory checks, and cost control.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsHelpOpen(false);
                setIsAssistantOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#00BFFF]" />
              <span>{isAr ? 'اسأل المساعد الذكي' : 'Ask TYGOS'}</span>
            </button>
            <button
              onClick={() => setIsHelpOpen(false)}
              className="p-2 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Navigation List */}
          <div className="md:col-span-4 border-e border-[#E4D8C5] dark:border-[#203B70] p-4 space-y-3 overflow-y-auto bg-[#F6EFE3]/70 dark:bg-[#071A3D]/60">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
              <input
                type="text"
                placeholder={isAr ? 'ابحث في الإرشادات...' : 'Search guides...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-3 py-2 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B] dark:focus:border-[#FF7A00]"
              />
            </div>

            <div className="space-y-2">
              {filteredArticles.map((art) => {
                const isSelected = activeArticle.id === art.id;
                return (
                  <div
                    key={art.id}
                    onClick={() => setSelectedHelpArticle(art)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] border-[#0A2A6B] dark:border-[#F6EFE3]'
                        : 'bg-[#FFFDF8] dark:bg-[#12264E] border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] text-[#2E2A26] dark:text-[#C9D2E8]'
                    }`}
                  >
                    <span className="text-xs font-bold block">
                      {isAr ? art.titleAr : art.titleEn}
                    </span>
                    <p
                      className={`text-[11px] line-clamp-2 mt-1 ${
                        isSelected ? 'opacity-85' : 'text-[#6B665E] dark:text-[#8A9AB8]'
                      }`}
                    >
                      {isAr ? art.summaryAr : art.summaryEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Article View */}
          <div className="md:col-span-8 p-5 overflow-y-auto space-y-5 text-xs">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]">
                  {activeArticle.category}
                </span>
                <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                  {isAr ? 'آخر تحديث:' : 'Updated:'} {activeArticle.lastUpdated}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? activeArticle.titleAr : activeArticle.titleEn}
              </h3>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
                {isAr ? activeArticle.summaryAr : activeArticle.summaryEn}
              </p>
            </div>

            {/* Main Content */}
            <div className="p-4 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl leading-relaxed whitespace-pre-line text-[#2E2A26] dark:text-[#C9D2E8]">
              {isAr ? activeArticle.contentAr : activeArticle.contentEn}
            </div>

            {/* Step by step */}
            <div className="space-y-2">
              <h4 className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-xs">
                {isAr ? 'خطوات التنفيذ الموصى بها:' : 'Recommended Steps:'}
              </h4>
              <div className="space-y-1.5">
                {(isAr ? activeArticle.stepsAr : activeArticle.stepsEn).map((st, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-[10px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-[#2E2A26] dark:text-[#C9D2E8]">{st}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Common Mistakes */}
            <div className="p-4 rounded-xl bg-[#FFF5EC] dark:bg-[#2A1B12] border border-[#FF7A00]/50 space-y-2">
              <h4 className="font-bold text-[#FF7A00] text-xs flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'نقاط مهمة لتجنب الأخطاء:' : 'Important Reminders:'}</span>
              </h4>
              <ul className="space-y-1 text-[#2E2A26] dark:text-[#F6EFE3] list-disc list-inside text-[11px]">
                {(isAr ? activeArticle.commonMistakesAr : activeArticle.commonMistakesEn).map(
                  (m, idx) => (
                    <li key={idx}>{m}</li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
