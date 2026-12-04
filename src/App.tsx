'use client';

import React, { useState } from 'react';
import { useCrm } from './context/CrmContext';
import { AssistantModule } from './components/modules/AssistantModule';
import { WhatsAppModule } from './components/modules/WhatsAppModule';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardModule } from './components/modules/DashboardModule';
import { MetaAdsModule } from './components/modules/MetaAdsModule';
import { LeadsModule } from './components/modules/LeadsModule';
import { ProjectsModule } from './components/modules/ProjectsModule';
import { ChatModule } from './components/modules/ChatModule';
import { HrModule } from './components/modules/HrModule';
import { FinanceModule } from './components/modules/FinanceModule';
import { ReportsAuditModule } from './components/modules/ReportsAuditModule';
import { ClientPortalModule } from './components/modules/ClientPortalModule';
import { InvoicePrintModal } from './components/modals/InvoicePrintModal';
import { NewLeadModal } from './components/modals/NewLeadModal';
import { RecordPaymentModal } from './components/modals/RecordPaymentModal';
import { NewQuotationModal } from './components/modals/NewQuotationModal';
import { NewTaskModal } from './components/modals/NewTaskModal';
import { ApplyLeaveModal } from './components/modals/ApplyLeaveModal';
import { NewClientOnboardingModal } from './components/modals/NewClientOnboardingModal';
import { LoginPage } from './components/auth/LoginPage';
import { ChatbotWidget } from './components/layout/ChatbotWidget';
import { CheckCircle2 } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { activeTab, toastMessage } = useCrm();

  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [isNewQuoteOpen, setIsNewQuoteOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans">
      
      {/* Dynamic Toast Notification (Bottom Right) */}
      {toastMessage && (
        <div className="fixed bottom-20 right-5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-2.5 rounded-[10px] border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-[12px] font-medium text-white shadow-xl">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" strokeWidth={2} />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar />

      {/* Main Workspace Body */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0">
        
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Center Main Stage Content */}
        <main className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-24 max-w-[1600px] w-full mx-auto min-h-0">
          {activeTab === 'dashboard' && (
            <DashboardModule 
              onOpenNewLeadModal={() => setIsNewLeadOpen(true)}
              onOpenNewTaskModal={() => setIsNewTaskOpen(true)}
              onOpenNewQuoteModal={() => setIsNewQuoteOpen(true)}
              onOpenLeaveModal={() => setIsLeaveOpen(true)}
              onOpenNewClientModal={() => setIsNewClientOpen(true)}
              onOpenPaymentModal={(id) => setPaymentInvoiceId(id)}
            />
          )}
          {activeTab === 'client-portal' && <ClientPortalModule />}
          {activeTab === 'meta' && <MetaAdsModule />}
          {activeTab === 'leads' && <LeadsModule onOpenNewLeadModal={() => setIsNewLeadOpen(true)} />}
          {activeTab === 'projects' && (
            <ProjectsModule 
              onOpenNewTaskModal={() => setIsNewTaskOpen(true)} 
              onOpenNewClientModal={() => setIsNewClientOpen(true)}
            />
          )}
          {activeTab === 'chat' && <ChatModule />}
          {activeTab === 'hr' && <HrModule onOpenLeaveModal={() => setIsLeaveOpen(true)} />}
          {activeTab === 'finance' && (
            <FinanceModule
              onOpenNewQuoteModal={() => setIsNewQuoteOpen(true)}
              onOpenPaymentModal={(id) => setPaymentInvoiceId(id)}
            />
          )}
          {activeTab === 'reports' && <ReportsAuditModule />}
          {activeTab === 'assistant' && <AssistantModule />}
          {activeTab === 'whatsapp' && <WhatsAppModule />}
        </main>

      </div>

      <ChatbotWidget hidden={activeTab === 'chat'} />

      {/* Global Modals */}
      <InvoicePrintModal />
      <NewLeadModal isOpen={isNewLeadOpen} onClose={() => setIsNewLeadOpen(false)} />
      <NewClientOnboardingModal isOpen={isNewClientOpen} onClose={() => setIsNewClientOpen(false)} />
      <RecordPaymentModal invoiceId={paymentInvoiceId} onClose={() => setPaymentInvoiceId(null)} />
      <NewQuotationModal isOpen={isNewQuoteOpen} onClose={() => setIsNewQuoteOpen(false)} />
      <NewTaskModal isOpen={isNewTaskOpen} onClose={() => setIsNewTaskOpen(false)} />
      <ApplyLeaveModal isOpen={isLeaveOpen} onClose={() => setIsLeaveOpen(false)} />

    </div>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated, isCheckingSession, login, toastMessage } = useCrm();

  if (isCheckingSession) {
    return <div className="min-h-screen flex items-center justify-center text-xs text-slate-500">Loading…</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans">
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center gap-2.5 rounded-[10px] border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-[12px] font-medium text-white shadow-xl">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" strokeWidth={2} />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}
        <LoginPage onLoginSuccess={login} />
      </div>
    );
  }

  return <MainLayout />;
};

export default function App() {
  return <AppContent />;
}
