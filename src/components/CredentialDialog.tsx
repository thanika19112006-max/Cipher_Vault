import { useState } from 'react';
import { Credential, EntryType } from '@/types/vault';
import { useVault } from '@/context/VaultContext';
import { createCredential } from '@/services/vaultService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import PasswordGeneratorPanel from './PasswordGeneratorPanel';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose: () => void;
  editCredential?: Credential;
}

const CredentialDialog = ({ open, onClose, editCredential }: Props) => {
  const { vault, addCredential, updateCredential } = useVault();
  const isEdit = !!editCredential;

  const [type, setType] = useState<EntryType>(editCredential?.type || 'login');
  const [title, setTitle] = useState(editCredential?.title || '');
  const [username, setUsername] = useState(editCredential?.username || '');
  const [password, setPassword] = useState(editCredential?.password || '');
  const [url, setUrl] = useState(editCredential?.url || '');
  const [notes, setNotes] = useState(editCredential?.notes || '');
  const [category, setCategory] = useState(editCredential?.category || 'Other');
  const [showPassword, setShowPassword] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);

  // Card fields
  const [cardNumber, setCardNumber] = useState(editCredential?.cardNumber || '');
  const [cardExpiry, setCardExpiry] = useState(editCredential?.cardExpiry || '');
  const [cardCvv, setCardCvv] = useState(editCredential?.cardCvv || '');
  const [cardHolder, setCardHolder] = useState(editCredential?.cardHolder || '');

  const categories = vault?.categories || ['Other'];

  const handleSave = async () => {
    if (!title.trim()) { toast.error('Title is required'); return; }

    const data: Partial<Credential> = {
      type, title: title.trim(), username, password, url, notes, category,
      cardNumber, cardExpiry, cardCvv, cardHolder,
    };

    if (isEdit && editCredential) {
      const history = editCredential.password !== password
        ? [...editCredential.passwordHistory, { password: editCredential.password || '', changedAt: Date.now() }]
        : editCredential.passwordHistory;
      await updateCredential({ ...editCredential, ...data, passwordHistory: history });
      toast.success('Credential updated');
    } else {
      await addCredential(createCredential(data));
      toast.success('Credential added');
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg bg-card border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">{isEdit ? 'Edit' : 'Add'} Credential</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Type selector */}
          <div className="space-y-2">
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Type</Label>
            <Select value={type} onValueChange={v => setType(v as EntryType)}>
              <SelectTrigger className="bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="login">Login</SelectItem>
                <SelectItem value="card">Credit Card</SelectItem>
                <SelectItem value="note">Secure Note</SelectItem>
                <SelectItem value="identity">Identity</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} className="bg-secondary border-border" placeholder="e.g. Gmail, Netflix" />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Type-specific fields */}
          {type === 'login' && (
            <>
              <div className="space-y-2">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Username / Email</Label>
                <Input value={username} onChange={e => setUsername(e.target.value)} className="bg-secondary border-border" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Password</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="bg-secondary border-border pr-10 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <Button type="button" variant="outline" size="icon" onClick={() => setShowGenerator(!showGenerator)}>
                    <KeyRound className="h-4 w-4" />
                  </Button>
                </div>
                {password && <PasswordStrengthMeter password={password} />}
              </div>
              {showGenerator && (
                <div className="rounded-lg border border-border bg-secondary/50 p-4">
                  <PasswordGeneratorPanel onSelect={p => { setPassword(p); setShowGenerator(false); }} />
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">URL</Label>
                <Input value={url} onChange={e => setUrl(e.target.value)} className="bg-secondary border-border" placeholder="https://" />
              </div>
            </>
          )}

          {type === 'card' && (
            <>
              <div className="space-y-2">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Card Number</Label>
                <Input value={cardNumber} onChange={e => setCardNumber(e.target.value)} className="bg-secondary border-border font-mono" placeholder="•••• •••• •••• ••••" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Expiry</Label>
                  <Input value={cardExpiry} onChange={e => setCardExpiry(e.target.value)} className="bg-secondary border-border font-mono" placeholder="MM/YY" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">CVV</Label>
                  <Input type="password" value={cardCvv} onChange={e => setCardCvv(e.target.value)} className="bg-secondary border-border font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Cardholder</Label>
                <Input value={cardHolder} onChange={e => setCardHolder(e.target.value)} className="bg-secondary border-border" />
              </div>
            </>
          )}

          {/* Notes (all types) */}
          <div className="space-y-2">
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Notes</Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} className="bg-secondary border-border min-h-[80px]" />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button onClick={handleSave} className="flex-1">{isEdit ? 'Update' : 'Save'}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CredentialDialog;
