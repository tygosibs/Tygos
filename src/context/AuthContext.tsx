/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS, MOCK_ESTABLISHMENTS } from '../data/mockData.ts';
import { LandingPageKey, TygosPackageId } from '../domain/types.ts';
import {
  BranchRecord,
  BusinessType,
  Establishment,
  EstablishmentStatus,
  MaintenanceSession,
  User,
  UserRole,
} from '../types/index.ts';

export interface BranchDraftInput {
  name: string;
  city: string;
  address: string;
  managerName?: string;
  phone?: string;
}

interface RegistrationData {
  ownerName: string;
  businessName: string;
  businessType: BusinessType;
  nationalId: string;
  crNumber?: string;
  taxNumber?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  username: string;
  password: string;
  language: 'en' | 'ar' | 'fr' | 'nl' | 'tr';
  currency: string;
  timezone: string;
  notes?: string;
  branches?: BranchDraftInput[];
}

interface AuthContextType {
  currentUser: User | null;
  currentEstablishment: Establishment | null;
  establishmentsList: Establishment[];
  branchRecords: BranchRecord[];
  activeBranchId: string;
  setActiveBranchId: (branchId: string) => void;
  activeView: string;
  setActiveView: (view: string) => void;
  activeLandingPage: LandingPageKey;
  setActiveLandingPage: (page: LandingPageKey) => void;
  openLandingPage: (page?: LandingPageKey) => void;
  starterPackages: TygosPackageId[];
  setStarterPackages: (pkgs: TygosPackageId[]) => void;
  activeSupportSession: MaintenanceSession | null;
  login: (prefix: string, number: string, identifier: string, pass: string) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  registerEstablishment: (data: RegistrationData) => Establishment;
  approveEstablishment: (establishmentId: string) => void;
  rejectEstablishment: (establishmentId: string) => void;
  updateEstablishmentStatus: (establishmentId: string, status: EstablishmentStatus) => void;
  deleteEstablishment: (establishmentId: string) => void;
  requestAdditionalBranches: (establishmentId: string, newBranches: BranchDraftInput[]) => BranchRecord[];
  approveBranchRequest: (branchId: string) => void;
  rejectBranchRequest: (branchId: string) => void;
  startSupportSession: (est: Establishment, duration: number, reason: string) => void;
  endSupportSession: () => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  registeredSuccessEst: Establishment | null;
  setRegisteredSuccessEst: (est: Establishment | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const VALID_VIEWS = [
  'dashboard',
  'pos',
  'sofra_menu',
  'floor_ops',
  'menu',
  'cost_control',
  'inventory',
  'purchasing',
  'finance',
  'tax',
  'hr',
  'crm',
  'chat',
  'super_admin',
  'landing',
  'login',
];

const VALID_PACKAGE_KEYS: TygosPackageId[] = [
  'sofra_qr',
  'pos_service',
  'takalifi',
  'hisabati',
  'hr_crm',
  'erp_full',
  'owners_ai',
];

const EST_STORAGE_KEY = 'tygos_establishments_v1';
const BRANCHES_STORAGE_KEY = 'tygos_branches_v1';

function buildInitialBranches(): BranchRecord[] {
  const list: BranchRecord[] = [];
  MOCK_ESTABLISHMENTS.forEach((est) => {
    const count = Math.max(1, est.branchesCount || 1);
    for (let i = 1; i <= count; i++) {
      list.push({
        id: `br-${est.id}-${i}`,
        establishmentId: est.id,
        code: `${est.code}-B${String(i).padStart(2, '0')}`,
        name: i === 1 ? `${est.name} — الفرع الرئيسي` : `${est.name} — فرع ${i}`,
        city: est.city,
        address: est.address,
        managerName: est.ownerName,
        phone: est.phone,
        status: 'active',
        requestedAt: est.createdAt,
        approvedAt: est.createdAt,
        isMain: i === 1,
      });
    }
  });
  // Seed one sample pending multi-branch expansion request for Super Admin review
  list.push({
    id: 'br-est-1-pending-1',
    establishmentId: 'est-1',
    code: 'R.0001-B04',
    name: 'The Royal Mirage — فرع الساحل الشمالي',
    city: 'Alamein',
    address: 'North Coast Marina Blvd',
    managerName: 'Kareem Adel',
    phone: '+20 100 555 0199',
    status: 'pending_approval',
    requestedAt: '2026-12-02',
    isMain: false,
  });
  return list;
}

function parseHashRoute(): { view: string; landingPage: LandingPageKey } {
  if (typeof window === 'undefined') return { view: 'dashboard', landingPage: 'hub' };
  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim();
  const [pathOnly, queryPart] = hashRaw.split('?');
  const parts = pathOnly.split('/').filter(Boolean);
  const rootView = parts[0] || '';

  if (rootView === 'landing') {
    const queryParams = new URLSearchParams(queryPart || '');
    const subKey = (parts[1] || queryParams.get('pkg') || 'hub') as LandingPageKey;
    const landingPage: LandingPageKey =
      subKey === 'hub' || VALID_PACKAGE_KEYS.includes(subKey as TygosPackageId)
        ? subKey
        : 'hub';
    return { view: 'landing', landingPage };
  }

  return {
    view: VALID_VIEWS.includes(rootView) && rootView !== 'login' ? rootView : 'dashboard',
    landingPage: 'hub',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = parseHashRoute();

  const [establishmentsList, setEstablishmentsList] = useState<Establishment[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(EST_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // Fallback to seed
      }
    }
    return MOCK_ESTABLISHMENTS;
  });

  const [branchRecords, setBranchRecords] = useState<BranchRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(BRANCHES_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // Fallback to seed
      }
    }
    return buildInitialBranches();
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(EST_STORAGE_KEY, JSON.stringify(establishmentsList));
      } catch {
        // Ignore quota errors
      }
    }
  }, [establishmentsList]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(BRANCHES_STORAGE_KEY, JSON.stringify(branchRecords));
      } catch {
        // Ignore quota errors
      }
    }
  }, [branchRecords]);

  // Default logged in user is Tenant Admin for instant interactive exploration
  const [currentUser, setCurrentUser] = useState<User | null>(DEMO_USERS.tenant_admin);
  const [currentEstablishment, setCurrentEstablishment] = useState<Establishment | null>(
    establishmentsList[0] || MOCK_ESTABLISHMENTS[0]
  );
  const [activeBranchId, setActiveBranchId] = useState<string>('br-est-1-1');
  const [activeView, setActiveViewState] = useState<string>(initialRoute.view);
  const [activeLandingPage, setActiveLandingPageState] = useState<LandingPageKey>(
    initialRoute.landingPage
  );
  const [starterPackages, setStarterPackages] = useState<TygosPackageId[]>(['sofra_qr']);

  const setActiveLandingPage = (page: LandingPageKey) => {
    setActiveLandingPageState(page);
    setActiveViewState('landing');
    if (typeof window !== 'undefined') {
      const targetHash = page === 'hub' ? '#/landing' : `#/landing/${page}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  };

  const openLandingPage = (page: LandingPageKey = 'hub') => {
    setActiveLandingPage(page);
  };

  const setActiveView = (view: string) => {
    setActiveViewState(view);
    if (typeof window !== 'undefined') {
      const targetHash =
        view === 'landing' && activeLandingPage !== 'hub'
          ? `#/landing/${activeLandingPage}`
          : `#/${view}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash) {
      window.history.replaceState(null, '', `#/${activeView}`);
    }
    const onHashChange = () => {
      const parsed = parseHashRoute();
      if (VALID_VIEWS.includes(parsed.view)) {
        setActiveViewState(parsed.view);
        if (parsed.view === 'landing') {
          setActiveLandingPageState(parsed.landingPage);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const [activeSupportSession, setActiveSupportSession] = useState<MaintenanceSession | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [registeredSuccessEst, setRegisteredSuccessEst] = useState<Establishment | null>(null);

  const login = (prefix: string, number: string, identifier: string, _pass: string): boolean => {
    if (identifier.toLowerCase().includes('super') || prefix === 'SYS') {
      setCurrentUser(DEMO_USERS.super_admin);
      setCurrentEstablishment(null);
      setActiveView('super_admin');
      return true;
    }

    const code = `${prefix}.${number}`;
    const foundEst =
      establishmentsList.find((e) => e.code.toUpperCase() === code.toUpperCase()) ||
      establishmentsList[0];

    setCurrentEstablishment(foundEst);
    const firstActiveBranch =
      branchRecords.find((b) => b.establishmentId === foundEst.id && b.status === 'active') ||
      branchRecords.find((b) => b.establishmentId === foundEst.id);
    if (firstActiveBranch) {
      setActiveBranchId(firstActiveBranch.id);
    }
    setCurrentUser(DEMO_USERS.tenant_admin);
    setActiveView('dashboard');
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentEstablishment(null);
    setActiveView('login');
  };

  const switchRole = (role: UserRole) => {
    const user = DEMO_USERS[role] || {
      ...DEMO_USERS.tenant_admin,
      role,
      fullName: `Simulated ${role.replace('_', ' ').toUpperCase()}`,
      username: `user_${role}`,
    };

    setCurrentUser(user);

    if (role === 'super_admin') {
      setActiveView('super_admin');
    } else if (role === 'cashier' || role === 'waiter') {
      setActiveView('pos');
    } else if (role === 'kitchen_manager' || role === 'bar_manager') {
      setActiveView('menu');
    } else if (role === 'cost_accountant') {
      setActiveView('cost_control');
    } else if (role === 'financial_manager' || role === 'financial_accountant') {
      setActiveView('finance');
    } else if (role === 'tax_accountant') {
      setActiveView('tax');
    } else if (role === 'store_manager') {
      setActiveView('inventory');
    } else if (role === 'hr_manager') {
      setActiveView('hr');
    } else if (role === 'public_relations') {
      setActiveView('crm');
    } else {
      setActiveView('dashboard');
    }
  };

  const registerEstablishment = (data: RegistrationData): Establishment => {
    const prefixMap: Record<BusinessType, string> = {
      restaurant: 'R',
      cafe: 'C',
      restaurant_cafe: 'RC',
      take_away: 'T',
      fast_food: 'T',
      hotel: 'H',
      resort: 'V',
      tourist_village: 'V',
      food_beverage_outlet: 'FB',
      bakery: 'BK',
      pastry: 'PS',
      other: 'O',
    };

    const prefix = prefixMap[data.businessType] || 'R';
    const randomNum = Math.floor(1000 + Math.random() * 9000).toString();
    const code = `${prefix}.${randomNum}`;
    const today = new Date().toISOString().split('T')[0];
    const estId = `est-${Date.now()}`;

    const draftBranches: BranchDraftInput[] =
      data.branches && data.branches.length > 0
        ? data.branches
        : [
            {
              name: `${data.businessName} — الفرع الرئيسي`,
              city: data.city,
              address: data.address,
              managerName: data.ownerName,
              phone: data.phone,
            },
          ];

    const createdBranches: BranchRecord[] = draftBranches.map((b, idx) => ({
      id: `br-${estId}-${idx + 1}`,
      establishmentId: estId,
      code: `${code}-B${String(idx + 1).padStart(2, '0')}`,
      name: b.name.trim() || `${data.businessName} — فرع ${idx + 1}`,
      city: b.city.trim() || data.city,
      address: b.address.trim() || data.address,
      managerName: b.managerName?.trim() || data.ownerName,
      phone: b.phone?.trim() || data.phone,
      status: 'pending_approval',
      requestedAt: today,
      isMain: idx === 0,
    }));

    const newEst: Establishment = {
      id: estId,
      code,
      prefix,
      number: randomNum,
      name: data.businessName,
      ownerName: data.ownerName,
      businessType: data.businessType,
      nationalId: data.nationalId,
      crNumber: data.crNumber,
      taxNumber: data.taxNumber,
      address: data.address,
      city: data.city,
      state: data.state,
      country: data.country,
      phone: data.phone,
      secondaryPhone: data.secondaryPhone,
      email: data.email,
      language: data.language,
      currency: data.currency,
      timezone: data.timezone,
      branchesCount: createdBranches.length,
      usersCount: Math.max(1, createdBranches.length),
      status: 'pending_approval',
      createdAt: today,
      lastActivity: 'Pending Super Admin Approval',
      branches: createdBranches,
    };

    setEstablishmentsList((prev) => [newEst, ...prev]);
    setBranchRecords((prev) => [...createdBranches, ...prev]);
    setCurrentEstablishment(newEst);
    setActiveBranchId(createdBranches[0].id);
    setRegisteredSuccessEst(newEst);
    return newEst;
  };

  const approveEstablishment = (establishmentId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setEstablishmentsList((prev) =>
      prev.map((e) =>
        e.id === establishmentId
          ? { ...e, status: 'active', lastActivity: 'Approved by Super Admin' }
          : e
      )
    );
    setBranchRecords((prev) =>
      prev.map((b) =>
        b.establishmentId === establishmentId && b.status === 'pending_approval'
          ? { ...b, status: 'active', approvedAt: today }
          : b
      )
    );
    if (currentEstablishment?.id === establishmentId) {
      setCurrentEstablishment((prev) => (prev ? { ...prev, status: 'active' } : prev));
    }
  };

  const rejectEstablishment = (establishmentId: string) => {
    setEstablishmentsList((prev) =>
      prev.map((e) =>
        e.id === establishmentId
          ? { ...e, status: 'rejected', lastActivity: 'Rejected by Super Admin' }
          : e
      )
    );
    setBranchRecords((prev) =>
      prev.map((b) =>
        b.establishmentId === establishmentId && b.status === 'pending_approval'
          ? { ...b, status: 'rejected' }
          : b
      )
    );
  };

  const updateEstablishmentStatus = (establishmentId: string, status: EstablishmentStatus) => {
    setEstablishmentsList((prev) =>
      prev.map((e) => (e.id === establishmentId ? { ...e, status } : e))
    );
  };

  const deleteEstablishment = (establishmentId: string) => {
    setEstablishmentsList((prev) => prev.filter((e) => e.id !== establishmentId));
    setBranchRecords((prev) => prev.filter((b) => b.establishmentId !== establishmentId));
  };

  const requestAdditionalBranches = (
    establishmentId: string,
    newBranches: BranchDraftInput[]
  ): BranchRecord[] => {
    const est = establishmentsList.find((e) => e.id === establishmentId);
    if (!est || newBranches.length === 0) return [];
    const existingCount = branchRecords.filter((b) => b.establishmentId === establishmentId).length;
    const today = new Date().toISOString().split('T')[0];

    const created: BranchRecord[] = newBranches.map((b, idx) => ({
      id: `br-${establishmentId}-${Date.now()}-${idx + 1}`,
      establishmentId,
      code: `${est.code}-B${String(existingCount + idx + 1).padStart(2, '0')}`,
      name: b.name.trim() || `${est.name} — فرع ${existingCount + idx + 1}`,
      city: b.city.trim() || est.city,
      address: b.address.trim() || est.address,
      managerName: b.managerName?.trim() || est.ownerName,
      phone: b.phone?.trim() || est.phone,
      status: 'pending_approval',
      requestedAt: today,
      isMain: false,
    }));

    setBranchRecords((prev) => [...created, ...prev]);
    return created;
  };

  const approveBranchRequest = (branchId: string) => {
    const today = new Date().toISOString().split('T')[0];
    let targetEstId: string | null = null;
    setBranchRecords((prev) => {
      const next = prev.map((b) => {
        if (b.id === branchId) {
          targetEstId = b.establishmentId;
          return { ...b, status: 'active' as const, approvedAt: today };
        }
        return b;
      });
      if (targetEstId) {
        const activeCount = next.filter(
          (b) => b.establishmentId === targetEstId && b.status === 'active'
        ).length;
        setEstablishmentsList((ests) =>
          ests.map((e) =>
            e.id === targetEstId
              ? { ...e, branchesCount: Math.max(1, activeCount), status: 'active' }
              : e
          )
        );
      }
      return next;
    });
  };

  const rejectBranchRequest = (branchId: string) => {
    setBranchRecords((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, status: 'rejected' } : b))
    );
  };

  const startSupportSession = (est: Establishment, duration: number, reason: string) => {
    const now = new Date();
    const expires = new Date(now.getTime() + duration * 60000);

    const session: MaintenanceSession = {
      id: `mnt-${Date.now()}`,
      targetEstablishmentCode: est.code,
      targetEstablishmentName: est.name,
      adminUsername: currentUser?.username || 'tygos_super',
      durationMinutes: duration,
      reason,
      startedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expiresAt: expires.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'active',
    };

    setActiveSupportSession(session);
    setCurrentEstablishment(est);
    setActiveView('dashboard');
  };

  const endSupportSession = () => {
    setActiveSupportSession(null);
    setCurrentUser(DEMO_USERS.super_admin);
    setActiveView('super_admin');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentEstablishment,
        establishmentsList,
        branchRecords,
        activeBranchId,
        setActiveBranchId,
        activeView,
        setActiveView,
        activeLandingPage,
        setActiveLandingPage,
        openLandingPage,
        starterPackages,
        setStarterPackages,
        activeSupportSession,
        login,
        logout,
        switchRole,
        registerEstablishment,
        approveEstablishment,
        rejectEstablishment,
        updateEstablishmentStatus,
        deleteEstablishment,
        requestAdditionalBranches,
        approveBranchRequest,
        rejectBranchRequest,
        startSupportSession,
        endSupportSession,
        isSearchOpen,
        setIsSearchOpen,
        registeredSuccessEst,
        setRegisteredSuccessEst,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
