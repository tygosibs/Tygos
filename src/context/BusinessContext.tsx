/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AiAssistantMessage,
  AssistantLiveContext,
  AssistantWindowMode,
  AuditEvent,
  BusinessDiagnosticResult,
  BusinessRecommendation,
  CostSimulationResult,
  CostSimulationScenario,
  DetailedRecipe,
  DiagnosticQueryId,
  HelpArticle,
  HrIncidentBridge,
  KdsTicketStatus,
  KitchenPrepTicket,
  LandingPageContentOverride,
  LandingPageKey,
  LandingSectionCms,
  LandingStudioCmsConfig,
  OperationalNotification,
  PrivilegedAccessRequest,
  ProfitDecompositionAnalysis,
  SanforKnowledgeEntry,
  SecurityNotification,
  ServiceCallType,
  SofraFloorTable,
  SofraServiceCall,
  TenantPackageAssignment,
  TheoreticalVsActualVariance,
  TraceableStockMovement,
  TygosPackageId,
} from '../domain/types.ts';
import { JournalEntry } from '../types/index.ts';
import { SOFRA_THEMES_CATALOG } from '../data/sofraThemes.ts';
import { DEFAULT_LANDING_CMS_CONFIG, LANDING_SKINS_CATALOG } from '../data/landingSkins.ts';
import { MOCK_MENU_ITEMS } from '../data/mockData.ts';
import {
  calculateRecipeTrueCost,
  createRecipeVersionSnapshot,
} from '../services/recipeEngine.ts';
import { evaluateTheoreticalVsActual } from '../services/inventoryCostFlowEngine.ts';
import {
  analyzeProfitVarianceDrivers,
  generateSmartRecommendations,
  getAllSection12Diagnostics,
  getSection12Diagnostic,
} from '../services/profitabilityEngine.ts';
import {
  DEFAULT_SIMULATION_SCENARIO,
  runCostSimulation,
} from '../services/simulationEngine.ts';
import {
  INITIAL_AUDIT_EVENTS,
  INITIAL_HR_INCIDENTS,
  INITIAL_PRIVILEGED_REQUESTS,
  INITIAL_SECURITY_NOTIFICATIONS,
  generateTemporaryPrivilegeSession,
} from '../services/auditService.ts';
import { HELP_ARTICLES, VIEW_DIRECTORY_META, processAssistantQuery } from '../services/aiKnowledgeEngine.ts';
import { useAuth } from './AuthContext.tsx';
import { useI18n } from '../i18n/I18nContext.tsx';
import { useTheme } from '../theme/ThemeContext.tsx';

// -------------------------------------------------------------
// INITIAL SEED DATA FOR PHASE 3
// -------------------------------------------------------------
const INITIAL_DETAILED_RECIPES: DetailedRecipe[] = [
  {
    id: 'rec-001',
    code: 'REC-RIBEYE-01',
    productId: 'item-ribeye-01',
    productNameAr: 'ستيك ترافل أنجوس ريب آي 300 غرام',
    productNameEn: 'Angus Truffle Ribeye Steak (300g)',
    department: 'Kitchen',
    activeVersionNumber: 2,
    createdAt: '2026-08-15',
    updatedAt: '2026-11-03',
    versions: [
      {
        versionNumber: 1,
        versionLabel: 'V1.0 (Historical Standard)',
        effectiveFrom: '2026-08-15',
        effectiveTo: '2026-10-31',
        status: 'archived',
        yieldQuantity: 1,
        yieldUnit: 'portion',
        portionSize: 1,
        portionUnit: 'serving',
        ingredients: [
          {
            ingredientId: 'ing-ribeye',
            ingredientCode: 'ING-BEEF-01',
            ingredientNameAr: 'لحم أنجوس ريب آي أسود معتق',
            ingredientNameEn: 'Aged Black Angus Ribeye',
            quantity: 0.32,
            unit: 'kg',
            costPerUnit: 24.5,
            extendedCost: 7.84,
            wastePercentage: 0.06,
            effectiveCost: 8.34,
          },
          {
            ingredientId: 'ing-truffle-butter',
            ingredientCode: 'ING-DAIRY-05',
            ingredientNameAr: 'زبدة الكمأة الإيطالية السوداء',
            ingredientNameEn: 'Italian Black Truffle Butter',
            quantity: 0.03,
            unit: 'kg',
            costPerUnit: 28.0,
            extendedCost: 0.84,
            wastePercentage: 0.02,
            effectiveCost: 0.86,
          },
        ],
        packaging: [],
        directLaborMinutes: 14,
        laborRatePerHour: 14.0,
        costBreakdown: {
          rawIngredientsCost: 9.2,
          packagingCost: 0,
          directLaborCost: 3.27,
          indirectLaborAllocation: 0.49,
          utilitiesAllocation: { water: 0.12, electricity: 0.35, gas: 0.28 },
          consumablesCost: 0.18,
          wasteLossBuffer: 0.18,
          totalTrueProductCost: 14.07,
          costPerPortion: 14.07,
          suggestedSellingPrice: 42.5,
          currentSellingPrice: 42.0,
          grossMarginAmount: 27.93,
          grossMarginPercentage: 66.5,
          foodCostPercentage: 33.5,
          targetFoodCostPercentage: 30.0,
          variancePercentage: 3.5,
        },
        sopInstructionsAr: 'طهي على شواية الفحم لدرجة حرارة داخلية 54°C (Medium-Rare).',
        sopInstructionsEn: 'Sear over open charcoal grill to internal core temp 54°C (Medium-Rare).',
        changeLogReason: 'Initial approved launch recipe specifications.',
        authorUsername: 'chef_marco',
      },
      {
        versionNumber: 2,
        versionLabel: 'V2.0 (Active Live Version)',
        effectiveFrom: '2026-11-01',
        status: 'active',
        yieldQuantity: 1,
        yieldUnit: 'portion',
        portionSize: 1,
        portionUnit: 'serving',
        ingredients: [
          {
            ingredientId: 'ing-ribeye',
            ingredientCode: 'ING-BEEF-01',
            ingredientNameAr: 'لحم أنجوس ريب آي أسود معتق',
            ingredientNameEn: 'Aged Black Angus Ribeye',
            quantity: 0.32,
            unit: 'kg',
            costPerUnit: 28.5, // Increased supplier cost
            extendedCost: 9.12,
            wastePercentage: 0.07,
            effectiveCost: 9.81,
          },
          {
            ingredientId: 'ing-truffle-butter',
            ingredientCode: 'ING-DAIRY-05',
            ingredientNameAr: 'زبدة الكمأة الإيطالية السوداء',
            ingredientNameEn: 'Italian Black Truffle Butter',
            quantity: 0.035,
            unit: 'kg',
            costPerUnit: 30.0,
            extendedCost: 1.05,
            wastePercentage: 0.02,
            effectiveCost: 1.07,
          },
        ],
        packaging: [
          {
            id: 'pkg-luxury-box',
            nameAr: 'علبة تقديم فاخرة مطبوعة',
            nameEn: 'Luxury Embossed Food Box',
            costPerUnit: 0.65,
            quantity: 1,
          },
        ],
        directLaborMinutes: 15,
        laborRatePerHour: 15.0,
        costBreakdown: {
          rawIngredientsCost: 10.88,
          packagingCost: 0.65,
          directLaborCost: 3.75,
          indirectLaborAllocation: 0.56,
          utilitiesAllocation: { water: 0.14, electricity: 0.38, gas: 0.32 },
          consumablesCost: 0.2,
          wasteLossBuffer: 0.22,
          totalTrueProductCost: 17.1,
          costPerPortion: 17.1,
          suggestedSellingPrice: 48.0,
          currentSellingPrice: 44.5,
          grossMarginAmount: 27.4,
          grossMarginPercentage: 61.6,
          foodCostPercentage: 38.4,
          targetFoodCostPercentage: 30.0,
          variancePercentage: 8.4,
        },
        sopInstructionsAr: 'يتم استخدام ميزان الحصة بدقة 300 غرام مع إضافة زبدة الكمأة في الدقيقة الأخيرة من الراحة.',
        sopInstructionsEn: 'Standard portion weight strictly 300g with truffle butter applied during final 2-minute resting phase.',
        changeLogReason: 'Supplier price inflation update on beef & dairy items and packaging integration.',
        authorUsername: 'chef_marco',
      },
    ],
  },
];

const INITIAL_CONSUMPTION_ITEMS = [
  {
    ingredientId: 'ing-ribeye',
    ingredientNameAr: 'لحم أنجوس ريب آي',
    ingredientNameEn: 'Aged Angus Ribeye',
    unit: 'kg',
    unitCost: 28.5,
    theoreticalConsumption: 142.5,
    actualConsumption: 161.8,
    recordedWasteQuantity: 12.4,
  },
  {
    ingredientId: 'ing-truffle-butter',
    ingredientNameAr: 'زبدة الكمأة السوداء',
    ingredientNameEn: 'Black Truffle Butter',
    unit: 'kg',
    unitCost: 30.0,
    theoreticalConsumption: 18.2,
    actualConsumption: 21.0,
    recordedWasteQuantity: 0.8,
  },
  {
    ingredientId: 'ing-matcha',
    ingredientNameAr: 'شراب الماتشا العضوي',
    ingredientNameEn: 'Organic Matcha Syrup',
    unit: 'L',
    unitCost: 18.0,
    theoreticalConsumption: 42.0,
    actualConsumption: 48.9,
    recordedWasteQuantity: 1.5,
  },
];

const INITIAL_STOCK_MOVEMENTS: TraceableStockMovement[] = [
  {
    id: 'mov-001',
    transactionNumber: 'TX-REC-8901',
    timestamp: '2026-11-03 08:30:00',
    type: 'PURCHASE_RECEIPT',
    ingredientId: 'ing-ribeye',
    ingredientName: 'Aged Black Angus Ribeye',
    warehouseId: 'wh-main',
    warehouseName: 'Central Cold Storage WH-01',
    quantityChange: 120,
    unit: 'kg',
    unitCost: 28.5,
    totalValuation: 3420.0,
    referenceSource: 'PO-2026-081',
    operatorUsername: 'tariq_store',
  },
  {
    id: 'mov-002',
    transactionNumber: 'TX-POS-8902',
    timestamp: '2026-11-03 12:45:10',
    type: 'SALES_CONSUMPTION',
    ingredientId: 'ing-ribeye',
    ingredientName: 'Aged Black Angus Ribeye',
    warehouseId: 'wh-kitchen',
    warehouseName: 'Kitchen Production Line WH-02',
    quantityChange: -18.6,
    unit: 'kg',
    unitCost: 28.5,
    totalValuation: -530.1,
    referenceSource: 'POS-ORDERS-LUNCH-BATCH-1',
    operatorUsername: 'kds_auto_sync',
  },
  {
    id: 'mov-003',
    transactionNumber: 'TX-WST-8903',
    timestamp: '2026-11-03 14:10:00',
    type: 'WASTE_DISPOSAL',
    ingredientId: 'ing-ribeye',
    ingredientName: 'Aged Black Angus Ribeye',
    warehouseId: 'wh-kitchen',
    warehouseName: 'Kitchen Production Line WH-02',
    quantityChange: -1.8,
    unit: 'kg',
    unitCost: 28.5,
    totalValuation: -51.3,
    referenceSource: 'WASTE-LOG-#401',
    operatorUsername: 'chef_marco',
    reason: 'Butchery sinew and excessive fat trimming beyond kitchen standard',
  },
];

interface BusinessContextType {
  // Recipes & BOM
  recipes: DetailedRecipe[];
  activeRecipe: DetailedRecipe;
  setActiveRecipeId: (id: string) => void;
  createRecipeVersion: (
    recipeId: string,
    changeReason: string,
    sellingPrice: number
  ) => void;

  // Inventory Cost Flow & Theoretical vs Actual
  stockMovements: TraceableStockMovement[];
  consumptionVariances: TheoreticalVsActualVariance[];

  // Profitability & Factors
  profitAnalysis: ProfitDecompositionAnalysis;
  recommendations: BusinessRecommendation[];
  dismissRecommendation: (id: string) => void;

  // Simulation & What-If
  simulationScenario: CostSimulationScenario;
  simulationResult: CostSimulationResult;
  updateSimulationParam: (
    field: keyof CostSimulationScenario,
    value: number
  ) => void;
  resetSimulation: () => void;

  // Audit & Security
  auditEvents: AuditEvent[];
  privilegedRequests: PrivilegedAccessRequest[];
  securityNotifications: SecurityNotification[];
  hrIncidents: HrIncidentBridge[];
  submitPrivilegedAccessRequest: (
    resource: string,
    resourceLabelAr: string,
    resourceLabelEn: string,
    reason: string,
    durationMinutes: number
  ) => void;
  approvePrivilegedAccessRequest: (requestId: string) => void;
  rejectPrivilegedAccessRequest: (requestId: string, reason: string) => void;

  // Tygos AI Assistant
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
  assistantWindowMode: AssistantWindowMode;
  setAssistantWindowMode: (mode: AssistantWindowMode) => void;
  assistantLiveContext: AssistantLiveContext;
  assistantMessages: AiAssistantMessage[];
  sendAssistantQuery: (query: string) => void;
  clearAssistantHistory: () => void;

  // Section 12: Core Diagnostic Intelligence Engine (The 9 Questions)
  selectedDiagnosticId: DiagnosticQueryId;
  setSelectedDiagnosticId: (id: DiagnosticQueryId) => void;
  selectedDiagnostic: BusinessDiagnosticResult;
  allDiagnostics: BusinessDiagnosticResult[];

  // Bilingual Help & Documentation Center
  isHelpOpen: boolean;
  setIsHelpOpen: (open: boolean) => void;
  helpArticles: HelpArticle[];
  selectedHelpArticle: HelpArticle | null;
  setSelectedHelpArticle: (art: HelpArticle | null) => void;

  // Modals & Triggers
  isSimulationModalOpen: boolean;
  setIsSimulationModalOpen: (open: boolean) => void;
  isAccessModalOpen: boolean;
  setIsAccessModalOpen: (open: boolean) => void;
  isAuditReportModalOpen: boolean;
  setIsAuditReportModalOpen: (open: boolean) => void;
  targetAccessResource: { key: string; labelAr: string; labelEn: string } | null;
  setTargetAccessResource: (res: { key: string; labelAr: string; labelEn: string } | null) => void;

  // Role & Session Scoped Notifications Bell
  operationalNotifications: OperationalNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsReadForRole: (roleKey: string) => void;
  pushOperationalNotification: (
    notif: Omit<OperationalNotification, 'id' | 'timestamp' | 'isRead'>
  ) => void;

  // Sofra QR Menu, 75+ Themes, Floor Tables, KDS & Sanfor
  activeSofraThemeId: string;
  setActiveSofraThemeId: (themeId: string) => void;
  activeSofraTableNumber: string;
  setActiveSofraTableNumber: (tableNo: string) => void;
  floorTables: SofraFloorTable[];
  addFloorTable: (tableNumber: string, hallNameAr: string, hallNameEn: string, seats: number) => void;
  seatGuestOnTable: (tableId: string, guestName: string, guestsCount: number, markCleanOnly?: boolean) => void;
  serviceCalls: SofraServiceCall[];
  triggerTableServiceCall: (tableNumber: string, callType: ServiceCallType, note?: string) => void;
  resolveServiceCall: (callId: string) => void;
  kitchenTickets: KitchenPrepTicket[];
  submitSofraOrFloorOrder: (payload: {
    source: 'sofra_qr' | 'captain' | 'cashier';
    orderMode: 'dine_in' | 'take_away' | 'delivery';
    tableNumber?: string;
    customerName: string;
    items: KitchenPrepTicket['items'];
    discountAmount?: number;
    serviceCharge?: number;
    paymentMethod?: string;
    kitchenOnly?: boolean;
    branchName?: string;
  }) => KitchenPrepTicket;
  advanceKitchenTicketStatus: (ticketId: string, nextStatus: KdsTicketStatus) => void;
  sanforKnowledge: SanforKnowledgeEntry[];
  saveSanforKnowledgeEntry: (entry: Omit<SanforKnowledgeEntry, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteSanforKnowledgeEntry: (id: string) => void;
  tenantPackageMatrix: TenantPackageAssignment[];
  toggleTenantPackage: (establishmentId: string, pkg: TygosPackageId) => void;
  setPackagesForEstablishment: (establishmentId: string, pkgs: TygosPackageId[]) => void;
  updateTenantDomainConfig: (establishmentId: string, subdomain: string) => void;

  // Live Cross-Module Sales -> Inventory -> Finance -> Tax Linkage
  liveSalesRevenue: number;
  liveSalesVatCollected: number;
  liveSalesOrdersCount: number;
  liveJournalEntries: JournalEntry[];

  // Super Admin Visual Landing & 7-Package CMS
  landingCmsConfig: LandingStudioCmsConfig;
  updateLandingCmsConfig: (patch: Partial<LandingStudioCmsConfig>) => void;
  updateLandingPageOverride: (
    pageKey: LandingPageKey,
    patch: Partial<LandingPageContentOverride>
  ) => void;
  updateLandingSection: (sectionId: string, patch: Partial<LandingSectionCms>) => void;
  reorderLandingSections: (orderedIds: string[]) => void;
  applyLandingSkinPreset: (skinId: string) => void;
  resetLandingCmsConfig: () => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser, currentEstablishment, activeView } = useAuth();
  const role = currentUser?.role || 'tenant_admin';
  const { language, setDefaultCurrency } = useI18n();
  const { theme } = useTheme();

  useEffect(() => {
    setDefaultCurrency(currentEstablishment?.currency || 'USD');
  }, [currentEstablishment?.currency, setDefaultCurrency]);

  // 1. Recipes & BOM state
  const [recipes, setRecipes] = useState<DetailedRecipe[]>(INITIAL_DETAILED_RECIPES);
  const [activeRecipeId, setActiveRecipeId] = useState<string>('rec-001');

  const activeRecipe =
    recipes.find((r) => r.id === activeRecipeId) || recipes[0];

  const createRecipeVersion = (
    recipeId: string,
    changeReason: string,
    sellingPrice: number
  ) => {
    setRecipes((prev) =>
      prev.map((rec) => {
        if (rec.id !== recipeId) return rec;
        const currentActive =
          rec.versions.find((v) => v.versionNumber === rec.activeVersionNumber) ||
          rec.versions[rec.versions.length - 1];

        const newVersion = createRecipeVersionSnapshot(
          rec,
          currentActive.ingredients,
          currentActive.packaging,
          currentActive.directLaborMinutes,
          currentActive.laborRatePerHour,
          sellingPrice,
          currentActive.yieldQuantity,
          changeReason,
          currentUser?.username || 'admin'
        );

        // Add audit event
        const newAudit: AuditEvent = {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          userUsername: currentUser?.username || 'admin',
          userFullName: currentUser?.fullName || 'User',
          userRole: role,
          action: 'RECIPE_VERSION_CREATE',
          entity: 'Recipe',
          entityId: rec.code,
          beforeSnapshot: `Version ${currentActive.versionLabel} (Portion: $${currentActive.costBreakdown.costPerPortion.toFixed(2)})`,
          afterSnapshot: `Version ${newVersion.versionLabel} (Portion: $${newVersion.costBreakdown.costPerPortion.toFixed(2)})`,
          deviceFingerprint: 'Web-Client-Session',
          ipAddress: '192.168.10.1',
          sessionId: `sess-${Date.now()}`,
          reason: changeReason,
          result: 'SUCCESS',
        };
        setAuditEvents((prevAud) => [newAudit, ...prevAud]);

        return {
          ...rec,
          activeVersionNumber: newVersion.versionNumber,
          versions: [...rec.versions, newVersion],
          updatedAt: new Date().toISOString().split('T')[0],
        };
      })
    );
  };

  // 2. Inventory & Variances
  const [stockMovements, setStockMovements] = useState<TraceableStockMovement[]>(INITIAL_STOCK_MOVEMENTS);
  const [consumptionItems, setConsumptionItems] = useState(INITIAL_CONSUMPTION_ITEMS);
  const consumptionVariances = useMemo<TheoreticalVsActualVariance[]>(
    () => evaluateTheoreticalVsActual(consumptionItems),
    [consumptionItems]
  );

  // 3. Profitability & Recommendations & Section 12 Diagnostics
  const [profitAnalysis] = useState<ProfitDecompositionAnalysis>(() =>
    analyzeProfitVarianceDrivers(22320, 21480, 3.7, 6.2, 11.5, 4.8, -2.1)
  );
  const [selectedDiagnosticId, setSelectedDiagnosticId] = useState<DiagnosticQueryId>(
    'why_profit_decreased'
  );
  const selectedDiagnostic = getSection12Diagnostic(selectedDiagnosticId);
  const allDiagnostics = getAllSection12Diagnostics();

  const [recommendations, setRecommendations] = useState<BusinessRecommendation[]>(() =>
    generateSmartRecommendations()
  );

  const dismissRecommendation = (id: string) => {
    setRecommendations((prev) => prev.filter((r) => r.id !== id));
  };

  // 4. Simulation & What-If
  const [simulationScenario, setSimulationScenario] = useState<CostSimulationScenario>(
    DEFAULT_SIMULATION_SCENARIO
  );
  const [simulationResult, setSimulationResult] = useState<CostSimulationResult>(() =>
    runCostSimulation(DEFAULT_SIMULATION_SCENARIO)
  );

  const updateSimulationParam = (
    field: keyof CostSimulationScenario,
    value: number
  ) => {
    setSimulationScenario((prev) => {
      const updated = { ...prev, [field]: value };
      setSimulationResult(runCostSimulation(updated));
      return updated;
    });
  };

  const resetSimulation = () => {
    setSimulationScenario(DEFAULT_SIMULATION_SCENARIO);
    setSimulationResult(runCostSimulation(DEFAULT_SIMULATION_SCENARIO));
  };

  // 5. Audit & Security
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(INITIAL_AUDIT_EVENTS);
  const [privilegedRequests, setPrivilegedRequests] = useState<PrivilegedAccessRequest[]>(
    INITIAL_PRIVILEGED_REQUESTS
  );
  const [securityNotifications, setSecurityNotifications] = useState<SecurityNotification[]>(
    INITIAL_SECURITY_NOTIFICATIONS
  );
  const [hrIncidents] = useState<HrIncidentBridge[]>(INITIAL_HR_INCIDENTS);

  const submitPrivilegedAccessRequest = (
    resource: string,
    resourceLabelAr: string,
    resourceLabelEn: string,
    reason: string,
    durationMinutes: number
  ) => {
    const requestId = `req-${Date.now()}`;
    const auditId = `aud-${Date.now()}`;

    const newReq: PrivilegedAccessRequest = {
      id: requestId,
      requesterUsername: currentUser?.username || 'user',
      requesterName: currentUser?.fullName || 'Current User',
      requesterRole: role,
      targetResource: resource,
      targetResourceLabelAr: resourceLabelAr,
      targetResourceLabelEn: resourceLabelEn,
      justificationReason: reason,
      requestedDurationMinutes: durationMinutes,
      requestTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      auditEventId: auditId,
    };

    const newAudit: AuditEvent = {
      id: auditId,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      userUsername: currentUser?.username || 'user',
      userFullName: currentUser?.fullName || 'Current User',
      userRole: role,
      action: 'ACCESS_ESCALATION_REQUEST',
      entity: 'SecurityPrivilege',
      entityId: resource,
      deviceFingerprint: 'Web-Client-Browser',
      ipAddress: '192.168.10.88',
      sessionId: `sess-${Date.now()}`,
      reason: reason,
      result: 'SUCCESS',
    };

    const newNotif: SecurityNotification = {
      id: `notif-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      titleAr: 'طلب تصعيد صلاحيات أمنية جديد',
      titleEn: 'New Privileged Access Request',
      messageAr: `طلب ${currentUser?.fullName} (${role}) الوصول إلى ${resourceLabelAr}.`,
      messageEn: `${currentUser?.fullName} (${role}) requested access to ${resourceLabelEn}.`,
      severity: 'warning',
      isRead: false,
      relatedRequestId: requestId,
    };

    setPrivilegedRequests((prev) => [newReq, ...prev]);
    setAuditEvents((prev) => [newAudit, ...prev]);
    setSecurityNotifications((prev) => [newNotif, ...prev]);
    setIsAccessModalOpen(false);
  };

  const approvePrivilegedAccessRequest = (requestId: string) => {
    setPrivilegedRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const { sessionId, expiresAt } = generateTemporaryPrivilegeSession(
          req.requesterUsername,
          req.targetResource,
          req.requestedDurationMinutes
        );

        const approvalAudit: AuditEvent = {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          userUsername: currentUser?.username || 'admin',
          userFullName: currentUser?.fullName || 'Administrator',
          userRole: role,
          action: 'ACCESS_ESCALATION_APPROVE',
          entity: 'SecurityPrivilege',
          entityId: req.targetResource,
          deviceFingerprint: 'Admin-Supervisory-Terminal',
          ipAddress: '192.168.10.1',
          sessionId,
          reason: `Approved timed session for ${req.requestedDurationMinutes} mins. Session token issued.`,
          result: 'SUCCESS',
        };
        setAuditEvents((prevAud) => [approvalAudit, ...prevAud]);

        return {
          ...req,
          status: 'approved',
          approverUsername: currentUser?.username || 'admin',
          approverName: currentUser?.fullName || 'Administrator',
          temporarySessionId: sessionId,
          expiresAt,
        };
      })
    );
  };

  const rejectPrivilegedAccessRequest = (requestId: string, reason: string) => {
    setPrivilegedRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;

        const rejectionAudit: AuditEvent = {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          userUsername: currentUser?.username || 'admin',
          userFullName: currentUser?.fullName || 'Administrator',
          userRole: role,
          action: 'ACCESS_ESCALATION_REJECT',
          entity: 'SecurityPrivilege',
          entityId: req.targetResource,
          deviceFingerprint: 'Admin-Supervisory-Terminal',
          ipAddress: '192.168.10.1',
          sessionId: `sess-rej-${Date.now()}`,
          reason: `Rejected: ${reason}`,
          result: 'DENIED',
          isSuspicious: true,
        };
        setAuditEvents((prevAud) => [rejectionAudit, ...prevAud]);

        return {
          ...req,
          status: 'rejected',
          approverUsername: currentUser?.username || 'admin',
          approverName: currentUser?.fullName || 'Administrator',
          rejectionReason: reason,
        };
      })
    );
  };

  // 6. Role & Session Scoped Operational Notifications + Sofra QR / Floor / KDS / Sanfor State
  const [operationalNotifications, setOperationalNotifications] = useState<OperationalNotification[]>([
    {
      id: 'notif-acc-1',
      titleAr: 'فواتير موردين ومطابقة ضريبية بانتظار المراجعة',
      titleEn: 'Supplier Invoices & VAT Reconciliation Pending',
      bodyAr: 'يوجد 3 قيود مشتريات من مورد اللحوم بانتظار المراجعة المحاسبية واعتماد ضريبة القيمة المضافة.',
      bodyEn: '3 vendor invoices awaiting journal verification and VAT input tax review.',
      severity: 'warning',
      category: 'finance',
      targetRoles: ['financial_accountant', 'financial_manager', 'tax_accountant', 'tenant_admin', 'super_admin'],
      targetView: 'finance',
      timestamp: '09:12',
      isRead: false,
    },
    {
      id: 'notif-cap-1',
      titleAr: 'طلب خدمة سريع على طاولة T03',
      titleEn: 'Guest Requested Bill at Table T03',
      bodyAr: 'طاولة T03 (الصالة الرئيسية) طلبت الفاتورة عبر منيو سفرة QR. يرجى المتابعة مع الكاشير.',
      bodyEn: 'Table T03 (Main Hall) requested the check via Sofra QR menu.',
      severity: 'urgent',
      category: 'floor',
      targetRoles: ['waiter', 'cashier', 'general_manager', 'tenant_admin'],
      targetView: 'floor_ops',
      sessionHallTag: 'الصالة الرئيسية',
      timestamp: '09:18',
      isRead: false,
    },
    {
      id: 'notif-kds-1',
      titleAr: 'طلب سفرة QR جديد #SF-408 في شاشة الشواية',
      titleEn: 'New Sofra QR Order #SF-408 at Grill Station',
      bodyAr: 'طاولة T01 طلبت 2x ستيك واجيو ترافل ريب آي · تسوية متوسطة.',
      bodyEn: 'Table T01 ordered 2x Wagyu Truffle Ribeye Steak · Medium Rare.',
      severity: 'info',
      category: 'kitchen',
      targetRoles: ['kitchen_manager', 'bar_manager', 'waiter', 'general_manager', 'tenant_admin'],
      targetView: 'floor_ops',
      timestamp: '09:21',
      isRead: false,
    },
    {
      id: 'notif-store-1',
      titleAr: 'انخفاض رصيد الصنف: زبدة الكمأة السوداء',
      titleEn: 'Low Stock Alert: Black Truffle Butter',
      bodyAr: 'الرصيد الحالي 3.9 كجم (أقل من حد إعادة الطلب 5.0 كجم) في المخزن المركزي.',
      bodyEn: 'Current balance 3.9 kg dropped below reorder point 5.0 kg.',
      severity: 'warning',
      category: 'inventory',
      targetRoles: ['store_manager', 'cost_accountant', 'kitchen_manager', 'tenant_admin'],
      targetView: 'inventory',
      timestamp: '08:55',
      isRead: false,
    },
    {
      id: 'notif-hr-1',
      titleAr: 'اعتماد مسير الرواتب والورديات الأسبوعية',
      titleEn: 'Weekly Shift Schedule & Payroll Review Ready',
      bodyAr: 'تقرير ساعات العمل الإضافية لخط المطبخ والصالة جاهز للاعتماد.',
      bodyEn: 'Overtime hours audit log for Kitchen and Floor teams ready for sign-off.',
      severity: 'info',
      category: 'hr',
      targetRoles: ['hr_manager', 'general_manager', 'tenant_admin'],
      targetView: 'hr',
      timestamp: '08:40',
      isRead: false,
    },
    {
      id: 'notif-admin-1',
      titleAr: 'طلب تفعيل ربط نطاق فرعي لمنشأة Azure Bay',
      titleEn: 'Custom Sofra QR Subdomain Mapping Ready',
      bodyAr: 'ربط منيو سفرة QR الخاص بمنتجع Azure Bay جاهز للنشر على sofra.azurebay.tygos.app.',
      bodyEn: 'Sofra QR custom subdomain routing for Azure Bay Resort is ready for domain bind.',
      severity: 'info',
      category: 'platform',
      targetRoles: ['super_admin'],
      targetView: 'super_admin',
      timestamp: '09:05',
      isRead: false,
    },
  ]);

  const markNotificationRead = (id: string) => {
    setOperationalNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsReadForRole = (roleKey: string) => {
    setOperationalNotifications((prev) =>
      prev.map((n) =>
        n.targetRoles.includes(roleKey as OperationalNotification['targetRoles'][number])
          ? { ...n, isRead: true }
          : n
      )
    );
  };

  const pushOperationalNotification = (
    notif: Omit<OperationalNotification, 'id' | 'timestamp' | 'isRead'>
  ) => {
    const newNotif: OperationalNotification = {
      ...notif,
      id: `notif-op-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
    };
    setOperationalNotifications((prev) => [newNotif, ...prev]);
  };

  // Sofra QR Theme & Floor State
  const [activeSofraThemeId, setActiveSofraThemeId] = useState<string>('theme-46');
  const [activeSofraTableNumber, setActiveSofraTableNumber] = useState<string>('T01');

  const [floorTables, setFloorTables] = useState<SofraFloorTable[]>([
    {
      id: 'sf-t1',
      tableNumber: 'T01',
      hallId: 'main',
      hallNameAr: 'الصالة الرئيسية',
      hallNameEn: 'Main Dining',
      seats: 4,
      status: 'occupied',
      assignedCaptainName: 'زياد نبيل',
      currentGuests: 3,
      guestName: 'طاولة هارينجتون',
      openedAt: '19:15',
      openAmount: 184.5,
      qrPath: '#/sofra_menu?table=T01',
    },
    {
      id: 'sf-t2',
      tableNumber: 'T02',
      hallId: 'main',
      hallNameAr: 'الصالة الرئيسية',
      hallNameEn: 'Main Dining',
      seats: 2,
      status: 'empty',
      assignedCaptainName: 'زياد نبيل',
      openAmount: 0,
      qrPath: '#/sofra_menu?table=T02',
    },
    {
      id: 'sf-t3',
      tableNumber: 'T03',
      hallId: 'main',
      hallNameAr: 'الصالة الرئيسية',
      hallNameEn: 'Main Dining',
      seats: 4,
      status: 'bill_requested',
      assignedCaptainName: 'زياد نبيل',
      currentGuests: 4,
      guestName: 'د. سارة كينج',
      openedAt: '18:40',
      openAmount: 342.0,
      qrPath: '#/sofra_menu?table=T03',
    },
    {
      id: 'sf-t4',
      tableNumber: 'T04',
      hallId: 'main',
      hallNameAr: 'الصالة الرئيسية',
      hallNameEn: 'Main Dining',
      seats: 6,
      status: 'reserved',
      assignedCaptainName: 'زياد نبيل',
      currentGuests: 6,
      guestName: 'حجز عشاء عمل',
      openedAt: '20:30',
      openAmount: 0,
      qrPath: '#/sofra_menu?table=T04',
    },
    {
      id: 'sf-t5',
      tableNumber: 'T05',
      hallId: 'terrace',
      hallNameAr: 'التراس والحديقة',
      hallNameEn: 'Terrace Garden',
      seats: 4,
      status: 'empty',
      assignedCaptainName: 'مايا رستم',
      openAmount: 0,
      qrPath: '#/sofra_menu?table=T05',
    },
    {
      id: 'sf-t6',
      tableNumber: 'VIP-1',
      hallId: 'vip',
      hallNameAr: 'جناح VIP',
      hallNameEn: 'VIP Lounge',
      seats: 8,
      status: 'occupied',
      assignedCaptainName: 'مايا رستم',
      currentGuests: 7,
      guestName: 'جناح كبار الشخصيات',
      openedAt: '18:20',
      openAmount: 840.0,
      qrPath: '#/sofra_menu?table=VIP-1',
    },
    {
      id: 'sf-t7',
      tableNumber: 'BAR-01',
      hallId: 'bar',
      hallNameAr: 'ركن القهوة والبار',
      hallNameEn: 'Coffee & Bar',
      seats: 2,
      status: 'needs_cleaning',
      assignedCaptainName: 'لوكاس ويبر',
      openAmount: 0,
      qrPath: '#/sofra_menu?table=BAR-01',
    },
  ]);

  const [serviceCalls, setServiceCalls] = useState<SofraServiceCall[]>([
    {
      id: 'sc-1',
      tableNumber: 'T03',
      hallNameAr: 'الصالة الرئيسية',
      hallNameEn: 'Main Dining',
      callType: 'request_bill',
      note: 'الدفع ببطاقة بنكية',
      createdAt: '09:18',
      status: 'open',
      targetRoles: ['waiter', 'cashier', 'general_manager', 'tenant_admin'],
    },
    {
      id: 'sc-2',
      tableNumber: 'BAR-01',
      hallNameAr: 'ركن القهوة والبار',
      hallNameEn: 'Coffee & Bar',
      callType: 'clean_table',
      note: 'تجهيز الطاولة لضيوف جدد',
      createdAt: '09:10',
      status: 'open',
      targetRoles: ['waiter', 'public_relations', 'general_manager'],
    },
  ]);

  const [kitchenTickets, setKitchenTickets] = useState<KitchenPrepTicket[]>([
    {
      id: 'kds-101',
      orderNumber: 'SF-408',
      source: 'sofra_qr',
      orderMode: 'dine_in',
      tableNumber: 'T01',
      customerName: 'ضيف طاولة T01',
      station: 'grill',
      items: [
        {
          id: 'sf-dish-1',
          nameAr: 'ستيك واجيو ترافل ريب آي',
          nameEn: 'Wagyu Truffle Ribeye Steak',
          quantity: 2,
          unitPrice: 48,
          notes: 'تسوية متوسطة',
        },
      ],
      totalAmount: 96,
      status: 'preparing',
      createdAt: '09:16',
    },
    {
      id: 'kds-102',
      orderNumber: 'CAP-219',
      source: 'captain',
      orderMode: 'dine_in',
      tableNumber: 'VIP-1',
      customerName: 'جناح كبار الشخصيات',
      station: 'bakery_pastry',
      items: [
        {
          id: 'sf-dish-2',
          nameAr: 'بيتزا نابولي بوراتا حطب',
          nameEn: 'Woodfired Neapolitan Burrata Pizza',
          quantity: 2,
          unitPrice: 22,
        },
      ],
      totalAmount: 44,
      status: 'ready',
      createdAt: '09:11',
    },
    {
      id: 'kds-103',
      orderNumber: 'SF-409',
      source: 'sofra_qr',
      orderMode: 'take_away',
      customerName: 'كريم السالم (تيك أواي)',
      station: 'bar_drinks',
      items: [
        {
          id: 'sf-dish-5',
          nameAr: 'سبانش لاتيه مختص بارد/ساخن',
          nameEn: 'Specialty Roasted Latte',
          quantity: 2,
          unitPrice: 7.5,
          notes: 'حليب شوفان',
        },
      ],
      totalAmount: 15,
      status: 'pending',
      createdAt: '09:22',
    },
  ]);

  const [sanforKnowledge, setSanforKnowledge] = useState<SanforKnowledgeEntry[]>([
    {
      id: 'skb-1',
      scope: 'guest_menu',
      triggerKeywordsAr: ['حلال', 'نباتي', 'جلوتين', 'حساسية'],
      triggerKeywordsEn: ['halal', 'vegan', 'gluten', 'allergy'],
      answerAr: 'جميع لحومنا مذبوحة حلال 100% ومعتمدة يومياً، ويمكن للشيف تحضير الباستا والبيتزا بخيارات خالية من الثوم أو المكسرات بناءً على طلبك.',
      answerEn: 'All our meats are 100% certified Halal daily, and our kitchen accommodates allergy modifications upon request.',
      updatedAt: '2026-11-03',
    },
    {
      id: 'skb-2',
      scope: 'all_front',
      triggerKeywordsAr: ['واي فاي', 'نت', 'باسورد', 'باسوورد'],
      triggerKeywordsEn: ['wifi', 'wi-fi', 'password', 'internet'],
      answerAr: 'شبكة الواي فاي المجانية للضيوف هي: TYGOS_Guest وكلمة المرور المطبوعة على ستاند الطاولة أو اسأل الكابتن مباشرة.',
      answerEn: 'Free guest Wi-Fi is TYGOS_Guest — check your table card or ask your captain.',
      updatedAt: '2026-11-03',
    },
  ]);

  const CMS_STORAGE_KEY = 'tygos_landing_cms_v1';
  const PACKAGES_STORAGE_KEY = 'tygos_tenant_packages_v1';

  const INITIAL_PACKAGE_MATRIX: TenantPackageAssignment[] = [
    {
      establishmentId: 'est-1',
      customSubdomain: 'royalmirage.sofra-qr.com',
      sofraUrl: 'https://sofra.tygos.app/m/royal-mirage',
      packages: { sofra_qr: true, pos_service: true, takalifi: true, hisabati: true, hr_crm: true, erp_full: true, owners_ai: true },
    },
    {
      establishmentId: 'est-2',
      customSubdomain: 'cyberpulse.sofra-qr.com',
      sofraUrl: 'https://sofra.tygos.app/m/cyberpulse-cafe',
      packages: { sofra_qr: true, pos_service: true, takalifi: true, hisabati: false, hr_crm: false, erp_full: false, owners_ai: true },
    },
    {
      establishmentId: 'est-3',
      customSubdomain: 'azurebay.sofra-qr.com',
      sofraUrl: 'https://sofra.tygos.app/m/azure-bay-resort',
      packages: { sofra_qr: true, pos_service: true, takalifi: true, hisabati: true, hr_crm: true, erp_full: true, owners_ai: true },
    },
    {
      establishmentId: 'est-5',
      customSubdomain: 'bosphorus.sofra-qr.com',
      sofraUrl: 'https://sofra.tygos.app/m/bosphorus-grill',
      packages: { sofra_qr: true, pos_service: false, takalifi: false, hisabati: false, hr_crm: false, erp_full: false, owners_ai: false },
    },
  ];

  const [tenantPackageMatrix, setTenantPackageMatrix] = useState<TenantPackageAssignment[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(PACKAGES_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // Fallback to seed matrix
      }
    }
    return INITIAL_PACKAGE_MATRIX;
  });

  const [liveSalesRevenue, setLiveSalesRevenue] = useState<number>(0);
  const [liveSalesVatCollected, setLiveSalesVatCollected] = useState<number>(0);
  const [liveSalesOrdersCount, setLiveSalesOrdersCount] = useState<number>(0);
  const [liveJournalEntries, setLiveJournalEntries] = useState<JournalEntry[]>([]);

  const [landingCmsConfig, setLandingCmsConfig] = useState<LandingStudioCmsConfig>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(CMS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.pages && parsed.sections && parsed.typography) {
            return parsed as LandingStudioCmsConfig;
          }
        }
      } catch {
        // Fallback to default CMS config
      }
    }
    return JSON.parse(JSON.stringify(DEFAULT_LANDING_CMS_CONFIG));
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(landingCmsConfig));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [landingCmsConfig]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(tenantPackageMatrix));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [tenantPackageMatrix]);

  const updateLandingCmsConfig = (patch: Partial<LandingStudioCmsConfig>) => {
    setLandingCmsConfig((prev) => ({ ...prev, ...patch }));
  };

  const updateLandingPageOverride = (
    pageKey: LandingPageKey,
    patch: Partial<LandingPageContentOverride>
  ) => {
    setLandingCmsConfig((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageKey]: {
          ...prev.pages[pageKey],
          ...patch,
        },
      },
    }));
  };

  const updateLandingSection = (sectionId: string, patch: Partial<LandingSectionCms>) => {
    setLandingCmsConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId ? { ...sec, ...patch } : sec
      ),
    }));
  };

  const reorderLandingSections = (orderedIds: string[]) => {
    setLandingCmsConfig((prev) => {
      const byId = new Map(prev.sections.map((s) => [s.id, s]));
      const next = orderedIds
        .map((id) => byId.get(id))
        .filter((s): s is LandingSectionCms => Boolean(s));
      prev.sections.forEach((s) => {
        if (!orderedIds.includes(s.id)) next.push(s);
      });
      return { ...prev, sections: next };
    });
  };

  const applyLandingSkinPreset = (skinId: string) => {
    const preset = LANDING_SKINS_CATALOG.find((s) => s.id === skinId);
    if (!preset) return;
    setLandingCmsConfig((prev) => ({
      ...prev,
      activeSkinId: preset.id,
      layoutEngine: preset.layoutEngine,
      tilt3D: preset.tilt3D,
      shineEffect: preset.shineEffect,
      cardRadiusPx: preset.cardRadiusPx,
      useCustomColors: false,
      lightColors: { ...preset.lightColors },
      darkColors: { ...preset.darkColors },
      typography: {
        ...prev.typography,
        arHeadingFont: preset.arHeadingFont,
        arBodyFont: preset.arBodyFont,
        enHeadingFont: preset.enHeadingFont,
        enBodyFont: preset.enBodyFont,
      },
    }));
  };

  const resetLandingCmsConfig = () => {
    setLandingCmsConfig(JSON.parse(JSON.stringify(DEFAULT_LANDING_CMS_CONFIG)));
  };

  const addFloorTable = (
    tableNumber: string,
    hallNameAr: string,
    hallNameEn: string,
    seats: number
  ) => {
    const cleanNum = tableNumber.trim().toUpperCase();
    if (!cleanNum) return;
    const newTbl: SofraFloorTable = {
      id: `sf-t-${Date.now()}`,
      tableNumber: cleanNum,
      hallId: hallNameEn.toLowerCase().replace(/\s+/g, '_'),
      hallNameAr: hallNameAr || 'الصالة الرئيسية',
      hallNameEn: hallNameEn || 'Main Dining',
      seats: Math.max(1, seats),
      status: 'empty',
      assignedCaptainName: currentUser?.fullName || 'كابتن الصالة',
      openAmount: 0,
      qrPath: `#/sofra_menu?table=${encodeURIComponent(cleanNum)}`,
    };
    setFloorTables((prev) => [...prev, newTbl]);
  };

  const seatGuestOnTable = (
    tableId: string,
    guestName: string,
    guestsCount: number,
    markCleanOnly = false
  ) => {
    setFloorTables((prev) =>
      prev.map((tb) => {
        if (tb.id !== tableId) return tb;
        if (markCleanOnly) {
          return {
            ...tb,
            status: 'empty',
            guestName: undefined,
            currentGuests: 0,
            openAmount: 0,
            openedAt: undefined,
          };
        }
        return {
          ...tb,
          status: 'occupied',
          guestName: guestName || `ضيف ${tb.tableNumber}`,
          currentGuests: Math.max(1, guestsCount),
          openedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      })
    );
    const matched = floorTables.find((t) => t.id === tableId);
    if (matched && !markCleanOnly) {
      pushOperationalNotification({
        titleAr: `تسكين ضيوف على طاولة ${matched.tableNumber}`,
        titleEn: `Guests Seated at Table ${matched.tableNumber}`,
        bodyAr: `تم تسكين ${guestsCount} ضيوف (${guestName || 'ضيف'}) بواسطة الاستقبال.`,
        bodyEn: `${guestsCount} guest(s) seated (${guestName || 'Walk-in'}) by Host.`,
        severity: 'info',
        category: 'floor',
        targetRoles: ['waiter', 'general_manager', 'tenant_admin'],
        targetView: 'floor_ops',
        sessionHallTag: matched.hallNameAr,
      });
    }
  };

  const triggerTableServiceCall = (
    tableNumber: string,
    callType: ServiceCallType,
    note?: string
  ) => {
    const tbl = floorTables.find((t) => t.tableNumber.toLowerCase() === tableNumber.toLowerCase());
    const newCall: SofraServiceCall = {
      id: `sc-${Date.now()}`,
      tableNumber,
      hallNameAr: tbl?.hallNameAr || 'الصالة الرئيسية',
      hallNameEn: tbl?.hallNameEn || 'Main Dining',
      callType,
      note,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'open',
      targetRoles:
        callType === 'request_bill'
          ? ['waiter', 'cashier', 'general_manager', 'tenant_admin']
          : ['waiter', 'general_manager', 'tenant_admin'],
    };
    setServiceCalls((prev) => [newCall, ...prev]);

    if (callType === 'request_bill') {
      setFloorTables((prev) =>
        prev.map((t) =>
          t.tableNumber.toLowerCase() === tableNumber.toLowerCase()
            ? { ...t, status: 'bill_requested' }
            : t
        )
      );
    }

    pushOperationalNotification({
      titleAr:
        callType === 'request_bill'
          ? `طلب الفاتورة — طاولة ${tableNumber}`
          : callType === 'clean_table'
          ? `طلب تجهيز طاولة ${tableNumber}`
          : `نداء كابتن — طاولة ${tableNumber}`,
      titleEn:
        callType === 'request_bill'
          ? `Check Requested — Table ${tableNumber}`
          : `Waiter Call — Table ${tableNumber}`,
      bodyAr: note || `تم إرسال إشارة خدمة فورية من منيو سفرة QR لطاولة ${tableNumber}.`,
      bodyEn: note || `Instant guest request sent from Sofra QR table ${tableNumber}.`,
      severity: callType === 'request_bill' ? 'urgent' : 'warning',
      category: 'sofra_qr',
      targetRoles: newCall.targetRoles,
      targetView: 'floor_ops',
      sessionHallTag: newCall.hallNameAr,
    });
  };

  const resolveServiceCall = (callId: string) => {
    setServiceCalls((prev) =>
      prev.map((c) => (c.id === callId ? { ...c, status: 'resolved' } : c))
    );
  };

  const submitSofraOrFloorOrder = (payload: {
    source: 'sofra_qr' | 'captain' | 'cashier';
    orderMode: 'dine_in' | 'take_away' | 'delivery';
    tableNumber?: string;
    customerName: string;
    items: KitchenPrepTicket['items'];
    discountAmount?: number;
    serviceCharge?: number;
    paymentMethod?: string;
    kitchenOnly?: boolean;
    branchName?: string;
  }): KitchenPrepTicket => {
    const orderNum =
      payload.source === 'sofra_qr'
        ? `SF-${Math.floor(410 + Math.random() * 580)}`
        : payload.source === 'cashier'
        ? `POS-${Math.floor(1100 + Math.random() * 8800)}`
        : `CAP-${Math.floor(220 + Math.random() * 700)}`;
    const itemsSubtotal = payload.items.reduce(
      (sum, it) => sum + it.unitPrice * it.quantity,
      0
    );
    const discountAmt = Math.max(0, payload.discountAmount || 0);
    const serviceAmt = Math.max(0, payload.serviceCharge || 0);
    const netSubtotal = Math.max(0, Number((itemsSubtotal - discountAmt + serviceAmt).toFixed(2)));
    const primaryStation: KitchenPrepTicket['station'] = 'kitchen_hot';

    const newTicket: KitchenPrepTicket = {
      id: `kds-${Date.now()}`,
      orderNumber: orderNum,
      source: payload.source,
      orderMode: payload.orderMode,
      tableNumber: payload.tableNumber,
      customerName: payload.customerName,
      station: primaryStation,
      items: payload.items,
      totalAmount: netSubtotal,
      status: 'pending',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setKitchenTickets((prev) => [newTicket, ...prev]);

    // Real cross-module math linkage: Exact BOM Recipe Ingredient Stock Deduction
    const timestampStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const bomMovements: TraceableStockMovement[] = [];
    const consumptionIncrements: Array<{
      ingredientId: string;
      ingredientNameAr: string;
      ingredientNameEn: string;
      unit: string;
      unitCost: number;
      qtyUsed: number;
    }> = [];

    payload.items.forEach((soldItem, itemIdx) => {
      const qtyMultiplier = Math.max(1, soldItem.quantity);
      const matchedRecipe = recipes.find(
        (r) =>
          r.productId === soldItem.id ||
          r.id === soldItem.id ||
          (soldItem.nameEn.toLowerCase().includes('ribeye') && r.productId === 'item-ribeye-01')
      );
      const matchedMenu = MOCK_MENU_ITEMS.find(
        (m) =>
          m.id === soldItem.id ||
          m.name.toLowerCase() === soldItem.nameEn.toLowerCase()
      );

      const activeRecipeVer = matchedRecipe
        ? matchedRecipe.versions.find(
            (v) => v.versionNumber === matchedRecipe.activeVersionNumber
          ) || matchedRecipe.versions[matchedRecipe.versions.length - 1]
        : null;

      if (activeRecipeVer && activeRecipeVer.ingredients.length > 0) {
        activeRecipeVer.ingredients.forEach((ing, ingIdx) => {
          const qtyUsed = Number((ing.quantity * qtyMultiplier).toFixed(3));
          const valuation = Number((qtyUsed * ing.costPerUnit).toFixed(2));
          bomMovements.push({
            id: `mov-live-${Date.now()}-${itemIdx}-${ingIdx}`,
            transactionNumber: `TX-${orderNum}`,
            timestamp: timestampStr,
            type: 'SALES_CONSUMPTION',
            ingredientId: ing.ingredientId,
            ingredientName: ing.ingredientNameEn,
            warehouseId: 'wh-kitchen',
            warehouseName: payload.branchName
              ? `${payload.branchName} Kitchen`
              : 'Kitchen Production Line WH-02',
            quantityChange: -qtyUsed,
            unit: ing.unit,
            unitCost: ing.costPerUnit,
            totalValuation: -valuation,
            referenceSource: `${orderNum} · ${soldItem.nameEn} x${qtyMultiplier} (BOM)`,
            operatorUsername: currentUser?.username || 'kds_auto_sync',
          });
          consumptionIncrements.push({
            ingredientId: ing.ingredientId,
            ingredientNameAr: ing.ingredientNameAr,
            ingredientNameEn: ing.ingredientNameEn,
            unit: ing.unit,
            unitCost: ing.costPerUnit,
            qtyUsed,
          });
        });
      } else if (matchedMenu && matchedMenu.recipe.length > 0) {
        matchedMenu.recipe.forEach((ing, ingIdx) => {
          const qtyUsed = Number((ing.quantity * qtyMultiplier).toFixed(3));
          const unitCost =
            ing.quantity > 0 ? Number((ing.cost / ing.quantity).toFixed(2)) : ing.cost;
          const valuation = Number((ing.cost * qtyMultiplier).toFixed(2));
          const lowerName = ing.ingredientName.toLowerCase();
          const canonicalId = lowerName.includes('ribeye')
            ? 'ing-ribeye'
            : lowerName.includes('truffle butter')
            ? 'ing-truffle-butter'
            : lowerName.includes('matcha')
            ? 'ing-matcha'
            : ing.ingredientId;

          bomMovements.push({
            id: `mov-live-${Date.now()}-${itemIdx}-${ingIdx}`,
            transactionNumber: `TX-${orderNum}`,
            timestamp: timestampStr,
            type: 'SALES_CONSUMPTION',
            ingredientId: canonicalId,
            ingredientName: ing.ingredientName,
            warehouseId: 'wh-kitchen',
            warehouseName: payload.branchName
              ? `${payload.branchName} Kitchen`
              : 'Kitchen Production Line WH-02',
            quantityChange: -qtyUsed,
            unit: ing.unit,
            unitCost,
            totalValuation: -valuation,
            referenceSource: `${orderNum} · ${soldItem.nameEn} x${qtyMultiplier} (BOM)`,
            operatorUsername: currentUser?.username || 'kds_auto_sync',
          });
          consumptionIncrements.push({
            ingredientId: canonicalId,
            ingredientNameAr: ing.ingredientName,
            ingredientNameEn: ing.ingredientName,
            unit: ing.unit,
            unitCost,
            qtyUsed,
          });
        });
      } else {
        const estCost = Number((soldItem.unitPrice * 0.3 * qtyMultiplier).toFixed(2));
        bomMovements.push({
          id: `mov-live-${Date.now()}-${itemIdx}`,
          transactionNumber: `TX-${orderNum}`,
          timestamp: timestampStr,
          type: 'SALES_CONSUMPTION',
          ingredientId: soldItem.id || 'ing-ribeye',
          ingredientName: soldItem.nameEn,
          warehouseId: 'wh-kitchen',
          warehouseName: payload.branchName
            ? `${payload.branchName} Kitchen`
            : 'Kitchen Production Line WH-02',
          quantityChange: -qtyMultiplier,
          unit: 'portion',
          unitCost: Number((estCost / qtyMultiplier).toFixed(2)),
          totalValuation: -estCost,
          referenceSource: `${orderNum} · ${soldItem.nameEn} x${qtyMultiplier}`,
          operatorUsername: currentUser?.username || 'kds_auto_sync',
        });
      }
    });

    if (bomMovements.length > 0) {
      setStockMovements((prev) => [...bomMovements, ...prev]);
    }

    if (consumptionIncrements.length > 0) {
      setConsumptionItems((prev) => {
        const next = [...prev];
        consumptionIncrements.forEach((inc) => {
          const existingIdx = next.findIndex(
            (c) =>
              c.ingredientId === inc.ingredientId ||
              c.ingredientNameEn.toLowerCase() === inc.ingredientNameEn.toLowerCase()
          );
          if (existingIdx >= 0) {
            const target = next[existingIdx];
            next[existingIdx] = {
              ...target,
              theoreticalConsumption: Number(
                (target.theoreticalConsumption + inc.qtyUsed).toFixed(3)
              ),
              actualConsumption: Number(
                (target.actualConsumption + inc.qtyUsed).toFixed(3)
              ),
            };
          } else {
            next.push({
              ingredientId: inc.ingredientId,
              ingredientNameAr: inc.ingredientNameAr,
              ingredientNameEn: inc.ingredientNameEn,
              unit: inc.unit,
              unitCost: inc.unitCost,
              theoreticalConsumption: inc.qtyUsed,
              actualConsumption: inc.qtyUsed,
              recordedWasteQuantity: 0,
            });
          }
        });
        return next;
      });
    }

    const vatAmount = Number((netSubtotal * 0.14).toFixed(2));
    const settledGrandTotal = Number((netSubtotal + vatAmount).toFixed(2));

    if (!payload.kitchenOnly) {
      setLiveSalesRevenue((prev) => Number((prev + netSubtotal).toFixed(2)));
      setLiveSalesVatCollected((prev) => Number((prev + vatAmount).toFixed(2)));
      setLiveSalesOrdersCount((prev) => prev + 1);

      const activeCurr = currentEstablishment?.currency || 'USD';
      const newJournal: JournalEntry = {
        id: `je-live-${Date.now()}`,
        entryNumber: `JV-${orderNum}`,
        date: new Date().toISOString().split('T')[0],
        description: `Automated ${payload.source === 'sofra_qr' ? 'Sofra QR' : 'POS'} Sale #${orderNum}${payload.branchName ? ` (${payload.branchName})` : ''} (+14% VAT ${vatAmount.toFixed(2)} ${activeCurr})`,
        debitAccount:
          payload.paymentMethod === 'card' || payload.paymentMethod === 'wallet'
            ? '1020 Bank / Card Settlement Clearing'
            : payload.paymentMethod === 'room'
            ? '1150 Hotel Guest Room Folios Receivable'
            : '1010 Main Operating Cash Register',
        creditAccount: '4010 Food Sales Revenue & 2050 Output VAT',
        amount: settledGrandTotal,
        sourceModule: payload.source === 'sofra_qr' ? 'Sofra QR' : 'POS',
      };
      setLiveJournalEntries((prev) => [newJournal, ...prev]);
    }

    if (payload.orderMode === 'dine_in' && payload.tableNumber) {
      setFloorTables((prev) =>
        prev.map((t) =>
          t.tableNumber.toLowerCase() === payload.tableNumber!.toLowerCase()
            ? {
                ...t,
                status: payload.kitchenOnly ? 'occupied' : t.status === 'bill_requested' ? 'empty' : 'occupied',
                guestName: payload.customerName || t.guestName,
                openAmount: payload.kitchenOnly ? t.openAmount + netSubtotal : 0,
              }
            : t
        )
      );
    }

    const activeCurr = currentEstablishment?.currency || 'USD';
    pushOperationalNotification({
      titleAr: payload.kitchenOnly
        ? `تذكرة مطبخ KOT #${orderNum}${payload.tableNumber ? ` · طاولة ${payload.tableNumber}` : ''}`
        : `فاتورة جديدة #${orderNum}${payload.tableNumber ? ` · طاولة ${payload.tableNumber}` : ''}`,
      titleEn: payload.kitchenOnly
        ? `Kitchen Ticket KOT #${orderNum}${payload.tableNumber ? ` · Table ${payload.tableNumber}` : ''}`
        : `New Order #${orderNum}${payload.tableNumber ? ` · Table ${payload.tableNumber}` : ''}`,
      bodyAr: `${
        payload.kitchenOnly ? 'تم إرسال بون تحضير للمطبخ وخصم المكونات من الوصفة المعيارية.' : `تم تحصيل ${settledGrandTotal.toFixed(2)} ${activeCurr} وترحيل خصم المكونات والحسابات آلياً.`
      }`,
      bodyEn: payload.kitchenOnly
        ? `KOT dispatched to kitchen with ${bomMovements.length} BOM ingredient deductions.`
        : `Settled ${settledGrandTotal.toFixed(2)} ${activeCurr} with ${bomMovements.length} BOM deductions & Ledger sync.`,
      severity: 'warning',
      category: payload.source === 'sofra_qr' ? 'sofra_qr' : 'kitchen',
      targetRoles: ['kitchen_manager', 'bar_manager', 'cashier', 'waiter', 'financial_accountant', 'general_manager', 'tenant_admin'],
      targetView: 'floor_ops',
    });

    return newTicket;
  };

  const advanceKitchenTicketStatus = (ticketId: string, nextStatus: KdsTicketStatus) => {
    const found = kitchenTickets.find((t) => t.id === ticketId);
    setKitchenTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
    );
    if (found && nextStatus === 'ready') {
      pushOperationalNotification({
        titleAr: `الطلب #${found.orderNumber} جاهز للتقديم!`,
        titleEn: `Order #${found.orderNumber} Ready to Serve!`,
        bodyAr: `${found.tableNumber ? `طاولة ${found.tableNumber} — ` : ''}${found.customerName}: الأطباق جاهزة على الباس الآن.`,
        bodyEn: `${found.tableNumber ? `Table ${found.tableNumber} — ` : ''}${found.customerName} dishes are plated and ready.`,
        severity: 'urgent',
        category: 'kitchen',
        targetRoles: ['waiter', 'cashier', 'general_manager', 'tenant_admin'],
        targetView: 'floor_ops',
      });
    }
  };

  const saveSanforKnowledgeEntry = (
    entry: Omit<SanforKnowledgeEntry, 'id' | 'updatedAt'> & { id?: string }
  ) => {
    const today = new Date().toISOString().split('T')[0];
    if (entry.id) {
      setSanforKnowledge((prev) =>
        prev.map((k) =>
          k.id === entry.id
            ? {
                ...k,
                scope: entry.scope,
                triggerKeywordsAr: entry.triggerKeywordsAr,
                triggerKeywordsEn: entry.triggerKeywordsEn,
                answerAr: entry.answerAr,
                answerEn: entry.answerEn,
                updatedAt: today,
              }
            : k
        )
      );
    } else {
      setSanforKnowledge((prev) => [
        {
          id: `skb-${Date.now()}`,
          scope: entry.scope,
          triggerKeywordsAr: entry.triggerKeywordsAr,
          triggerKeywordsEn: entry.triggerKeywordsEn,
          answerAr: entry.answerAr,
          answerEn: entry.answerEn,
          updatedAt: today,
        },
        ...prev,
      ]);
    }
  };

  const deleteSanforKnowledgeEntry = (id: string) => {
    setSanforKnowledge((prev) => prev.filter((k) => k.id !== id));
  };

  const toggleTenantPackage = (establishmentId: string, pkg: TygosPackageId) => {
    setTenantPackageMatrix((prev) =>
      prev.map((row) =>
        row.establishmentId === establishmentId
          ? {
              ...row,
              packages: {
                ...row.packages,
                [pkg]: !row.packages[pkg],
              },
            }
          : row
      )
    );
  };

  const setPackagesForEstablishment = (
    establishmentId: string,
    selectedPackages: TygosPackageId[]
  ) => {
    const mapPackages: Record<TygosPackageId, boolean> = {
      sofra_qr: selectedPackages.includes('sofra_qr'),
      pos_service: selectedPackages.includes('pos_service'),
      takalifi: selectedPackages.includes('takalifi'),
      hisabati: selectedPackages.includes('hisabati'),
      hr_crm: selectedPackages.includes('hr_crm'),
      erp_full: selectedPackages.includes('erp_full'),
      owners_ai: selectedPackages.includes('owners_ai'),
    };
    if (mapPackages.erp_full) {
      mapPackages.sofra_qr = true;
      mapPackages.pos_service = true;
      mapPackages.takalifi = true;
      mapPackages.hisabati = true;
    }

    setTenantPackageMatrix((prev) => {
      const exists = prev.some((r) => r.establishmentId === establishmentId);
      if (exists) {
        return prev.map((row) =>
          row.establishmentId === establishmentId
            ? { ...row, packages: mapPackages }
            : row
        );
      }
      const slug = establishmentId.toLowerCase().replace(/[^a-z0-9]/g, '');
      return [
        {
          establishmentId,
          customSubdomain: `${slug}.sofra-qr.com`,
          sofraUrl: `https://sofra.tygos.app/m/${slug}`,
          packages: mapPackages,
        },
        ...prev,
      ];
    });
  };

  const updateTenantDomainConfig = (establishmentId: string, subdomain: string) => {
    setTenantPackageMatrix((prev) =>
      prev.map((row) =>
        row.establishmentId === establishmentId
          ? {
              ...row,
              customSubdomain: subdomain,
              sofraUrl: `https://${subdomain}/menu`,
            }
          : row
      )
    );
  };

  // 7. Tygos AI Assistant (always opens full-screen and stays synced with live page context)
  const [isAssistantOpen, setIsAssistantOpenState] = useState(false);
  const [assistantWindowMode, setAssistantWindowMode] = useState<AssistantWindowMode>('fullscreen');

  const setIsAssistantOpen = (open: boolean) => {
    setIsAssistantOpenState(open);
    if (open) {
      setAssistantWindowMode('fullscreen');
    }
  };

  const pageMeta = VIEW_DIRECTORY_META[activeView] || VIEW_DIRECTORY_META.dashboard;
  const topVariance = consumptionVariances[0];
  const activeVersion =
    activeRecipe.versions.find((v) => v.versionNumber === activeRecipe.activeVersionNumber) ||
    activeRecipe.versions[0];
  const activeThemeMeta =
    SOFRA_THEMES_CATALOG.find((t) => t.id === activeSofraThemeId) || SOFRA_THEMES_CATALOG[0];

  const assistantLiveContext: AssistantLiveContext = {
    activeView,
    pageTitleAr: pageMeta.titleAr,
    pageTitleEn: pageMeta.titleEn,
    currentUrl: typeof window !== 'undefined' ? window.location.href : `#/${activeView}`,
    establishmentName: currentEstablishment?.name || 'TYGOS Workspace',
    establishmentCode: currentEstablishment?.code || 'SYS',
    userFullName: currentUser?.fullName || 'Partner',
    userRole: role,
    themeMode: theme === 'dark' ? 'night' : 'day',
    language,
    recipesCount: recipes.length,
    activeRecipeName: language === 'ar' ? activeRecipe.productNameAr : activeRecipe.productNameEn,
    activeRecipeCost: activeVersion?.costBreakdown.costPerPortion || 0,
    activeRecipePrice: activeVersion?.costBreakdown.currentSellingPrice || 0,
    varianceCount: consumptionVariances.length,
    topVarianceIngredientAr: topVariance?.ingredientNameAr || '—',
    topVarianceIngredientEn: topVariance?.ingredientNameEn || '—',
    topVarianceCost: topVariance?.varianceCostValue || 0,
    recommendationsCount: recommendations.length,
    pendingApprovalsCount: privilegedRequests.filter((r) => r.status === 'pending').length,
    recentAuditCount: auditEvents.length,
    projectedMonthlyProfit: simulationResult.simulated.monthlyNetProfit,
    projectedFoodCostPercent: simulationResult.simulated.foodCostPercent,
    sofraOrdersCount: kitchenTickets.length,
    pendingServiceCallsCount: serviceCalls.filter((c) => c.status === 'open').length,
    activeMenuThemeName: language === 'ar' ? activeThemeMeta.nameAr : activeThemeMeta.nameEn,
  };

  const [assistantMessages, setAssistantMessages] = useState<AiAssistantMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'tygos_ai',
      contentAr:
        'مرحباً بك! أنا **تيجو (Tigo)**، مساعدك الذكي في تايجوس. أتابع معك كل صفحة ورابط، ومغذّى بكافة بيانات التشغيل والتكاليف والأرباح. كيف أساعدك الآن؟',
      contentEn:
        'Welcome! I am **Tigo**, your TYGOS Smart Assistant. I track every screen, link, and live operational metric with you. How can I assist you?',
      content:
        language === 'ar'
          ? 'مرحباً بك! أنا **تيجو (Tigo)**، مساعدك الذكي في تايجوس. أتابع معك كل صفحة ورابط، ومغذّى بكافة بيانات التشغيل والتكاليف والأرباح. كيف أساعدك الآن؟'
          : 'Welcome! I am **Tigo**, your TYGOS Smart Assistant. I track every screen, link, and live operational metric with you. How can I assist you?',
      timestamp: '09:00',
      suggestedActions: [
        {
          label: language === 'ar' ? 'أهلاً تيجو، عرفني بنفسك' : 'Hi Tigo, who are you?',
          query: language === 'ar' ? 'تيجو' : 'Tigo',
        },
        {
          label: language === 'ar' ? 'الصفحة الحالية والرابط' : 'Current Page & Link',
          query: language === 'ar' ? 'أنا في أي صفحة وما الرابط؟' : 'What page and link am I on?',
        },
        {
          label: language === 'ar' ? 'ملخص الوضع الحالي' : 'Live Summary',
          query: language === 'ar' ? 'ملخص الوضع الحالي' : 'Live operational summary',
        },
        {
          label: language === 'ar' ? 'أسباب تغير الأرباح' : 'Analyze Profit Drivers',
          query: language === 'ar' ? 'أسباب تغير الأرباح' : 'Analyze Profit Drivers',
        },
      ],
    },
  ]);

  const sendAssistantQuery = (query: string) => {
    if (!query.trim()) return;

    const userMsg: AiAssistantMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiResponse = processAssistantQuery(query, role, language, assistantLiveContext);

    setAssistantMessages((prev) => [...prev, userMsg, aiResponse]);
  };

  const clearAssistantHistory = () => {
    setAssistantMessages([]);
  };

  // 7. Bilingual Help & Documentation Center
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [helpArticles] = useState<HelpArticle[]>(HELP_ARTICLES);
  const [selectedHelpArticle, setSelectedHelpArticle] = useState<HelpArticle | null>(
    HELP_ARTICLES[0]
  );

  // 8. Modals
  const [isSimulationModalOpen, setIsSimulationModalOpen] = useState(false);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [isAuditReportModalOpen, setIsAuditReportModalOpen] = useState(false);
  const [targetAccessResource, setTargetAccessResource] = useState<{
    key: string;
    labelAr: string;
    labelEn: string;
  } | null>(null);

  return (
    <BusinessContext.Provider
      value={{
        recipes,
        activeRecipe,
        setActiveRecipeId,
        createRecipeVersion,
        stockMovements,
        consumptionVariances,
        profitAnalysis,
        selectedDiagnosticId,
        setSelectedDiagnosticId,
        selectedDiagnostic,
        allDiagnostics,
        recommendations,
        dismissRecommendation,
        simulationScenario,
        simulationResult,
        updateSimulationParam,
        resetSimulation,
        auditEvents,
        privilegedRequests,
        securityNotifications,
        hrIncidents,
        submitPrivilegedAccessRequest,
        approvePrivilegedAccessRequest,
        rejectPrivilegedAccessRequest,
        isAssistantOpen,
        setIsAssistantOpen,
        assistantWindowMode,
        setAssistantWindowMode,
        assistantLiveContext,
        assistantMessages,
        sendAssistantQuery,
        clearAssistantHistory,
        isHelpOpen,
        setIsHelpOpen,
        helpArticles,
        selectedHelpArticle,
        setSelectedHelpArticle,
        isSimulationModalOpen,
        setIsSimulationModalOpen,
        isAccessModalOpen,
        setIsAccessModalOpen,
        isAuditReportModalOpen,
        setIsAuditReportModalOpen,
        targetAccessResource,
        setTargetAccessResource,
        operationalNotifications,
        markNotificationRead,
        markAllNotificationsReadForRole,
        pushOperationalNotification,
        activeSofraThemeId,
        setActiveSofraThemeId,
        activeSofraTableNumber,
        setActiveSofraTableNumber,
        floorTables,
        addFloorTable,
        seatGuestOnTable,
        serviceCalls,
        triggerTableServiceCall,
        resolveServiceCall,
        kitchenTickets,
        submitSofraOrFloorOrder,
        advanceKitchenTicketStatus,
        sanforKnowledge,
        saveSanforKnowledgeEntry,
        deleteSanforKnowledgeEntry,
        tenantPackageMatrix,
        toggleTenantPackage,
        setPackagesForEstablishment,
        updateTenantDomainConfig,
        liveSalesRevenue,
        liveSalesVatCollected,
        liveSalesOrdersCount,
        liveJournalEntries,
        landingCmsConfig,
        updateLandingCmsConfig,
        updateLandingPageOverride,
        updateLandingSection,
        reorderLandingSections,
        applyLandingSkinPreset,
        resetLandingCmsConfig,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};
