import { useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { StudMateProvider, useStudMate } from './context/StudMateContext';
import { ORIGIN_COUNTRIES, DESTINATION_COUNTRIES } from './data/mockData';
import { DemoRoleBar } from './components/DemoRoleBar';
import { PublicHome } from './components/PublicHome';
import { StudentPortal } from './components/portals/StudentPortal';
import { ProviderPortal } from './components/portals/ProviderPortal';
import { AdminConsole } from './components/portals/AdminConsole';
import { OnboardingKycModal } from './components/OnboardingKycModal';

function StudMateShell() {
  const {
    appMode,
    setAppMode,
    originCode,
    destinationCode,
    onboardingModal,
    closeOnboarding,
    submitKyc,
    toast,
  } = useStudMate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [appMode]);

  const origin = ORIGIN_COUNTRIES.find((c) => c.code === originCode) ?? ORIGIN_COUNTRIES[0];
  const destination =
    DESTINATION_COUNTRIES.find((c) => c.code === destinationCode) ?? DESTINATION_COUNTRIES[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120]">
      <DemoRoleBar />

      <div className="flex-1">
        {appMode === 'public' && <PublicHome />}
        {appMode === 'student' && <StudentPortal />}
        {appMode === 'provider' && <ProviderPortal />}
        {appMode === 'admin' && <AdminConsole />}
      </div>

      <OnboardingKycModal
        open={onboardingModal.open}
        initialRole={onboardingModal.role}
        defaultFromCode={origin.airportCode}
        defaultToCode={destination.airportCode}
        defaultCorridor={`${origin.name} → ${destination.name}`}
        onClose={closeOnboarding}
        onSubmitSubmission={(submission) => {
          submitKyc(submission);
        }}
        onSwitchToAdminDesk={() => {
          closeOnboarding();
          setAppMode('admin');
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw]"
          >
            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-950/95 border border-emerald-400/35 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur-md">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{toast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StudMateProvider>
        <StudMateShell />
      </StudMateProvider>
    </MotionConfig>
  );
}

export default App;
