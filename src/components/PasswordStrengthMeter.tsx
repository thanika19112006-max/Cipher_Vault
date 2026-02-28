import { analyzePassword } from '@/services/passwordGenerator';

interface Props {
  password: string;
}

const colorMap = {
  weak: 'bg-strength-weak',
  fair: 'bg-strength-fair',
  good: 'bg-strength-good',
  strong: 'bg-strength-strong',
  excellent: 'bg-strength-excellent',
};

const PasswordStrengthMeter = ({ password }: Props) => {
  const analysis = analyzePassword(password);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Strength</span>
        <span className="text-xs font-mono font-semibold capitalize text-foreground">{analysis.strength}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorMap[analysis.strength]}`}
          style={{ width: `${analysis.score}%` }}
        />
      </div>
      {analysis.feedback.length > 0 && analysis.strength !== 'excellent' && (
        <p className="text-xs text-muted-foreground">{analysis.feedback[0]}</p>
      )}
    </div>
  );
};

export default PasswordStrengthMeter;
