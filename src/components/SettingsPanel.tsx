import { useState } from 'react';
import { useVault } from '@/context/VaultContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Shield, Clock, Clipboard, FolderPlus, Trash2, X, Download, FileJson, FileText,
  Lock, Plus, Settings2
} from 'lucide-react';
import { toast } from 'sonner';
import { exportVault } from '@/services/vaultService';

const SettingsPanel = ({ onClose }: { onClose: () => void }) => {
  const { settings, updateSettings, vault, updateVault, profile, masterPassword } = useVault();
  const [newCategory, setNewCategory] = useState('');

  const categories = vault?.categories || [];

  const addCategory = async () => {
    if (!vault || !newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      toast.error('Category already exists');
      return;
    }
    await updateVault({ ...vault, categories: [...categories, newCategory.trim()] });
    setNewCategory('');
    toast.success('Category added');
  };

  const removeCategory = async (cat: string) => {
    if (!vault) return;
    const inUse = vault.credentials.some(c => c.category === cat);
    if (inUse) {
      toast.error('Category in use — reassign credentials first');
      return;
    }
    await updateVault({ ...vault, categories: categories.filter(c => c !== cat) });
    toast.success('Category removed');
  };

  const handleExportJSON = async () => {
    if (!vault) return;
    const data = JSON.stringify(vault.credentials, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ciphervault-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as JSON (unencrypted)');
  };

  const handleExportCSV = async () => {
    if (!vault) return;
    const headers = ['Title', 'Type', 'Username', 'Password', 'URL', 'Category', 'Notes'];
    const rows = vault.credentials.map(c => [
      c.title, c.type, c.username || '', c.password || '', c.url || '', c.category, c.notes || ''
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ciphervault-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as CSV (unencrypted)');
  };

  const handleExportEncrypted = async () => {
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
      toast.success('Encrypted backup exported');
    } catch { toast.error('Export failed'); }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 animate-slide-up vault-glow-sm">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Settings</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-6">
        {/* Security */}
        <section>
          <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" /> Security
          </h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm text-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" /> Auto-lock timer
                </Label>
                <p className="text-xs text-muted-foreground">
                  {settings.autoLockMinutes === 0 ? 'Disabled' : `${settings.autoLockMinutes} min`}
                </p>
              </div>
              <div className="w-32">
                <Slider
                  value={[settings.autoLockMinutes]}
                  onValueChange={([v]) => updateSettings({ autoLockMinutes: v })}
                  min={0}
                  max={30}
                  step={1}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm text-foreground flex items-center gap-1.5">
                  <Clipboard className="h-3.5 w-3.5 text-muted-foreground" /> Clipboard auto-clear
                </Label>
                <p className="text-xs text-muted-foreground">{settings.clipboardClearSeconds}s</p>
              </div>
              <div className="w-32">
                <Slider
                  value={[settings.clipboardClearSeconds]}
                  onValueChange={([v]) => updateSettings({ clipboardClearSeconds: v })}
                  min={5}
                  max={120}
                  step={5}
                />
              </div>
            </div>
          </div>
        </section>

        <Separator className="bg-border" />

        {/* Categories */}
        <section>
          <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <FolderPlus className="h-3.5 w-3.5" /> Categories
          </h4>
          <div className="flex flex-wrap gap-2 mb-3">
            {categories.map(cat => (
              <span key={cat} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                {cat}
                <button onClick={() => removeCategory(cat)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              placeholder="New category"
              className="bg-secondary border-border text-sm flex-1"
              onKeyDown={e => e.key === 'Enter' && addCategory()}
            />
            <Button size="sm" onClick={addCategory} disabled={!newCategory.trim()}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add
            </Button>
          </div>
        </section>

        <Separator className="bg-border" />

        {/* Default category */}
        <section>
          <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">
            Defaults
          </h4>
          <div className="flex items-center justify-between">
            <Label className="text-sm text-foreground">Default category for new entries</Label>
            <select
              value={settings.defaultCategory}
              onChange={e => updateSettings({ defaultCategory: e.target.value })}
              className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-foreground border-none outline-none cursor-pointer"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </section>

        <Separator className="bg-border" />

        {/* Export */}
        <section>
          <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Export Options
          </h4>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="border-border">
              <FileText className="h-3.5 w-3.5 mr-1.5" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportJSON} className="border-border">
              <FileJson className="h-3.5 w-3.5 mr-1.5" /> JSON
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportEncrypted} className="border-border">
              <Lock className="h-3.5 w-3.5 mr-1.5" /> Encrypted (.cvault)
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPanel;
