import { useState } from 'react';
import { useVault } from '@/context/VaultContext';
import { loginUser } from '@/services/vaultService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Lock } from 'lucide-react';
import { toast } from 'sonner';

const LockScreen = () => {
  const { profile, setAuth } = useVault();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !password) return;
    setLoading(true);
    try {
      const p = await loginUser(profile.name, password);
      await setAuth(p, password);
      toast.success('Vault unlocked');
    } catch {
      toast.error('Invalid password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm animate-scale-in text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary vault-glow animate-pulse-glow">
          <Lock className="h-10 w-10 text-primary" />
        </div>
        <h2 className="mb-1 text-xl font-bold text-foreground">Vault Locked</h2>
        <p className="mb-6 text-sm text-muted-foreground">Enter your master password to unlock</p>
        <form onSubmit={handleUnlock} className="space-y-4">
          <Input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Master password"
            className="bg-secondary border-border text-center"
            autoFocus
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Unlocking...' : 'Unlock'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LockScreen;
