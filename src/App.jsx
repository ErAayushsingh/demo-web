import React, { useState, useEffect } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import Navbar from './components/Navbar';
import JourneyStepper from './components/JourneyStepper';

// Step Components
import Step1VehicleLead from './components/steps/Step1VehicleLead';
import Step2EligibilityQuote from './components/steps/Step2EligibilityQuote';
import Step3Application from './components/steps/Step3Application';
import Step4Documents from './components/steps/Step4Documents';
import Step5KYCSession from './components/steps/Step5KYCSession';
import Step6CreditAssessment from './components/steps/Step6CreditAssessment';
import Step7SanctionOffer from './components/steps/Step7SanctionOffer';
import Step8AgreementESign from './components/steps/Step8AgreementESign';
import Step9DownPayment from './components/steps/Step9DownPayment';
import Step10Disbursement from './components/steps/Step10Disbursement';
import Step11LMSDashboard from './components/steps/Step11LMSDashboard';

// Agent Portal View
import AgentPortal from './components/agent/AgentPortal';

// Customer Notification Drawer & Developer Webhook Settings
import WhatsAppSimulatorDrawer from './components/simulator/WhatsAppSimulatorDrawer';
import DeveloperWebhookModal from './components/modals/DeveloperWebhookModal';

function MainApp() {
  const { currentStep } = useFinance();
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isWebhookSettingsOpen, setIsWebhookSettingsOpen] = useState(false);

  // Dedicated Route Handling for Agent Portal
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [currentHash, setCurrentHash] = useState(window.location.hash);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
      setCurrentHash(window.location.hash);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const isAgentRoute = 
    currentPath.toLowerCase() === '/agent' || 
    currentPath.toLowerCase().startsWith('/agent/') || 
    currentPath.toLowerCase() === '/agent-portal' || 
    currentHash.toLowerCase() === '#agent' || 
    currentHash.toLowerCase() === '#agent-portal';

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1VehicleLead />;
      case 2:
        return <Step2EligibilityQuote />;
      case 3:
        return <Step3Application />;
      case 4:
        return <Step4Documents />;
      case 5:
        return <Step5KYCSession />;
      case 6:
        return <Step6CreditAssessment />;
      case 7:
        return <Step7SanctionOffer />;
      case 8:
        return <Step8AgreementESign />;
      case 9:
        return <Step9DownPayment />;
      case 10:
        return <Step10Disbursement />;
      case 11:
        return <Step11LMSDashboard />;
      default:
        return <Step1VehicleLead />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070a12] text-gray-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-black">
      {/* If visiting /agent route, show Agent Portal exclusively */}
      {isAgentRoute ? (
        <main className="flex-1 px-4 lg:px-8 py-6">
          <AgentPortal />
        </main>
      ) : (
        /* Regular User Entry: Clean Customer Website */
        <>
          {/* Top Navbar with Updates & Setting Icon (No Agent Switcher) */}
          <Navbar
            onToggleWhatsApp={() => setIsWhatsAppOpen(!isWhatsAppOpen)}
            onOpenWebhookSettings={() => setIsWebhookSettingsOpen(true)}
          />

          {/* Visual Journey Stepper */}
          <JourneyStepper />

          {/* Main Customer Journey Step */}
          <main className="flex-1 px-4 lg:px-8 py-6">
            {renderCurrentStep()}
          </main>

          {/* Clean Customer Footer */}
          <footer className="border-t border-gray-900 bg-[#05070d] py-6 px-4 lg:px-8 text-xs text-gray-400">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white tracking-wide">Test Finance</span>
                <span>•</span>
                <span>Fast, Paperless & Instant Luxury Vehicle Loans</span>
              </div>
              <div className="flex items-center gap-4 text-gray-400">
                <span>256-bit SSL Encrypted</span>
                <span>•</span>
                <span>100% Digital Processing</span>
                <span>•</span>
                <span>Toll-Free: 1800-200-8899</span>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Customer WhatsApp Notification & Journey Drawer */}
      <WhatsAppSimulatorDrawer
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
      />

      {/* Developer & Admin Webhook Settings Modal (Accessible via ⚙️ Icon) */}
      <DeveloperWebhookModal
        isOpen={isWebhookSettingsOpen}
        onClose={() => setIsWebhookSettingsOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <MainApp />
    </FinanceProvider>
  );
}
