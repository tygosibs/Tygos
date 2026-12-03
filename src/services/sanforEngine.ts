/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  KitchenPrepTicket,
  SanforKnowledgeEntry,
  SofraFloorTable,
  SofraServiceCall,
} from '../domain/types.ts';
import { SOFRA_DISHES_CATALOG } from '../data/sofraThemes.ts';

export type SanforContextRole = 'guest_menu' | 'captain_floor' | 'host_reception';

export interface SanforQuickReply {
  label: string;
  query: string;
}

export interface SanforReply {
  id: string;
  sender: 'sanfor';
  textAr: string;
  textEn: string;
  timestamp: string;
  quickReplies: SanforQuickReply[];
}

export interface SanforRuntimeSnapshot {
  establishmentName: string;
  activeTableNumber?: string;
  contextRole: SanforContextRole;
  tables: SofraFloorTable[];
  serviceCalls: SofraServiceCall[];
  kitchenTickets: KitchenPrepTicket[];
  customKnowledge: SanforKnowledgeEntry[];
  activeThemeNameAr: string;
  activeThemeNameEn: string;
  language: 'ar' | 'en' | 'fr' | 'nl' | 'tr';
}

function normalizeArabicText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/صنفور/g, 'سنفور')
    .replace(/\s+/g, ' ')
    .trim();
}

function includesTerm(norm: string, terms: string[]): boolean {
  return terms.some((term) => norm.includes(normalizeArabicText(term)));
}

export function buildSanforWelcome(snap: SanforRuntimeSnapshot): SanforReply {
  const isAr = snap.language === 'ar';
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const openCalls = snap.serviceCalls.filter((c) => c.status === 'open').length;
  const emptyTables = snap.tables.filter((t) => t.status === 'empty').length;

  if (snap.contextRole === 'captain_floor') {
    return {
      id: 'sanfor-welcome-cap',
      sender: 'sanfor',
      timestamp: nowTime,
      textAr: `أهلاً يا كابتن! أنا سنفور الشطور، مساعدك الذكي في الصالة لخدمة الضيوف بسرعة ودقة.\nلديك الآن ${openCalls} نداءات طاولات مفتوحة، وطاولات الجلسة تحت متابعتي لحظياً.`,
      textEn: `Hello Captain! I am Sanfor El-Shatoor, your floor assistant. You currently have ${openCalls} active table service call(s).`,
      quickReplies: [
        { label: isAr ? 'النداءات المفتوحة الآن' : 'Open Table Calls', query: 'النداءات المفتوحة' },
        { label: isAr ? 'أطباق جاهزة للتقديم' : 'Ready Dishes in Kitchen', query: 'الأطباق الجاهزة' },
        { label: isAr ? 'تعرف على سنفور وتيجو' : 'Sanfor vs Tigo', query: 'مين سنفور' },
      ],
    };
  }

  if (snap.contextRole === 'host_reception') {
    return {
      id: 'sanfor-welcome-host',
      sender: 'sanfor',
      timestamp: nowTime,
      textAr: `أهلاً بفريق الاستقبال والهوست! أنا سنفور الشطور.\nيوجد حالياً ${emptyTables} طاولات متاحة فوراً لتسكين الضيوف، وأساعدك في تنظيم الحجوزات وسرعة التسكين.`,
      textEn: `Welcome Host Team! I am Sanfor El-Shatoor. There are ${emptyTables} open tables ready for immediate guest seating.`,
      quickReplies: [
        { label: isAr ? 'كم طاولة متاحة؟' : 'Available Tables', query: 'طاولات متاحة' },
        { label: isAr ? 'حالة الانتظار والشيك' : 'Bill Requested Tables', query: 'طاولات الشيك' },
        { label: isAr ? 'ترشيح سريع للضيف' : 'Guest Recommendation', query: 'ترشيح أطباق' },
      ],
    };
  }

  return {
    id: 'sanfor-welcome-guest',
    sender: 'sanfor',
    timestamp: nowTime,
    textAr: `أهلاً بك في ${snap.establishmentName}! أنا سنفور الشطور، مساعدك الذكي في سفرة QR${
      snap.activeTableNumber ? ` (طاولة ${snap.activeTableNumber})` : ''
    }.\nاسألني عن ترشيحات الشيف، مكونات الأطباق، وقت التحضير، أو اضغط نداء الكابتن في أي لحظة!`,
    textEn: `Welcome to ${snap.establishmentName}! I am Sanfor El-Shatoor, your Sofra QR assistant${
      snap.activeTableNumber ? ` (Table ${snap.activeTableNumber})` : ''
    }. Ask me for chef picks, prep time, or call your captain anytime!`,
    quickReplies: [
      { label: isAr ? 'أشهر أطباق الشيف' : 'Chef Signature Picks', query: 'رشح لي طبق مميز' },
      { label: isAr ? 'الأطباق الأسرع تحضيراً' : 'Fastest Dishes', query: 'أسرع طبق' },
      { label: isAr ? 'أريد الكابتن أو الفاتورة' : 'Call Captain / Bill', query: 'نداء الكابتن' },
    ],
  };
}

export function processSanforQuery(
  rawQuery: string,
  snap: SanforRuntimeSnapshot
): SanforReply {
  const isAr = snap.language === 'ar';
  const norm = normalizeArabicText(rawQuery);
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // 1. Check SuperAdmin custom knowledge feed first
  for (const item of snap.customKnowledge) {
    const scopeMatches = item.scope === 'all_front' || item.scope === snap.contextRole;
    if (!scopeMatches) continue;
    const keys = [...item.triggerKeywordsAr, ...item.triggerKeywordsEn];
    if (includesTerm(norm, keys)) {
      return {
        id: `sanfor-kb-${Date.now()}`,
        sender: 'sanfor',
        timestamp: nowTime,
        textAr: item.answerAr,
        textEn: item.answerEn,
        quickReplies: [
          { label: isAr ? 'ترشيح طبق آخر' : 'Another Dish Pick', query: 'رشح لي طبق' },
          { label: isAr ? 'حالة الطاولات' : 'Table Status', query: 'طاولات متاحة' },
        ],
      };
    }
  }

  // 2. Identity Question (Sanfor vs Tigo)
  if (
    includesTerm(norm, [
      'سنفور',
      'مين انت',
      'عرفني',
      'تيجو',
      'sanfor',
      'who are you',
      'tigo',
    ])
  ) {
    return {
      id: `sanfor-id-${Date.now()}`,
      sender: 'sanfor',
      timestamp: nowTime,
      textAr:
        'أنا سنفور الشطور (بالسين)، المساعد المخصص لـ سفرة QR والضيوف والكابتن والهوست ومدير الصالة لسرعة الطلب والضيافة.\nأما رفيقي تيجو (Tigo) فهو المساعد الإداري والمالي لمالكي المنشآت والمحاسبين والمخازن والتكاليف داخل تايجوس.',
      textEn:
        'I am Sanfor El-Shatoor, your dedicated assistant inside Sofra QR, Table Ordering, Captain Floor, and Host Reception. Meanwhile, my companion Tigo handles internal Tygos executive, inventory, costing, and financial management.',
      quickReplies: [
        { label: isAr ? 'رشح لي وجبة ممتازة' : 'Recommend a Dish', query: 'رشح لي طبق' },
        { label: isAr ? 'النداءات المفتوحة' : 'Open Service Calls', query: 'النداءات المفتوحة' },
      ],
    };
  }

  // 3. Captain & Floor Service Calls / Kitchen Ready Tickets
  if (
    includesTerm(norm, [
      'نداء',
      'النداءات',
      'كابتن',
      'جاهز',
      'مطبخ',
      'فانورة',
      'شيك',
      'calls',
      'ready',
      'kitchen',
      'bill',
    ])
  ) {
    const openCalls = snap.serviceCalls.filter((c) => c.status === 'open');
    const readyTickets = snap.kitchenTickets.filter((t) => t.status === 'ready');
    const callsLine =
      openCalls.length > 0
        ? openCalls.map((c) => `• طاولة ${c.tableNumber} (${c.hallNameAr}): ${c.callType === 'request_bill' ? 'طلب الفاتورة' : 'نداء كابتن'}`).join('\n')
        : 'لا توجد نداءات معلقة حالياً.';
    const readyLine =
      readyTickets.length > 0
        ? readyTickets.map((t) => `• طلب ${t.orderNumber}${t.tableNumber ? ` لطاولة ${t.tableNumber}` : ''}: جاهز للاستلام من المطبخ`).join('\n')
        : 'لا توجد طلبات جاهزة للتسليم في هذه اللحظة.';

    return {
      id: `sanfor-ops-${Date.now()}`,
      sender: 'sanfor',
      timestamp: nowTime,
      textAr: `حالة الصالة والمطبخ الآن:\n\nالنداءات النشطة (${openCalls.length}):\n${callsLine}\n\nطلبات جاهزة للتقديم (${readyTickets.length}):\n${readyLine}`,
      textEn: `Live Floor & Kitchen Feed:\n\nActive Calls: ${openCalls.length}\nReady Tickets in Kitchen: ${readyTickets.length}`,
      quickReplies: [
        { label: isAr ? 'كم طاولة متاحة؟' : 'Available Tables', query: 'طاولات متاحة' },
        { label: isAr ? 'أشهر الأطباق' : 'Top Dishes', query: 'رشح لي طبق' },
      ],
    };
  }

  // 4. Host Reception & Table Availability
  if (includesTerm(norm, ['طاولة', 'طاولات', 'متاحة', 'حجز', 'استقبال', 'شيك', 'table', 'seat', 'available'])) {
    const available = snap.tables.filter((t) => t.status === 'empty');
    const occupied = snap.tables.filter((t) => t.status === 'occupied');
    const billReq = snap.tables.filter((t) => t.status === 'bill_requested');
    return {
      id: `sanfor-tbl-${Date.now()}`,
      sender: 'sanfor',
      timestamp: nowTime,
      textAr: `موقف الطاولات الفعلي الآن:\n• طاولات جاهزة للتسكين (${available.length}): ${
        available.map((t) => `${t.tableNumber} (${t.seats} مقاعد)`).join('، ') || 'لا يوجد حالياً'
      }\n• طاولات مشغولة حالياً: ${occupied.length}\n• طاولات في انتظار الفاتورة (الشيك): ${billReq.length}`,
      textEn: `Live Floor Tables:\n• Available (${available.length}): ${available.map((t) => t.tableNumber).join(', ')}\n• Occupied: ${occupied.length}\n• Bill Requested: ${billReq.length}`,
      quickReplies: [
        { label: isAr ? 'النداءات المفتوحة' : 'Open Calls', query: 'النداءات' },
        { label: isAr ? 'ترشيحات الضيوف' : 'Chef Specials', query: 'رشح لي طبق' },
      ],
    };
  }

  // 5. Guest Menu Recommendations & Fast Prep
  if (includesTerm(norm, ['رشح', 'ترشيح', 'افضل', 'مميز', 'طبق', 'وجبة', 'اسرع', 'مشروب', 'recommend', 'dish', 'fast', 'signature'])) {
    const fastPicks = [...SOFRA_DISHES_CATALOG].sort((a, b) => a.prepMinutes - b.prepMinutes).slice(0, 2);
    const sigPicks = SOFRA_DISHES_CATALOG.filter((d) => d.isSignature);

    if (includesTerm(norm, ['اسرع', 'سريع', 'fast', 'quick'])) {
      return {
        id: `sanfor-fast-${Date.now()}`,
        sender: 'sanfor',
        timestamp: nowTime,
        textAr: `أسرع اختيارات المطبخ والبار الآن:\n${fastPicks
          .map((d) => `• ${d.nameAr} — يُحضّر خلال ${d.prepMinutes} دقائق ($${d.price.toFixed(2)})`)
          .join('\n')}`,
        textEn: `Fastest Kitchen & Bar Picks:\n${fastPicks
          .map((d) => `• ${d.nameEn} — ${d.prepMinutes} mins ($${d.price.toFixed(2)})`)
          .join('\n')}`,
        quickReplies: [
          { label: isAr ? 'أطباق الشيف الفاخرة' : 'Signature Steaks & Pasta', query: 'رشح لي طبق مميز' },
        ],
      };
    }

    return {
      id: `sanfor-rec-${Date.now()}`,
      sender: 'sanfor',
      timestamp: nowTime,
      textAr: `أشهر ترشيحات الشيف على الثيم الحالي (${snap.activeThemeNameAr}):\n${sigPicks
        .map((d) => `• ${d.nameAr} ($${d.price.toFixed(2)}) — ${d.descAr}`)
        .join('\n')}`,
      textEn: `Chef's Signature Recommendations:\n${sigPicks
        .map((d) => `• ${d.nameEn} ($${d.price.toFixed(2)}) — ${d.descEn}`)
        .join('\n')}`,
      quickReplies: [
        { label: isAr ? 'أسرع أطباق في التحضير' : 'Fastest Prep Times', query: 'أسرع طبق' },
        { label: isAr ? 'نداء الكابتن' : 'Call Captain', query: 'النداءات المفتوحة' },
      ],
    };
  }

  // Fallback smart response
  return {
    id: `sanfor-fallback-${Date.now()}`,
    sender: 'sanfor',
    timestamp: nowTime,
    textAr: `سعدت بسؤالك! بصفتي سنفور الشطور داخل ${snap.establishmentName}، أستطيع مساعدتك فوراً في:\n1. ترشيح الأطباق الأسرع أو الأكثر طلباً مع الإضافات.\n2. متابعة الطاولات المتاحة ونداءات الكابتن وتنبيهات المطبخ.\n3. الرد التلقائي حسب قواعد التغذية من لوحة المنظومة.`,
    textEn: `As Sanfor El-Shatoor inside ${snap.establishmentName}, I can recommend chef dishes, check floor table availability, or summarize active kitchen calls and alerts.`,
    quickReplies: [
      { label: isAr ? 'أشهر أطباق الشيف' : 'Chef Signature Dishes', query: 'رشح لي طبق' },
      { label: isAr ? 'موقف الطاولات الآن' : 'Live Table Status', query: 'طاولات متاحة' },
      { label: isAr ? 'نداءات الصالة والمطبخ' : 'Calls & Ready Orders', query: 'النداءات المفتوحة' },
    ],
  };
}
