/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Minus,
  Maximize2,
  Minimize2,
  MapPin,
  Link2,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

const TYGOS_CHAT_ICON_SRC = '/assets/aistudio/Tygos_chat_icon_f27f2f19.png';
const POSITION_STORAGE_KEY = 'tygos_mascot_pos_v1';
const MASCOT_SIZE_PX = 60;

interface MascotPosition {
  x: number;
  y: number;
}

function getDefaultPosition(): MascotPosition {
  if (typeof window === 'undefined') return { x: 24, y: 24 };
  const isRtl = document.documentElement.dir === 'rtl';
  return {
    x: isRtl ? 20 : Math.max(16, window.innerWidth - MASCOT_SIZE_PX - 20),
    y: Math.max(80, window.innerHeight - MASCOT_SIZE_PX - 24),
  };
}

function clampPosition(pos: MascotPosition): MascotPosition {
  if (typeof window === 'undefined') return pos;
  const maxX = Math.max(8, window.innerWidth - MASCOT_SIZE_PX - 8);
  const maxY = Math.max(8, window.innerHeight - MASCOT_SIZE_PX - 8);
  return {
    x: Math.min(Math.max(8, pos.x), maxX),
    y: Math.min(Math.max(8, pos.y), maxY),
  };
}

export const TygosAssistantModal: React.FC = () => {
  const {
    isAssistantOpen,
    setIsAssistantOpen,
    assistantWindowMode,
    setAssistantWindowMode,
    assistantLiveContext,
    assistantMessages,
    sendAssistantQuery,
    clearAssistantHistory,
    setIsSimulationModalOpen,
    setIsAccessModalOpen,
    setTargetAccessResource,
    setIsHelpOpen,
  } = useBusiness();
  const { setActiveView } = useAuth();
  const { language, dir } = useI18n();
  const [inputQuery, setInputQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Draggable floating mascot state (moves freely left, right, up, down)
  const [mascotPos, setMascotPos] = useState<MascotPosition>(() => {
    if (typeof window === 'undefined') return { x: 24, y: 24 };
    try {
      const saved = window.localStorage.getItem(POSITION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MascotPosition;
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return clampPosition(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
    return getDefaultPosition();
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const isAr = language === 'ar';
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    const handleResize = () => {
      setMascotPos((prev) => clampPosition(prev));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isAssistantOpen && assistantWindowMode !== 'minimized') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [assistantMessages, isAssistantOpen, assistantWindowMode]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: mascotPos.x,
      origY: mascotPos.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragRef.current.moved = true;
    }
    const nextPos = clampPosition({
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    });
    setMascotPos(nextPos);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore capture release error
    }
    const finalPos = clampPosition({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
    const wasMoved = dragRef.current.moved;
    dragRef.current = null;
    setIsDragging(false);

    if (wasMoved) {
      setMascotPos(finalPos);
      try {
        window.localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(finalPos));
      } catch {
        // ignore storage errors
      }
    } else {
      // Clicking opens the chat window full-screen
      setIsAssistantOpen(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;
    sendAssistantQuery(inputQuery);
    setInputQuery('');
  };

  const handleActionClick = (actionStr?: string, queryStr?: string) => {
    if (actionStr) {
      if (actionStr.startsWith('NAV:')) {
        const view = actionStr.replace('NAV:', '');
        setActiveView(view);
        setAssistantWindowMode('minimized');
      } else if (actionStr === 'ACTION:simulation') {
        setIsSimulationModalOpen(true);
        setAssistantWindowMode('minimized');
      } else if (actionStr === 'ACTION:request_access') {
        setTargetAccessResource({
          key: 'HR_PAYROLL_MASTER',
          labelAr: 'مسير الرواتب المعتمد',
          labelEn: 'Approved Payroll Master',
        });
        setIsAccessModalOpen(true);
        setAssistantWindowMode('minimized');
      } else if (actionStr.startsWith('ARTICLE:')) {
        setIsHelpOpen(true);
        setAssistantWindowMode('minimized');
      }
    } else if (queryStr) {
      sendAssistantQuery(queryStr);
    }
  };

  // ------------------------------------------------------------------
  // 1. CLOSED STATE: Pure Transparent Draggable Mascot Silhouette
  //    Day -> Royal Navy contour (#0A2A6B)
  //    Night -> Sandy Creamy Beige contour (#F6EFE3)
  // ------------------------------------------------------------------
  if (!isAssistantOpen) {
    return (
      <div
        style={{
          left: `${mascotPos.x}px`,
          top: `${mascotPos.y}px`,
          width: `${MASCOT_SIZE_PX}px`,
          height: `${MASCOT_SIZE_PX}px`,
        }}
        className="fixed z-50 touch-none select-none"
        dir="ltr"
      >
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title={
            isAr
              ? 'اسحب تيجو في أي اتجاه · انقر لفتح المحادثة بملء الشاشة'
              : 'Drag Tigo anywhere · Click to open full screen'
          }
          aria-label={isAr ? 'فتح تيجو مساعد تايجوس' : 'Open Tigo Smart Assistant'}
          className={`group relative w-full h-full bg-transparent border-0 p-0 flex items-center justify-center focus:outline-none ${
            isDragging ? 'cursor-grabbing scale-110' : 'cursor-grab hover:scale-105'
          } transition-transform duration-150`}
        >
          <img
            src={TYGOS_CHAT_ICON_SRC}
            alt="Tigo — TYGOS Smart Assistant"
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain tygos-mascot-contour pointer-events-none"
          />
          {/* Subtle single #00BFFF AI live dot */}
          <span
            className="absolute top-0.5 end-0.5 w-2.5 h-2.5 rounded-full tygos-ai-dot ring-2 ring-[#F6EFE3] dark:ring-[#071A3D] pointer-events-none"
            aria-hidden="true"
          />
        </button>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 2. MINIMIZED STATE: Docked compact bar at bottom
  // ------------------------------------------------------------------
  if (assistantWindowMode === 'minimized') {
    return (
      <div
        className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:end-5 sm:w-[370px] z-50 bg-[#FFFDF8] dark:bg-[#12264E] border-2 border-[#0A2A6B] dark:border-[#F6EFE3] rounded-2xl shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
        dir={dir}
      >
        <button
          type="button"
          onClick={() => setAssistantWindowMode('fullscreen')}
          className="flex items-center gap-3 flex-1 min-w-0 text-start cursor-pointer"
          title={isAr ? 'استعادة نافذة المحادثة بملء الشاشة' : 'Restore Full Screen Chat'}
        >
          <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
            <img
              src={TYGOS_CHAT_ICON_SRC}
              alt="TYGOS"
              className="w-full h-full object-contain tygos-mascot-contour"
            />
            <span className="absolute -top-0.5 -end-0.5 w-2.5 h-2.5 rounded-full tygos-ai-dot" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
              {isAr ? 'تيجو — مساعد تايجوس الذكي' : 'Tigo — TYGOS Smart Assistant'}
            </p>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] truncate">
              {isAr
                ? `متابع معك في: ${assistantLiveContext.pageTitleAr}`
                : `Tracking: ${assistantLiveContext.pageTitleEn}`}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setAssistantWindowMode('fullscreen')}
            title={isAr ? 'تكبير ملء الشاشة' : 'Expand Full Screen'}
            className="p-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#EFE6D8] dark:hover:bg-[#1A3366] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAssistantOpen(false)}
            title={isAr ? 'إغلاق الشات' : 'Close Chat'}
            className="p-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-rose-600/15 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 3. ACTIVE STATE: Full Screen (Default on open) OR Compact Window
  // ------------------------------------------------------------------
  const isFullscreen = assistantWindowMode === 'fullscreen';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#071A3D]/65 backdrop-blur-xs ${
        isFullscreen ? 'p-0 sm:p-3' : 'p-2 sm:p-6'
      }`}
      dir={dir}
    >
      <div
        className={`w-full bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-2xl flex flex-col overflow-hidden text-[#2E2A26] dark:text-[#C9D2E8] transition-all duration-200 ${
          isFullscreen
            ? 'h-full sm:rounded-2xl max-w-none'
            : 'sm:max-w-2xl h-[86vh] sm:h-[78vh] rounded-2xl'
        }`}
      >
        {/* Top Window Bar with Direct Mascot Icon + Standard Window Controls */}
        <div className="px-4 py-3 sm:px-6 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Pure Transparent Mascot (No box behind it!) */}
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center">
              <img
                src={TYGOS_CHAT_ICON_SRC}
                alt="TYGOS Smart Assistant"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain tygos-mascot-contour"
              />
              <span className="absolute bottom-0.5 end-0.5 w-2.5 h-2.5 rounded-full tygos-ai-dot ring-2 ring-[#F6EFE3] dark:ring-[#071A3D]" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base sm:text-lg font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'تيجو · مساعد تايجوس' : 'Tigo · TYGOS Assistant'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF]" />
                  <span>{isAr ? 'متصل بالتشغيل الحي' : 'Live Synced'}</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5 truncate">
                {isAr
                  ? 'مغذّى لحظياً بكافة صفحات المنظومة، الأرقام، والتكاليف'
                  : 'Real-time connected to every module, route, and operational metric'}
              </p>
            </div>
          </div>

          {/* Standard Window Controls: Clear, Minimize Down (_), Resize Window, Close (X) */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={clearAssistantHistory}
              title={isAr ? 'بدء محادثة جديدة' : 'Clear Chat'}
              className="p-2 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] rounded-xl hover:bg-[#FFFDF8] dark:hover:bg-[#12264E] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setAssistantWindowMode('minimized')}
              title={isAr ? 'تنزيل للأسفل' : 'Minimize to Bottom'}
              className="p-2 text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#FFFDF8] dark:hover:bg-[#12264E] rounded-xl transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                setAssistantWindowMode(isFullscreen ? 'compact' : 'fullscreen')
              }
              title={
                isFullscreen
                  ? isAr
                    ? 'تصغير حجم النافذة'
                    : 'Compact Window Size'
                  : isAr
                  ? 'تكبير ملء الشاشة'
                  : 'Full Screen'
              }
              className="p-2 text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#FFFDF8] dark:hover:bg-[#12264E] rounded-xl transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAssistantOpen(false)}
              title={isAr ? 'إغلاق' : 'Close'}
              className="p-2 text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-rose-600/15 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Context Awareness Strip (Current Page & Live URL Link) */}
        <div className="px-4 py-2 sm:px-6 bg-[#EFE6D8]/70 dark:bg-[#0D1F44] border-b border-[#E4D8C5] dark:border-[#203B70] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 text-[#0A2A6B] dark:text-[#F6EFE3] font-bold">
            <MapPin className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
            <span>
              {isAr ? 'الصفحة الحالية:' : 'Current Page:'}{' '}
              {isAr ? assistantLiveContext.pageTitleAr : assistantLiveContext.pageTitleEn}
            </span>
            <span className="text-[#6B665E] dark:text-[#8A9AB8] font-normal hidden sm:inline">
              · {assistantLiveContext.establishmentName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#6B665E] dark:text-[#8A9AB8] font-mono max-w-full truncate" dir="ltr">
            <Link2 className="w-3.5 h-3.5 shrink-0 text-[#0A2A6B] dark:text-[#F6EFE3]" />
            <span className="truncate">{assistantLiveContext.currentUrl}</span>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm bg-[#FFFDF8] dark:bg-[#12264E]">
          <div className={isFullscreen ? 'max-w-4xl mx-auto space-y-4' : 'space-y-4'}>
            {assistantMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 mb-1 ps-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF]" />
                      <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {isAr ? 'تيجو' : 'Tigo'}
                      </span>
                      <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                        {msg.timestamp}
                      </span>
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-2xl max-w-[90%] sm:max-w-[82%] text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-xs ${
                      isUser
                        ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-medium'
                        : msg.isPermissionDenied
                        ? 'bg-[#FFF5EC] dark:bg-[#2A1B12] border border-[#FF7A00] text-[#2E2A26] dark:text-[#F6EFE3]'
                        : 'bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#2E2A26] dark:text-[#C9D2E8]'
                    }`}
                  >
                    {msg.isPermissionDenied && (
                      <div className="flex items-center gap-2 mb-2 text-[#FF7A00] font-bold">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>
                          {isAr ? 'يتطلب موافقة الإدارة العليا' : 'Management Approval Required'}
                        </span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      {((isAr ? msg.contentAr : msg.contentEn) || msg.content)
                        .split('\n')
                        .map((line, lineIdx) => {
                          const cleanLine = line.replace(/^###\s+/, '');
                          const isHeading = line.startsWith('### ');
                          const parts = cleanLine.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
                          return (
                            <p
                              key={lineIdx}
                              className={
                                isHeading
                                  ? 'font-black text-[#0A2A6B] dark:text-[#F6EFE3] pt-1'
                                  : ''
                              }
                            >
                              {parts.map((part, pIdx) => {
                                if (part.startsWith('**') && part.endsWith('**')) {
                                  return (
                                    <strong
                                      key={pIdx}
                                      className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]"
                                    >
                                      {part.slice(2, -2)}
                                    </strong>
                                  );
                                }
                                if (
                                  part.startsWith('*') &&
                                  part.endsWith('*') &&
                                  part.length > 2
                                ) {
                                  return (
                                    <em key={pIdx} className="not-italic font-bold">
                                      {part.slice(1, -1)}
                                    </em>
                                  );
                                }
                                if (part.startsWith('`') && part.endsWith('`')) {
                                  return (
                                    <code
                                      key={pIdx}
                                      dir="ltr"
                                      className="px-1.5 py-0.5 rounded bg-[#0A2A6B]/10 dark:bg-[#F6EFE3]/15 font-mono text-[11px]"
                                    >
                                      {part.slice(1, -1)}
                                    </code>
                                  );
                                }
                                return <React.Fragment key={pIdx}>{part}</React.Fragment>;
                              })}
                            </p>
                          );
                        })}
                    </div>

                    {/* Contextual Action Buttons */}
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#E4D8C5] dark:border-[#203B70] flex flex-wrap gap-2">
                        {msg.suggestedActions.map((action, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleActionClick(action.action, action.query)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                              msg.isPermissionDenied
                                ? 'bg-[#FF7A00] text-[#FFFDF8] hover:bg-[#E66E00]'
                                : 'bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00]'
                            }`}
                          >
                            <span>{action.label}</span>
                            <ArrowIcon className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70]"
        >
          <div className={`flex items-center gap-2 ${isFullscreen ? 'max-w-4xl mx-auto' : ''}`}>
            <input
              type="text"
              placeholder={
                isAr
                  ? 'اسأل تيجو عن أي شيء (تيجو؟، أنا فين؟، الأرباح، التكاليف، المخزون...)'
                  : 'Ask Tigo anything (Tigo?, current page?, profits, costs, stock...)'
              }
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="flex-1 px-4 py-3 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs sm:text-sm text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] dark:placeholder-[#8A9AB8] focus:outline-none focus:border-[#0A2A6B] dark:focus:border-[#FF7A00]"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim()}
              className={`p-3 rounded-xl transition-colors cursor-pointer ${
                inputQuery.trim()
                  ? 'bg-[#FF7A00] text-[#FFFDF8] hover:bg-[#E66E00] shadow-xs'
                  : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
              }`}
            >
              <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
