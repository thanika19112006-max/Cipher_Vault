import { VaultProvider, useVault } from '@/context/VaultContext';
import LoginScreen from '@/components/LoginScreen';
import LockScreen from '@/components/LockScreen';
import Dashboard from '@/components/Dashboard';

const VaultApp = () => {
  const { profile, isLocked } = useVault();

  if (!profile) return <LoginScreen />;
  if (isLocked) return <LockScreen />;
  return <Dashboard />;
};

const Index = () => (
  <VaultProvider>
    <VaultApp />
  </VaultProvider>
);

export default Index;
