import { useState, useMemo } from 'react';
import { useVault } from '@/context/VaultContext';
import { Credential, EntryType } from '@/types/vault';
import { exportVault, importVault } from '@/services/vaultService';
import CredentialCard from './CredentialCard';
import CredentialDialog from './CredentialDialog';
import PasswordGeneratorPanel from './PasswordGeneratorPanel';
import SettingsPanel from './SettingsPanel';
import SecureVaultLogo from './SecureVaultLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Shield, Plus, Search, LogOut, Lock, Download, Upload,
  KeyRound, Star, Globe, CreditCard, FileText, User, Layers, Settings2
} from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const typeFilters: { value: EntryType | 'all'; label: string; icon: React.ElementType }[] = [
  { value: 'all', label: 'All', icon: Layers },
  { value: 'login', label: 'Logins', icon: Globe },
  { value: 'card', label: 'Cards', icon: CreditCard },
  { value: 'note', label: 'Notes', icon: FileText },
  { value: 'identity', label: 'Identity', icon: User },
];

const Dashboard = () => {
  const { vault, profile, masterPassword, lock, logout, updateCredential, deleteCredential } = useVault();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<EntryType | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showFavorites, setShowFavorites] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingCred, setEditingCred] = useState<Credential | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const credentials = vault?.credentials || [];
  const categories = vault?.categories || [];

  const filtered = useMemo(() => {
    return credentials.filter(c => {
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (showFavorites && !c.favorite) return false;
      if (search) {
        const q = search.toLowerCase();
        return c.title.toLowerCase().includes(q) ||
          c.username?.toLowerCase().includes(q) ||
          c.url?.toLowerCase().includes(q) ||
          c.notes?.toLowerCase().includes(q) ||
          c.tags.some(t => t.toLowerCase().includes(q));
      }
      return true;
    }).sort((a, b) => {
      if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [credentials, typeFilter, categoryFilter, showFavorites, search]);

  const handleExport = async () => {
    if (!profile) return;
    try {
      const data = await exportVault(profile.id, masterPassword, profile.salt);
      const blob = new Blob([data], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ciphervault-backup-${new Date().toISOString().split('T')[0]}.cvault`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Backup exported');
    } catch { toast.error('Export failed'); }
  };

  const handleImport = async () => {
    if (!profile) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.cvault';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        await importVault(profile.id, masterPassword, profile.salt, text);
        toast.success('Backup imported');
        window.location.reload();
      } catch { toast.error('Import failed - invalid file or wrong password'); }
    };
    input.click();
  };

  const handleDelete = async () => {
    if (deletingId) {
      await deleteCredential(deletingId);
      toast.success('Credential deleted');
      setDeletingId(null);
    }
  };

  const handleToggleFavorite = async (cred: Credential) => {
    await updateCredential({ ...cred, favorite: !cred.favorite });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <SecureVaultLogo variant={1} size={28} />
            <span className="text-lg font-bold text-gradient">CipherVault</span>
          </div>
          <span className="text-xs text-muted-foreground font-mono hidden sm:block">{profile?.name}</span>
          <div className="flex-1" />
          <Button variant="ghost" size="icon" onClick={() => setShowGenerator(!showGenerator)} title="Password Generator">
            <KeyRound className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setShowSettings(!showSettings)} title="Settings">
            <Settings2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleExport} title="Export">
            <Download className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleImport} title="Import">
            <Upload className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={lock} title="Lock">
            <Lock className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={logout} title="Logout">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-4">
        {/* Settings panel */}
        {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}

        {/* Generator panel */}
        {showGenerator && (
          <div className="rounded-xl border border-border bg-card p-5 animate-slide-up vault-glow-sm">
            <h3 className="mb-4 font-semibold text-foreground">Password Generator</h3>
            <PasswordGeneratorPanel />
          </div>
        )}

        {/* Search & filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search credentials..."
              className="bg-secondary border-border pl-9"
            />
          </div>
          <Button onClick={() => { setEditingCred(undefined); setShowAddDialog(true); }}>
            <Plus className="mr-1.5 h-4 w-4" /> Add
          </Button>
        </div>

        {/* Type filters */}
        <div className="flex flex-wrap items-center gap-2">
          {typeFilters.map(f => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                typeFilter === f.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <f.icon className="h-3.5 w-3.5" /> {f.label}
            </button>
          ))}

          <div className="h-4 w-px bg-border mx-1" />

          <button
            onClick={() => setShowFavorites(!showFavorites)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              showFavorites ? 'bg-warning text-warning-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            <Star className="h-3.5 w-3.5" /> Favorites
          </button>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground border-none outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Stats */}
        <div className="flex gap-4 text-xs text-muted-foreground font-mono">
          <span>{filtered.length} item{filtered.length !== 1 ? 's' : ''}</span>
          <span>{credentials.filter(c => c.favorite).length} favorites</span>
        </div>

        {/* Credential list */}
        <div className="flex-1 space-y-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
                <Shield className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">
                {search ? 'No matching credentials' : 'Your vault is empty'}
              </p>
              {!search && (
                <Button className="mt-4" onClick={() => setShowAddDialog(true)}>
                  <Plus className="mr-1.5 h-4 w-4" /> Add First Credential
                </Button>
              )}
            </div>
          ) : (
            filtered.map(cred => (
              <CredentialCard
                key={cred.id}
                credential={cred}
                onEdit={() => { setEditingCred(cred); setShowAddDialog(true); }}
                onDelete={() => setDeletingId(cred.id)}
                onToggleFavorite={() => handleToggleFavorite(cred)}
              />
            ))
          )}
        </div>
      </div>

      {/* Add/Edit dialog */}
      {showAddDialog && (
        <CredentialDialog
          open={showAddDialog}
          onClose={() => { setShowAddDialog(false); setEditingCred(undefined); }}
          editCredential={editingCred}
        />
      )}

      {/* Delete confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={v => !v && setDeletingId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Credential</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Dashboard;
