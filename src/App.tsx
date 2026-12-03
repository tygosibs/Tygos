/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ThemeProvider } from './theme/ThemeContext.tsx';
import { I18nProvider } from './i18n/I18nContext.tsx';
import { SyncProvider } from './sync/SyncContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { BusinessProvider } from './context/BusinessContext.tsx';
import { AppLayout } from './components/layout/AppLayout.tsx';
import { LoginView } from './components/auth/LoginView.tsx';
import { RegisterWizard } from './components/auth/RegisterWizard.tsx';
import { SuperAdminDashboard } from './components/superadmin/SuperAdminDashboard.tsx';
import { TenantDashboard } from './components/dashboard/TenantDashboard.tsx';
import { PosModule } from './components/pos/PosModule.tsx';
import { MenuRecipeModule } from './components/menu/MenuRecipeModule.tsx';
import { CostControlModule } from './components/costcontrol/CostControlModule.tsx';
import { InventoryModule } from './components/inventory/InventoryModule.tsx';
import { PurchasingModule } from './components/purchasing/PurchasingModule.tsx';
import { FinanceModule } from './components/finance/FinanceModule.tsx';
import { TaxModule } from './components/tax/TaxModule.tsx';
import { HrModule } from './components/hr/HrModule.tsx';
import { CrmModule } from './components/crm/CrmModule.tsx';
import { InternalChatModule } from './components/chat/InternalChatModule.tsx';
import { SofraMenuModule } from './components/sofra/SofraMenuModule.tsx';
import { FloorOperationsModule } from './components/sofra/FloorOperationsModule.tsx';
import { GlobalSearchModal } from './components/search/GlobalSearchModal.tsx';
import { TygosAssistantModal } from './components/ai/TygosAssistantModal.tsx';
import { CostSimulationWorkspace } from './components/costcontrol/CostSimulationWorkspace.tsx';
import { PrivilegedAccessModal } from './components/security/PrivilegedAccessModal.tsx';
import { AuditReportModal } from './components/security/AuditReportModal.tsx';
import { HelpCenterModal } from './components/help/HelpCenterModal.tsx';
import { LandingHubView } from './components/landing/LandingHubView.tsx';
import { TygosPackageId } from './domain/types.ts';

const AppContent: React.FC = () => {
  const { currentUser, activeView, setActiveView, setStarterPackages } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);

  const handleStartRegisterFromLanding = (packages: TygosPackageId[]) => {
    setStarterPackages(packages);
    setIsRegistering(true);
    setActiveView('login');
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'super_admin':
        return <SuperAdminDashboard />;
      case 'pos':
        return <PosModule />;
      case 'sofra_menu':
        return <SofraMenuModule />;
      case 'floor_ops':
        return <FloorOperationsModule />;
      case 'menu':
        return <MenuRecipeModule />;
      case 'cost_control':
        return <CostControlModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'purchasing':
        return <PurchasingModule />;
      case 'finance':
        return <FinanceModule />;
      case 'tax':
        return <TaxModule />;
      case 'hr':
        return <HrModule />;
      case 'crm':
        return <CrmModule />;
      case 'chat':
        return <InternalChatModule />;
      case 'dashboard':
      default:
        return <TenantDashboard />;
    }
  };

  return (
    <>
      {activeView === 'landing' ? (
        <LandingHubView
          onStartRegister={handleStartRegisterFromLanding}
          onOpenLogin={() => {
            setIsRegistering(false);
            setActiveView('login');
          }}
        />
      ) : !currentUser || activeView === 'login' ? (
        isRegistering ? (
          <RegisterWizard onCancel={() => setIsRegistering(false)} />
        ) : (
          <LoginView onOpenRegister={() => setIsRegistering(true)} />
        )
      ) : (
        <AppLayout>
          <GlobalSearchModal />
          <CostSimulationWorkspace />
          <PrivilegedAccessModal />
          <AuditReportModal />
          <HelpCenterModal />
          {renderActiveView()}
        </AppLayout>
      )}
      <TygosAssistantModal />
    </>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <SyncProvider>
          <AuthProvider>
            <BusinessProvider>
              <AppContent />
            </BusinessProvider>
          </AuthProvider>
        </SyncProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
