/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LanguageCode } from '../../i18n/I18nContext.tsx';
import { PosOrderMode } from '../../types/index.ts';

export type PosPaymentMethod = 'cash' | 'card' | 'wallet' | 'split' | 'room';

export interface PosCartLine {
  lineId: string;
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  extraModifierCost: number;
  lineDiscountPercent: number;
  department: string;
  selectedModifiers: string[];
  notes: string;
}

export interface HeldPosOrder {
  id: string;
  reference: string;
  mode: PosOrderMode;
  tableNumber?: string;
  customerName: string;
  deliveryPhone?: string;
  deliveryAddress?: string;
  discountPercent: number;
  includeServiceCharge: boolean;
  items: PosCartLine[];
  savedAt: string;
  totalEstimate: number;
}

export interface RegisterShiftState {
  isOpen: boolean;
  shiftCode: string;
  openedAt: string;
  openingFloat: number;
  cashSales: number;
  cardSales: number;
  walletSales: number;
  roomCharges: number;
  ordersCount: number;
}

export interface SettledReceiptSummary {
  orderNumber: string;
  branchName: string;
  cashierName: string;
  customerName: string;
  mode: PosOrderMode;
  tableNumber?: string;
  paymentMethod: PosPaymentMethod;
  items: PosCartLine[];
  subtotal: number;
  discountAmount: number;
  serviceCharge: number;
  tax: number;
  total: number;
  amountTendered: number;
  changeDue: number;
  splitCashAmount?: number;
  splitCardAmount?: number;
  timestamp: string;
}

export interface PosCopy {
  branchLabel: string;
  mainBranch: string;
  shiftOpen: string;
  shiftClosed: string;
  shiftTitle: string;
  heldOrders: string;
  walkInGuest: string;
  barcodePlaceholder: string;
  barcodeNotFound: string;
  barcodeAdded: string;
  tableMapToggle: string;
  hideTables: string;
  deliveryPhone: string;
  deliveryAddress: string;
  customizeItem: string;
  modifiersLabel: string;
  lineDiscountLabel: string;
  kitchenNoteLabel: string;
  kitchenNotePlaceholder: string;
  saveLineChanges: string;
  holdOrder: string;
  sendToKitchenKot: string;
  kotDispatched: string;
  orderDiscount: string;
  serviceCharge: string;
  discount: string;
  netTotal: string;
  paymentCash: string;
  paymentCard: string;
  paymentWallet: string;
  paymentSplit: string;
  paymentRoom: string;
  amountTendered: string;
  exactAmount: string;
  changeDue: string;
  remainingDue: string;
  splitCashPortion: string;
  splitCardPortion: string;
  confirmPayment: string;
  printReceipt: string;
  receiptTitle: string;
  openingFloat: string;
  expectedCash: string;
  actualCashCount: string;
  drawerVariance: string;
  openShiftBtn: string;
  closeShiftBtn: string;
  resumeOrder: string;
  discardOrder: string;
  noHeldOrders: string;
  viewTicket: string;
  itemsCount: string;
  stockCostMargin: string;
  kitchenSentBanner: string;
}

const POS_COPY_MAP: Record<LanguageCode, PosCopy> = {
  ar: {
    branchLabel: 'الفرع النشط',
    mainBranch: 'الفرع الرئيسي',
    shiftOpen: 'الوردية مفتوحة',
    shiftClosed: 'الوردية مغلقة',
    shiftTitle: 'إدارة درج النقدية والوردية',
    heldOrders: 'الفواتير المعلقة',
    walkInGuest: 'عميل مباشر (Walk-in)',
    barcodePlaceholder: 'مسح أو إدخال الباركود (مثال: TYG-90218)',
    barcodeNotFound: 'لم يتم العثور على صنف بهذا الباركود',
    barcodeAdded: 'تمت إضافة الصنف بالباركود',
    tableMapToggle: 'اختيار الطاولة',
    hideTables: 'إخفاء الطاولات',
    deliveryPhone: 'هاتف التوصيل',
    deliveryAddress: 'عنوان التوصيل بالتفصيل',
    customizeItem: 'تخصيص وخصم الصنف',
    modifiersLabel: 'الإضافات والتجهيز',
    lineDiscountLabel: 'خصم على الصنف (%)',
    kitchenNoteLabel: 'ملاحظات المطبخ (KOT)',
    kitchenNotePlaceholder: 'مثال: بدون ملح، صوص جانبي...',
    saveLineChanges: 'حفظ التعديلات',
    holdOrder: 'تعليق الفاتورة',
    sendToKitchenKot: 'إرسال للمطبخ (KOT)',
    kotDispatched: 'تم إرسال بون التحضير للمطبخ وخصم المكونات بنجاح',
    orderDiscount: 'خصم الفاتورة',
    serviceCharge: 'رسوم الخدمة (12%)',
    discount: 'الخصم',
    netTotal: 'الإجمالي المستحق',
    paymentCash: 'نقدي (كاش)',
    paymentCard: 'بطاقة بنكية',
    paymentWallet: 'محفظة / تحويل',
    paymentSplit: 'مقسم (كاش + بطاقة)',
    paymentRoom: 'ترحيل للغرفة',
    amountTendered: 'المبلغ المستلم من العميل',
    exactAmount: 'المبلغ مضبوط',
    changeDue: 'الباقي للعميل',
    remainingDue: 'المتبقي للسداد',
    splitCashPortion: 'الجزء النقدي (كاش)',
    splitCardPortion: 'الجزء بالبطاقة',
    confirmPayment: 'اعتماد السداد وإصدار الفاتورة',
    printReceipt: 'طباعة الإيصال (80mm)',
    receiptTitle: 'إيصال ضريبي معتمد',
    openingFloat: 'عهدة بداية الوردية',
    expectedCash: 'النقد المتوقع بالدرج',
    actualCashCount: 'الجرد الفعلي للنقدية',
    drawerVariance: 'فرق الجرد',
    openShiftBtn: 'فتح وردية كاشير',
    closeShiftBtn: 'إغلاق الوردية واعتماد الجرد',
    resumeOrder: 'استعادة للسلة',
    discardOrder: 'حذف',
    noHeldOrders: 'لا توجد فواتير معلقة حالياً',
    viewTicket: 'عرض الفاتورة',
    itemsCount: 'أصناف',
    stockCostMargin: 'تكلفة الوصفة',
    kitchenSentBanner: 'بون مطبخ نشط',
  },
  en: {
    branchLabel: 'Active Branch',
    mainBranch: 'Main Branch',
    shiftOpen: 'Shift Open',
    shiftClosed: 'Shift Closed',
    shiftTitle: 'Cash Register & Shift Drawer',
    heldOrders: 'Held Orders',
    walkInGuest: 'Walk-in Guest',
    barcodePlaceholder: 'Scan or enter SKU/Barcode (e.g. TYG-90218)',
    barcodeNotFound: 'No menu item matches this barcode',
    barcodeAdded: 'Added via barcode',
    tableMapToggle: 'Select Table',
    hideTables: 'Hide Tables',
    deliveryPhone: 'Delivery Phone',
    deliveryAddress: 'Delivery Address',
    customizeItem: 'Modifiers, Discount & Notes',
    modifiersLabel: 'Preparation & Modifiers',
    lineDiscountLabel: 'Item Discount (%)',
    kitchenNoteLabel: 'Kitchen Note (KOT)',
    kitchenNotePlaceholder: 'e.g. Allergy alert, sauce on side...',
    saveLineChanges: 'Apply Changes',
    holdOrder: 'Hold Order',
    sendToKitchenKot: 'Send to Kitchen (KOT)',
    kotDispatched: 'Kitchen ticket sent & BOM ingredients deducted',
    orderDiscount: 'Order Discount',
    serviceCharge: 'Service Charge (12%)',
    discount: 'Discount',
    netTotal: 'Total Due',
    paymentCash: 'Cash',
    paymentCard: 'Card',
    paymentWallet: 'Wallet / Transfer',
    paymentSplit: 'Split (Cash + Card)',
    paymentRoom: 'Room Folio',
    amountTendered: 'Amount Tendered',
    exactAmount: 'Exact',
    changeDue: 'Change Due',
    remainingDue: 'Remaining Due',
    splitCashPortion: 'Cash Portion',
    splitCardPortion: 'Card Portion',
    confirmPayment: 'Confirm Payment & Issue Receipt',
    printReceipt: 'Print 80mm Receipt',
    receiptTitle: 'Official Tax Receipt',
    openingFloat: 'Opening Float',
    expectedCash: 'Expected Drawer Cash',
    actualCashCount: 'Actual Cash Count',
    drawerVariance: 'Drawer Variance',
    openShiftBtn: 'Open Cashier Shift',
    closeShiftBtn: 'Close Shift & Reconcile',
    resumeOrder: 'Resume',
    discardOrder: 'Discard',
    noHeldOrders: 'No parked orders right now',
    viewTicket: 'View Ticket',
    itemsCount: 'items',
    stockCostMargin: 'BOM Cost',
    kitchenSentBanner: 'KOT Dispatched',
  },
  fr: {
    branchLabel: 'Branche active',
    mainBranch: 'Branche principale',
    shiftOpen: 'Caisse ouverte',
    shiftClosed: 'Caisse fermée',
    shiftTitle: 'Gestion du tiroir-caisse',
    heldOrders: 'En attente',
    walkInGuest: 'Client de passage',
    barcodePlaceholder: 'Scanner code-barres (ex: TYG-90218)',
    barcodeNotFound: 'Aucun article trouvé pour ce code',
    barcodeAdded: 'Ajouté par code-barres',
    tableMapToggle: 'Choisir table',
    hideTables: 'Masquer tables',
    deliveryPhone: 'Téléphone livraison',
    deliveryAddress: 'Adresse complète',
    customizeItem: 'Options, Remise & Note',
    modifiersLabel: 'Cuisson & Suppléments',
    lineDiscountLabel: 'Remise article (%)',
    kitchenNoteLabel: 'Note cuisine (KOT)',
    kitchenNotePlaceholder: 'Ex: Sauce à part...',
    saveLineChanges: 'Appliquer',
    holdOrder: 'Mettre en attente',
    sendToKitchenKot: 'Envoyer cuisine (KOT)',
    kotDispatched: 'Bon envoyé en cuisine et stock déduit',
    orderDiscount: 'Remise commande',
    serviceCharge: 'Service (12%)',
    discount: 'Remise',
    netTotal: 'Total à payer',
    paymentCash: 'Espèces',
    paymentCard: 'Carte bancaire',
    paymentWallet: 'Portefeuille / Virement',
    paymentSplit: 'Mixte (Espèces + Carte)',
    paymentRoom: 'Note de chambre',
    amountTendered: 'Montant reçu',
    exactAmount: 'Montant exact',
    changeDue: 'Monnaie à rendre',
    remainingDue: 'Reste à payer',
    splitCashPortion: 'Part espèces',
    splitCardPortion: 'Part carte',
    confirmPayment: 'Valider et encaisser',
    printReceipt: 'Imprimer ticket 80mm',
    receiptTitle: 'Reçu fiscal officiel',
    openingFloat: 'Fond de caisse',
    expectedCash: 'Espèces attendues',
    actualCashCount: 'Comptage réel',
    drawerVariance: 'Écart de caisse',
    openShiftBtn: 'Ouvrir la caisse',
    closeShiftBtn: 'Clôturer la session',
    resumeOrder: 'Reprendre',
    discardOrder: 'Supprimer',
    noHeldOrders: 'Aucune commande en attente',
    viewTicket: 'Voir le ticket',
    itemsCount: 'articles',
    stockCostMargin: 'Coût recette',
    kitchenSentBanner: 'Bon cuisine envoyé',
  },
  nl: {
    branchLabel: 'Actieve vestiging',
    mainBranch: 'Hoofdvestiging',
    shiftOpen: 'Dienst open',
    shiftClosed: 'Dienst gesloten',
    shiftTitle: 'Kassalade & Dienstbeheer',
    heldOrders: 'Geparkeerd',
    walkInGuest: 'Walk-in gast',
    barcodePlaceholder: 'Scan barcode / SKU (bijv. TYG-90218)',
    barcodeNotFound: 'Geen item gevonden voor deze barcode',
    barcodeAdded: 'Toegevoegd via barcode',
    tableMapToggle: 'Kies tafel',
    hideTables: 'Verberg tafels',
    deliveryPhone: 'Bezorgtelefoon',
    deliveryAddress: 'Bezorgadres',
    customizeItem: 'Opties, Korting & Notitie',
    modifiersLabel: 'Bereiding & Extra’s',
    lineDiscountLabel: 'Artikelkorting (%)',
    kitchenNoteLabel: 'Keukennotitie (KOT)',
    kitchenNotePlaceholder: 'Bijv. Saus apart...',
    saveLineChanges: 'Opslaan',
    holdOrder: 'Parkeren',
    sendToKitchenKot: 'Stuur naar keuken (KOT)',
    kotDispatched: 'Keukenbon verstuurd & receptvoorraad afgeboekt',
    orderDiscount: 'Orderkorting',
    serviceCharge: 'Servicekosten (12%)',
    discount: 'Korting',
    netTotal: 'Totaal te betalen',
    paymentCash: 'Contant',
    paymentCard: 'Pinpas / Kaart',
    paymentWallet: 'Wallet / Overboeking',
    paymentSplit: 'Gesplitst (Contant + Kaart)',
    paymentRoom: 'Op kamerrekening',
    amountTendered: 'Ontvangen bedrag',
    exactAmount: 'Gepast',
    changeDue: 'Wisselgeld',
    remainingDue: 'Nog te voldoen',
    splitCashPortion: 'Contant deel',
    splitCardPortion: 'Kaart deel',
    confirmPayment: 'Bevestig betaling & bon',
    printReceipt: 'Print 80mm bon',
    receiptTitle: 'Officiële kassabon',
    openingFloat: 'Beginstand lade',
    expectedCash: 'Verwacht contant',
    actualCashCount: 'Geteld contant',
    drawerVariance: 'Kasverschil',
    openShiftBtn: 'Open kassadienst',
    closeShiftBtn: 'Sluit dienst af',
    resumeOrder: 'Hervatten',
    discardOrder: 'Verwijderen',
    noHeldOrders: 'Geen geparkeerde bonnen',
    viewTicket: 'Bekijk bon',
    itemsCount: 'items',
    stockCostMargin: 'Receptkost',
    kitchenSentBanner: 'KOT verzonden',
  },
  tr: {
    branchLabel: 'Aktif Şube',
    mainBranch: 'Merkez Şube',
    shiftOpen: 'Vardiya Açık',
    shiftClosed: 'Vardiya Kapalı',
    shiftTitle: 'Kasa Çekmecesi ve Vardiya',
    heldOrders: 'Bekleyenler',
    walkInGuest: 'Misafir Müşteri',
    barcodePlaceholder: 'Barkod veya SKU tara (örn: TYG-90218)',
    barcodeNotFound: 'Bu barkoda ait ürün bulunamadı',
    barcodeAdded: 'Barkod ile eklendi',
    tableMapToggle: 'Masa Seç',
    hideTables: 'Masaları Gizle',
    deliveryPhone: 'Teslimat Telefonu',
    deliveryAddress: 'Teslimat Adresi',
    customizeItem: 'Seçenek, İndirim ve Not',
    modifiersLabel: 'Hazırlık ve Ekstralar',
    lineDiscountLabel: 'Ürün İndirimi (%)',
    kitchenNoteLabel: 'Mutfak Notu (KOT)',
    kitchenNotePlaceholder: 'Örn: Sos ayrı olsun...',
    saveLineChanges: 'Uygula',
    holdOrder: 'Askıya Al',
    sendToKitchenKot: 'Mutfağa Gönder (KOT)',
    kotDispatched: 'Mutfak fişi gönderildi ve reçete stoğu düşüldü',
    orderDiscount: 'Sipariş İndirimi',
    serviceCharge: 'Servis Ücreti (%12)',
    discount: 'İndirim',
    netTotal: 'Ödenecek Tutar',
    paymentCash: 'Nakit',
    paymentCard: 'Kredi Kartı',
    paymentWallet: 'Cüzdan / Havale',
    paymentSplit: 'Bölünmüş (Nakit + Kart)',
    paymentRoom: 'Oda Hesabı',
    amountTendered: 'Alınan Tutar',
    exactAmount: 'Tam Tutar',
    changeDue: 'Para Üstü',
    remainingDue: 'Kalan Tutar',
    splitCashPortion: 'Nakit Kısmı',
    splitCardPortion: 'Kart Kısmı',
    confirmPayment: 'Ödemeyi Onayla ve Fiş Kes',
    printReceipt: '80mm Fiş Yazdır',
    receiptTitle: 'Resmi Satış Fişi',
    openingFloat: 'Açılış Kasası',
    expectedCash: 'Beklenen Nakit',
    actualCashCount: 'Sayılan Nakit',
    drawerVariance: 'Kasa Farkı',
    openShiftBtn: 'Vardiya Aç',
    closeShiftBtn: 'Vardiyayı Kapat',
    resumeOrder: 'Devam Et',
    discardOrder: 'Sil',
    noHeldOrders: 'Bekleyen sipariş yok',
    viewTicket: 'Fişi Gör',
    itemsCount: 'ürün',
    stockCostMargin: 'Reçete Maliyeti',
    kitchenSentBanner: 'Mutfak Fişi İletildi',
  },
};

export function getPosCopy(lang: LanguageCode): PosCopy {
  return POS_COPY_MAP[lang] || POS_COPY_MAP.en;
}

export function parseModifierExtraCost(mod: string): number {
  const match = mod.match(/\+\$(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

export function calculateLineGross(line: PosCartLine): number {
  const unitWithMods = line.unitPrice + line.extraModifierCost;
  const raw = unitWithMods * line.quantity;
  const disc = raw * (Math.min(100, Math.max(0, line.lineDiscountPercent)) / 100);
  return Number((raw - disc).toFixed(2));
}
