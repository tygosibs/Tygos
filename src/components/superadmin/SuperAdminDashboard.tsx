/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Building2,
  Users,
  ShieldAlert,
  Activity,
  Search,
  Filter,
  Wrench,
  AlertTriangle,
  Clock,
  Trash2,
  CheckCircle,
  Ban,
  FileSpreadsheet,
  X,
  ExternalLink,
  Layers,
  Globe2,
  Palette,
  Bot,
  Plus,
  Sparkles,
} from 'lucide-react';
import { MOCK_ESTABLISHMENTS, MOCK_MAINTENANCE_SESSIONS } from '../../data/mockData.ts';
import { Establishment, EstablishmentStatus } from '../../types/index.ts';
import { TygosPackageId } from '../../domain/types.ts';
import { SOFRA_THEMES_CATALOG } from '../../data/sofraThemes.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { LandingStudioTab } from './LandingStudioTab.tsx';

type AdminTab = 'tenants' | 'themes_domains' | 'landing_cms' | 'sanfor_kb';

const PACKAGE_CATALOG: Array<{ id: TygosPackageId; ar: string; en: string }> = [
  { id: 'sofra_qr', ar: 'سفرة QR', en: 'Sofra QR' },
  { id: 'pos_service', ar: 'POS والصالة KDS', en: 'POS & Floor KDS' },
  { id: 'takalifi', ar: 'تكاليفي', en: 'Takalifi Costs' },
  { id: 'hisabati', ar: 'حساباتي', en: 'Hisabati Finance' },
  { id: 'hr_crm', ar: 'HR & CRM', en: 'HR & CRM' },
  { id: 'erp_full', ar: 'ERP الشامل', en: 'Complete ERP' },
  { id: 'owners_ai', ar: 'أونرز', en: 'Owners BI' },
];

export const SuperAdminDashboard: React.FC = () => {
  const {
    startSupportSession,
    setActiveView,
    establishmentsList,
    branchRecords,
    approveEstablishment,
    rejectEstablishment,
    updateEstablishmentStatus,
    deleteEstablishment,
    approveBranchRequest,
    rejectBranchRequest,
  } = useAuth();
  const {
    tenantPackageMatrix,
    toggleTenantPackage,
    updateTenantDomainConfig,
    activeSofraThemeId,
    setActiveSofraThemeId,
    sanforKnowledge,
    saveSanforKnowledgeEntry,
    deleteSanforKnowledgeEntry,
  } = useBusiness();
  const { t, language, dir } = useI18n();
  const isAr = language === 'ar';

  const [adminTab, setAdminTab] = useState<AdminTab>('tenants');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [supportModalEst, setSupportModalEst] = useState<Establishment | null>(null);
  const [supportDuration, setSupportDuration] = useState<number>(30);
  const [supportReason, setSupportReason] = useState<string>(
    isAr
      ? 'مراجعة إعدادات الوصفات ومراكز التكلفة وربط سفرة QR بناءً على طلب العميل.'
      : 'Assisting establishment with recipe cost setup and Sofra QR domain configuration.'
  );

  const [deleteModalEst, setDeleteModalEst] = useState<Establishment | null>(null);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('');
  const [logsModalEst, setLogsModalEst] = useState<Establishment | null>(null);

  // Domain edit temp map
  const [domainDrafts, setDomainDrafts] = useState<Record<string, string>>({});

  // Sanfor Knowledge form state
  const [kbScope, setKbScope] = useState<'all_front' | 'guest_menu' | 'captain_floor' | 'host_reception'>('all_front');
  const [kbKeywordsAr, setKbKeywordsAr] = useState('');
  const [kbKeywordsEn, setKbKeywordsEn] = useState('');
  const [kbAnswerAr, setKbAnswerAr] = useState('');
  const [kbAnswerEn, setKbAnswerEn] = useState('');

  const filteredEsts = establishmentsList.filter((est) => {
    const matchesSearch =
      est.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      est.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      est.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      est.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || est.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingEstablishments = establishmentsList.filter((e) => e.status === 'pending_approval');
  const pendingBranches = branchRecords.filter((b) => {
    if (b.status !== 'pending_approval') return false;
    // Show standalone branch requests for already-approved establishments separately
    const parent = establishmentsList.find((e) => e.id === b.establishmentId);
    return parent && parent.status !== 'pending_approval';
  });
  const totalPendingApprovals = pendingEstablishments.length + pendingBranches.length;

  const handleStatusChange = (id: string, newStatus: EstablishmentStatus) => {
    updateEstablishmentStatus(id, newStatus);
  };

  const handleConfirmDelete = () => {
    if (!deleteModalEst) return;
    if (deleteConfirmationInput === deleteModalEst.code) {
      deleteEstablishment(deleteModalEst.id);
      setDeleteModalEst(null);
      setDeleteConfirmationInput('');
    }
  };

  const handleLaunchSupport = () => {
    if (!supportModalEst) return;
    startSupportSession(supportModalEst, supportDuration, supportReason);
    setSupportModalEst(null);
  };

  const handleAddSanforRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbKeywordsAr.trim() || !kbAnswerAr.trim()) return;
    saveSanforKnowledgeEntry({
      scope: kbScope,
      triggerKeywordsAr: kbKeywordsAr.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
      triggerKeywordsEn: kbKeywordsEn.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
      answerAr: kbAnswerAr.trim(),
      answerEn: kbAnswerEn.trim() || kbAnswerAr.trim(),
    });
    setKbKeywordsAr('');
    setKbKeywordsEn('');
    setKbAnswerAr('');
    setKbAnswerEn('');
  };

  return (
    <div className="space-y-6" dir={dir}>
      {/* Platform Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('admin.controlCenter')}
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-lg font-bold bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] border border-[#FF7A00]/40" dir="ltr">
              tygosibs@gmail.com
            </span>
          </div>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {isAr
              ? 'مركز إدارة منشآت تايجوس وسفرة QR · تفعيل الباقات المرنة بدون قيود نشاط + ربط النطاقات + تغذية سنفور الشطور'
              : t('admin.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdminTab('tenants')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              adminTab === 'tenants'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isAr ? 'المنشآت والباقات' : 'Tenants & Packages'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('themes_domains')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              adminTab === 'themes_domains'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'الـ 75 ثيم والنطاقات' : '75 Themes & Domains'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('landing_cms')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              adminTab === 'landing_cms'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? 'استوديو صفحات الهبوط' : 'Landing Studio'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('sanfor_kb')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              adminTab === 'sanfor_kb'
                ? 'bg-[#FF7A00] text-[#FFFDF8]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>{isAr ? `تغذية سنفور (${sanforKnowledge.length})` : `Sanfor Feed (${sanforKnowledge.length})`}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="px-3.5 py-2 text-xs font-bold rounded-xl border border-[#E4D8C5] dark:border-[#203B70] bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{t('navigation.dashboard')}</span>
          </button>
        </div>
      </div>

      {/* Global Platform KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">{t('admin.totalEst')}</span>
            <Building2 className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#0A2A6B] dark:text-[#F6EFE3] font-mono">
            {establishmentsList.length}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
            {branchRecords.filter((b) => b.status === 'active').length} {isAr ? 'فرع مفعل' : 'Active branches'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">{t('admin.activeEst')}</span>
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400 font-mono">
            {establishmentsList.filter((e) => e.status === 'active').length}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
            {Math.round((establishmentsList.filter((e) => e.status === 'active').length / Math.max(1, establishmentsList.length)) * 100)}%
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">
              {isAr ? 'بانتظار الموافقة' : 'Pending Approvals'}
            </span>
            <ShieldAlert className="w-4 h-4 text-[#FF7A00]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#FF7A00] font-mono">
            {totalPendingApprovals}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
            {pendingEstablishments.length} {isAr ? 'منشأة' : 'est'} · {pendingBranches.length} {isAr ? 'فرع' : 'br'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">
              {isAr ? 'تصميمات سفرة QR' : 'Sofra QR Themes'}
            </span>
            <Palette className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#0A2A6B] dark:text-[#F6EFE3] font-mono">
            {SOFRA_THEMES_CATALOG.length}
          </div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">{isAr ? 'تصميم نشط' : 'Available'}</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">{t('admin.activeSessions')}</span>
            <Users className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3]" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#0A2A6B] dark:text-[#F6EFE3] font-mono">312</div>
          <span className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">{t('common.active')}</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6B665E] dark:text-[#8A9AB8]">{t('admin.systemHealth')}</span>
            <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400 font-mono">99.98%</div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">{t('sync.synced')}</span>
        </div>
      </div>

      {/* TAB 1: ESTABLISHMENTS, PENDING BRANCH APPROVALS & MODULAR PACKAGES */}
      {adminTab === 'tenants' && (
        <div className="space-y-6">
          {/* Pending Multi-Branch & Establishment Approvals Queue */}
          {totalPendingApprovals > 0 && (
            <div className="bg-[#FFFDF8] dark:bg-[#12264E] border-2 border-[#FF7A00]/60 rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-[#FF7A00]" />
                    <span>
                      {isAr
                        ? `طلبات التسجيل وفتح الفروع الجديدة بانتظار موافقتك (${totalPendingApprovals})`
                        : `Pending Establishment & Multi-Branch Approvals (${totalPendingApprovals})`}
                    </span>
                  </h2>
                  <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                    {isAr
                      ? 'لا يتم تفعيل المنشآت الجديدة أو الفروع الإضافية (2، 3، 10+) رسمياً إلا بعد موافقة السوبر أدمن.'
                      : 'New accounts and extra branches remain pending until approved by Super Admin.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {pendingEstablishments.map((est) => {
                  const estBranches = branchRecords.filter((b) => b.establishmentId === est.id);
                  return (
                    <div
                      key={est.id}
                      className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-black text-[#0A2A6B] dark:text-[#F6EFE3] text-sm">
                            {est.name}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#FFFDF8] dark:bg-[#12264E] font-mono font-bold text-[#FF7A00]" dir="ltr">
                            {est.code}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#0A2A6B] text-[#FFFDF8] font-bold">
                            {estBranches.length} {isAr ? 'فروع' : 'Branches'}
                          </span>
                        </div>
                        <p className="text-[#6B665E] dark:text-[#8A9AB8]">
                          {isAr ? 'المالك:' : 'Owner:'} {est.ownerName} · {est.city}, {est.country}
                        </p>
                        {estBranches.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {estBranches.map((br) => (
                              <span
                                key={br.id}
                                className="px-2 py-0.5 rounded-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] text-[10px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3]"
                              >
                                {br.name} ({br.city})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => approveEstablishment(est.id)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                        >
                          {isAr ? `موافقة وتفعيل (${estBranches.length} فروع)` : `Approve All (${estBranches.length})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectEstablishment(est.id)}
                          className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 font-bold cursor-pointer"
                        >
                          {isAr ? 'رفض' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {pendingBranches.map((br) => {
                  const parentEst = establishmentsList.find((e) => e.id === br.establishmentId);
                  return (
                    <div
                      key={br.id}
                      className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                            {isAr ? 'طلب توسع فرع إضافي:' : 'Additional Branch Request:'} {br.name}
                          </span>
                          <span className="font-mono text-[11px] text-[#FF7A00] font-bold" dir="ltr">
                            {br.code}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                          {parentEst?.name || br.establishmentId} · {br.city} · {br.address}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => approveBranchRequest(br.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                        >
                          {isAr ? 'اعتماد الفرع' : 'Approve Branch'}
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectBranchRequest(br.id)}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold cursor-pointer"
                        >
                          {isAr ? 'رفض' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Modular Unrestricted Package Entitlement Matrix */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 shadow-xs">
            <div>
              <h2 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr
                  ? 'مصفوفة اشتراك الباقات المعيارية (بدون أي قيود على نوع النشاط)'
                  : 'Unrestricted Modular Package Matrix (Any Venue Type Can Subscribe)'}
              </h2>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                {isAr
                  ? 'يمكن لأي منشأة (عربة سريعة، كافيه، مطعم، أو منتجع فندقي) الاشتراك في باقة واحدة أو دمج أي مجموعة من الباقات السبع والتوسع لاحقاً تلقائياً.'
                  : 'Every establishment can enable any combination of سفرة QR, POS, تكاليفي, حساباتي, HR & CRM, Complete ERP, and أونرز anytime.'}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                  <tr>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'المنشأة' : 'Establishment'}</th>
                    {PACKAGE_CATALOG.map((pkg) => (
                      <th key={pkg.id} className="py-2.5 px-3 text-center whitespace-nowrap">
                        {isAr ? pkg.ar : pkg.en}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                  {tenantPackageMatrix.map((row) => {
                    const est = establishmentsList.find((e) => e.id === row.establishmentId);
                    if (!est) return null;
                    return (
                      <tr key={row.establishmentId}>
                        <td className="py-3 px-3 font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                          <div>{est.name}</div>
                          <span className="text-[10px] font-normal text-[#6B665E] dark:text-[#8A9AB8]">
                            {est.code} · {t(`businessType.${est.businessType}`) || est.businessType}
                          </span>
                        </td>
                        {PACKAGE_CATALOG.map((pkg) => {
                          const enabled = row.packages[pkg.id];
                          return (
                            <td key={pkg.id} className="py-3 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => toggleTenantPackage(row.establishmentId, pkg.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                  enabled
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                                    : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8] border border-[#E4D8C5] dark:border-[#203B70]'
                                }`}
                              >
                                {enabled ? (isAr ? 'مفعّل ✓' : 'Active ✓') : isAr ? 'تفعيل' : 'Enable'}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Establishments Table Management */}
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('admin.searchPlaceholder')}
                    className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8]" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#0A2A6B] dark:text-[#F6EFE3] font-bold focus:outline-none"
                >
                  <option value="all">{t('common.all')}</option>
                  <option value="pending_approval">{isAr ? 'بانتظار الموافقة' : 'Pending Approval'}</option>
                  <option value="active">{t('common.active')}</option>
                  <option value="trial">{isAr ? 'تجريبي' : 'Trial'}</option>
                  <option value="suspended">{isAr ? 'موقوف' : 'Suspended'}</option>
                  <option value="blocked">{isAr ? 'محظور' : 'Blocked'}</option>
                  <option value="rejected">{isAr ? 'مرفوض' : 'Rejected'}</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                  <tr>
                    <th className="py-3 px-4 text-start">{t('admin.tableCode')}</th>
                    <th className="py-3 px-4 text-start">{t('admin.tableName')}</th>
                    <th className="py-3 px-4 text-start">{t('admin.tableOwner')}</th>
                    <th className="py-3 px-4 text-start">{t('admin.tableType')}</th>
                    <th className="py-3 px-4 text-start">{t('admin.tableCountry')}</th>
                    <th className="py-3 px-3 text-end">{t('admin.tableBranches')}</th>
                    <th className="py-3 px-3 text-end">{t('admin.tableUsers')}</th>
                    <th className="py-3 px-4 text-start">{t('admin.tableStatus')}</th>
                    <th className="py-3 px-4 text-start">{t('admin.tableLastActivity')}</th>
                    <th className="py-3 px-4 text-end">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                  {filteredEsts.map((est) => (
                    <tr
                      key={est.id}
                      className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                        {est.code}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#2E2A26] dark:text-[#F6EFE3]">
                        {est.name}
                      </td>
                      <td className="py-3 px-4 text-[#2E2A26] dark:text-[#C9D2E8]">
                        {est.ownerName}
                      </td>
                      <td className="py-3 px-4 text-[#6B665E] dark:text-[#8A9AB8]">
                        {t(`businessType.${est.businessType}`) || est.businessType.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-[#2E2A26] dark:text-[#C9D2E8]">
                        {est.country}
                      </td>
                      <td className="py-3 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {est.branchesCount}
                      </td>
                      <td className="py-3 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {est.usersCount}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            est.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : est.status === 'trial'
                              ? 'bg-[#0A2A6B]/10 text-[#0A2A6B] dark:bg-[#F6EFE3]/15 dark:text-[#F6EFE3]'
                              : est.status === 'suspended' || est.status === 'pending_approval'
                              ? 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {est.status === 'pending_approval'
                            ? isAr
                              ? 'بانتظار الموافقة'
                              : 'Pending Approval'
                            : est.status === 'rejected'
                            ? isAr
                              ? 'مرفوض'
                              : 'Rejected'
                            : est.status === 'active'
                            ? isAr
                              ? 'مفعّل'
                              : 'Active'
                            : est.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#6B665E] dark:text-[#8A9AB8] text-[11px]" dir="ltr">
                        {est.lastActivity}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSupportModalEst(est)}
                            title={t('admin.supportSession')}
                            className="p-1.5 rounded-lg text-[#0A2A6B] dark:text-[#F6EFE3] hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D] transition-colors cursor-pointer"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setLogsModalEst(est)}
                            title={t('admin.logs')}
                            className="p-1.5 rounded-lg text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D] transition-colors cursor-pointer"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                          </button>

                          {est.status === 'active' ? (
                            <button
                              onClick={() => handleStatusChange(est.id, 'suspended')}
                              title={isAr ? 'إيقاف مؤقت' : 'Suspend'}
                              className="p-1.5 rounded-lg text-[#FF7A00] hover:bg-[#FFF5EC] dark:hover:bg-[#2A1B12] transition-colors cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange(est.id, 'active')}
                              title={isAr ? 'تفعيل' : 'Activate'}
                              className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setDeleteModalEst(est);
                              setDeleteConfirmationInput('');
                            }}
                            title={t('common.delete')}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM SUBDOMAIN MAPPING & 75 THEMES ADMIN */}
      {adminTab === 'themes_domains' && (
        <div className="space-y-6">
          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 shadow-xs">
            <h2 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr
                ? 'ربط روابط سفرة QR والنطاقات المخصصة للمنشآت'
                : 'Sofra QR & Custom Subdomain Routing'}
            </h2>
            <div className="space-y-3">
              {tenantPackageMatrix.map((row) => {
                const est = establishmentsList.find((e) => e.id === row.establishmentId);
                if (!est) return null;
                const draftVal = domainDrafts[row.establishmentId] ?? row.customSubdomain;
                return (
                  <div
                    key={row.establishmentId}
                    className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]">{est.name}</p>
                      <p className="text-[11px] font-mono text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                        Active Route: {row.sofraUrl}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={draftVal}
                        onChange={(e) =>
                          setDomainDrafts((prev) => ({
                            ...prev,
                            [row.establishmentId]: e.target.value,
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => updateTenantDomainConfig(row.establishmentId, draftVal)}
                        className="px-3 py-1.5 rounded-lg bg-[#FF7A00] text-[#FFFDF8] font-bold cursor-pointer"
                      >
                        {isAr ? 'تحديث الربط' : 'Bind Route'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'الـ 75 ثيم المدمجة لمنيو سفرة QR' : 'Integrated 75-Theme Library'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveView('sofra_menu')}
                className="px-3 py-1.5 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] text-xs font-bold cursor-pointer"
              >
                {isAr ? 'فتح استوديو سفرة QR' : 'Open Sofra QR Studio'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 max-h-96 overflow-y-auto p-1">
              {SOFRA_THEMES_CATALOG.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setActiveSofraThemeId(th.id)}
                  className={`p-2.5 rounded-xl border text-start text-[11px] font-bold cursor-pointer ${
                    activeSofraThemeId === th.id
                      ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                      : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate">#{th.number} {isAr ? th.nameAr : th.nameEn}</span>
                    <span
                      style={{ backgroundColor: th.recommendedColor }}
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VISUAL LANDING HUB & 7-PACKAGE CMS STUDIO */}
      {adminTab === 'landing_cms' && <LandingStudioTab />}

      {/* TAB 4: SANFOR KNOWLEDGE FEED STUDIO */}
      {adminTab === 'sanfor_kb' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddSanforRule}
            className="lg:col-span-5 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-4 shadow-xs"
          >
            <h2 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'إضافة قاعدة معرفة جديدة لـ سنفور الشطور' : 'Add Knowledge Rule to Sanfor'}
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'نطاق التغذية' : 'Target Scope'}
                </label>
                <select
                  value={kbScope}
                  onChange={(e) => setKbScope(e.target.value as typeof kbScope)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  <option value="all_front">{isAr ? 'الكل (الضيوف + الكابتن + الهوست)' : 'All Frontline'}</option>
                  <option value="guest_menu">{isAr ? 'ضيوف منيو سفرة QR فقط' : 'Guest Menu Only'}</option>
                  <option value="captain_floor">{isAr ? 'شاشة الكابتن فقط' : 'Captain Floor Only'}</option>
                  <option value="host_reception">{isAr ? 'شاشة الاستقبال والهوست' : 'Host Reception Only'}</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'كلمات البحث العربية (افصل بفاصلة)' : 'Arabic Trigger Keywords'}
                </label>
                <input
                  type="text"
                  required
                  value={kbKeywordsAr}
                  onChange={(e) => setKbKeywordsAr(e.target.value)}
                  placeholder="مثال: كيدز، أطفال، ركن ألعاب"
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'كلمات البحث الإنجليزية (اختياري)' : 'English Keywords'}
                </label>
                <input
                  type="text"
                  value={kbKeywordsEn}
                  onChange={(e) => setKbKeywordsEn(e.target.value)}
                  placeholder="kids, playground, family"
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'إجابة سنفور بالعربية' : 'Arabic Response'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={kbAnswerAr}
                  onChange={(e) => setKbAnswerAr(e.target.value)}
                  placeholder="اكتب الرد الفوري الذي سيرد به سنفور..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'إجابة سنفور بالإنجليزية (اختياري)' : 'English Response'}
                </label>
                <textarea
                  rows={2}
                  value={kbAnswerEn}
                  onChange={(e) => setKbAnswerEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'حفظ وتغذية سنفور فوراً' : 'Save & Train Sanfor'}</span>
              </button>
            </div>
          </form>

          <div className="lg:col-span-7 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 space-y-3 shadow-xs">
            <h2 className="text-base font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
              {isAr ? 'قواعد المعرفة النشطة في سنفور الشطور' : 'Active Sanfor Knowledge Rules'}
            </h2>
            <div className="space-y-3">
              {sanforKnowledge.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {entry.triggerKeywordsAr.join(' · ')}
                    </p>
                    <p className="text-[#2E2A26] dark:text-[#C9D2E8]">{entry.answerAr}</p>
                    <p className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {entry.scope} · {entry.updatedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSanforKnowledgeEntry(entry.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Temporary Support Session Modal */}
      {supportModalEst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] flex items-center justify-center">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {t('admin.supportSession')}
                  </h3>
                  <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                    {isAr ? 'دخول دعم فني مؤقت بموافقة مسبقة' : 'Temporary Support Access'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSupportModalEst(null)}
                className="text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 my-4 text-xs">
              <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl">
                <p className="text-[#2E2A26] dark:text-[#C9D2E8]">
                  {t('admin.tableName')}:{' '}
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                    {supportModalEst.name}
                  </span>{' '}
                  (<span className="font-bold text-[#FF7A00]" dir="ltr">{supportModalEst.code}</span>)
                </p>
                <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1">
                  {t('admin.auditWarning')}
                </p>
              </div>

              <div>
                <label className="block text-[#0A2A6B] dark:text-[#F6EFE3] font-bold mb-1.5">
                  {t('admin.sessionDuration')}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 30, 60, 120].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSupportDuration(mins)}
                      className={`py-2 text-center rounded-xl border font-bold transition-colors cursor-pointer ${
                        supportDuration === mins
                          ? 'border-[#FF7A00] bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                          : 'border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3]'
                      }`}
                    >
                      {mins} {t('admin.minutes')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[#0A2A6B] dark:text-[#F6EFE3] font-bold mb-1">
                  {t('admin.supportReason')} *
                </label>
                <textarea
                  rows={2}
                  value={supportReason}
                  onChange={(e) => setSupportReason(e.target.value)}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-[#0A2A6B]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E4D8C5] dark:border-[#203B70]">
              <button
                onClick={() => setSupportModalEst(null)}
                className="px-4 py-2 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleLaunchSupport}
                className="px-4 py-2 text-xs font-bold text-[#FFFDF8] bg-[#FF7A00] hover:bg-[#E66E00] rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{t('admin.launchSupport')} ({supportDuration} {t('admin.minutes')})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalEst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-rose-500/40 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-sm font-bold">{t('admin.deleteTitle')}</h3>
            </div>

            <p className="text-xs text-[#2E2A26] dark:text-[#C9D2E8] mb-4">
              {t('admin.deleteWarning')}{' '}
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {deleteModalEst.name}
              </span>
            </p>

            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs mb-4">
              <p className="text-[#6B665E] dark:text-[#8A9AB8] mb-1">
                {t('admin.typeToConfirm')}
              </p>
              <p className="font-bold text-rose-600 dark:text-rose-400 text-sm" dir="ltr">
                {deleteModalEst.code}
              </p>
              <input
                type="text"
                placeholder={deleteModalEst.code}
                value={deleteConfirmationInput}
                onChange={(e) => setDeleteConfirmationInput(e.target.value)}
                dir="ltr"
                className="w-full mt-2 px-3 py-2 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setDeleteModalEst(null)}
                className="px-4 py-2 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                disabled={deleteConfirmationInput !== deleteModalEst.code}
                onClick={handleConfirmDelete}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                  deleteConfirmationInput === deleteModalEst.code
                    ? 'bg-rose-600 text-white hover:bg-rose-500 cursor-pointer'
                    : 'bg-[#E4D8C5] dark:bg-[#203B70] text-[#6B665E] dark:text-[#8A9AB8] cursor-not-allowed'
                }`}
              >
                {t('admin.confirmDelete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logs Modal */}
      {logsModalEst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {t('admin.logs')} · {logsModalEst.name} (<span dir="ltr">{logsModalEst.code}</span>)
              </h3>
              <button
                onClick={() => setLogsModalEst(null)}
                className="text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-2.5 text-xs max-h-60 overflow-y-auto">
              {MOCK_MAINTENANCE_SESSIONS.map((s) => (
                <div
                  key={s.id}
                  className="p-3 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                      {isAr ? `جلسة دعم #${s.id}` : `Support Session #${s.id}`}
                    </span>
                    <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                      {s.startedAt}
                    </span>
                  </div>
                  <p className="text-[#2E2A26] dark:text-[#C9D2E8] mt-1">
                    {s.reason}
                  </p>
                  <p className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">
                    {s.adminUsername} · {s.status}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E4D8C5] dark:border-[#203B70] flex justify-end">
              <button
                onClick={() => setLogsModalEst(null)}
                className="px-4 py-2 text-xs font-bold bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B] rounded-xl cursor-pointer"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
