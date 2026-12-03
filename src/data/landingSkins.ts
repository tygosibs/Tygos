/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  LandingColorSet,
  LandingLayoutEngine,
  LandingPageContentOverride,
  LandingPageKey,
  LandingSectionCms,
  LandingStudioCmsConfig,
  LandingTypographyConfig,
} from '../domain/types.ts';
import { TYGOS_PACKAGES_CATALOG } from './tygosPackages.ts';

export interface FontOptionSpec {
  id: string;
  labelAr: string;
  labelEn: string;
  sample: string;
}

export const ARABIC_FONT_OPTIONS: FontOptionSpec[] = [
  { id: 'Cairo', labelAr: 'القاهرة (Cairo) — الأساسي', labelEn: 'Cairo (Default)', sample: 'إدارة ضيافة واضحة ومترابطة' },
  { id: 'IBM Plex Sans Arabic', labelAr: 'آي بي إم بليكس عربي', labelEn: 'IBM Plex Sans Arabic', sample: 'وضوح هندسي للشاشات والأرقام' },
  { id: 'Alexandria', labelAr: 'الإسكندرية (Alexandria)', labelEn: 'Alexandria', sample: 'أناقة معاصرة بروح مصرية' },
  { id: 'Tajawal', labelAr: 'تجول (Tajawal)', labelEn: 'Tajawal', sample: 'بساطة ومرونة عالية القراءة' },
  { id: 'Readex Pro', labelAr: 'ريدكس برو (Readex Pro)', labelEn: 'Readex Pro', sample: 'خط حديث مريح للعين' },
  { id: 'Amiri', labelAr: 'أميري (Amiri) — تراثي', labelEn: 'Amiri Heritage', sample: 'أصالة عربية راقية للمطاعم' },
  { id: 'Noto Kufi Arabic', labelAr: 'نوتو كوفي عربي', labelEn: 'Noto Kufi Arabic', sample: 'كوفي معاصر متوازن' },
  { id: 'Changa', labelAr: 'تشانجا (Changa)', labelEn: 'Changa Display', sample: 'عناوين بارزة وحضور قوي' },
];

export const ENGLISH_FONT_OPTIONS: FontOptionSpec[] = [
  { id: 'Plus Jakarta Sans', labelAr: 'بلس جاكارتا سانس — الأساسي', labelEn: 'Plus Jakarta Sans (Default)', sample: 'Built for modern hospitality teams' },
  { id: 'Manrope', labelAr: 'مانروب (Manrope)', labelEn: 'Manrope', sample: 'Crisp geometric clarity' },
  { id: 'Outfit', labelAr: 'أوتفيت (Outfit)', labelEn: 'Outfit', sample: 'Clean architectural headlines' },
  { id: 'DM Sans', labelAr: 'دي إم سانس (DM Sans)', labelEn: 'DM Sans', sample: 'Balanced minimal legibility' },
  { id: 'Playfair Display', labelAr: 'بلايفير ديسبلاي (Luxury)', labelEn: 'Playfair Display', sample: 'Refined editorial hospitality' },
];

export interface LandingSkinPreset {
  id: string;
  nameAr: string;
  nameEn: string;
  category: 'signature' | '3d_kinetic' | 'hospitality' | 'editorial';
  summaryAr: string;
  summaryEn: string;
  layoutEngine: LandingLayoutEngine;
  tilt3D: boolean;
  shineEffect: boolean;
  cardRadiusPx: number;
  lightColors: LandingColorSet;
  darkColors: LandingColorSet;
  arHeadingFont: string;
  arBodyFont: string;
  enHeadingFont: string;
  enBodyFont: string;
}

export const TYGOS_DEFAULT_LIGHT_COLORS: LandingColorSet = {
  bgHex: '#F6EFE3',
  cardHex: '#FFFDF8',
  headingHex: '#0A2A6B',
  textHex: '#2E2A26',
  accentHex: '#FF7A00',
  borderHex: '#E4D8C5',
};

export const TYGOS_DEFAULT_DARK_COLORS: LandingColorSet = {
  bgHex: '#071A3D',
  cardHex: '#12264E',
  headingHex: '#F6EFE3',
  textHex: '#C9D2E8',
  accentHex: '#FF7A00',
  borderHex: '#203B70',
};

export const LANDING_SKINS_CATALOG: LandingSkinPreset[] = [
  {
    id: 'tygos-signature',
    nameAr: 'هوية تايجوس الرسمية (بيج كريمي وكحلي)',
    nameEn: 'TYGOS Official (Creamy Beige & Royal Navy)',
    category: 'signature',
    summaryAr: 'الهوية البصرية المعتمدة: 60% بيج كريمي، 30% كحلي ملكي، و10% أورانج للـ CTA مع دعم ليلي كامل.',
    summaryEn: 'Official TYGOS 60-30-10 palette: creamy beige, royal navy, and focused orange CTAs.',
    layoutEngine: 'tygos-signature',
    tilt3D: false,
    shineEffect: false,
    cardRadiusPx: 18,
    lightColors: { ...TYGOS_DEFAULT_LIGHT_COLORS },
    darkColors: { ...TYGOS_DEFAULT_DARK_COLORS },
    arHeadingFont: 'Cairo',
    arBodyFont: 'Cairo',
    enHeadingFont: 'Plus Jakarta Sans',
    enBodyFont: 'Plus Jakarta Sans',
  },
  {
    id: 'lusion-3d',
    nameAr: 'منظور لوجن التفاعلي 3D',
    nameEn: 'Lusion 3D Perspective',
    category: '3d_kinetic',
    summaryAr: 'بطاقات تفاعلية بعمق 3D ولمعان ضوئي رقيق مع تباين برونزي داكن.',
    summaryEn: 'Interactive 3D tilt depth with subtle shine highlights and rich contrast.',
    layoutEngine: 'lusion-3d',
    tilt3D: true,
    shineEffect: true,
    cardRadiusPx: 20,
    lightColors: { bgHex: '#F5EFE6', cardHex: '#FFFDF9', headingHex: '#1B1917', textHex: '#44403C', accentHex: '#D97706', borderHex: '#E7DCCB' },
    darkColors: { bgHex: '#0C0F18', cardHex: '#151B2B', headingHex: '#FAF7F0', textHex: '#CBD5E1', accentHex: '#F59E0B', borderHex: '#263149' },
    arHeadingFont: 'Alexandria',
    arBodyFont: 'IBM Plex Sans Arabic',
    enHeadingFont: 'Outfit',
    enBodyFont: 'DM Sans',
  },
  {
    id: 'magic-bento',
    nameAr: 'ماجيك بينتو المضيء',
    nameEn: 'Magic Bento Showcase',
    category: '3d_kinetic',
    summaryAr: 'شبكة بينتو غير متماثلة تبرز الباقات السبع بأسلوب عصري مع ميل 3D خفيف.',
    summaryEn: 'Asymmetric Bento grid with glowing edges and subtle motion depth.',
    layoutEngine: 'magic-bento',
    tilt3D: true,
    shineEffect: true,
    cardRadiusPx: 22,
    lightColors: { bgHex: '#F4F3F8', cardHex: '#FFFFFF', headingHex: '#0A2A6B', textHex: '#334155', accentHex: '#FF7A00', borderHex: '#E2E8F0' },
    darkColors: { bgHex: '#06122B', cardHex: '#0E1F45', headingHex: '#F8FAFC', textHex: '#CBD5E1', accentHex: '#00BFFF', borderHex: '#1E3A73' },
    arHeadingFont: 'Cairo',
    arBodyFont: 'Readex Pro',
    enHeadingFont: 'Plus Jakarta Sans',
    enBodyFont: 'Manrope',
  },
  {
    id: 'spotlight-editorial',
    nameAr: 'سبوت لايت التحريري الهادئ',
    nameEn: 'Spotlight Editorial Craft',
    category: 'editorial',
    summaryAr: 'مساحات رحبة وتركيز هادئ على القراءة والوضوح للملاك والمديرين.',
    summaryEn: 'Generous whitespace focused on clean readability and executive clarity.',
    layoutEngine: 'spotlight-editorial',
    tilt3D: false,
    shineEffect: false,
    cardRadiusPx: 14,
    lightColors: { bgHex: '#FAF6EE', cardHex: '#FFFFFF', headingHex: '#1E293B', textHex: '#475569', accentHex: '#0A2A6B', borderHex: '#E6DFD1' },
    darkColors: { bgHex: '#0F172A', cardHex: '#1E293B', headingHex: '#F8FAFC', textHex: '#CBD5E1', accentHex: '#FF7A00', borderHex: '#334155' },
    arHeadingFont: 'Amiri',
    arBodyFont: 'IBM Plex Sans Arabic',
    enHeadingFont: 'Playfair Display',
    enBodyFont: 'DM Sans',
  },
  {
    id: 'snellenberg-motion',
    nameAr: 'سنيلنبرج المعماري',
    nameEn: 'Snellenberg Architectural',
    category: '3d_kinetic',
    summaryAr: 'إيقاع بصري معماري وحواف أنيقة تبرز كل باقة بأسلوب مجلات الأعمال.',
    summaryEn: 'Structured architectural cadence with interactive card surfaces.',
    layoutEngine: 'snellenberg-motion',
    tilt3D: true,
    shineEffect: false,
    cardRadiusPx: 16,
    lightColors: { bgHex: '#F2EFE9', cardHex: '#FAF9F6', headingHex: '#111827', textHex: '#374151', accentHex: '#EA580C', borderHex: '#DFD9CE' },
    darkColors: { bgHex: '#090D16', cardHex: '#121927', headingHex: '#F3EFE6', textHex: '#CBD5E1', accentHex: '#FF7A00', borderHex: '#1F2937' },
    arHeadingFont: 'Noto Kufi Arabic',
    arBodyFont: 'Cairo',
    enHeadingFont: 'Manrope',
    enBodyFont: 'Plus Jakarta Sans',
  },
  {
    id: 'cult-avant',
    nameAr: 'كالت الطليعي الجريء',
    nameEn: 'Cult Avant-Garde',
    category: 'hospitality',
    summaryAr: 'حدود واضحة وتباين جريء يناسب براندات البرجر والكافيهات السريعة.',
    summaryEn: 'Crisp high-contrast framing for vibrant quick-service and cafe brands.',
    layoutEngine: 'cult-avant',
    tilt3D: false,
    shineEffect: true,
    cardRadiusPx: 12,
    lightColors: { bgHex: '#F5F2EB', cardHex: '#FFFFFF', headingHex: '#064E3B', textHex: '#1F2937', accentHex: '#059669', borderHex: '#D1D5DB' },
    darkColors: { bgHex: '#051A14', cardHex: '#0B2B21', headingHex: '#ECFDF5', textHex: '#D1FAE5', accentHex: '#FF7A00', borderHex: '#134E3A' },
    arHeadingFont: 'Changa',
    arBodyFont: 'Tajawal',
    enHeadingFont: 'Outfit',
    enBodyFont: 'DM Sans',
  },
  {
    id: 'eldora-luxury',
    nameAr: 'إلدورا للفخامة الفندقية',
    nameEn: 'Eldora Luxury Hospitality',
    category: 'hospitality',
    summaryAr: 'تصميم راقٍ للفنادق والمنتجعات ومطاعم الفاين دايننج.',
    summaryEn: 'Refined visual restraint designed for luxury resorts and fine dining.',
    layoutEngine: 'eldora-luxury',
    tilt3D: false,
    shineEffect: true,
    cardRadiusPx: 16,
    lightColors: { bgHex: '#F7F3EA', cardHex: '#FFFEFA', headingHex: '#1C1917', textHex: '#57534E', accentHex: '#B45309', borderHex: '#E5DEC9' },
    darkColors: { bgHex: '#100E0C', cardHex: '#1C1915', headingHex: '#F7F3EA', textHex: '#D6D3D1', accentHex: '#F59E0B', borderHex: '#332C24' },
    arHeadingFont: 'Amiri',
    arBodyFont: 'Alexandria',
    enHeadingFont: 'Playfair Display',
    enBodyFont: 'Plus Jakarta Sans',
  },
  {
    id: 'roast-specialty',
    nameAr: 'محمصة القهوة المختصة',
    nameEn: 'Roast Specialty Coffee',
    category: 'hospitality',
    summaryAr: 'ألوان الإسبريسو والكريم الدافئة المصممة للكافيهات والمخابز.',
    summaryEn: 'Espresso and warm cream tones crafted for specialty coffee & bakeries.',
    layoutEngine: 'roast-specialty',
    tilt3D: false,
    shineEffect: false,
    cardRadiusPx: 20,
    lightColors: { bgHex: '#F4EDE4', cardHex: '#FFFBF5', headingHex: '#3E2723', textHex: '#5D4037', accentHex: '#D84315', borderHex: '#E0D2C3' },
    darkColors: { bgHex: '#1A110E', cardHex: '#281B16', headingHex: '#F4EDE4', textHex: '#D7CCC8', accentHex: '#FF8A3D', borderHex: '#422D25' },
    arHeadingFont: 'Tajawal',
    arBodyFont: 'Cairo',
    enHeadingFont: 'DM Sans',
    enBodyFont: 'Manrope',
  },
  {
    id: 'cairo-atelier',
    nameAr: 'أتليه القاهرة المعاصر',
    nameEn: 'Cairo Craft Atelier',
    category: 'editorial',
    summaryAr: 'توازن بين الكحلي الدافئ ولمسات النحاس المصرية الأنيقة.',
    summaryEn: 'Warm Nile indigo balanced with artisanal copper hospitality accents.',
    layoutEngine: 'cairo-atelier',
    tilt3D: false,
    shineEffect: false,
    cardRadiusPx: 16,
    lightColors: { bgHex: '#F6F0E4', cardHex: '#FFFDFA', headingHex: '#0A2A6B', textHex: '#33302A', accentHex: '#C25918', borderHex: '#E5D8C1' },
    darkColors: { bgHex: '#091B3A', cardHex: '#132952', headingHex: '#F6F0E4', textHex: '#CBD5E1', accentHex: '#FF7A00', borderHex: '#213D73' },
    arHeadingFont: 'Alexandria',
    arBodyFont: 'Cairo',
    enHeadingFont: 'Plus Jakarta Sans',
    enBodyFont: 'Manrope',
  },
  {
    id: 'swiss-grid',
    nameAr: 'الشبكة السويسرية الدقيقة (0px)',
    nameEn: 'Neo-Swiss Square Grid',
    category: 'editorial',
    summaryAr: 'زوايا هندسية حادة 0px تمنح انطباعاً نظامياً ومالياً صارماً.',
    summaryEn: 'Sharp 0px corners built for precise financial & analytical visibility.',
    layoutEngine: 'swiss-grid',
    tilt3D: false,
    shineEffect: false,
    cardRadiusPx: 0,
    lightColors: { bgHex: '#F5F4F0', cardHex: '#FFFFFF', headingHex: '#0A2A6B', textHex: '#1F2937', accentHex: '#FF7A00', borderHex: '#CBD5E1' },
    darkColors: { bgHex: '#071530', cardHex: '#0F2145', headingHex: '#F8FAFC', textHex: '#CBD5E1', accentHex: '#FF7A00', borderHex: '#1E3A70' },
    arHeadingFont: 'IBM Plex Sans Arabic',
    arBodyFont: 'IBM Plex Sans Arabic',
    enHeadingFont: 'Manrope',
    enBodyFont: 'DM Sans',
  },
  {
    id: 'aceternity-3d',
    nameAr: 'بطاقات أسيتيرنيتي الطائرة',
    nameEn: 'Aceternity 3D Spotlight',
    category: '3d_kinetic',
    summaryAr: 'تفاعل ديناميكي عند التمرير مع زوايا مستديرة وإضاءة عصرية.',
    summaryEn: 'Dynamic 3D spotlight cards tailored for energetic multi-branch groups.',
    layoutEngine: 'aceternity-3d',
    tilt3D: true,
    shineEffect: true,
    cardRadiusPx: 24,
    lightColors: { bgHex: '#F6EFE3', cardHex: '#FFFFFF', headingHex: '#0A2A6B', textHex: '#2E2A26', accentHex: '#FF7A00', borderHex: '#E4D8C5' },
    darkColors: { bgHex: '#050F24', cardHex: '#0E1E42', headingHex: '#F6EFE3', textHex: '#C9D2E8', accentHex: '#00BFFF', borderHex: '#203B70' },
    arHeadingFont: 'Cairo',
    arBodyFont: 'Readex Pro',
    enHeadingFont: 'Outfit',
    enBodyFont: 'Plus Jakarta Sans',
  },
  {
    id: 'oud-botanical',
    nameAr: 'دار العود والزمرد الداكن',
    nameEn: 'Oud & Botanical Lounge',
    category: 'hospitality',
    summaryAr: 'عمق أخضر زمردي هادئ يناسب اللاونج والمطاعم الراقية.',
    summaryEn: 'Deep emerald elegance tailored for upscale dining and lounges.',
    layoutEngine: 'oud-botanical',
    tilt3D: false,
    shineEffect: false,
    cardRadiusPx: 18,
    lightColors: { bgHex: '#F2F5F2', cardHex: '#FFFFFF', headingHex: '#064E3B', textHex: '#1F2937', accentHex: '#B45309', borderHex: '#D1DDD3' },
    darkColors: { bgHex: '#071A15', cardHex: '#0F2921', headingHex: '#ECFDF5', textHex: '#D1FAE5', accentHex: '#F59E0B', borderHex: '#1B4336' },
    arHeadingFont: 'Amiri',
    arBodyFont: 'Tajawal',
    enHeadingFont: 'Playfair Display',
    enBodyFont: 'Manrope',
  },
];

export const DEFAULT_LANDING_TYPOGRAPHY: LandingTypographyConfig = {
  arHeadingFont: 'Cairo',
  arBodyFont: 'Cairo',
  enHeadingFont: 'Plus Jakarta Sans',
  enBodyFont: 'Plus Jakarta Sans',
  headingWeight: 800,
  bodyWeight: 500,
  headingScale: 100,
  bodyScale: 100,
};

export const DEFAULT_LANDING_SECTIONS: LandingSectionCms[] = [
  {
    id: 'packages',
    labelAr: 'الباقات السبع المرنة',
    labelEn: 'Seven Flexible Modules',
    subtitleAr: 'ابدأ بأي باقة تناسب نشاطك الحالي، وتوسع لباقي الباقات أوتوماتيكياً من نفس الحساب بدون إعادة تسجيل.',
    subtitleEn: 'Start with any module your venue needs today and expand anytime from the exact same account.',
    visible: true,
    backgroundImageUrl: '',
    backgroundOpacity: 0.14,
  },
  {
    id: 'interconnection',
    labelAr: 'ترابط الحسابات والتشغيل والمعادلات',
    labelEn: 'Live Operational & Financial Linkage',
    subtitleAr: 'كل طلب في سفرة QR أو الكاشير يحدّث المطبخ KDS، ويخصم من المخزون، ويرحّل الإيراد والضريبة والتكلفة تلقائياً.',
    subtitleEn: 'Every order flows directly into KDS, warehouse stock deduction, recipe costing, and accounting.',
    visible: true,
    backgroundImageUrl: '',
    backgroundOpacity: 0.12,
  },
  {
    id: 'single_account',
    labelAr: 'تسجيل واحد يفتح المنظومة بالكامل',
    labelEn: 'One Account Across Every Package',
    subtitleAr: 'لا حاجة لتسجيل حساب جديد عند ترقية باقتك — تفعيل فوري وأوتوماتيكي لكل الوحدات على نفس الكود.',
    subtitleEn: 'Never register twice when expanding your plan — instant automatic activation on your existing venue code.',
    visible: true,
    backgroundImageUrl: '',
    backgroundOpacity: 0.12,
  },
];

function buildInitialPages(): Record<LandingPageKey, LandingPageContentOverride> {
  const pages: Partial<Record<LandingPageKey, LandingPageContentOverride>> = {
    hub: {
      pageKey: 'hub',
      visible: true,
      kickerAr: 'منظومة تايجوس المتكاملة لإدارة المطاعم والفنادق',
      kickerEn: 'TYGOS Complete Hospitality Operating Ecosystem',
      headlineAr: 'نظام واحد يربط المنيو والصالة والمطبخ بالتكاليف والحسابات لحظة بلحظة',
      headlineEn: 'One Unified System Connecting Guest Menus, Floor KDS, Costs, and Finance',
      subtitleAr:
        'اختر الباقة التي تحتاجها الآن — سواء كافيه صغير، مطعم، عربة سريعة، أو سلسلة فندقية — وسجّل مرة واحدة فقط مع قابلية التوسع التلقائي في أي وقت.',
      subtitleEn:
        'Start with the exact module you need today — from a boutique cafe to a multi-branch hotel — with one unified account and effortless expansion.',
      ctaLabelAr: 'ابدأ التسجيل الموحد الآن',
      ctaLabelEn: 'Start Unified Registration',
      showcaseMediaUrl: '/assets/aistudio/Tygos_program_logo_5b286131.png',
      heroBgImageUrl: '',
      heroBgOpacity: 0.15,
    },
  };

  TYGOS_PACKAGES_CATALOG.forEach((pkg) => {
    pages[pkg.id] = {
      pageKey: pkg.id,
      visible: true,
      kickerAr: `باقة ${pkg.name.ar} ضمن منظومة تايجوس`,
      kickerEn: `${pkg.name.en} Module · TYGOS Ecosystem`,
      headlineAr: pkg.tagline.ar,
      headlineEn: pkg.tagline.en,
      subtitleAr: pkg.summary.ar,
      subtitleEn: pkg.summary.en,
      ctaLabelAr: `اشترك في باقة ${pkg.name.ar}`,
      ctaLabelEn: `Start with ${pkg.name.en}`,
      showcaseMediaUrl:
        pkg.id === 'sofra_qr'
          ? '/assets/soufra/soufra_QR_logo_218efa08.png'
          : '/assets/aistudio/Tygos_program_logo_5b286131.png',
      heroBgImageUrl: '',
      heroBgOpacity: 0.15,
    };
  });

  return pages as Record<LandingPageKey, LandingPageContentOverride>;
}

export const DEFAULT_LANDING_CMS_CONFIG: LandingStudioCmsConfig = {
  activeSkinId: 'tygos-signature',
  layoutEngine: 'tygos-signature',
  cardRadiusPx: 18,
  tilt3D: false,
  shineEffect: false,
  useCustomColors: false,
  lightColors: { ...TYGOS_DEFAULT_LIGHT_COLORS },
  darkColors: { ...TYGOS_DEFAULT_DARK_COLORS },
  typography: { ...DEFAULT_LANDING_TYPOGRAPHY },
  sections: DEFAULT_LANDING_SECTIONS,
  pages: buildInitialPages(),
};
