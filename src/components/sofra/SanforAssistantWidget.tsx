/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, RotateCcw, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { SOFRA_THEMES_CATALOG } from '../../data/sofraThemes.ts';
import {
  SanforContextRole,
  SanforReply,
  buildSanforWelcome,
  processSanforQuery,
} from '../../services/sanforEngine.ts';

const SANFOR_ICON_SRC = '/assets/soufra/sanfor_chat_Boot_db0adac1.png';
const SANFOR_POS_KEY = 'tygos_sanfor_pos_v1';
const BUBBLE_PX = 62;

interface SanforChatEntry {
  id: string;
  sender: 'sanfor' | 'user';
  textAr: string;
  textEn: string;
  timestamp: string;
  quickReplies?: SanforReply['quickReplies'];
}

interface SanforAssistantWidgetProps {
  contextRole: SanforContextRole;
}

function clampPos(x: number, y: number) {
  if (typeof window === 'undefined') return { x: 24, y: 200 };
  return {
    x: Math.min(Math.max(12, x), Math.max(12, window.innerWidth - BUBBLE_PX - 12)),
    y: Math.min(Math.max(80, y), Math.max(80, window.innerHeight - BUBBLE_PX - 18)),
  };
}

export const SanforAssistantWidget: React.FC<SanforAssistantWidgetProps> = ({
  contextRole,
}) => {
  const { currentEstablishment } = useAuth();
  const {
    activeSofraThemeId,
    activeSofraTableNumber,
    floorTables,
    serviceCalls,
    kitchenTickets,
    sanforKnowledge,
  } = useBusiness();
  const { language, dir } = useI18n();
  const isAr = language === 'ar';

  const activeTheme =
    SOFRA_THEMES_CATALOG.find((t) => t.id === activeSofraThemeId) || SOFRA_THEMES_CATALOG[0];

  const snapshot = useMemo(
    () => ({
      establishmentName:
        currentEstablishment?.name || (isAr ? 'منشأة سفرة QR' : 'Sofra QR Venue'),
      activeTableNumber: activeSofraTableNumber,
      contextRole,
      tables: floorTables,
      serviceCalls,
      kitchenTickets,
      customKnowledge: sanforKnowledge,
      activeThemeNameAr: activeTheme.nameAr,
      activeThemeNameEn: activeTheme.nameEn,
      language,
    }),
    [
      currentEstablishment?.name,
      activeSofraTableNumber,
      contextRole,
      floorTables,
      serviceCalls,
      kitchenTickets,
      sanforKnowledge,
      activeTheme.nameAr,
      activeTheme.nameEn,
      language,
      isAr,
    ]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [windowMode, setWindowMode] = useState<'compact' | 'fullscreen' | 'minimized'>('compact');
  const [messages, setMessages] = useState<SanforChatEntry[]>(() => [
    buildSanforWelcome(snapshot),
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 24, y: 240 };
    try {
      const saved = window.localStorage.getItem(SANFOR_POS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { x: number; y: number };
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return clampPos(parsed.x, parsed.y);
        }
      }
    } catch {
      // ignore storage errors
    }
    const defaultX = dir === 'rtl' ? 92 : Math.max(20, window.innerWidth - BUBBLE_PX - 92);
    return clampPos(defaultX, Math.max(120, window.innerHeight - BUBBLE_PX - 28));
  });

  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setMessages([buildSanforWelcome(snapshot)]);
  }, [contextRole]);

  useEffect(() => {
    if (isOpen && windowMode !== 'minimized') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, windowMode]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: pos.x,
      oy: pos.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragRef.current.moved = true;
    setPos(clampPos(dragRef.current.ox + dx, dragRef.current.oy + dy));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const finalPos = clampPos(
      dragRef.current.ox + (e.clientX - dragRef.current.sx),
      dragRef.current.oy + (e.clientY - dragRef.current.sy)
    );
    const wasMoved = dragRef.current.moved;
    dragRef.current = null;
    setIsDragging(false);

    if (wasMoved) {
      setPos(finalPos);
      try {
        window.localStorage.setItem(SANFOR_POS_KEY, JSON.stringify(finalPos));
      } catch {
        // ignore
      }
    } else {
      setIsOpen(true);
      setWindowMode('compact');
    }
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: SanforChatEntry = {
      id: `s-usr-${Date.now()}`,
      sender: 'user',
      textAr: text.trim(),
      textEn: text.trim(),
      timestamp: nowTime,
    };
    const reply = processSanforQuery(text, snapshot);
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
  };

  const roleBadge =
    contextRole === 'captain_floor'
      ? isAr
        ? 'مساعد الكابتن والصالة'
        : 'Captain Floor Bot'
      : contextRole === 'host_reception'
      ? isAr
        ? 'مساعد الاستقبال والهوست'
        : 'Host Reception Bot'
      : isAr
      ? 'مساعد ضيوف سفرة QR'
      : 'Sofra QR Guest Bot';

  if (!isOpen) {
    return (
      <div
        style={{ left: `${pos.x}px`, top: `${pos.y}px`, width: `${BUBBLE_PX}px`, height: `${BUBBLE_PX}px` }}
        className="fixed z-40 touch-none select-none"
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
              ? 'سنفور الشطور — اسحب للتحريك · انقر لفتح مساعد الضيوف والصالة'
              : 'Sanfor El-Shatoor — Drag or click to open Sofra QR & Floor bot'
          }
          className={`relative w-full h-full bg-transparent border-0 p-0 flex flex-col items-center justify-center transition-transform ${
            isDragging ? 'cursor-grabbing scale-110' : 'cursor-grab hover:scale-105'
          }`}
        >
          <img
            src={SANFOR_ICON_SRC}
            alt="سنفور الشطور"
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain tygos-mascot-contour pointer-events-none"
          />
          <span className=" -mt-2 px-2 py-0.5 rounded-full bg-[#FF7A00] text-[#FFFDF8] text-[9px] font-black shadow-sm whitespace-nowrap">
            {isAr ? 'سنفور' : 'Sanfor'}
          </span>
        </button>
      </div>
    );
  }

  if (windowMode === 'minimized') {
    return (
      <div
        className="fixed bottom-4 start-4 z-40 w-72 bg-[#FFFDF8] dark:bg-[#12264E] border-2 border-[#FF7A00] rounded-2xl shadow-2xl px-3 py-2 flex items-center justify-between gap-2"
        dir={dir}
      >
        <button
          type="button"
          onClick={() => setWindowMode('compact')}
          className="flex items-center gap-2.5 flex-1 min-w-0 text-start cursor-pointer"
        >
          <img
            src={SANFOR_ICON_SRC}
            alt="سنفور"
            className="w-9 h-9 object-contain tygos-mascot-contour shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
              {isAr ? 'سنفور الشطور' : 'Sanfor El-Shatoor'}
            </p>
            <p className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] truncate">{roleBadge}</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="p-1.5 rounded-lg text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-rose-500/15 hover:text-rose-600 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const isFs = windowMode === 'fullscreen';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#071A3D]/60 backdrop-blur-xs ${
        isFs ? 'p-0 sm:p-3' : 'p-2 sm:p-6'
      }`}
      dir={dir}
    >
      <div
        className={`w-full bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-2xl flex flex-col overflow-hidden ${
          isFs ? 'h-full sm:rounded-2xl max-w-none' : 'sm:max-w-lg h-[78vh] rounded-2xl'
        }`}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#F6EFE3] dark:bg-[#071A3D] border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={SANFOR_ICON_SRC}
              alt="سنفور الشطور"
              referrerPolicy="no-referrer"
              className="w-11 h-11 object-contain tygos-mascot-contour shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3] truncate">
                {isAr ? 'سنفور الشطور · سفرة QR والصالة' : 'Sanfor El-Shatoor · Sofra QR Bot'}
              </p>
              <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] truncate">
                {roleBadge} · {currentEstablishment?.name || 'Sofra QR'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMessages([buildSanforWelcome(snapshot)])}
              title={isAr ? 'إعادة ضبط المحادثة' : 'Reset'}
              className="p-2 rounded-xl text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setWindowMode('minimized')}
              title={isAr ? 'تصغير للأسفل' : 'Minimize'}
              className="p-2 rounded-xl text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#FFFDF8] dark:hover:bg-[#12264E] cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setWindowMode(isFs ? 'compact' : 'fullscreen')}
              title={isFs ? (isAr ? 'نافذة مدمجة' : 'Compact') : (isAr ? 'ملء الشاشة' : 'Fullscreen')}
              className="p-2 rounded-xl text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#FFFDF8] dark:hover:bg-[#12264E] cursor-pointer"
            >
              {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title={isAr ? 'إغلاق' : 'Close'}
              className="p-2 rounded-xl text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-rose-500/15 hover:text-rose-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs sm:text-sm bg-[#FFFDF8] dark:bg-[#12264E]">
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-3.5 rounded-2xl max-w-[88%] whitespace-pre-line leading-relaxed text-xs ${
                    isUser
                      ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] font-semibold'
                      : 'bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#2E2A26] dark:text-[#C9D2E8]'
                  }`}
                >
                  <p>{isAr ? m.textAr : m.textEn}</p>
                  {m.quickReplies && m.quickReplies.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] flex flex-wrap gap-1.5">
                      {m.quickReplies.map((qr, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => sendMessage(qr.query)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] hover:border-[#FF7A00] text-[11px] font-bold cursor-pointer"
                        >
                          {qr.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isAr ? 'اسأل سنفور عن الأطباق أو الطاولات أو النداءات...' : 'Ask Sanfor about dishes, tables, or calls...'
            }
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#0A2A6B]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className={`p-2.5 rounded-xl cursor-pointer ${
              input.trim()
                ? 'bg-[#FF7A00] text-[#FFFDF8] hover:bg-[#E66E00]'
                : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E]'
            }`}
          >
            <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
          </button>
        </form>
      </div>
    </div>
  );
};
