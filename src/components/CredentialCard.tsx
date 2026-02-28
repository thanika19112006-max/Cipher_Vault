import { Credential } from '@/types/vault';
import { Copy, Eye, EyeOff, Star, Edit2, Trash2, ExternalLink, CreditCard, FileText, User, Globe } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface Props {
  credential: Credential;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

const typeIcons = {
  login: Globe,
  card: CreditCard,
  note: FileText,
  identity: User,
};

const CredentialCard = ({ credential, onEdit, onDelete, onToggleFavorite }: Props) => {
  const [showPassword, setShowPassword] = useState(false);
  const Icon = typeIcons[credential.type];

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  const displayPassword = credential.password
    ? showPassword ? credential.password : '••••••••••••'
    : null;

  return (
    <div className="group rounded-xl border border-border bg-card p-4 transition-all hover:bg-vault-surface-hover hover:vault-glow-sm animate-fade-in">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
          <Icon className="h-5 w-5 text-primary" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground truncate">{credential.title}</h3>
            <span className="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-[10px] font-mono uppercase text-muted-foreground">
              {credential.category}
            </span>
          </div>

          {credential.username && (
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-sm text-muted-foreground truncate">{credential.username}</span>
              <button onClick={() => copyToClipboard(credential.username!, 'Username')} className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Copy className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
          )}

          {displayPassword && (
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-sm font-mono text-muted-foreground">{displayPassword}</span>
              <button onClick={() => setShowPassword(!showPassword)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                {showPassword ? <EyeOff className="h-3 w-3 text-muted-foreground" /> : <Eye className="h-3 w-3 text-muted-foreground" />}
              </button>
              <button onClick={() => copyToClipboard(credential.password!, 'Password')} className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Copy className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
          )}

          {credential.type === 'card' && credential.cardNumber && (
            <p className="mt-1 text-sm font-mono text-muted-foreground">
              •••• {credential.cardNumber.slice(-4)}
            </p>
          )}

          {credential.url && (
            <a href={credential.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline">
              <ExternalLink className="h-3 w-3" /> {new URL(credential.url).hostname}
            </a>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleFavorite}>
            <Star className={`h-4 w-4 ${credential.favorite ? 'fill-warning text-warning' : 'text-muted-foreground'}`} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
            <Edit2 className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDelete}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CredentialCard;
