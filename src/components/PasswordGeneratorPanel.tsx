import { useState } from 'react';
import { generatePassword, GeneratorOptions } from '@/services/passwordGenerator';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import { Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  onSelect?: (password: string) => void;
}

const PasswordGeneratorPanel = ({ onSelect }: Props) => {
  const [options, setOptions] = useState<GeneratorOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    digits: true,
    symbols: true,
  });
  const [password, setPassword] = useState(() => generatePassword({ length: 20, uppercase: true, lowercase: true, digits: true, symbols: true }));

  const regenerate = () => setPassword(generatePassword(options));

  const updateOption = <K extends keyof GeneratorOptions>(key: K, value: GeneratorOptions[K]) => {
    const newOpts = { ...options, [key]: value };
    setOptions(newOpts);
    setPassword(generatePassword(newOpts));
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-5">
      {/* Generated password display */}
      <div className="flex items-center gap-2 rounded-lg bg-secondary p-3">
        <code className="flex-1 font-mono text-sm text-foreground break-all select-all">{password}</code>
        <Button variant="ghost" size="icon" onClick={copyToClipboard} className="shrink-0">
          <Copy className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={regenerate} className="shrink-0">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <PasswordStrengthMeter password={password} />

      {/* Length */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Length</Label>
          <span className="text-xs font-mono text-foreground">{options.length}</span>
        </div>
        <Slider
          value={[options.length]}
          onValueChange={([v]) => updateOption('length', v)}
          min={6}
          max={64}
          step={1}
        />
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-2 gap-3">
        {([
          ['uppercase', 'A-Z'],
          ['lowercase', 'a-z'],
          ['digits', '0-9'],
          ['symbols', '!@#'],
        ] as const).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <Switch
              checked={options[key]}
              onCheckedChange={v => updateOption(key, v)}
              id={key}
            />
            <Label htmlFor={key} className="text-sm font-mono text-secondary-foreground">{label}</Label>
          </div>
        ))}
      </div>

      {onSelect && (
        <Button onClick={() => onSelect(password)} className="w-full">
          Use Password
        </Button>
      )}
    </div>
  );
};

export default PasswordGeneratorPanel;
