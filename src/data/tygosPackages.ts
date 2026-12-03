/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TygosPackageId } from '../domain/types.ts';
import { LanguageCode } from '../i18n/I18nContext.tsx';

export interface LocalizedText {
  ar: string;
  en: string;
  fr: string;
  nl: string;
  tr: string;
}

export interface TygosPackageSpec {
  id: TygosPackageId;
  order: number;
  slug: string;
  accentColor: string;
  badgeColor: string;
  thumbnailBg: string;
  name: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  highlights: Record<LanguageCode, string[]>;
  primaryTargetView: string;
  linkedViews: string[];
  connectedToIds: TygosPackageId[];
  monthlyFromLabel: LocalizedText;
}

export const TYGOS_PACKAGES_CATALOG: TygosPackageSpec[] = [
  {
    id: 'sofra_qr',
    order: 1,
    slug: 'sofra_qr',
    accentColor: '#FF7A00',
    badgeColor: '#0A2A6B',
    thumbnailBg: '#F6EFE3',
    name: {
      ar: 'سفرة QR',
      en: 'Sofra QR',
      fr: 'Sofra QR',
      nl: 'Sofra QR',
      tr: 'Sofra QR',
    },
    tagline: {
      ar: 'منيو الضيف الرقمي والطلب الفوري من الطاولة',
      en: 'Digital Guest Menu & Instant Table Ordering',
      fr: 'Menu Numérique & Commande à Table',
      nl: 'Digitale Gastkaart & Direct Bestellen',
      tr: 'Dijital Masa Menüsü & Anında Sipariş',
    },
    summary: {
      ar: 'منيو الضيف الرقمي + 75 تصميماً جاهزاً + طلب الطاولات وتيك أواي وديلفري + نداء الكابتن وطلب الفاتورة + سنفور الشطور.',
      en: 'Digital guest menu + 75 ready designs + Dine-in, Take-away & Delivery + Waiter call & Check request + Sanfor El-Shatoor.',
      fr: 'Menu numérique + 75 thèmes + Sur place, Emporter & Livraison + Appel serveur & Addition + Assistant Sanfor.',
      nl: 'Digitale menukaart + 75 ontwerpen + Tafel-, afhaal- en bezorgorders + Bediening roepen + Sanfor assistent.',
      tr: 'Dijital menü + 75 hazır tasarım + Masa, Gel-Al ve Paket sipariş + Garson çağrısı ve hesap + Sanfor asistan.',
    },
    highlights: {
      ar: [
        '75 تصميماً وهوية بصرية جاهزة للمنيو بوضع نهاري وليلي',
        'طلب فوري للضيوف: صالة، تيك أواي، أو ديلفري',
        'أزرار نداء الكابتن وطلب الفاتورة بلمسة واحدة',
        'مساعد الضيوف الذكي «سنفور الشطور» للاقتراحات والمكونات',
      ],
      en: [
        '75 ready-made visual menu themes with Day & Night preview',
        'Instant guest ordering across Dine-In, Take-Away, and Delivery',
        'One-tap Call Captain and Request Bill buttons',
        'Smart guest companion Sanfor El-Shatoor for dish recommendations',
      ],
      fr: [
        '75 thèmes visuels prêts avec aperçu Jour et Nuit',
        'Commande instantanée sur place, à emporter et en livraison',
        'Boutons directs d’appel serveur et de demande d’addition',
        'Compagnon intelligent Sanfor pour guider les clients',
      ],
      nl: [
        '75 kant-en-klare menudesigns met dag- en nachtweergave',
        'Direct bestellen aan tafel, afhalen en bezorgen',
        'Eén klik voor bediening roepen en rekening vragen',
        'Slimme gastassistent Sanfor voor gerechtadvies',
      ],
      tr: [
        'Gece ve gündüz önizlemeli 75 hazır menü teması',
        'Masa, Gel-Al ve Paket servis için anlık sipariş',
        'Tek dokunuşla garson çağırma ve hesap isteme',
        'Misafir rehberi akıllı asistan Sanfor',
      ],
    },
    primaryTargetView: 'sofra_menu',
    linkedViews: ['sofra_menu', 'floor_ops'],
    connectedToIds: ['pos_service', 'hr_crm', 'takalifi'],
    monthlyFromLabel: {
      ar: 'مناسبة لأي كافيه أو مطعم أو عربة سريعة',
      en: 'Built for any cafe, food truck, restaurant, or hotel',
      fr: 'Adapté à tout café, restaurant ou hôtel',
      nl: 'Geschikt voor elk café, restaurant of hotel',
      tr: 'Her kafe, restoran veya otel için uygun',
    },
  },
  {
    id: 'pos_service',
    order: 2,
    slug: 'pos_service',
    accentColor: '#0A2A6B',
    badgeColor: '#FF7A00',
    thumbnailBg: '#EFE6D8',
    name: {
      ar: 'POS والصالة KDS',
      en: 'POS & Floor KDS',
      fr: 'Caisse POS & Salle KDS',
      nl: 'POS & Zaal KDS',
      tr: 'POS & Salon KDS',
    },
    tagline: {
      ar: 'نقطة البيع والكاشير وإدارة الصالة والمطبخ لحظة بلحظة',
      en: 'Point of Sale, Floor Tables & Live Kitchen Display',
      fr: 'Caisse, Plan de Salle & Écrans Cuisine KDS',
      nl: 'Kassa, Tafelbeheer & Keukenschermen (KDS)',
      tr: 'Kasa POS, Masa Yönetimi & Mutfak Ekranı',
    },
    summary: {
      ar: 'الكاشير ونقاط البيع + إدارة الصالة والطاولات + الكابتن والهوست + شاشات المطبخ KDS + إشعارات التشغيل الفورية.',
      en: 'POS terminal & billing + Floor & Table management + Captain & Host stations + Kitchen KDS screens + Real-time role alerts.',
      fr: 'Terminal de caisse + Gestion des tables + Écrans Capitaine & Hôte + Cuisine KDS + Alertes par rôle.',
      nl: 'Kassasysteem + Tafelplattegrond + Bediening & Host + Keukenschermen KDS + Rolmeldingen.',
      tr: 'Kasa POS terminali + Masa ve salon yönetimi + Kaptan & Host + Mutfak KDS + Anlık bildirimler.',
    },
    highlights: {
      ar: [
        'كاشير سريع يدعم الصالة والتيك أواي والديلفري وتقسيم الفاتورة',
        'شاشة كابتن لمتابعة نداءات الطاولات وإضافة الطلبات مباشرة',
        'شاشة الهوست لتسكين الضيوف ومتابعة نظافة وجاهزية الطاولات',
        'شاشات مطبخ KDS بأربع مراحل وإشعار فوري عند جاهزية الطبق',
      ],
      en: [
        'Fast POS supporting Dine-In, Take-Away, Delivery & Split Checks',
        'Dedicated Captain workspace for guest calls and rapid ordering',
        'Host reception board for seating flow and table turnover',
        '4-stage Kitchen Display System (KDS) firing instant ready alerts',
      ],
      fr: [
        'Caisse rapide sur place, à emporter, livraison et partage d’addition',
        'Écran Capitaine pour appels tables et prise de commande',
        'Tableau Hôte pour l’accueil et la rotation des tables',
        'Écrans cuisine KDS avec notifications instantanées de service',
      ],
      nl: [
        'Snelle kassa voor tafel, afhaal, bezorging en splitsen',
        'Speciaal bedieningsscherm voor tafeloproepen en bestellingen',
        'Host-ontvangstbord voor gastenplaatsing en tafelstatus',
        'Keukenscherm KDS met directe gereedmeldingen',
      ],
      tr: [
        'Masa, Gel-Al, Paket ve hesap bölme destekli hızlı POS',
        'Masa çağrıları ve hızlı sipariş için Kaptan ekranı',
        'Misafir karşılama ve masa yerleşimi için Host ekranı',
        'Anlık hazır bildirimi veren KDS mutfak ekranları',
      ],
    },
    primaryTargetView: 'pos',
    linkedViews: ['pos', 'floor_ops', 'sofra_menu'],
    connectedToIds: ['sofra_qr', 'takalifi', 'hisabati'],
    monthlyFromLabel: {
      ar: 'ترتبط تلقائياً مع سفرة QR وحساباتي وتكاليفي',
      en: 'Syncs automatically with Sofra QR, Takalifi & Hisabati',
      fr: 'Synchronisé avec Sofra QR, Takalifi et Hisabati',
      nl: 'Koppelt direct met Sofra QR, Takalifi en Hisabati',
      tr: 'Sofra QR, Takalifi ve Hisabati ile otomatik bağlantılı',
    },
  },
  {
    id: 'takalifi',
    order: 3,
    slug: 'takalifi',
    accentColor: '#047857',
    badgeColor: '#0A2A6B',
    thumbnailBg: '#F0F5F2',
    name: {
      ar: 'تكاليفي',
      en: 'Takalifi Costs',
      fr: 'Takalifi Coûts',
      nl: 'Takalifi Kosten',
      tr: 'Takalifi Maliyet',
    },
    tagline: {
      ar: 'ضبط تكلفة كل طبق والمخزون والمشتريات والهالك بدقة',
      en: 'Recipes, Inventory, Purchasing & Actual vs Theoretical Cost Control',
      fr: 'Fiches Techniques, Stocks, Achats & Contrôle des Coûts',
      nl: 'Recepturen, Voorraad, Inkoop & Kostenbeheersing',
      tr: 'Reçete, Stok, Satın Alma & Fire Maliyet Kontrolü',
    },
    summary: {
      ar: 'الوصفات المعيارية (Recipes) + المخزون والجرد + المشتريات والموردين + الهدر وضبط التكلفة الفعلية مقابل المعيارية.',
      en: 'Standard recipes + Multi-warehouse stock + Purchasing & suppliers + Waste tracking and theoretical vs actual variance control.',
      fr: 'Recettes standardisées + Stocks multi-dépôts + Achats fournisseurs + Suivi des pertes et écarts réels.',
      nl: 'Standaardrecepten + Magazijnvoorraad + Inkoop & leveranciers + Afvalregistratie en afwijkingsanalyse.',
      tr: 'Standart reçeteler + Depo ve sayım + Satın alma & tedarikçiler + Fire ve teorik-fiili fark kontrolü.',
    },
    highlights: {
      ar: [
        'حساب تكلفة الطبق شاملة الخامات، التغليف، العمالة، والماء والكهرباء والغاز',
        'خصم تلقائي من رصيد المخازن مع كل طلب مبيعات في الكاشير أو سفرة QR',
        'كشف فوري لفروقات الاستهلاك النظري مقابل الفعلي وأسباب العجز',
        'مقارنة أسعار الموردين وتنبيهات الارتفاع المفاجئ في الخامات',
      ],
      en: [
        'True dish cost math including ingredients, packaging, labor & utilities',
        'Automatic inventory deduction linked to every POS & Sofra QR sale',
        'Theoretical vs Actual consumption variance tracking with root causes',
        'Supplier purchase price tracking and inflation alerts',
      ],
      fr: [
        'Calcul du coût réel incluant ingrédients, emballage, main-d’œuvre et fluides',
        'Déduction automatique des stocks à chaque vente POS ou Sofra QR',
        'Analyse des écarts théoriques vs réels et détection des causes',
        'Comparatif des prix fournisseurs et alertes de hausse',
      ],
      nl: [
        'Exacte kostprijsberekening inclusief ingrediënten, verpakking, arbeid en energie',
        'Automatische voorraadafboeking bij elke verkoop',
        'Theoretisch vs. werkelijk verbruik met oorzaakanalyse',
        'Inkoopprijsvergelijking en leveranciersbewaking',
      ],
      tr: [
        'Hammadde, ambalaj, işçilik ve enerji dahil gerçek porsiyon maliyeti',
        'Her POS ve Sofra QR satışında otomatik stok düşümü',
        'Teorik ve fiili tüketim farkı ile kök neden analizi',
        'Tedarikçi fiyat geçmişi ve artış uyarıları',
      ],
    },
    primaryTargetView: 'cost_control',
    linkedViews: ['menu', 'cost_control', 'inventory', 'purchasing'],
    connectedToIds: ['pos_service', 'hisabati', 'owners_ai'],
    monthlyFromLabel: {
      ar: 'تمنع تسرب الأرباح في المطبخ والمخازن',
      en: 'Stops margin leakage across kitchen prep & warehouses',
      fr: 'Protège vos marges en cuisine et en stock',
      nl: 'Voorkomt margeverlies in keuken en magazijn',
      tr: 'Mutfak ve depodaki maliyet kaçaklarını önler',
    },
  },
  {
    id: 'hisabati',
    order: 4,
    slug: 'hisabati',
    accentColor: '#0A2A6B',
    badgeColor: '#FF7A00',
    thumbnailBg: '#EFF2F8',
    name: {
      ar: 'حساباتي',
      en: 'Hisabati Finance',
      fr: 'Hisabati Comptabilité',
      nl: 'Hisabati Financiën',
      tr: 'Hisabati Finans',
    },
    tagline: {
      ar: 'المحاسبة المالية ومراكز التكلفة والضرائب في مكان واحد',
      en: 'Financial Accounting, Cost Centers, Tax & Statements',
      fr: 'Comptabilité Générale, Centres de Coûts & Fiscalité',
      nl: 'Financiële Boekhouding, Kostenplaatsen & Belasting',
      tr: 'Genel Muhasebe, Maliyet Merkezleri & Vergi',
    },
    summary: {
      ar: 'المحاسبة المالية + دليل الحسابات ومراكز التكلفة + الضرائب والإقرارات والفواتير + القوائم والتقارير المالية.',
      en: 'Financial accounting + Chart of accounts & cost centers + Tax returns & e-invoices + Live financial reports.',
      fr: 'Comptabilité financière + Plan comptable & centres de coûts + TVA & déclarations + Bilans financiers.',
      nl: 'Financiële administratie + Grootboek & kostenplaatsen + BTW-aangiften + Financiële rapportages.',
      tr: 'Finansal muhasebe + Hesap planı & maliyet merkezleri + KDV beyannameleri + Mali tablolar.',
    },
    highlights: {
      ar: [
        'ترحيل آلي لإيرادات الكاشير وضرائب المبيعات والمشتريات إلى قيود اليومية',
        'دليل حسابات ومراكز تكلفة مخصص لكل قسم وفرع',
        'حساب صافي ضريبة القيمة المضافة (المخرجات ناقص المدخلات) بدقة',
        'قوائم الدخل وميزان المراجعة ومتابعة التزامات الموردين',
      ],
      en: [
        'Automatic journal posting from POS revenue, VAT & supplier bills',
        'Hospitality chart of accounts and departmental cost centers',
        'Exact net VAT netting (Output VAT minus Input VAT)',
        'Trial balance, P&L breakdowns & payables ledger',
      ],
      fr: [
        'Écritures automatiques depuis la caisse, la TVA et les factures achats',
        'Plan comptable hôtellerie-restauration et centres de coûts',
        'Calcul exact de la TVA nette collectée et déductible',
        'Balance générale, compte de résultat et suivi fournisseurs',
      ],
      nl: [
        'Automatische journaalposten vanuit kassa, btw en inkoopfacturen',
        'Grootboekrekeningen en kostenplaatsen per afdeling',
        'Nauwkeurige netto btw-berekening',
        'Proefbalans, winst- en verliesrekening en crediteuren',
      ],
      tr: [
        'POS satışları, KDV ve alış faturalarından otomatik yevmiye kaydı',
        'Departman bazlı hesap planı ve maliyet merkezleri',
        'Net KDV hesaplaması ve e-fatura takibi',
        'Mizan, gelir tablosu ve tedarikçi borç takibi',
      ],
    },
    primaryTargetView: 'finance',
    linkedViews: ['finance', 'tax'],
    connectedToIds: ['pos_service', 'takalifi', 'erp_full'],
    monthlyFromLabel: {
      ar: 'مربوطة لحظياً بالمبيعات والمشتريات والمخزون',
      en: 'Directly balanced with sales, purchases & stock valuation',
      fr: 'Équilibrée en direct avec ventes, achats et stocks',
      nl: 'Direct gekoppeld aan omzet, inkoop en voorraadwaarde',
      tr: 'Satış, satın alma ve stok değerlemesiyle tam uyumlu',
    },
  },
  {
    id: 'hr_crm',
    order: 5,
    slug: 'hr_crm',
    accentColor: '#9333EA',
    badgeColor: '#0A2A6B',
    thumbnailBg: '#F6F2FA',
    name: {
      ar: 'HR & CRM',
      en: 'HR & CRM',
      fr: 'RH & CRM Fidélité',
      nl: 'HR & CRM Loyaliteit',
      tr: 'İK & CRM Sadakat',
    },
    tagline: {
      ar: 'فريق العمل والشفتات والرواتب مع ملفات الضيوف وبرامج الولاء',
      en: 'Staff Shifts, Payroll, Guest Profiles & Loyalty Programs',
      fr: 'Équipes, Plannings, Paie, Clients & Programmes de Fidélité',
      nl: 'Personeel, Roosters, Loonlijst & Klantloyaliteit',
      tr: 'Personel Vardiya, Maaş, Misafir Profilleri & Sadakat',
    },
    summary: {
      ar: 'الموارد البشرية والشفتات والرواتب (HR & Payroll) + ملفات العملاء ونقاط وبرامج الولاء (CRM) وتواصل الفريق.',
      en: 'Staff shifts, attendance & payroll calculations + Guest profiles, visit history, loyalty rewards & team chat.',
      fr: 'Gestion du personnel, horaires et paie + Fiches clients, fidélité et messagerie d’équipe.',
      nl: 'Personeelsplanning, uren en salarisadministratie + Klantprofielen, spaarpunten en teamchat.',
      tr: 'Vardiya ve maaş bordrosu + Misafir geçmişi, sadakat puanları ve ekip içi iletişim.',
    },
    highlights: {
      ar: [
        'جداول الورديات، الحضور والانصراف، والإضافي والرواتب لكل موظف',
        'تحليل نسبة تكلفة العمالة إلى المبيعات وتأثيرها على الربحية',
        'ملفات الضيوف، تفضيلاتهم، شرائح الولاء، والمناسبات الخاصة',
        'محادثات داخلية منظمة بين المطبخ والصالة والإدارة',
      ],
      en: [
        'Employee shift schedules, attendance logs, overtime & payroll totals',
        'Direct labor cost allocation connected to dish & branch P&L',
        'Guest directory, visit preferences, loyalty tiers & birthday alerts',
        'Structured internal team communication channels',
      ],
      fr: [
        'Plannings, pointage, heures supplémentaires et calcul de la paie',
        'Suivi de la masse salariale par rapport au chiffre d’affaires',
        'Fichier clients, préférences et paliers de fidélité',
        'Messagerie interne entre salle, cuisine et direction',
      ],
      nl: [
        'Roosters, aanwezigheid, overuren en loonberekeningen',
        'Koppeling van arbeidskosten aan omzet en rendement',
        'Gastprofielen, voorkeuren en loyaliteitsniveaus',
        'Interne teamchat tussen bediening, keuken en management',
      ],
      tr: [
        'Vardiya planları, devam takibi, mesai ve maaş hesaplamaları',
        'İşçilik maliyetinin ciroya ve kârlılığa doğrudan yansıması',
        'Misafir profilleri, tercihleri ve sadakat kademeleri',
        'Mutfak, salon ve yönetim arasında güvenli ekip sohbeti',
      ],
    },
    primaryTargetView: 'hr',
    linkedViews: ['hr', 'crm', 'chat'],
    connectedToIds: ['sofra_qr', 'pos_service', 'erp_full'],
    monthlyFromLabel: {
      ar: 'ترفع كفاءة الفريق وتضاعف عودة الضيوف',
      en: 'Aligns team productivity with repeat guest loyalty',
      fr: 'Fidélise vos clients tout en maîtrisant la paie',
      nl: 'Verhoogt teamproductiviteit en terugkerende gasten',
      tr: 'Ekip verimliliğini ve müdavim sadakatini artırır',
    },
  },
  {
    id: 'erp_full',
    order: 6,
    slug: 'erp_full',
    accentColor: '#B45309',
    badgeColor: '#0A2A6B',
    thumbnailBg: '#FAF4EA',
    name: {
      ar: 'ERP الشامل',
      en: 'Complete ERP',
      fr: 'ERP Intégral',
      nl: 'Volledige ERP',
      tr: 'Tam Kapsamlı ERP',
    },
    tagline: {
      ar: 'ربط كل التشغيل والمخازن والحسابات والفروع في منظومة واحدة',
      en: 'End-to-End Operations, Warehouses, Accounting & Multi-Branch Control',
      fr: 'Opérations Complètes, Dépôts, Finances & Multi-Sites',
      nl: 'Complete Bedrijfsvoering, Magazijnen, Financiën & Filialen',
      tr: 'Tüm Operasyon, Depo, Muhasebe & Çoklu Şube Tek Çatıda',
    },
    summary: {
      ar: 'دمج متكامل للعمليات والمبيعات والمخزون والمشتريات والوصفات والحسابات والضرائب والموارد البشرية لجميع الفروع.',
      en: 'Unified synchronization across POS, Sofra QR, Inventory, Purchasing, Recipes, Finance, Tax & HR across multiple branches.',
      fr: 'Synchronisation totale des ventes, stocks, achats, recettes, finances, fiscalité et RH multi-branches.',
      nl: 'Volledige samenhang van kassa, voorraad, inkoop, recepturen, financiën, belastingen en HR over alle filialen.',
      tr: 'POS, Sofra QR, Stok, Satın Alma, Reçete, Finans, Vergi ve İK süreçlerinin tüm şubelerde tam birleşimi.',
    },
    highlights: {
      ar: [
        'إدارة مركزية للمنشآت ذات الفرع الواحد أو عشرات الفروع والمطابخ المركزية',
        'تحويلات بين المخازن والفروع مع تتبع التكلفة الفعلية لكل صنف',
        'صلاحيات دقيقة لـ 14 دوراً وظيفياً وسجل مراجعة أمان كامل',
        'حساب واحد يشمل كل الوحدات المترابطة دون أي انقطاع أو تكرار إدخال',
      ],
      en: [
        'Centralized control for single venues or multi-branch hospitality groups',
        'Inter-warehouse & central-kitchen transfers with exact cost traceability',
        'Granular access across 14 hospitality roles with audit history',
        'Zero double-entry — every operation updates stock and finance live',
      ],
      fr: [
        'Pilotage centralisé pour établissement unique ou groupe multi-sites',
        'Transferts entre dépôts et cuisine centrale avec traçabilité des coûts',
        'Droits d’accès pour 14 rôles métiers et journal d’audit',
        'Zéro double saisie entre vente, stock et comptabilité',
      ],
      nl: [
        'Centraal beheer voor één vestiging of meerdere horecafilialen',
        'Magazijnoverboekingen en centrale keuken met kostprijstracering',
        'Rolgebaseerde toegang voor 14 functies en auditlogboek',
        'Geen dubbele invoer tussen kassa, voorraad en boekhouding',
      ],
      tr: [
        'Tek şube veya çok şubeli işletmeler için merkezi yönetim',
        'Şubeler ve merkezi mutfak arası maliyet takipli stok transferleri',
        '14 farklı personel rolü için yetki ve denetim kaydı',
        'Satış, stok ve muhasebe arasında sıfır mükerrer veri girişi',
      ],
    },
    primaryTargetView: 'dashboard',
    linkedViews: ['pos', 'menu', 'cost_control', 'inventory', 'purchasing', 'finance', 'tax', 'hr'],
    connectedToIds: ['sofra_qr', 'pos_service', 'takalifi', 'hisabati', 'hr_crm', 'owners_ai'],
    monthlyFromLabel: {
      ar: 'البنية التشغيلية المتكاملة للمطاعم والفنادق والسلاسل',
      en: 'Complete unified suite for restaurants, hotels & chains',
      fr: 'Suite unifiée complète pour restaurants, hôtels et chaînes',
      nl: 'Compleet geïntegreerd platform voor horeca en hotels',
      tr: 'Restoranlar, oteller ve zincirler için eksiksiz yönetim',
    },
  },
  {
    id: 'owners_ai',
    order: 7,
    slug: 'owners_ai',
    accentColor: '#00BFFF',
    badgeColor: '#0A2A6B',
    thumbnailBg: '#071A3D',
    name: {
      ar: 'أونرز',
      en: 'Owners BI & Tigo',
      fr: 'Owners BI & Tigo',
      nl: 'Owners BI & Tigo',
      tr: 'Owners BI & Tigo',
    },
    tagline: {
      ar: 'لوحة الملاك وذكاء الأعمال والمساعد التنفيذي تيجو (Tigo)',
      en: 'Owner Executive Board, Profit Diagnostics & Tigo Assistant',
      fr: 'Tableau Dirigeant, Diagnostic Marge & Assistant Tigo',
      nl: 'Directiedashboard, Winstanalyse & Assistent Tigo',
      tr: 'Yönetici Paneli, Kâr Teşhisi & Akıllı Asistan Tigo',
    },
    summary: {
      ar: 'لوحة الملاك والتنفيذيين + تحليل أسباب تغير الأرباح + حاسبة المحاكاة + المساعد الذكي تيجو (Tigo) لمتابعة الأداء لحظياً.',
      en: 'Executive owner cockpit + Profit variance root-cause diagnostics + What-If simulator + Live Tigo assistant.',
      fr: 'Cockpit dirigeant + Diagnostic des écarts de marge + Simulateur de prix + Assistant Tigo.',
      nl: 'Directie-overzicht + Winstoorzaakanalyse + Prijssimulator + Live Tigo-assistent.',
      tr: 'Yönetici kokpiti + Kâr değişim teşhisi + Fiyat simülatörü + Canlı Tigo asistanı.',
    },
    highlights: {
      ar: [
        'إجابة فورية بالأرقام على: لماذا زاد أو انخفض صافي الربح وتكلفة الطعام؟',
        'حاسبة «ماذا لو» لاختبار أثر تعديل الأسعار أو الهالك على ربحية الشهر والسنة',
        'المساعد الإداري «تيجو (Tigo)» يقرأ لحظياً كل المؤشرات والصفحات ويجيبك فوراً',
        'مراقبة صلاحيات الوصول الحساسة وتنبيهات الإدارة العليا في أي وقت',
      ],
      en: [
        'Instant numeric diagnosis: Why did profit or food cost change?',
        'What-If simulator modeling price, waste & cost changes on annual profit',
        'Executive assistant Tigo synced live with every page and metric',
        'Sensitive privilege approvals and high-level oversight alerts',
      ],
      fr: [
        'Diagnostic chiffré immédiat : pourquoi le bénéfice ou le food cost varie-t-il ?',
        'Simulateur d’impact des prix et pertes sur le résultat annuel',
        'Assistant dirigeant Tigo connecté en temps réel à vos indicateurs',
        'Validation des accès sensibles et alertes de direction',
      ],
      nl: [
        'Directe cijferanalyse: waarom steeg of daalde nettowinst en voedselkosten?',
        'Wat-als simulator voor prijzen, verspilling en jaarwinst',
        'Directie-assistent Tigo live gekoppeld aan alle schermen',
        'Goedkeuring van gevoelige toegangen en directiemeldingen',
      ],
      tr: [
        'Net kâr ve gıda maliyetindeki değişimlerin anında rakamsal teşhisi',
        'Fiyat ve fire değişimlerinin yıllık kâra etkisini ölçen simülatör',
        'Tüm ekranlar ve canlı rakamlarla bağlantılı yönetici asistanı Tigo',
        'Hassas yetki onayları ve üst yönetim kontrol uyarıları',
      ],
    },
    primaryTargetView: 'dashboard',
    linkedViews: ['dashboard', 'cost_control', 'finance'],
    connectedToIds: ['erp_full', 'hisabati', 'takalifi', 'pos_service'],
    monthlyFromLabel: {
      ar: 'عين المالك الذكية على كل جنيه وكل قرار',
      en: 'Executive clarity over every margin and strategic decision',
      fr: 'La vision claire du dirigeant sur chaque marge',
      nl: 'Directie-inzicht in elke marge en beslissing',
      tr: 'Her kâr marjı ve karar için yönetici netliği',
    },
  },
];

export function getPackageSpec(id: TygosPackageId): TygosPackageSpec {
  return TYGOS_PACKAGES_CATALOG.find((p) => p.id === id) || TYGOS_PACKAGES_CATALOG[0];
}
