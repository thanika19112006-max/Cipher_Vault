import { useState } from 'react';
import { useVault } from '@/context/VaultContext';
import { loginUser, registerUser, listProfiles } from '@/services/vaultService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Lock, UserPlus, LogIn } from 'lucide-react';
import SecureVaultLogo from './SecureVaultLogo';
import { toast } from 'sonner';
import PasswordStrengthMeter from './PasswordStrengthMeter';

const LoginScreen = () => {
  const { setAuth } = useVault();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const profiles = listProfiles();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !password) return;
    setLoading(true);
    try {
      if (isRegister) {
        if (password.length < 8) { toast.error('Password must be at least 8 characters'); setLoading(false); return; }
        const profile = await registerUser(name.trim(), password);
        await setAuth(profile, password);
        toast.success('Vault created successfully');
      } else {
        const profile = await loginUser(name.trim(), password);
        await setAuth(profile, password);
        toast.success('Vault unlocked');
      }
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md animate-scale-in">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary vault-glow animate-pulse-glow">
            <SecureVaultLogo variant={1} size={48} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-gradient">CipherVault</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Your passwords, encrypted & secure</p>
        </div>

        {/* Form */}
        <div className="rounded-xl border border-border bg-card p-6 vault-glow-sm">
          <div className="mb-5 flex rounded-lg bg-secondary p-1">
            <button
              onClick={() => setIsRegister(false)}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${!isRegister ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LogIn className="mr-1.5 inline h-4 w-4" /> Login
            </button>
            <button
              onClick={() => setIsRegister(true)}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${isRegister ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <UserPlus className="mr-1.5 inline h-4 w-4" /> Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Profile Name</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter profile name"
                className="bg-secondary border-border"
                list={!isRegister ? 'profiles' : undefined}
              />
              {!isRegister && profiles.length > 0 && (
                <datalist id="profiles">
                  {profiles.map(p => <option key={p.id} value={p.name} />)}
                </datalist>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                <Lock className="mr-1 inline h-3 w-3" /> Master Password
              </Label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter master password"
                className="bg-secondary border-border"
              />
            </div>

            {isRegister && password && <PasswordStrengthMeter password={password} />}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Processing...' : isRegister ? 'Create Vault' : 'Unlock Vault'}
            </Button>
          </form>

          {!isRegister && profiles.length === 0 && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              No profiles found. Create one to get started.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
