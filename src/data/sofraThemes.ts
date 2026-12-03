/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import dishPizzaImg from '../assets/images/dish_neapolitan_pizza_1795708400841.jpg';
import dishBurgerImg from '../assets/images/dish_smash_burger_1795708400580.jpg';
import dishLatteImg from '../assets/images/dish_specialty_latte_1795708401873.jpg';
import dishPastaImg from '../assets/images/dish_truffle_pasta_1795708399771.jpg';
import dishSteakImg from '../assets/images/dish_wagyu_steak_1795708400681.jpg';
import { KdsStationId } from '../domain/types.ts';

export type SofraThemeCategory =
  | 'all'
  | 'editorial-classic'
  | 'visual-cards'
  | 'compact-express'
  | 'interactive-3d'
  | 'heritage-palettes';

export type SofraLayoutVariant =
  | 'bento'
  | 'cards'
  | 'express'
  | 'magazine'
  | 'chat-flow'
  | 'compact-ledger'
  | 'kiosk';

export interface SofraThemeDefinition {
  id: string;
  number: number;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  category: Exclude<SofraThemeCategory, 'all'>;
  layoutVariant: SofraLayoutVariant;
  recommendedColor: string;
  isDarkDefault: boolean;
  isFlagship?: boolean;
  lightPalette: {
    bg: string;
    card: string;
    heading: string;
    text: string;
    accent: string;
    border: string;
  };
  darkPalette: {
    bg: string;
    card: string;
    heading: string;
    text: string;
    accent: string;
    border: string;
  };
}

const BASE_45_THEMES: Omit<SofraThemeDefinition, 'lightPalette' | 'darkPalette'>[] = [
  { id: 'theme-1', number: 1, nameAr: 'الكلاسيكي الملكي', nameEn: 'Classic Royal', descriptionAr: 'واجهة ضيافة متوازنة بهوية كحلي ملكي وأزرار طلب واضحة.', descriptionEn: 'Balanced royal hospitality framing with crisp action controls.', category: 'editorial-classic', layoutVariant: 'cards', recommendedColor: '#0A2A6B', isDarkDefault: false, isFlagship: true },
  { id: 'theme-2', number: 2, nameAr: 'العجلة الدوّارة', nameEn: 'Plate Wheel Showcase', descriptionAr: 'ابراز طبق اليوم بحجم بارز مع تصفية فورية للأقسام.', descriptionEn: 'Spotlight hero plate with rapid category filtering.', category: 'visual-cards', layoutVariant: 'bento', recommendedColor: '#A61C1C', isDarkDefault: false },
  { id: 'theme-3', number: 3, nameAr: 'الحديث العائم', nameEn: 'Modern Float Minimal', descriptionAr: 'معرض أطباق نقي بتفاصيل سعرية واضحة وخفيفة.', descriptionEn: 'Clean editorial menu with crisp white gallery breathing room.', category: 'editorial-classic', layoutVariant: 'cards', recommendedColor: '#111111', isDarkDefault: false },
  { id: 'theme-4', number: 4, nameAr: 'الجريل الداكن', nameEn: 'Dark Grill Obsidian', descriptionAr: 'خلفية فحمية داكنة ولمسات برتقالية جريئة للمشاوي والبرجر.', descriptionEn: 'Matte obsidian layout with warm ember highlights for grills.', category: 'visual-cards', layoutVariant: 'bento', recommendedColor: '#F59E0B', isDarkDefault: true, isFlagship: true },
  { id: 'theme-5', number: 5, nameAr: 'الفخامة الذهبية', nameEn: 'Royal Gold Fine Dining', descriptionAr: 'إطارات ذهبية راقية وأناقة مسائية لمطاعم الفاين دايننج.', descriptionEn: 'Charcoal fine-dining framing with brushed gold accents.', category: 'editorial-classic', layoutVariant: 'magazine', recommendedColor: '#D4AF37', isDarkDefault: true, isFlagship: true },
  { id: 'theme-6', number: 6, nameAr: 'الريلز السينمائي', nameEn: 'Cinematic Dish Reels', descriptionAr: 'بطاقات عمودية عريضة تبرز صور الأطباق كقصص مصوّرة.', descriptionEn: 'Vertical story-inspired dish presentation.', category: 'visual-cards', layoutVariant: 'magazine', recommendedColor: '#E11D48', isDarkDefault: true },
  { id: 'theme-7', number: 7, nameAr: 'الكافيه الهادئ', nameEn: 'Warm Artisan Café', descriptionAr: 'درجات القهوة والبيج الدافئ المثالية للكافيهات والمخابز.', descriptionEn: 'Warm cream & espresso tones tailored for specialty cafés.', category: 'editorial-classic', layoutVariant: 'cards', recommendedColor: '#5C4033', isDarkDefault: false },
  { id: 'theme-8', number: 8, nameAr: 'شبكة بنتو', nameEn: 'Bento Grid Mosaic', descriptionAr: 'بطاقات هندسية متباينة تبرز الأكثر طلباً وعروض الشيف.', descriptionEn: 'Asymmetric Bento tiles spotlighting chef bestsellers.', category: 'visual-cards', layoutVariant: 'bento', recommendedColor: '#0F766E', isDarkDefault: false, isFlagship: true },
  { id: 'theme-9', number: 9, nameAr: 'الطلب السريع Kiosk', nameEn: 'Express Self-Order Kiosk', descriptionAr: 'أزرار + و - مباشرة وفئات سريعة لتقليل وقت الطلب.', descriptionEn: 'High-speed self-ordering layout with instant steppers.', category: 'compact-express', layoutVariant: 'express', recommendedColor: '#DC2626', isDarkDefault: false, isFlagship: true },
  { id: 'theme-10', number: 10, nameAr: 'منيو الجدعنة (الكتيب المصوّر)', nameEn: 'Gadaana Instant Booklet', descriptionAr: 'كتيب تفاعلي سريع بألوان تايجوس والخط العربي المريح.', descriptionEn: 'Warm editorial booklet styled cleanly for high-speed scanning.', category: 'editorial-classic', layoutVariant: 'magazine', recommendedColor: '#E8833A', isDarkDefault: false, isFlagship: true },
  { id: 'theme-11', number: 11, nameAr: 'شات واتساب التفاعلي', nameEn: 'Conversational Chat Menu', descriptionAr: 'تجربة طلب تشبه المحادثة مع فئات سريعة وسلة فورية.', descriptionEn: 'Familiar chat-inspired dish cards and quick add buttons.', category: 'compact-express', layoutVariant: 'chat-flow', recommendedColor: '#128C7E', isDarkDefault: false, isFlagship: true },
  { id: 'theme-12', number: 12, nameAr: 'المجلة الفاخرة', nameEn: 'Editorial Lookbook', descriptionAr: 'عناوين تحريرية فاخرة وتنسيق غني لوصف المكونات.', descriptionEn: 'Magazine editorial composition with storytelling dish notes.', category: 'editorial-classic', layoutVariant: 'magazine', recommendedColor: '#B45309', isDarkDefault: false },
  { id: 'theme-13', number: 13, nameAr: 'الشرائح السريعة', nameEn: 'Floating Express Chips', descriptionAr: 'مناسب للبرجر والوجبات السريعة والتيك أواي.', descriptionEn: 'Built for smash burgers, wraps, and fast takeout flow.', category: 'compact-express', layoutVariant: 'express', recommendedColor: '#DC2626', isDarkDefault: false },
  { id: 'theme-14', number: 14, nameAr: 'بطاقات 3D التفاعلية', nameEn: 'Interactive 3D Spotlight', descriptionAr: 'إضاءة تفاعلية وعمق ثلاثي الأبعاد لبطاقات الأطباق.', descriptionEn: 'Subtle 3D elevation depth for flagship signature menus.', category: 'interactive-3d', layoutVariant: 'bento', recommendedColor: '#D4AF37', isDarkDefault: true },
  { id: 'theme-15', number: 15, nameAr: 'قائمة الأسعار المدمجة', nameEn: 'Compact Price Board', descriptionAr: 'عرض أكبر عدد من الأصناف في شاشة واحدة بوضوح عالٍ.', descriptionEn: 'High-density scannable price list for multi-category menus.', category: 'compact-express', layoutVariant: 'compact-ledger', recommendedColor: '#0F766E', isDarkDefault: false },
  { id: 'theme-16', number: 16, nameAr: 'البروشور الثلاثي المطوي', nameEn: 'Tri-Fold Origami Menu', descriptionAr: 'تقسيم ثلاثي الأعمدة يعرض الأصناف كمنيو مطبوع متكامل.', descriptionEn: 'Structured three-column brochure layout.', category: 'interactive-3d', layoutVariant: 'magazine', recommendedColor: '#B45309', isDarkDefault: false },
  { id: 'theme-17', number: 17, nameAr: 'مسرح العرض 3D', nameEn: '3D Dish Stage Theater', descriptionAr: 'منصة عرض مظلمة تبرز صورة الطبق وتفاصيل السعرات.', descriptionEn: 'Studio theater card spotlight with crisp imagery.', category: 'interactive-3d', layoutVariant: 'bento', recommendedColor: '#00BFFF', isDarkDefault: true },
  { id: 'theme-18', number: 18, nameAr: 'شريط القصص الدائري', nameEn: 'Circular Stories Deck', descriptionAr: 'اختصارات بصرية علوية دائرية للفئات والأطباق الجديدة.', descriptionEn: 'Visual category circles at top for 1-tap jump.', category: 'visual-cards', layoutVariant: 'cards', recommendedColor: '#E11D48', isDarkDefault: false },
  { id: 'theme-19', number: 19, nameAr: 'الحواف المضيئة التفاعلية', nameEn: 'Luminous Border Grid', descriptionAr: 'بطاقات عصرية بإطارات مضيئة ناعمة للمطاعم الحديثة.', descriptionEn: 'Refined luminous border highlights on night surfaces.', category: 'interactive-3d', layoutVariant: 'bento', recommendedColor: '#7C3AED', isDarkDefault: true },
  { id: 'theme-20', number: 20, nameAr: 'الشريط الجانبي المثبت', nameEn: 'Sticky Category Rail', descriptionAr: 'تنقل جانبي سريع للأقسام مع شبكة أطباق مزدوجة.', descriptionEn: 'Persistent category navigation paired with dual grid.', category: 'compact-express', layoutVariant: 'express', recommendedColor: '#15803D', isDarkDefault: false },
  { id: 'theme-21', number: 21, nameAr: 'المسار التسلسلي للوجبات', nameEn: 'Course Progression Flow', descriptionAr: 'ترتيب الأطباق من المقبلات حتى الحلو والمشروبات.', descriptionEn: 'Sequential culinary course flow from starters to dessert.', category: 'editorial-classic', layoutVariant: 'compact-ledger', recommendedColor: '#D97706', isDarkDefault: false },
  { id: 'theme-22', number: 22, nameAr: 'بوابة الغلاف والأقواس', nameEn: 'Arch Cards Showcase', descriptionAr: 'ترويسة ترحيبية دافئة بلمسات معمارية أنيقة.', descriptionEn: 'Arch-framed dish imagery with soft warm contrast.', category: 'editorial-classic', layoutVariant: 'cards', recommendedColor: '#EA580C', isDarkDefault: false },
  { id: 'theme-23', number: 23, nameAr: 'شريط التنقل السفلي الذكي', nameEn: 'Bottom Dock Mobile-First', descriptionAr: 'مصمم لراحة التصفح باليد الواحدة على هواتف الضيوف.', descriptionEn: 'Ergonomic thumb-friendly QR browsing experience.', category: 'compact-express', layoutVariant: 'kiosk', recommendedColor: '#BE185D', isDarkDefault: false },
  { id: 'theme-24', number: 24, nameAr: 'الفصول المطوية', nameEn: 'Accordion Chapters Menu', descriptionAr: 'أقسام منظمة تفتح وتغلق بسهولة للقوائم الكبيرة.', descriptionEn: 'Collapsible category chapters for large hotel menus.', category: 'compact-express', layoutVariant: 'compact-ledger', recommendedColor: '#10B981', isDarkDefault: false },
  { id: 'theme-25', number: 25, nameAr: 'فهرس الوصول السريع', nameEn: 'Rapid Command Index', descriptionAr: 'بحث فوري وفلترة متقدمة بالحساسية الغذائية والمطبخ.', descriptionEn: 'Instant filter bar with allergy & station tags.', category: 'compact-express', layoutVariant: 'express', recommendedColor: '#0284C7', isDarkDefault: true },
  { id: 'theme-26', number: 26, nameAr: 'قائمة السجل الفاخر', nameEn: 'Dotted Bistro Ledger', descriptionAr: 'نقاط تفصيلية بين اسم الطبق والسعر بأسلوب البيسترو الأوروبي.', descriptionEn: 'Classic European bistro dotted price alignment.', category: 'editorial-classic', layoutVariant: 'compact-ledger', recommendedColor: '#991B1B', isDarkDefault: false },
  { id: 'theme-27', number: 27, nameAr: 'اختيارات الشيف الثلاثية', nameEn: 'Chef Signature 3-Up', descriptionAr: 'إبراز 3 أطباق مميزة في الواجهة قبل بقية الفئات.', descriptionEn: 'Three spotlight chef dishes anchored above menu.', category: 'visual-cards', layoutVariant: 'bento', recommendedColor: '#1E3A8A', isDarkDefault: false },
  { id: 'theme-28', number: 28, nameAr: 'فسيفساء البينتو المعماري', nameEn: 'Architectural Bento Split', descriptionAr: 'تقسيم 7/5 غير متماثل للوجبات والعروض المجمعة.', descriptionEn: '7/5 visual bento grid ideal for combos & meals.', category: 'visual-cards', layoutVariant: 'bento', recommendedColor: '#2563EB', isDarkDefault: false },
  { id: 'theme-29', number: 29, nameAr: 'معرض الصور الكامل', nameEn: 'Full-Bleed Photo Gallery', descriptionAr: 'صور عريضة غنية مع نصوص واضحة التباين.', descriptionEn: 'Full-bleed culinary photos with scrim legibility.', category: 'visual-cards', layoutVariant: 'magazine', recommendedColor: '#F97316', isDarkDefault: true },
  { id: 'theme-30', number: 30, nameAr: 'بطاقات الأحجام المباشرة', nameEn: 'Inline Size & Price Cards', descriptionAr: 'اختيار الحجم والإضافات بنقرة واحدة داخل الكارت.', descriptionEn: 'Direct size/modifier selection directly on each card.', category: 'compact-express', layoutVariant: 'express', recommendedColor: '#4F46E5', isDarkDefault: false },
  { id: 'theme-31', number: 31, nameAr: 'واجهة العروض والتوفير', nameEn: 'Promo Vault Deals', descriptionAr: 'إبراز الأسعار قبل وبعد الخصم وعروض الباقات.', descriptionEn: 'Highlights bundle discounts and strikethrough offers.', category: 'visual-cards', layoutVariant: 'bento', recommendedColor: '#DC2626', isDarkDefault: false },
  { id: 'theme-32', number: 32, nameAr: 'مركز خدمة الطاولة الذكي', nameEn: 'Smart Table Service Hub', descriptionAr: 'أزرار نداء الكابتن والشيك والطلب من نفس الشاشة.', descriptionEn: 'Prominent table service triggers paired with ordering.', category: 'compact-express', layoutVariant: 'kiosk', recommendedColor: '#0284C7', isDarkDefault: false },
  { id: 'theme-33', number: 33, nameAr: 'القائمة السريعة المضغوطة', nameEn: 'High-Density Fast List', descriptionAr: 'أسرع واجهة للطلبات المتعددة في الكافيهات المزدحمة.', descriptionEn: 'Ultra-fast multi-item selection list.', category: 'compact-express', layoutVariant: 'compact-ledger', recommendedColor: '#B91C1C', isDarkDefault: false },
  { id: 'theme-34', number: 34, nameAr: 'مكدس البطاقات التفاعلي', nameEn: 'Swipe Deck Cards', descriptionAr: 'استعراض الأطباق ببطاقات كبيرة مرتبة حسب الأفضلية.', descriptionEn: 'Curated stacked highlight cards for featured dishes.', category: 'interactive-3d', layoutVariant: 'magazine', recommendedColor: '#F43F5E', isDarkDefault: true },
  { id: 'theme-35', number: 35, nameAr: 'منصة المدار التفاعلي', nameEn: 'Halo Dock Menu', descriptionAr: 'تنقل سلس وشريط أدوات مركزي لمطاعم الخدمة العصرية.', descriptionEn: 'Centered halo spotlight & clean dock bar.', category: 'interactive-3d', layoutVariant: 'bento', recommendedColor: '#3B82F6', isDarkDefault: true },
  { id: 'theme-36', number: 36, nameAr: 'إضاءة العمق الملاحقة', nameEn: 'Spotlight Z-Depth Grid', descriptionAr: 'تباين دافئ مع إبراز البطاقة النشطة بوضوح.', descriptionEn: 'Elevated card focus when hovering or tapping.', category: 'interactive-3d', layoutVariant: 'bento', recommendedColor: '#F59E0B', isDarkDefault: true },
  { id: 'theme-37', number: 37, nameAr: 'مقارن الوجبات والكمبوهات', nameEn: 'Combo & Portion Compare', descriptionAr: 'واجهة واضحة للمقارنة بين الأحجام الفردية والعائلية.', descriptionEn: 'Clear solo vs sharing meal visual breakdown.', category: 'visual-cards', layoutVariant: 'cards', recommendedColor: '#0D9488', isDarkDefault: false },
  { id: 'theme-38', number: 38, nameAr: 'جدول الأصناف المرن', nameEn: 'Sortable Menu Matrix', descriptionAr: 'ترتيب تلقائي حسب السعر أو الأقسام أو الأكثر مبيعاً.', descriptionEn: 'Sortable culinary matrix with instant filters.', category: 'compact-express', layoutVariant: 'compact-ledger', recommendedColor: '#18181B', isDarkDefault: false },
  { id: 'theme-39', number: 39, nameAr: 'كتاب المنيو المفتوح', nameEn: 'Two-Page Open Book', descriptionAr: 'تقسيم صفحتين للذواقة (الأطباق الرئيسية مقابل المشروبات).', descriptionEn: 'Dual-column open-book spread feel on desktop.', category: 'interactive-3d', layoutVariant: 'magazine', recommendedColor: '#7C2D12', isDarkDefault: false },
  { id: 'theme-40', number: 40, nameAr: 'معاينة الطاولة الواقعية', nameEn: 'Table Surface Simulator', descriptionAr: 'عرض الطبق بأبعاده وحجمه التقريبي لزيادة شهية الضيف.', descriptionEn: 'Plate scale and portion size clarity card.', category: 'interactive-3d', layoutVariant: 'kiosk', recommendedColor: '#14B8A6', isDarkDefault: true },
  { id: 'theme-41', number: 41, nameAr: 'شاشة الطلب الذاتي الكاملة', nameEn: 'Full Touch Kiosk', descriptionAr: 'بطاقات ضخمة مناسبة للشاشات اللمسية في الفروع.', descriptionEn: 'Touchscreen kiosk layout designed for branch lobbies.', category: 'compact-express', layoutVariant: 'kiosk', recommendedColor: '#EA580C', isDarkDefault: false },
  { id: 'theme-42', number: 42, nameAr: 'الإيقاع المزدوج المرن', nameEn: 'Dual Kinetic Grid', descriptionAr: 'شريط أخبار وعروض سريع أعلى قائمة الأصناف.', descriptionEn: 'Featured chef specials banner paired with elastic grid.', category: 'visual-cards', layoutVariant: 'cards', recommendedColor: '#EC4899', isDarkDefault: false },
  { id: 'theme-43', number: 43, nameAr: 'الملصق السويسري الهندسي', nameEn: 'Swiss Bauhaus Menu', descriptionAr: 'تصميم هندسي صارم التنظيم بحدود واضحة وأرقام بارزة.', descriptionEn: 'Swiss typographic grid with sharp architectural lines.', category: 'editorial-classic', layoutVariant: 'compact-ledger', recommendedColor: '#E11D48', isDarkDefault: false },
  { id: 'theme-44', number: 44, nameAr: 'البطاقات المتمددة', nameEn: 'Morphing Expand Cards', descriptionAr: 'توسيع تفاصيل الطبق والمكونات داخل نفس البطاقة.', descriptionEn: 'Inline dish detail expansion with nutrition & recipe notes.', category: 'interactive-3d', layoutVariant: 'cards', recommendedColor: '#059669', isDarkDefault: false },
  { id: 'theme-45', number: 45, nameAr: 'المسرح المنقسم', nameEn: 'Focal Stage + Quick Rail', descriptionAr: 'معاينة مكبرة للطبق المختار بجانب الفهرس الكامل.', descriptionEn: 'Live hero dish inspector side-by-side with menu rail.', category: 'interactive-3d', layoutVariant: 'kiosk', recommendedColor: '#F97316', isDarkDefault: true },
];

// 30 Curated Heritage, Global Hospitality & Signature Palette Editions (Themes 46..75)
const CURATED_30_PALETTES: Array<{
  num: number;
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  layout: SofraLayoutVariant;
  isDark: boolean;
  bg: string;
  card: string;
  heading: string;
  text: string;
  accent: string;
  border: string;
}> = [
  { num: 46, id: 'theme-46', nameAr: 'تايجوس الرسمي الكحلي والبيج', nameEn: 'TYGOS Signature Navy & Cream', descAr: 'الهوية الرسمية لـ Tygos بالكحلي الملكي والبيج الكريمي والأورانج.', descEn: 'Official Tygos Navy, Warm Cream, and Orange CTA harmony.', layout: 'bento', isDark: false, bg: '#F6EFE3', card: '#FFFDF8', heading: '#0A2A6B', text: '#2E2A26', accent: '#FF7A00', border: '#E4D8C5' },
  { num: 47, id: 'theme-47', nameAr: 'طمي أسوان والدفء', nameEn: 'Aswan Terracotta & Clay', descAr: 'ألوان صعيدية دافئة للمطاعم التراثية والمشويات.', descEn: 'Warm earthen clay palette crafted for heritage kitchens.', layout: 'cards', isDark: false, bg: '#FBF7F2', card: '#FFFFFF', heading: '#2B2118', text: '#5E4B3E', accent: '#B85042', border: '#E8DAC8' },
  { num: 48, id: 'theme-48', nameAr: 'نيلي النوبة والرمال', nameEn: 'Nubian Indigo & Sand', descAr: 'تباين أزرق نيلي ورمال ذهبية لطابع نيل سينمائي.', descEn: 'Deep indigo paired with Nile sandstone warmth.', layout: 'magazine', isDark: false, bg: '#F3EBDD', card: '#FBF7EF', heading: '#0E1B3D', text: '#3B4C73', accent: '#14285A', border: '#E6D9C3' },
  { num: 49, id: 'theme-49', nameAr: 'القاهرة الفاطمية (ليلي نحاسي)', nameEn: 'Fatimid Midnight & Brass', descAr: 'ليلي عميق بلمسات نحاسية وذهبية للمطاعم الشرقية.', descEn: 'Midnight brass hospitality framing with rich contrast.', layout: 'magazine', isDark: true, bg: '#0F0E0D', card: '#1F1C19', heading: '#F5EFE6', text: '#C8BFB2', accent: '#C89D54', border: '#332D26' },
  { num: 50, id: 'theme-50', nameAr: 'واحة سيوة والزيتون', nameEn: 'Siwa Salt & Olive Grove', descAr: 'أخضر زيتوني هادئ ومريح للأكل الصحي والسلطات.', descEn: 'Natural olive and salt palette for wholesome eateries.', layout: 'cards', isDark: false, bg: '#F4F6F1', card: '#FFFFFF', heading: '#1F2E1D', text: '#536650', accent: '#4A7C59', border: '#D4DFCE' },
  { num: 51, id: 'theme-51', nameAr: 'البردي والذهب الملكي', nameEn: 'Papyrus & Imperial Gold', descAr: 'أصالة ورق البردي المصري مع ذهبي كلاسيكي.', descEn: 'Egyptian papyrus neutral paired with royal amber gold.', layout: 'compact-ledger', isDark: false, bg: '#F8F4E6', card: '#FCF9F2', heading: '#1C1915', text: '#5E5546', accent: '#9E7B2F', border: '#DFD5B8' },
  { num: 52, id: 'theme-52', nameAr: 'الإسكندرية والبحر المتوسط', nameEn: 'Alexandria Mediterranean', descAr: 'نسيم بحري أزرق نقي مثالي لمطاعم المأكولات البحرية.', descEn: 'Crisp Mediterranean sea tones ideal for seafood dining.', layout: 'bento', isDark: false, bg: '#F5F9FA', card: '#FFFFFF', heading: '#16324F', text: '#4F6D8A', accent: '#1D7874', border: '#CFE0E5' },
  { num: 53, id: 'theme-53', nameAr: 'سيناء والفيروز الدافئ', nameEn: 'Sinai Turquoise & Canyon', descAr: 'فيروزي شاطئي مع ألوان الرمال للمنتجعات والفنادق.', descEn: 'Resort turquoise & canyon palette for beach clubs.', layout: 'cards', isDark: false, bg: '#FBF7F4', card: '#FFFFFF', heading: '#331E18', text: '#755348', accent: '#008080', border: '#E6D3C7' },
  { num: 54, id: 'theme-54', nameAr: 'الاستوديو الليلي Obsidian', nameEn: 'Obsidian Night Atelier', descAr: 'فخامة ليلية عالية التباين للمقاهي والمطاعم الليلية.', descEn: 'Sleek charcoal surfaces for upscale evening dining.', layout: 'bento', isDark: true, bg: '#111113', card: '#202024', heading: '#FAFAFA', text: '#D4D4D8', accent: '#E8833A', border: '#27272A' },
  { num: 55, id: 'theme-55', nameAr: 'الزمرد الملكي Emerald', nameEn: 'Royal Emerald Velvet', descAr: 'أخضر زمردي غني يليق بصالات VIP والفنادق.', descEn: 'Deep emerald velvet palette suited for hotel lounges.', layout: 'magazine', isDark: true, bg: '#0B1915', card: '#162E27', heading: '#ECFDF5', text: '#D1FAE5', accent: '#10B981', border: '#1F4036' },
  { num: 56, id: 'theme-56', nameAr: 'الهدوء الحجري Wabi-Sabi', nameEn: 'Wabi-Sabi Stone Calm', descAr: 'بساطة يابانية بألوان الحجر الدافئ للماتشا والسوشي.', descEn: 'Japanese stone calm tailored for sushi and matcha bars.', layout: 'cards', isDark: false, bg: '#EFECE6', card: '#F8F6F2', heading: '#24221E', text: '#5F5B53', accent: '#7D6E5D', border: '#DDD7CC' },
  { num: 57, id: 'theme-57', nameAr: 'حرير وردي للحلويات', nameEn: 'Patisserie Warm Silk', descAr: 'لمسة ناعمة دافئة لمحلات الحلويات والباتيسري والمخبوزات.', descEn: 'Soft rose silk framing built for bakeries & patisserie.', layout: 'cards', isDark: false, bg: '#FDF8F6', card: '#FFFFFF', heading: '#2E1E1B', text: '#6E5550', accent: '#B45353', border: '#EFE2DE' },
  { num: 58, id: 'theme-58', nameAr: 'البرونزي الداكن Lusion', nameEn: 'Lusion Dark Bronze', descAr: 'برونز معدني داكن لأطباق الستيك والبرجر الفاخر.', descEn: 'Dark bronze aesthetic for craft steakhouses.', layout: 'bento', isDark: true, bg: '#0C0C0E', card: '#16161A', heading: '#F5EFE6', text: '#D4D4D8', accent: '#C8A46B', border: '#2B2822' },
  { num: 59, id: 'theme-59', nameAr: 'الشفق البحري Azure Bay', nameEn: 'Azure Bay Coastal Resort', descAr: 'تدرجات الأزرق الفندقي الهادئ لخدمة الغرف والشاطئ.', descEn: 'Calm resort coastal blues for pool & room service QR.', layout: 'kiosk', isDark: false, bg: '#F0F6FC', card: '#FFFFFF', heading: '#0C2D48', text: '#355070', accent: '#0077B6', border: '#D2E3F3' },
  { num: 60, id: 'theme-60', nameAr: 'الإسبريسو المحمّص', nameEn: 'Roasted Espresso Crema', descAr: 'ألوان بن محمّص وكريمة دافئة لمحامص القهوة المختصة.', descEn: 'Roasted bean tones built for specialty coffee houses.', layout: 'express', isDark: true, bg: '#1A110B', card: '#261911', heading: '#FAF0E6', text: '#DFCBB8', accent: '#D97706', border: '#3E2A1E' },
  { num: 61, id: 'theme-61', nameAr: 'جلاتو الفستق الإيطالي', nameEn: 'Sicilian Pistachio Gelato', descAr: 'فستقي لطيف وكريمي لمتاجر الآيس كريم والكريب.', descEn: 'Fresh Sicilian pistachio & cream for dessert parlors.', layout: 'cards', isDark: false, bg: '#F5F9F4', card: '#FFFFFF', heading: '#1B3A26', text: '#4B6354', accent: '#3F8E57', border: '#D7E6D5' },
  { num: 62, id: 'theme-62', nameAr: 'بيتزا نابولي الحجرية', nameEn: 'Napoli Woodfire Oven', descAr: 'أبيض دافئ مع أحمر طماطم نابولي للبيتزا والباستا.', descEn: 'San Marzano tomato crimson paired with warm dough white.', layout: 'express', isDark: false, bg: '#FFF9F4', card: '#FFFFFF', heading: '#2A1810', text: '#5D4037', accent: '#C62828', border: '#F0DCD1' },
  { num: 63, id: 'theme-63', nameAr: 'بوسفور جريل إسطنبولي', nameEn: 'Bosphorus Ottoman Grill', descAr: 'أحمر عثماني وأزرق عميق للمشويات والشاورما التركية.', descEn: 'Crisp crimson and deep slate for Turkish grills.', layout: 'bento', isDark: false, bg: '#F8F6F2', card: '#FFFFFF', heading: '#1B2232', text: '#4B5563', accent: '#B91C1C', border: '#E5E0D8' },
  { num: 64, id: 'theme-64', nameAr: 'مارينا اليخوت الليلي', nameEn: 'Yacht Marina Nightfall', descAr: 'كحلي ليلي عميق وسماوي خفيف للمطاعم المطلة على البحر.', descEn: 'Deep yacht-club navy with crisp sky accents.', layout: 'magazine', isDark: true, bg: '#071A3D', card: '#12264E', heading: '#F6EFE3', text: '#C9D2E8', accent: '#FF7A00', border: '#203B70' },
  { num: 65, id: 'theme-65', nameAr: 'المعرض الأبيض النقي', nameEn: 'Pure Minimalist Gallery', descAr: 'وضوح تام وصفر تشتيت لصور الأطباق الفائقة.', descEn: 'Gallery white backdrop spotlighting culinary photography.', layout: 'cards', isDark: false, bg: '#FFFFFF', card: '#F7F7F7', heading: '#0A0A0A', text: '#525252', accent: '#111111', border: '#E5E5E5' },
  { num: 66, id: 'theme-66', nameAr: 'بيسترو باريس الصباحي', nameEn: 'Parisian Morning Bistro', descAr: 'أناقة كحلي وعنابي كلاسيكي للفطور والكرواسون.', descEn: 'Left-bank morning elegance for bakeries and bistros.', layout: 'compact-ledger', isDark: false, bg: '#FAF8F5', card: '#FFFFFF', heading: '#1B2A4A', text: '#4A5568', accent: '#9B2226', border: '#E8E2D9' },
  { num: 67, id: 'theme-67', nameAr: 'ترابي صحراوي حديث', nameEn: 'Modern Desert Dunes', descAr: 'درجات الرمل الكثيف والكراميل الدافئ للجلسات العربية.', descEn: 'Sculpted desert sand & caramel palette.', layout: 'cards', isDark: false, bg: '#F5EFE6', card: '#FFFDF9', heading: '#3B2618', text: '#6D5544', accent: '#C06014', border: '#E6D8C5' },
  { num: 68, id: 'theme-68', nameAr: 'نيون الكشك السريع', nameEn: 'Urban Food Truck Express', descAr: 'واجهة جريئة لعربات الطعام السريع والكافيهات الشبابية.', descEn: 'High-contrast dark urban layout for food trucks & burgers.', layout: 'kiosk', isDark: true, bg: '#0D1117', card: '#161B22', heading: '#F0F6FC', text: '#C9D1D9', accent: '#FF7A00', border: '#30363D' },
  { num: 69, id: 'theme-69', nameAr: 'إمبراطوري ياقوتي', nameEn: 'Imperial Ruby Lounge', descAr: 'ياقوتي عميق وإطارات ناعمة للسهرات الراقية.', descEn: 'Deep burgundy slate crafted for evening lounges.', layout: 'magazine', isDark: true, bg: '#160B10', card: '#24131B', heading: '#FDF2F8', text: '#E2C6D3', accent: '#E11D48', border: '#3B1E2B' },
  { num: 70, id: 'theme-70', nameAr: 'شاي ماتشا والياسمين', nameEn: 'Jasmine & Matcha Tea Bar', descAr: 'تدرجات نباتية منعشة لمحلات الشاي والعصائر الطبيعية.', descEn: 'Botanical tea palette with soothing contrast.', layout: 'bento', isDark: false, bg: '#F3F7F2', card: '#FFFFFF', heading: '#193221', text: '#4C6454', accent: '#2D6A4F', border: '#D3E2D4' },
  { num: 71, id: 'theme-71', nameAr: 'بلاتينيوم رجال الأعمال', nameEn: 'Executive Platinum Hotel', descAr: 'مظهر مؤسسي أنيق لقوائم الغداء والاجتماعات الفندقية.', descEn: 'Crisp cool slate & platinum for corporate hotel dining.', layout: 'compact-ledger', isDark: false, bg: '#F1F5F9', card: '#FFFFFF', heading: '#0F172A', text: '#475569', accent: '#0A2A6B', border: '#CBD5E1' },
  { num: 72, id: 'theme-72', nameAr: 'كهرمان وعسل طبيعي', nameEn: 'Amber Honey Breakfast', descAr: 'أجواء إفطار مشرقة بألوان العسل والخبز الطازج.', descEn: 'Warm honey & sunlit cream tailored for breakfast spots.', layout: 'cards', isDark: false, bg: '#FFFBF0', card: '#FFFFFF', heading: '#3E2712', text: '#6D4C2F', accent: '#D97706', border: '#F2E3BD' },
  { num: 73, id: 'theme-73', nameAr: 'المختبر الحديث Graphite', nameEn: 'Graphite Craft Kitchen', descAr: 'رمادي جرافيتي متزن مع سماوي ناعم للمطابخ المعاصرة.', descEn: 'Architectural graphite tone with crisp sky callouts.', layout: 'express', isDark: true, bg: '#14171D', card: '#1E232B', heading: '#F8FAFC', text: '#CBD5E1', accent: '#00BFFF', border: '#2D3542' },
  { num: 74, id: 'theme-74', nameAr: 'بوابة الشيف الكلاسيكية', nameEn: 'Grand Hotel Room Service', descAr: 'قائمة خدمة الغرف الفندقية بتفاصيل دقيقة وسرعة طلب.', descEn: 'Structured hotel in-room dining QR catalog.', layout: 'kiosk', isDark: false, bg: '#F6EFE3', card: '#FFFDF8', heading: '#0A2A6B', text: '#2E2A26', accent: '#0A2A6B', border: '#DFD2BD' },
  { num: 75, id: 'theme-75', nameAr: 'ليالي الشرق الفاخرة', nameEn: 'Arabian Nights Heritage', descAr: 'جماليات ضيافة عربية أصيلة بكحلي ليلي وتأكيدات ذهبية.', descEn: 'Regal Arabian hospitality mood for festive banquets.', layout: 'magazine', isDark: true, bg: '#0A152E', card: '#132449', heading: '#F8F1E1', text: '#D0D9EB', accent: '#D4AF37', border: '#233A6B' },
];

export const SOFRA_THEMES_CATALOG: SofraThemeDefinition[] = [
  ...BASE_45_THEMES.map((t) => ({
    ...t,
    lightPalette: {
      bg: '#F6EFE3',
      card: '#FFFDF8',
      heading: '#0A2A6B',
      text: '#2E2A26',
      accent: t.recommendedColor,
      border: '#E4D8C5',
    },
    darkPalette: {
      bg: '#071A3D',
      card: '#12264E',
      heading: '#F6EFE3',
      text: '#C9D2E8',
      accent: t.recommendedColor === '#111111' ? '#FF7A00' : t.recommendedColor,
      border: '#203B70',
    },
  })),
  ...CURATED_30_PALETTES.map((p) => ({
    id: p.id,
    number: p.num,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    descriptionAr: p.descAr,
    descriptionEn: p.descEn,
    category: 'heritage-palettes' as const,
    layoutVariant: p.layout,
    recommendedColor: p.accent,
    isDarkDefault: p.isDark,
    isFlagship: p.num === 46,
    lightPalette: {
      bg: p.isDark ? '#F6EFE3' : p.bg,
      card: p.isDark ? '#FFFDF8' : p.card,
      heading: p.isDark ? '#0A2A6B' : p.heading,
      text: p.isDark ? '#2E2A26' : p.text,
      accent: p.accent,
      border: p.isDark ? '#E4D8C5' : p.border,
    },
    darkPalette: {
      bg: p.isDark ? p.bg : '#071A3D',
      card: p.isDark ? p.card : '#12264E',
      heading: p.isDark ? p.heading : '#F6EFE3',
      text: p.isDark ? p.text : '#C9D2E8',
      accent: p.accent,
      border: p.isDark ? p.border : '#203B70',
    },
  })),
];

export interface SofraDishItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  categoryAr: string;
  categoryEn: string;
  station: KdsStationId;
  price: number;
  oldPrice?: number;
  prepMinutes: number;
  calories: number;
  image: string;
  isSignature?: boolean;
  modifiersAr: string[];
  modifiersEn: string[];
}

export const SOFRA_DISHES_CATALOG: SofraDishItem[] = [
  {
    id: 'sf-dish-1',
    nameAr: 'ستيك واجيو ترافل ريب آي',
    nameEn: 'Wagyu Truffle Ribeye Steak',
    descAr: 'شريحة لحم واجيو مشوية على الفحم مع زبدة الكمأة السوداء وخضار موسمية.',
    descEn: 'Charcoal-grilled Wagyu ribeye finished with black truffle butter & seasonal greens.',
    categoryAr: 'المشويات والستيك',
    categoryEn: 'Steaks & Grill',
    station: 'grill',
    price: 48.0,
    oldPrice: 54.0,
    prepMinutes: 18,
    calories: 720,
    image: dishSteakImg,
    isSignature: true,
    modifiersAr: ['تسوية متوسطة', 'تسوية كاملة', 'زبدة كمأة إضافية'],
    modifiersEn: ['Medium Rare', 'Well Done', 'Extra Truffle Butter'],
  },
  {
    id: 'sf-dish-2',
    nameAr: 'بيتزا نابولي بوراتا حطب',
    nameEn: 'Woodfired Neapolitan Burrata Pizza',
    descAr: 'عجينة مخمرة 48 ساعة في فرن الحطب مع صلصة سان مارزانو وجبنة بوراتا طازجة.',
    descEn: '48-hour fermented dough baked in woodfire oven with fresh Pugliese burrata.',
    categoryAr: 'الفرن والمخبوزات',
    categoryEn: 'Bakery & Oven',
    station: 'bakery_pastry',
    price: 22.0,
    prepMinutes: 12,
    calories: 640,
    image: dishPizzaImg,
    isSignature: true,
    modifiersAr: ['عجينة رقيقة مقرمشة', 'إضافة عسل حار', 'بدون ريحان'],
    modifiersEn: ['Crispy Thin Crust', 'Hot Honey Drizzle', 'No Basil'],
  },
  {
    id: 'sf-dish-3',
    nameAr: 'باستا ترافل بالكريمة الفاخرة',
    nameEn: 'Artisan Black Truffle Pasta',
    descAr: 'باستا طازجة بصلصة الكمأة السوداء الإيطالية وجبنة البارميجانو المعتقة.',
    descEn: 'Fresh artisanal tagliatelle tossed in aged Parmigiano & black truffle cream.',
    categoryAr: 'الأطباق الرئيسية',
    categoryEn: 'Main Courses',
    station: 'kitchen_hot',
    price: 26.5,
    prepMinutes: 14,
    calories: 590,
    image: dishPastaImg,
    isSignature: true,
    modifiersAr: ['بارميزان إضافي', 'إضافة دجاج مشوي', 'خالية من الثوم'],
    modifiersEn: ['Extra Parmigiano', 'Add Grilled Chicken', 'No Garlic'],
  },
  {
    id: 'sf-dish-4',
    nameAr: 'سماش برجر أنجوس مزدوج',
    nameEn: 'Double Smash Angus Burger',
    descAr: 'شريحتا لحم أنجوس طازج مع جبن شيدر معتق وخبز بريوش محمّص وصوص الشيف.',
    descEn: 'Double seared Angus patties, aged cheddar, toasted brioche & signature sauce.',
    categoryAr: 'برجر وسريع',
    categoryEn: 'Burgers & Express',
    station: 'grill',
    price: 18.5,
    oldPrice: 21.0,
    prepMinutes: 10,
    calories: 780,
    image: dishBurgerImg,
    modifiersAr: ['شيدر مضاعف', 'بدون بصل مكرمل', 'وجبة مع بطاطس'],
    modifiersEn: ['Extra Cheddar', 'No Caramelized Onion', 'Combo w/ Fries'],
  },
  {
    id: 'sf-dish-5',
    nameAr: 'سبانش لاتيه مختص بارد/ساخن',
    nameEn: 'Specialty Roasted Latte',
    descAr: 'إسبريسو بن إثيوبي مختص محمّص طازجاً مع حليب مخملي ونكهة فانيليا.',
    descEn: 'Single-origin Ethiopian specialty espresso folded with silky textured milk.',
    categoryAr: 'القهوة والمشروبات',
    categoryEn: 'Coffee & Bar',
    station: 'bar_drinks',
    price: 7.5,
    prepMinutes: 4,
    calories: 180,
    image: dishLatteImg,
    modifiersAr: ['حليب شوفان', 'مثلج بالثلج', 'دبل شوت إسبريسو'],
    modifiersEn: ['Oat Milk', 'Iced Over Crystal Ice', 'Double Shot'],
  },
];
