/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AiAssistantMessage,
  AiKnowledgeItem,
  AssistantLiveContext,
  DiagnosticQueryId,
  HelpArticle,
} from '../domain/types.ts';
import { UserRole } from '../types/index.ts';
import { getSection12Diagnostic } from './profitabilityEngine.ts';

export const VIEW_DIRECTORY_META: Record<
  string,
  { titleAr: string; titleEn: string; descAr: string; descEn: string }
> = {
  landing: {
    titleAr: 'صفحات الهبوط والباقات السبع',
    titleEn: 'Landing Hub & 7 Packages',
    descAr: 'الصفحة التعريفية الرئيسية وصفحات الباقات السبع المنفصلة (سفرة QR، POS والصالة، تكاليفي، حساباتي، HR & CRM، ERP الشامل، أونرز) مع التسجيل الموحد.',
    descEn: 'Main landing hub and 7 dedicated package pages (Sofra QR, POS & Floor KDS, Takalifi, Hisabati, HR & CRM, Complete ERP, Owners BI) with single-account signup.',
  },
  dashboard: {
    titleAr: 'الرئيسية والاختصارات',
    titleEn: 'Home & Overview',
    descAr: 'ملخص المبيعات اليومية، حالة الطاولات، التوصيات الذكية، ومؤشرات التكاليف والأرباح.',
    descEn: 'Daily sales metrics, floor status, smart recommendations, and profit & cost overview.',
  },
  pos: {
    titleAr: 'الكاشير والطلبات',
    titleEn: 'POS & Orders',
    descAr: 'شاشة البيع السريع، إدارة الطاولات، الطلبات المحلية والسفري والتوصيل، وتحصيل الفواتير.',
    descEn: 'Point of sale billing, floor tables, dine-in/takeaway/delivery orders, and checkout.',
  },
  sofra_menu: {
    titleAr: 'منيو سفرة QR والـ 75 ثيم',
    titleEn: 'Sofra QR & 75+ Themes',
    descAr: 'قائمة الطعام التفاعلية بالباركود للضيوف (صالة وتيك أواي وديلفري) مع مكتبة 75 تصميماً وربط مباشر بـ سنفور الشطور والمطبخ.',
    descEn: 'Interactive QR guest menu supporting dine-in/takeaway/delivery with 75+ themes and live KDS & Sanfor integration.',
  },
  floor_ops: {
    titleAr: 'الصالة والكابتن والمطبخ KDS',
    titleEn: 'Floor, Captain & KDS',
    descAr: 'إدارة الطاولات ورموز QR، شاشة الكابتن لنداءات الضيوف، شاشة الاستقبال والهوست، ومحطات تحضير المطبخ والبار.',
    descEn: 'Unified table QR generator, Captain floor calls, Host reception seating, and multi-station Kitchen KDS.',
  },
  menu: {
    titleAr: 'المنيو ومكونات الأطباق',
    titleEn: 'Menu & Recipes',
    descAr: 'تفصيل مكونات كل طبق، حساب التكلفة الفعلية للوجبة، هامش الربح، وتعليمات التحضير.',
    descEn: 'Dish ingredients, exact portion cost breakdown, gross margin, and chef prep guides.',
  },
  cost_control: {
    titleAr: 'التكاليف والهالك',
    titleEn: 'Costs & Waste',
    descAr: 'مقارنة الاستهلاك النظري بالفعلي، تحليل فروقات المخزن، وحاسبة اختبار الأسعار والأرباح.',
    descEn: 'Theoretical vs actual usage variance, waste auditing, and price & margin calculator.',
  },
  inventory: {
    titleAr: 'المخازن والجرد',
    titleEn: 'Inventory & Warehouses',
    descAr: 'أرصدة المستودعات، الجرد الفعلي، حدود إعادة الطلب، والتحويلات بين المخازن.',
    descEn: 'Warehouse balances, stock counts, reorder levels, and inter-store transfers.',
  },
  purchasing: {
    titleAr: 'المشتريات والموردين',
    titleEn: 'Purchasing & Vendors',
    descAr: 'أوامر الشراء، استلام البضائع، مقارنة أسعار الموردين، وأرصدة الدائنين.',
    descEn: 'Purchase orders, deliveries, vendor pricing comparison, and supplier payables.',
  },
  finance: {
    titleAr: 'الحسابات والأرباح',
    titleEn: 'Finance & Accounts',
    descAr: 'دليل الحسابات، القيود اليومية التلقائية، وميزان المراجعة.',
    descEn: 'Chart of accounts, automated journal entries, and trial balance.',
  },
  tax: {
    titleAr: 'الضرائب والفواتير',
    titleEn: 'Taxes & Invoices',
    descAr: 'حساب ضريبة المبيعات والمشتريات، الإقرارات الضريبية، والفواتير الإلكترونية.',
    descEn: 'Sales & purchase VAT tracking, tax returns, and electronic documents.',
  },
  hr: {
    titleAr: 'الموظفين والرواتب',
    titleEn: 'Staff & Payroll',
    descAr: 'دليل الطاقم، الورديات والحضور، وفصل العمالة المباشرة عن الإدارية في مسير الرواتب.',
    descEn: 'Team roster, shifts & attendance, and monthly payroll run.',
  },
  crm: {
    titleAr: 'العملاء وبرامج الولاء',
    titleEn: 'Guests & Loyalty',
    descAr: 'ملفات الضيوف، سجل الزيارات، نقاط المكافآت، ومستويات العضوية.',
    descEn: 'Guest profiles, dining history, loyalty points, and membership tiers.',
  },
  chat: {
    titleAr: 'محادثات فريق العمل',
    titleEn: 'Team Chat',
    descAr: 'قنوات التواصل الفوري بين المطبخ والصالة والإدارة لتسريع الخدمة.',
    descEn: 'Instant team channels linking kitchen, floor staff, and management.',
  },
  super_admin: {
    titleAr: 'إدارة المنشآت',
    titleEn: 'Establishments Control',
    descAr: 'متابعة كافة المنشآت المسجلة، حالات الاشتراك، وجلسات الدعم الفني.',
    descEn: 'Global tenant oversight, subscription health, and support sessions.',
  },
  login: {
    titleAr: 'تسجيل الدخول',
    titleEn: 'Sign In',
    descAr: 'بوابة الدخول الآمن لمنظومة تايجوس أو تسجيل منشأة ضيافة جديدة.',
    descEn: 'Secure workspace sign-in or new hospitality business onboarding.',
  },
};

// -------------------------------------------------------------
// BILINGUAL HELP ARTICLES (Shared Knowledge Base)
// -------------------------------------------------------------
export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'art-recipe-costing',
    slug: 'recipe-true-costing',
    module: 'menu',
    category: 'recipes',
    titleAr: 'دليل حساب التكلفة الحقيقية للمنتج (True Product Cost)',
    titleEn: 'Comprehensive True Product Costing Guide',
    summaryAr: 'كيف تحسب منظومة Tygos تكلفة الطبق من أصغر مدخل تشغيلي (المياه والطاقة) حتى صافي الربحية.',
    summaryEn: 'How Tygos calculates plate cost from smallest operational input (water, energy) to net profit.',
    contentAr: `تعتمد Tygos صيغة التكلفة الشاملة التي تتجاوز سعر شراء المكونات فقط:
1. تكلفة المواد الخام الصافية مخصوماً منها نسبة الفاقد والهالك (Yield & Trim Loss).
2. تكلفة مواد التعبئة والتغليف (علب، أكياس، ورق طعام).
3. تكلفة العمالة المباشرة (دقائق التحضير الفعلي مضروبة في أجر الدقيقة).
4. حصة العمالة غير المباشرة ومصاريف الإشراف.
5. استهلاك المنافع والمرافق: المياه، الكهرباء، وغاز الطهي (From One Drop of Water to Profit).
6. المواد الاستهلاكية وأدوات النظافة والتعقيم.`,
    contentEn: `Tygos uses an all-inclusive cost formula that goes beyond raw ingredient purchasing price:
1. Net ingredient cost adjusted for prep scrap and yield loss.
2. Packaging components (boxes, wraps, containers).
3. Direct kitchen/bar labor (actual prep minutes multiplied by minute wage rate).
4. Indirect supervisory labor allocation.
5. Utility absorption: culinary water, refrigeration power, and cooking gas.
6. Station consumables and sanitation supplies.`,
    stepsAr: [
      'افتح شاشة "قائمة الطعام والوصفات" واختر الصنف المطلوب.',
      'راجع جدول المكونات وتأكد من تحديد نسبة الفاقد لكل مكون خام بدقة.',
      'حدد وقت التحضير المباشر بالدقائق ليقوم النظام باحتساب تكلفة العمالة تلقائياً.',
      'اطلع على بطاقة "التكلفة الحقيقية للوجبة" لمقارنة هامش الربح بالسعر المستهدف.',
    ],
    stepsEn: [
      'Navigate to Menu & Recipes and select the target item.',
      'Review ingredient table and confirm scrap/waste trim percentages.',
      'Enter active prep minutes for automated labor cost absorption.',
      'Inspect the True Product Cost card to compare margin against target benchmark.',
    ],
    commonMistakesAr: [
      'إهمال نسبة الفاقد في تنظيف اللحوم والخضار مما يؤدي لتسعير منخفض غير حقيقي.',
      'تجاهل تكلفة التغليف للطلبات الخارجية والسفري.',
      'عدم تحديث أسعار الوصفة عند ارتفاع فواتير الموردين.',
    ],
    commonMistakesEn: [
      'Omitting butchery trim loss which results in understated menu portion cost.',
      'Ignoring packaging costs on takeaway and delivery orders.',
      'Failing to create a new recipe version when supplier prices shift.',
    ],
    lastUpdated: '2026-11-03',
  },
  {
    id: 'art-theoretical-variance',
    slug: 'theoretical-vs-actual-consumption',
    module: 'cost_control',
    category: 'cost_control',
    titleAr: 'مقارنة الاستهلاك النظري بالفعلي وتشخيص الانحرافات',
    titleEn: 'Theoretical vs. Actual Consumption & Variance Diagnosis',
    summaryAr: 'طريقة احتساب استهلاك الوصفات النظري ومقارنته بحركات المخزن الفعلية لتحديد مواطن الهدر.',
    summaryEn: 'How recipe theoretical usage is reconciled with warehouse stock transactions to flag variance.',
    contentAr: `يقوم محرك Tygos بضرب عدد الوجبات المباعة عبر شاشات POS في مكونات الوصفة المعيارية المعتمدة لحساب (الاستهلاك النظري)، ثم يقارنه بسجلات الصرف والجرد الفعلي للمستودعات.
إذا ظهر انحراف موجب (استهلاك فعلي أعلى من النظري)، يقترح النظام أسباباً احتمالية تشمل:
- زيادة حجم الحصص (Over-portioning).
- هالك غير مسجل في خط التحضير (Unrecorded Waste).
- اختلاف في كثافة أو وحدة القياس (Unit Conversion Error).
- فاقد ذبائح وتجهيز (Yield Trim).`,
    contentEn: `The Tygos engine multiplies POS check sales by active standard recipes to establish Theoretical Consumption, comparing it directly to physical warehouse stock depletion.
When positive variance occurs (actual usage exceeds theoretical), the engine calculates root cause probabilities:
- Over-portioning on service line.
- Unrecorded prep waste.
- Packaging or unit conversion mismatch.
- Butchery and yield extraction differences.`,
    stepsAr: [
      'افتح شاشة "مراقبة التكاليف والانحراف".',
      'اختر مركز التكلفة أو القسم المطلوب (مطبخ، بار، مخبز).',
      'راجع عمود "الانحراف المالي" لمعرفة المكونات الأعلى تأثيراً على الربحية.',
      'انقر على أي مكون لعرض بطاقة تحليل الأسباب المحتملة والإجراء التصحيحي المقترح.',
    ],
    stepsEn: [
      'Open Cost Control & Variance module.',
      'Filter by department cost center (Kitchen, Bar, Bakehouse).',
      'Sort by Variance Cost Value to identify high-impact ingredients.',
      'Click on any item to view root cause diagnosis and recommended action.',
    ],
    commonMistakesAr: [
      'افتراض أن كل انحراف هو سرقة دون فحص موازين التحضير ونسب الهالك.',
      'تأخير تسجيل الجرد الفعلي للمستودع مما يشوه المقارنة الزمنية.',
    ],
    commonMistakesEn: [
      'Assuming variance is shrinkage without checking portion scale calibration.',
      'Delaying stocktake entry which distorts operational alignment.',
    ],
    lastUpdated: '2026-11-03',
  },
  {
    id: 'art-privileged-security',
    slug: 'privileged-access-security',
    module: 'security',
    category: 'security',
    titleAr: 'سياسة الأمان وطلب التصريح المؤقت (بدون مشاركة كلمات المرور)',
    titleEn: 'Security Policy & Temporary Privileged Access (No Password Sharing)',
    summaryAr: 'البروتوكول الأمني المعتمد لطلب تصريح مؤقت ومحدد المدة للوصول للسجلات المحمية.',
    summaryEn: 'Authorized protocol for requesting timed, audited privilege escalation without sharing passwords.',
    contentAr: `تمنع منظومة Tygos مشاركة كلمات المرور أو طلب كلمة مرور مدير آخر نهائياً.
بدلاً من ذلك:
1. يقدم الموظف طلب تصريح أمني عبر النظام مبيناً السبب والمدة المطلوبة بالدقائق.
2. يتلقى المدير المسؤول أو المشرف إشعاراً فورياً للقبول أو الرفض مع سبب معلل.
3. عند الموافقة، يولد النظام جلسة مؤقتة محددة بوقت وجهاز ومسجلة في سجل التدقيق الأمني المشفر.`,
    contentEn: `Tygos strictly forbids credential sharing or requesting manager passwords.
Instead:
1. The user generates a timed privilege request with explicit business justification.
2. The designated administrator receives real-time notification to approve or reject with reason.
3. Upon approval, a temporary cryptographic session token is issued and logged in the immutable audit trail.`,
    stepsAr: [
      'عند محاولة الوصول لشاشة أو بيان محمي، انقر على زر "طلب تصريح وصول مؤقت".',
      'حدد المورد المطلوب واكتب سبب الطلب والمدة بالدقائق (مثلاً 15 دقيقة).',
      'يقوم المدير المعتمد بمراجعة الطلب والموافقة عليه من مركز التحكم.',
    ],
    stepsEn: [
      'Upon accessing a protected resource, click "Request Privileged Access".',
      'Select resource, enter clear justification and duration in minutes.',
      'Authorized administrator approves via real-time security cockpit.',
    ],
    commonMistakesAr: [
      'مشاركة بيانات تسجيل الدخول بين الموظفين يعرض المنشأة لمخاطر أمنية ويلغي الضمان.',
      'طلب صلاحيات دائمة لأعمال مؤقتة.',
    ],
    commonMistakesEn: [
      'Sharing login credentials creates severe compliance breaches and audit failures.',
      'Requesting permanent role changes for short one-time tasks.',
    ],
    lastUpdated: '2026-11-03',
  },
];

// -------------------------------------------------------------
// KNOWLEDGE ITEMS FOR TYGOS AI ASSISTANT
// -------------------------------------------------------------
export const KNOWLEDGE_ITEMS: AiKnowledgeItem[] = [
  {
    id: 'k-food-cost',
    entityType: 'cost_concept',
    keywordAr: 'تكلفة الطعام',
    keywordEn: 'food cost',
    synonymsAr: ['تكلفة الاغذية', 'فود كوست', 'نسبة التكلفة', 'الفود كوست', 'تكلفة الوصفة'],
    synonymsEn: ['cogs', 'recipe cost', 'plate cost', 'dish cost'],
    misspellings: ['فودكوست', 'فود كست', 'foodcost', 'fod cost'],
    descriptionAr: 'نسبة تكلفة المكونات والمواد الخام والتحضير إلى سعر بيع الطبق للمستهلك.',
    descriptionEn: 'The percentage of raw ingredient, packaging, and prep cost relative to menu selling price.',
    targetView: 'cost_control',
    requiredRoles: ['tenant_admin', 'general_manager', 'cost_accountant', 'kitchen_manager', 'financial_manager', 'super_admin'],
    helpArticleSlug: 'recipe-true-costing',
    contextActionsAr: [
      { label: 'عرض مؤشرات تكلفة الطعام', action: 'NAV:cost_control' },
      { label: 'فتح حاسبة مكونات الأطباق', action: 'NAV:menu' },
      { label: 'فتح حاسبة اختبار الأسعار والأرباح', action: 'ACTION:simulation' },
    ],
    contextActionsEn: [
      { label: 'View Food Cost KPIs', action: 'NAV:cost_control' },
      { label: 'Open Dish Ingredients', action: 'NAV:menu' },
      { label: 'Open Price & Margin Calculator', action: 'ACTION:simulation' },
    ],
  },
  {
    id: 'k-profit-drivers',
    entityType: 'cost_concept',
    keywordAr: 'أرباح',
    keywordEn: 'profit',
    synonymsAr: ['الارباح', 'صافي الربح', 'مجمل الربح', 'ليه الربح قل', 'ليه الربح زاد', 'انخفاض الارباح'],
    synonymsEn: ['net profit', 'gross profit', 'why profit decreased', 'why profit increased', 'profitability'],
    misspellings: ['ارباح', 'ارباحي', 'بروفيت', 'proft', 'porfit'],
    descriptionAr: 'تحليل محركات ومسببات التغير في صافي الربح مقارنة بالشهر السابق.',
    descriptionEn: 'Decomposition of monthly profit variance into volume, price, labor, and waste drivers.',
    targetView: 'dashboard',
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'super_admin'],
    contextActionsAr: [
      { label: 'تحليل أسباب زيادة أو انخفاض الربح', action: 'ACTION:profit_breakdown' },
      { label: 'مراجعة التقرير المالي الشامل', action: 'NAV:finance' },
    ],
    contextActionsEn: [
      { label: 'Analyze Profit Drivers', action: 'ACTION:profit_breakdown' },
      { label: 'Open Financial Statements', action: 'NAV:finance' },
    ],
  },
  {
    id: 'k-inventory-variance',
    entityType: 'feature',
    keywordAr: 'المخزون',
    keywordEn: 'inventory',
    synonymsAr: ['المستودع', 'المخازن', 'مخزن', 'انحراف المخزن', 'الجرد', 'الهالك'],
    synonymsEn: ['warehouse', 'stock', 'variance', 'waste', 'theoretical consumption'],
    misspellings: ['مخازن', 'مستودعات', 'المستودعات', 'inventry', 'warehous', 'stok'],
    descriptionAr: 'متابعة الأرصدة النظرية والفعلية وتحويلات المستودعات وتتبع الانحرافات.',
    descriptionEn: 'Theoretical vs actual stock monitoring, warehouse transfers, and variance tracking.',
    targetView: 'inventory',
    requiredRoles: ['tenant_admin', 'general_manager', 'store_manager', 'cost_accountant', 'kitchen_manager', 'super_admin'],
    helpArticleSlug: 'theoretical-vs-actual-consumption',
    contextActionsAr: [
      { label: 'فحص انحرافات الاستهلاك الفعلي', action: 'NAV:cost_control' },
      { label: 'إدارة المستودعات والجرد', action: 'NAV:inventory' },
    ],
    contextActionsEn: [
      { label: 'Inspect Consumption Variances', action: 'NAV:cost_control' },
      { label: 'Manage Warehouses & Stock', action: 'NAV:inventory' },
    ],
  },
  {
    id: 'k-payroll-hr',
    entityType: 'feature',
    keywordAr: 'الرواتب',
    keywordEn: 'payroll',
    synonymsAr: ['مرتبات', 'المرتبات', 'الموظفين', 'رواتب الموظفين', 'ساعات العمل', 'البصمة'],
    synonymsEn: ['salaries', 'staff wages', 'labor cost', 'attendance'],
    misspellings: ['رواتب', 'راتب', 'payrol', 'salery'],
    descriptionAr: 'مسير الرواتب الشهري والتفرقة المعيارية بين العمالة المباشرة وغير المباشرة.',
    descriptionEn: 'Monthly payroll run and strict distinction between Direct and Indirect production labor.',
    targetView: 'hr',
    requiredRoles: ['tenant_admin', 'general_manager', 'hr_manager', 'super_admin'],
    helpArticleSlug: 'privileged-access-security',
    contextActionsAr: [
      { label: 'فتح دليل الموظفين والرواتب', action: 'NAV:hr' },
      { label: 'طلب تصريح وصول مؤقت للمسير', action: 'ACTION:request_access' },
    ],
    contextActionsEn: [
      { label: 'Open Staff & Payroll Directory', action: 'NAV:hr' },
      { label: 'Request Timed Privileged Access', action: 'ACTION:request_access' },
    ],
  },
  {
    id: 'k-supplier-prices',
    entityType: 'feature',
    keywordAr: 'الموردين',
    keywordEn: 'suppliers',
    synonymsAr: ['المورد', 'اسعار الموردين', 'مشتريات', 'فواتير الشراء', 'اوامر الشراء'],
    synonymsEn: ['purchasing', 'vendor prices', 'purchase orders', 'goods receipt'],
    misspellings: ['موردين', 'مورد', 'مشتريات', 'suplier', 'purshase'],
    descriptionAr: 'إدارة الموردين المعتمدين والمطابقة الثلاثية وتتبع تقلبات أسعار الشراء.',
    descriptionEn: 'Approved supplier directory, 3-way matching, and purchase price intelligence.',
    targetView: 'purchasing',
    requiredRoles: ['tenant_admin', 'general_manager', 'store_manager', 'financial_manager', 'financial_accountant', 'super_admin'],
    contextActionsAr: [
      { label: 'سجل أوامر الشراء والموردين', action: 'NAV:purchasing' },
      { label: 'مقارنة أسعار التوريد البديلة', action: 'NAV:purchasing' },
    ],
    contextActionsEn: [
      { label: 'Open Purchase Orders', action: 'NAV:purchasing' },
      { label: 'Compare Vendor Pricing', action: 'NAV:purchasing' },
    ],
  },
];

/**
 * Normalizes text for Arabic and English typo tolerance
 */
export function normalizeQuery(query: string): string {
  let q = query.toLowerCase().trim();
  // Strip common Arabic prefixes like الـ, بـ, لـ, كـ, و
  q = q.replace(/^(ال|ب|ل|ك|و)/, '');
  // Normalize Arabic letters
  q = q.replace(/[إأآا]/g, 'ا');
  q = q.replace(/ة/g, 'ه');
  q = q.replace(/ى/g, 'ي');
  return q;
}

/**
 * Typo-tolerant keyword matching
 */
export function matchesKnowledgeItem(query: string, item: AiKnowledgeItem): boolean {
  const normQ = normalizeQuery(query);
  const words = normQ.split(/\s+/).filter(Boolean);

  const targets = [
    item.keywordAr,
    item.keywordEn,
    ...item.synonymsAr,
    ...item.synonymsEn,
    ...item.misspellings,
  ].map((t) => normalizeQuery(t));

  for (const word of words) {
    if (word.length < 2) continue;
    for (const target of targets) {
      if (target.includes(word) || word.includes(target)) {
        return true;
      }
    }
  }
  return false;
}

// -------------------------------------------------------------
// SECTION 12: THE 9 CORE MANAGEMENT DIAGNOSTIC MATCHERS
// -------------------------------------------------------------
export const SECTION_12_QUERY_MATCHERS: {
  id: DiagnosticQueryId;
  keywords: string[];
  requiredRoles: UserRole[];
}[] = [
  {
    id: 'why_profit_decreased',
    keywords: [
      'انخفاض الربح',
      'انخفض الربح',
      'نقص الربح',
      'ليه الربح قل',
      'لماذا انخفض صافي الربح',
      'تراجع الارباح',
      'why profit decreased',
      'profit down',
      'profit drop',
      'decline in profit',
      'why did net profit decrease',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'cost_accountant', 'super_admin'],
  },
  {
    id: 'why_profit_increased',
    keywords: [
      'ارتفاع الربح',
      'ارتفع الربح',
      'زيادة الربح',
      'ليه الربح زاد',
      'لماذا ارتفع صافي الربح',
      'نمو الارباح',
      'why profit increased',
      'profit up',
      'profit growth',
      'higher profit',
      'why did net profit increase',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'cost_accountant', 'super_admin'],
  },
  {
    id: 'why_food_cost_increased',
    keywords: [
      'تكلفة الطعام',
      'فود كوست',
      'ليه الفود كوست زاد',
      'ارتفاع تكلفة الطعام',
      'لماذا ارتفعت تكلفة الطعام',
      'food cost increased',
      'why food cost',
      'why did food cost increase',
      'food cost up',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'cost_accountant', 'kitchen_manager', 'super_admin'],
  },
  {
    id: 'why_beverage_cost_increased',
    keywords: [
      'تكلفة المشروبات',
      'بفردج كوست',
      'ليه تكلفة المشروبات زادت',
      'لماذا ارتفعت تكلفة المشروبات',
      'تكلفة البار',
      'beverage cost',
      'why beverage cost',
      'why did beverage cost increase',
      'drink cost',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'cost_accountant', 'store_manager', 'super_admin'],
  },
  {
    id: 'why_waste_increased',
    keywords: [
      'الهالك',
      'الفاقد',
      'ليه الهالك زاد',
      'زيادة الهالك',
      'لماذا زادت نسبة الهالك',
      'هالك المطبخ',
      'تلف المواد',
      'why waste increased',
      'waste scrap',
      'scrap increase',
      'why did waste increase',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'cost_accountant', 'kitchen_manager', 'store_manager', 'super_admin'],
  },
  {
    id: 'why_sales_up_profit_down',
    keywords: [
      'المبيعات زادت والارباح قلت',
      'المبيعات ارتفعت والربح انخفض',
      'مفارقة المبيعات',
      'مفارقة الضيافة',
      'المبيعات والربح',
      'sales up profit down',
      'sales increase profit decrease',
      'margin squeeze',
      'margin paradox',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'cost_accountant', 'super_admin'],
  },
  {
    id: 'why_revenue_decreased',
    keywords: [
      'انخفاض الايرادات',
      'انخفضت الايرادات',
      'تراجع المبيعات',
      'ليه الايراد قل',
      'لماذا انخفضت الايرادات',
      'تراجع الدخل',
      'why revenue decreased',
      'revenue drop',
      'revenue down',
      'why did revenue decrease',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'super_admin'],
  },
  {
    id: 'why_gross_margin_improved',
    keywords: [
      'تحسن هامش الربح',
      'هامش الربح الاجمالي',
      'ارتفاع الهامش',
      'لماذا تحسن هامش الربح',
      'مجمل الربح تحسن',
      'why gross margin improved',
      'margin improved',
      'margin expansion',
      'gross margin increase',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'financial_manager', 'financial_accountant', 'cost_accountant', 'super_admin'],
  },
  {
    id: 'why_inventory_variance_increased',
    keywords: [
      'انحراف المخزون',
      'عجز المخزن',
      'انحراف المخازن',
      'فروقات الجرد',
      'لماذا زاد انحراف المخزون',
      'عجز المستودع',
      'inventory variance',
      'why inventory variance',
      'stock variance',
      'stock discrepancy',
    ],
    requiredRoles: ['tenant_admin', 'general_manager', 'cost_accountant', 'store_manager', 'kitchen_manager', 'super_admin'],
  },
];

export function findMatchingSection12Diagnostic(query: string) {
  const normQ = normalizeQuery(query);
  for (const item of SECTION_12_QUERY_MATCHERS) {
    for (const kw of item.keywords) {
      const normKw = normalizeQuery(kw);
      if (normQ.includes(normKw) || normKw.includes(normQ)) {
        return item;
      }
    }
  }
  return null;
}

/**
 * Helper to check conversational / contextual intent keywords
 */
function includesAny(normQ: string, terms: string[]): boolean {
  return terms.some((t) => normQ.includes(normalizeQuery(t)));
}

/**
 * Tygos AI Assistant Decision Engine
 * Grounded in live route/URL, active theme, tenant role, and live operational snapshot.
 */
export function processAssistantQuery(
  rawQuery: string,
  userRole: UserRole,
  userLanguage: 'ar' | 'en' | 'fr' | 'nl' | 'tr',
  liveContext?: AssistantLiveContext
): AiAssistantMessage {
  const isAr = userLanguage === 'ar';
  const normQ = normalizeQuery(rawQuery);
  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const pageMeta =
    (liveContext && VIEW_DIRECTORY_META[liveContext.activeView]) || VIEW_DIRECTORY_META.dashboard;
  const pageNameAr = liveContext?.pageTitleAr || pageMeta.titleAr;
  const pageNameEn = liveContext?.pageTitleEn || pageMeta.titleEn;
  const currentUrl =
    liveContext?.currentUrl || (typeof window !== 'undefined' ? window.location.href : '#/dashboard');

  // 0A. Identity / Assistant Name Inquiry ("تيجو" / "سنفور")
  if (
    includesAny(normQ, [
      'تيجو',
      'ت ي ج و',
      'tigo',
      'سنفور',
      'صنفور',
      'اسمك',
      'انت مين',
      'مين انت',
      'من انت',
      'تعرف بنفسك',
      'عرفني بنفسك',
      'your name',
      'who are you',
      'what is your name',
    ])
  ) {
    const contentAr = `أهلاً بك يا ${liveContext?.userFullName || 'شريك النجاح'}! 👋\n\nأنا **تيجو (Tigo)** — المساعد الإداري والتشغيلي الذكي لمنظومة **تايجوس (TYGOS)**!\n\n🏷️ **هويتي ودوري داخل المنظومة**:\n• اسمي الرسمي: **تيجو (Tigo)** — أخدم صاحب المنشأة، الإدارة، الكاشير، المطبخ، والتكاليف والحسابات داخل تايجوس.\n• وبالتكامل مع تجربة **سفرة QR** والصالة، يتولى رفيقي **سنفور الشطور** (بالسين) خدمة الضيوف على الطاولات والكابتن والهوست ومشرفي الصالة.\n\n📍 **حالتي الآن معك**:\n• أتواجد معك حالياً في صفحة: **${pageNameAr}**\n• الرابط المباشر: ${currentUrl}\n• المنشأة النشطة: **${liveContext?.establishmentName || 'منظومة تايجوس'}**\n• ثيم المنيو النشط في سفرة QR: **${liveContext?.activeMenuThemeName || 'تايجوس الرسمي'}**\n\nاسألني يا صديقي في أي وقت عن الأرباح، التكاليف، المخزون، سفرة QR، أو الصفحة التي تقف عليها الآن!`;

    const contentEn = `Hello ${liveContext?.userFullName || 'there'}! 👋\n\nI am **Tigo** — the Smart Operations & Management Assistant for **TYGOS**!\n\n🏷️ **My Role in the Ecosystem**:\n• My official name is **Tigo**, serving business owners, managers, accountants, kitchen, cost control, and inventory teams.\n• Across **Sofra QR**, Captain Floor, and Host Reception screens, our companion **Sanfor El-Shatoor** serves guests, captains, and floor managers.\n\n📍 **Live Context Awareness**:\n• Current Page: **${pageNameEn}**\n• Live Link: ${currentUrl}\n• Active Business: **${liveContext?.establishmentName || 'TYGOS Workspace'}**\n• Active Sofra QR Theme: **${liveContext?.activeMenuThemeName || 'TYGOS Signature'}**\n\nAsk me anything about profits, costs, inventory, Sofra QR, or your current screen.`;

    return {
      id: `msg-identity-${Date.now()}`,
      sender: 'tygos_ai',
      contentAr,
      contentEn,
      content: isAr ? contentAr : contentEn,
      timestamp: nowTime,
      suggestedActions: [
        {
          label: isAr ? 'أخبرني عن الصفحة الحالية والرابط' : 'What page & link am I on?',
          query: isAr ? 'أنا في أي صفحة وما الرابط؟' : 'What page and link am I on?',
        },
        {
          label: isAr ? 'ملخص الوضع التشغيلي الآن' : 'Live Operational Summary',
          query: isAr ? 'ملخص الوضع الحالي' : 'Live operational summary',
        },
        {
          label: isAr ? 'ما هي آخر التحديثات؟' : 'Latest System Updates',
          query: isAr ? 'ما هي آخر التحديثات؟' : 'What are the latest updates?',
        },
      ],
    };
  }

  // 0B. Current Page / Route / URL Context Inquiry
  if (
    includesAny(normQ, [
      'انا فين',
      'الصفحة الحالية',
      'اي صفحة',
      'أي صفحة',
      'الرابط',
      'اللينك',
      'عنوان الصفحة',
      'where am i',
      'current page',
      'current link',
      'current url',
      'which screen',
      'what page',
    ])
  ) {
    const contentAr = `📍 **تحديد الموقع اللحظي داخل تايجوس**:\n\n• **الصفحة المفتوحة حالياً**: ${pageNameAr}\n• **وصف الشاشة**: ${pageMeta.descAr}\n• **الرابط المباشر (URL)**:\n  \`${currentUrl}\`\n• **المنشأة**: ${liveContext?.establishmentName || '—'} (${liveContext?.establishmentCode || '—'})\n• **الحساب النشط**: ${liveContext?.userFullName || '—'}\n• **المظهر النشط**: ${liveContext?.themeMode === 'night' ? 'الوضع الليلي (#071A3D + حدود بيج رملي)' : 'الوضع النهاري (#F6EFE3 + حدود كحلي)'}`;

    const contentEn = `📍 **Live Workspace Location**:\n\n• **Active Page**: ${pageNameEn}\n• **Screen Purpose**: ${pageMeta.descEn}\n• **Live Link (URL)**:\n  \`${currentUrl}\`\n• **Establishment**: ${liveContext?.establishmentName || '—'} (${liveContext?.establishmentCode || '—'})\n• **Active User**: ${liveContext?.userFullName || '—'}\n• **Active Theme**: ${liveContext?.themeMode === 'night' ? 'Night Mode (#071A3D + sandy beige contour)' : 'Day Mode (#F6EFE3 + royal navy contour)'}`;

    return {
      id: `msg-location-${Date.now()}`,
      sender: 'tygos_ai',
      contentAr,
      contentEn,
      content: isAr ? contentAr : contentEn,
      timestamp: nowTime,
      suggestedActions: [
        {
          label: isAr ? 'ملخص الأرقام المباشرة' : 'Live Numbers Summary',
          query: isAr ? 'ملخص الوضع الحالي' : 'Live operational summary',
        },
        {
          label: isAr ? 'الانتقال للكاشير (POS)' : 'Go to POS',
          query: isAr ? 'افتح الكاشير' : 'Open POS',
          action: 'NAV:pos',
        },
        {
          label: isAr ? 'مراقبة التكاليف والهالك' : 'Costs & Waste',
          query: isAr ? 'التكاليف والهالك' : 'Costs & Waste',
          action: 'NAV:cost_control',
        },
      ],
    };
  }

  // 0C. Live System Updates & Brand Identity Summary
  if (
    includesAny(normQ, [
      'اخر التحديثات',
      'التحديثات',
      'التعديلات',
      'الهويه',
      'الالوان',
      'التصميم',
      'الشات الجديد',
      'latest updates',
      'brand colors',
      'design updates',
      'what changed',
    ])
  ) {
    const contentAr = `✨ **أحدث ما تم تحديثه وتغذيتي به (تيجو — Tigo)**:\n\n1. **منظومة الباقات السبع المترابطة وصفحاتها المستقلة**:\n   • يمكنك استعراض ومشاركة رابط كل باقة منفردة: **سفرة QR**، **POS والصالة KDS**، **تكاليفي**، **حساباتي**، **HR & CRM**، **ERP الشامل**، و**أونرز** — مع حساب تسجيل واحد يتوسع أوتوماتيكياً عند تفعيل أي باقة إضافية.\n2. **ترابط المعادلات والحسابات لحظياً**:\n   • أي طلب عبر سفرة QR أو الكاشير يغذّي المطبخ KDS ويخصم من المخزون ويرحّل الإيراد والضريبة والقيود في **حساباتي** ويظهر في هوامش **تكاليفي**.\n3. **استوديو إدارة صفحات الهبوط للأدمن (CMS)**:\n   • تحكم كامل في النصوص والوسائط، 12 سكين جاهز، خطوط عربية وإنجليزية، ترتيب الأقسام، وألوان الوضع النهاري والليلي.\n4. **التوافق الصارم مع الموبايل والتابلت والكمبيوتر**:\n   • إغلاق كامل للانزلاق الأفقي، وتنبيهات مخصصة لكل دور عبر جرس الإشعارات، مع رفيقك **تيجو (Tigo)** و**سنفور الشطور** للضيوف والصالة.`;

    const contentEn = `✨ **Latest Platform Updates Synced to Tigo**:\n\n1. **7 Modular Packages & Dedicated Shareable Pages**:\n   • **Sofra QR**, **POS & Floor KDS**, **Takalifi**, **Hisabati**, **HR & CRM**, **Complete ERP**, and **Owners BI** — unified under one establishment account that expands automatically.\n2. **Live Cross-Module Operational & Financial Math**:\n   • Orders flow seamlessly from POS & Sofra QR to KDS, stock depletion, double-entry journals, and VAT net totals.\n3. **Super Admin Landing Visual CMS Studio**:\n   • Customize copy, image/video showcases, 12 skin presets, AR/EN typography, section ordering, and Day/Night color palettes.\n4. **Strict Responsive Lock & Role Notifications**:\n   • Zero horizontal swipe overflow on mobile, plus scoped Notifications Bell alerts alongside **Tigo** and **Sanfor El-Shatoor**.`;

    return {
      id: `msg-updates-${Date.now()}`,
      sender: 'tygos_ai',
      contentAr,
      contentEn,
      content: isAr ? contentAr : contentEn,
      timestamp: nowTime,
      suggestedActions: [
        {
          label: isAr ? 'ملخص الوضع التشغيلي الآن' : 'Live Operational Summary',
          query: isAr ? 'ملخص الوضع الحالي' : 'Live operational summary',
        },
        {
          label: isAr ? 'فتح حاسبة اختبار الأسعار والأرباح' : 'Price & Margin Calculator',
          query: isAr ? 'حاسبة الأسعار' : 'Open Simulation Workspace',
          action: 'ACTION:simulation',
        },
      ],
    };
  }

  // 0D. Live Operational Snapshot Inquiry
  if (
    includesAny(normQ, [
      'ملخص',
      'الوضع الحالي',
      'ملخص اليوم',
      'التقرير السريع',
      'حاله النظام',
      'حالة النظام',
      'summary',
      'live status',
      'overview',
      'snapshot',
    ]) &&
    liveContext
  ) {
    const canSeeFinance = [
      'tenant_admin',
      'general_manager',
      'financial_manager',
      'financial_accountant',
      'cost_accountant',
      'super_admin',
    ].includes(userRole);

    if (!canSeeFinance) {
      return {
        id: `msg-summary-denied-${Date.now()}`,
        sender: 'tygos_ai',
        contentAr: `أنت الآن في صفحة **${pageNameAr}**.\nملاحظة أمنية: الملخص المالي وصافي الأرباح محمي بدور (${userRole}). يمكنك طلب تصريح وصول مؤقت أو سؤالي عن مهام شاشتك الحالية.`,
        contentEn: `You are currently on **${pageNameEn}**.\nSecurity notice: Financial profit totals are restricted for role (${userRole}). You may request temporary manager approval or ask about your active screen.`,
        content: isAr
          ? `أنت الآن في صفحة **${pageNameAr}**.\nملاحظة أمنية: الملخص المالي وصافي الأرباح محمي بدور (${userRole}). يمكنك طلب تصريح وصول مؤقت أو سؤالي عن مهام شاشتك الحالية.`
          : `You are currently on **${pageNameEn}**.\nSecurity notice: Financial profit totals are restricted for role (${userRole}). You may request temporary manager approval or ask about your active screen.`,
        timestamp: nowTime,
        isPermissionDenied: true,
        suggestedActions: [
          {
            label: isAr ? 'طلب تصريح وصول مؤقت' : 'Request Temporary Access',
            query: isAr ? 'طلب تصريح مؤقت' : 'Request Temporary Access',
            action: 'ACTION:request_access',
          },
        ],
      };
    }

    const contentAr = `📊 **الملخص اللحظي لمنشأة ${liveContext.establishmentName}**\n\n📍 **أنت تتصفح الآن**: ${pageNameAr} (${currentUrl})\n• **سفرة QR والمطبخ**: ${liveContext.sofraOrdersCount || 0} تذاكر مطبخ نشطة | ${liveContext.pendingServiceCallsCount || 0} نداءات طاولات مفتوحة | الثيم: ${liveContext.activeMenuThemeName || '—'}\n• **عدد الوصفات النشطة**: ${liveContext.recipesCount} وصفات — أبرزها "${liveContext.activeRecipeName}" (التكلفة $${liveContext.activeRecipeCost.toFixed(2)} | البيع $${liveContext.activeRecipePrice.toFixed(2)})\n• **أعلى انحراف مخزني مرصود**: ${liveContext.topVarianceIngredientAr} بقيمة $${Math.abs(liveContext.topVarianceCost).toFixed(2)}\n• **التوصيات الذكية النشطة**: ${liveContext.recommendationsCount} توصيات للمراجعة\n• **مؤشر حاسبة الأرباح الحالية**: صافي متوقع $${liveContext.projectedMonthlyProfit.toFixed(0)} (تكلفة طعام ${liveContext.projectedFoodCostPercent.toFixed(1)}%)`;

    const contentEn = `📊 **Live Snapshot for ${liveContext.establishmentName}**\n\n📍 **Current Screen**: ${pageNameEn} (${currentUrl})\n• **Sofra QR & Floor**: ${liveContext.sofraOrdersCount || 0} KDS tickets | ${liveContext.pendingServiceCallsCount || 0} open table calls | Theme: ${liveContext.activeMenuThemeName || '—'}\n• **Active Recipes**: ${liveContext.recipesCount} recipes — Spotlight: "${liveContext.activeRecipeName}" (Cost $${liveContext.activeRecipeCost.toFixed(2)} | Price $${liveContext.activeRecipePrice.toFixed(2)})\n• **Top Stock Variance**: ${liveContext.topVarianceIngredientEn} ($${Math.abs(liveContext.topVarianceCost).toFixed(2)})\n• **Active Smart Recommendations**: ${liveContext.recommendationsCount}\n• **Margin Calculator Projection**: Monthly Net Profit $${liveContext.projectedMonthlyProfit.toFixed(0)} (Food Cost ${liveContext.projectedFoodCostPercent.toFixed(1)}%)`;

    return {
      id: `msg-summary-${Date.now()}`,
      sender: 'tygos_ai',
      contentAr,
      contentEn,
      content: isAr ? contentAr : contentEn,
      timestamp: nowTime,
      suggestedActions: [
        {
          label: isAr ? 'لماذا انخفض صافي الربح؟' : 'Why did profit decrease?',
          query: isAr ? 'لماذا انخفض صافي الربح هذا الشهر؟' : 'Why did net profit decrease this month?',
        },
        {
          label: isAr ? 'فتح حاسبة اختبار الأسعار والأرباح' : 'Open Margin Calculator',
          query: isAr ? 'حاسبة الأسعار' : 'Price & Margin Calculator',
          action: 'ACTION:simulation',
        },
        {
          label: isAr ? 'فحص انحرافات المخزون' : 'Check Stock Variances',
          query: isAr ? 'التكاليف والهالك' : 'Costs & Waste',
          action: 'NAV:cost_control',
        },
      ],
    };
  }

  // 1. First check if this directly matches one of the 9 Core Diagnostic Questions!
  const matchedSection12 = findMatchingSection12Diagnostic(rawQuery);
  if (matchedSection12) {
    const isAuthorized = matchedSection12.requiredRoles.includes(userRole);
    if (!isAuthorized) {
      return {
        id: `msg-denied-${Date.now()}`,
        sender: 'tygos_ai',
        contentAr: `عذراً، تقارير الأرباح والتكاليف تتطلب موافقة إدارية تفوق صلاحيات حسابك الحالي (${userRole}). يمكنك إرسال طلب تصريح مؤقت للمدير المسؤول.`,
        contentEn: `Access restricted. Profit and cost reports require manager approval beyond your current role (${userRole}). You can send a temporary access request to your manager.`,
        content: isAr
          ? `عذراً، تقارير الأرباح والتكاليف تتطلب موافقة إدارية تفوق صلاحيات حسابك الحالي (${userRole}). يمكنك إرسال طلب تصريح مؤقت للمدير المسؤول.`
          : `Access restricted. Profit and cost reports require manager approval beyond your current role (${userRole}). You can send a temporary access request to your manager.`,
        timestamp: nowTime,
        isPermissionDenied: true,
        permissionDeniedResource: matchedSection12.id,
        suggestedActions: [
          {
            label: isAr ? 'طلب تصريح مؤقت' : 'Request Temporary Access',
            query: isAr ? 'طلب تصريح مؤقت' : 'Request Temporary Access',
            action: 'ACTION:request_access',
          },
        ],
      };
    }

    const diag = getSection12Diagnostic(matchedSection12.id);

    // Format rich, evidence-based diagnostic response
    const factorsSummaryAr = diag.contributingFactors
      .map(
        (f, idx) =>
          `${idx + 1}. **${f.nameAr}** (${f.percentageContribution}% من الأثر | ${f.impactAmount >= 0 ? '+' : ''}$${f.impactAmount.toFixed(2)}):\n   • ${f.descriptionAr}\n   • *السبب المؤكد*: ${f.evidenceNotesAr}`
      )
      .join('\n\n');

    const factorsSummaryEn = diag.contributingFactors
      .map(
        (f, idx) =>
          `${idx + 1}. **${f.nameEn}** (${f.percentageContribution}% impact | ${f.impactAmount >= 0 ? '+' : ''}$${f.impactAmount.toFixed(2)}):\n   • ${f.descriptionEn}\n   • *Details*: ${f.evidenceNotesEn}`
      )
      .join('\n\n');

    const deptSummaryAr = diag.departmentBreakdown
      .map((d) => `• ${d.department}: ${d.impactPercent}% ($${d.varianceValue.toFixed(2)})`)
      .join('\n');

    const deptSummaryEn = diag.departmentBreakdown
      .map((d) => `• ${d.department}: ${d.impactPercent}% ($${d.varianceValue.toFixed(2)})`)
      .join('\n');

    const contentAr = `📊 **تحليل الأرباح والتكاليف: ${diag.questionAr}**\n\n**المؤشر الإجمالي**: ${diag.headlineDeltaAr} (${diag.period})\n**المعدل المستهدف**: ${diag.benchmarkTarget}\n\n### أبرز الأسباب والتفاصيل:\n${factorsSummaryAr}\n\n### توزيع الأثر حسب الأقسام:\n${deptSummaryAr}\n\n💡 **التوصية الإدارية**:\n${diag.managementConclusionAr}`;

    const contentEn = `📊 **Profit & Cost Analysis: ${diag.questionEn}**\n\n**Headline Metric**: ${diag.headlineDeltaEn} (${diag.period})\n**Target Benchmark**: ${diag.benchmarkTarget}\n\n### Key Drivers & Details:\n${factorsSummaryEn}\n\n### Department Breakdown:\n${deptSummaryEn}\n\n💡 **Recommended Action**:\n${diag.managementConclusionEn}`;

    const suggestedActions = [
      {
        label: isAr ? diag.recommendedActionLabelAr : diag.recommendedActionLabelEn,
        query: isAr ? diag.recommendedActionLabelAr : diag.recommendedActionLabelEn,
        action: diag.recommendedActionRoute ? `NAV:${diag.recommendedActionRoute}` : 'ACTION:simulation',
      },
      {
        label: isAr ? 'فتح حاسبة اختبار الأسعار والأرباح' : 'Open Price & Margin Calculator',
        query: isAr ? 'حاسبة اختبار الأسعار' : 'Price & Margin Calculator',
        action: 'ACTION:simulation',
      },
      {
        label: isAr ? 'عرض لوحة تحليل الأرباح' : 'View Profit Diagnostics',
        query: isAr ? 'تحليل الأرباح' : 'Profit Diagnostics',
        action: 'NAV:dashboard',
      },
    ];

    return {
      id: `msg-diag-${Date.now()}`,
      sender: 'tygos_ai',
      contentAr,
      contentEn,
      content: isAr ? contentAr : contentEn,
      timestamp: nowTime,
      suggestedActions,
      referencedEntities: [{ name: diag.questionEn, type: 'diagnostic', id: diag.id }],
    };
  }

  // Find matching knowledge items
  const matchedItem = KNOWLEDGE_ITEMS.find((item) => matchesKnowledgeItem(rawQuery, item));

  // If matching knowledge item found, evaluate RBAC permissions
  if (matchedItem) {
    const isAuthorized = matchedItem.requiredRoles.includes(userRole);

    if (!isAuthorized) {
      return {
        id: `msg-denied-${Date.now()}`,
        sender: 'tygos_ai',
        contentAr: `عذراً، هذا الاستعلام يتعلق ببيانات (${matchedItem.keywordAr}) المحمية التي تتطلب صلاحيات إدارية خاصة تتجاوز دورك الحالي (${userRole}). يمكنك تقديم طلب تصريح أمني مؤقت ومحدد المدة للمشرف المسؤول.`,
        contentEn: `Access restricted. Query involves protected (${matchedItem.keywordEn}) data exceeding your current role permissions (${userRole}). You may submit a temporary timed privileged access request to your authorized supervisor.`,
        content: isAr
          ? `عذراً، هذا الاستعلام يتعلق ببيانات (${matchedItem.keywordAr}) المحمية التي تتطلب صلاحيات إدارية خاصة تتجاوز دورك الحالي (${userRole}). يمكنك تقديم طلب تصريح أمني مؤقت ومحدد المدة للمشرف المسؤول.`
          : `Access restricted. Query involves protected (${matchedItem.keywordEn}) data exceeding your current role permissions (${userRole}). You may submit a temporary timed privileged access request to your authorized supervisor.`,
        timestamp: nowTime,
        isPermissionDenied: true,
        permissionDeniedResource: matchedItem.id,
        suggestedActions: [
          {
            label: isAr ? 'تقديم طلب تصريح مؤقت' : 'Request Timed Privileged Access',
            query: isAr ? 'طلب تصريح أمني' : 'Request Security Escalation',
            action: 'ACTION:request_access',
          },
          {
            label: isAr ? 'قراءة سياسة الأمان' : 'Read Security Policy',
            query: isAr ? 'سياسة الأمان' : 'Security Policy',
            action: 'ARTICLE:privileged-access-security',
          },
        ],
      };
    }

    // Authorized response with deterministic recommendations
    const actions = isAr
      ? matchedItem.contextActionsAr?.map((a) => ({ label: a.label, query: a.label, action: a.action }))
      : matchedItem.contextActionsEn?.map((a) => ({ label: a.label, query: a.label, action: a.action }));

    let contentAr = `${matchedItem.descriptionAr}\n\n📍 الصفحة المفتوحة الآن: **${pageNameAr}**\nتوصية المساعد: يمكنك فتح الشاشة ذات الصلة أو اختبار أثر المتغيرات مباشرة باستخدام الأزرار أدناه.`;
    let contentEn = `${matchedItem.descriptionEn}\n\n📍 Current Page: **${pageNameEn}**\nAssistant Guidance: You can inspect the designated module or test parameter impact using the buttons below.`;

    if (matchedItem.id === 'k-food-cost') {
      contentAr = `معدل تكلفة الطعام الحالي للمنشأة هو 31.4% (الهدف المعياري: 30.0%).\n\nأعلى الأصناف تكلفة هذا الأسبوع:\n• شريحة ترافل ريب آي (Food Cost: 38.5%)\n• برجر واغيو مدخن (Food Cost: 34.2%)\n\nالأثر المالي: تقلبات أسعار شراء اللحوم (+14.2%) وهالك التحضير الصباحي هما العاملان الرئيسيان.`;
      contentEn = `Current establishment Food Cost average is 31.4% (Target: 30.0%).\n\nHighest cost contributors this week:\n• Angus Truffle Ribeye (Food Cost: 38.5%)\n• Smoked Wagyu Burger (Food Cost: 34.2%)\n\nFinancial Impact: Supplier meat price drift (+14.2%) and morning butchery trim loss are the primary drivers.`;
    } else if (matchedItem.id === 'k-profit-drivers') {
      contentAr = `تحليل مسببات الأرباح لشهر نوفمبر 2026:\n\n• صافي الربح الفعلي: $21,480 (انخفاض طفيف بنسبة -3.8% مقارنة بالشهر السابق)\n• السبب الرئيسي: ارتفاع أسعار شراء المواد الخام بنسبة 6.2% وزيادة هالك التحضير في قسم اللحوم بنسبة 11.5%، بالرغم من نمو المبيعات الكلية بنسبة 3.7%.`;
      contentEn = `Profit Variance Analysis for November 2026:\n\n• Actual Net Profit: $21,480 (-3.8% vs October)\n• Primary Causes: Supplier ingredient price inflation (+6.2%) and prep waste in butchery (+11.5%), which outweighed sales volume expansion of +3.7%.`;
    }

    return {
      id: `msg-${Date.now()}`,
      sender: 'tygos_ai',
      contentAr,
      contentEn,
      content: isAr ? contentAr : contentEn,
      timestamp: nowTime,
      suggestedActions: actions || [],
      referencedEntities: matchedItem.targetView ? [{ name: matchedItem.keywordEn, type: 'module', id: matchedItem.targetView }] : [],
    };
  }

  // Fallback grounded in active page & live context
  const defaultAr = `أهلاً بك! أنا **تيجو (Tigo)** مساعدك الذكي في تايجوس.\n📍 أنت تقف حالياً على صفحة: **${pageNameAr}** (${currentUrl})\n\nيمكنني مساعدتك فوراً في:\n1. تحليل أسباب تغير الأرباح وتكلفة الطعام والمشروبات.\n2. متابعة فروقات الاستهلاك الفعلي والهالك في المستودعات.\n3. ملخص الوضع التشغيلي الحالي للمنشأة والتحديثات الأخيرة.\n4. اختبار أثر أسعار الموردين وسعر البيع عبر حاسبة الأسعار والأرباح.`;
  const defaultEn = `Welcome! I am **Tigo**, your TYGOS Smart Assistant.\n📍 You are currently viewing: **${pageNameEn}** (${currentUrl})\n\nI can help you right now with:\n1. Analyzing monthly profits and food & beverage costs.\n2. Checking warehouse stock variances and waste.\n3. Live operational snapshots and latest platform updates.\n4. Testing supplier pricing and menu prices with the Margin Calculator.`;

  return {
    id: `msg-${Date.now()}`,
    sender: 'tygos_ai',
    contentAr: defaultAr,
    contentEn: defaultEn,
    content: isAr ? defaultAr : defaultEn,
    timestamp: nowTime,
    suggestedActions: [
      {
        label: isAr ? 'أهلاً تيجو، عرفني بنفسك' : 'Hi Tigo, who are you?',
        query: isAr ? 'تيجو' : 'Tigo',
      },
      {
        label: isAr ? 'أين أنا الآن؟ (الصفحة والرابط)' : 'Where am I? (Page & Link)',
        query: isAr ? 'أنا في أي صفحة وما الرابط؟' : 'What page and link am I on?',
      },
      {
        label: isAr ? 'لماذا زادت تكلفة الطعام؟' : 'Why did Food Cost increase?',
        query: isAr ? 'ليه الـ Food Cost زاد؟' : 'Why did Food Cost increase?',
      },
      {
        label: isAr ? 'ملخص الوضع الحالي' : 'Live Summary',
        query: isAr ? 'ملخص الوضع الحالي' : 'Live operational summary',
      },
      {
        label: isAr ? 'حاسبة اختبار الأسعار والأرباح' : 'Price & Margin Calculator',
        query: isAr ? 'حاسبة الأسعار' : 'Open Simulation Workspace',
        action: 'ACTION:simulation',
      },
    ],
  };
}
