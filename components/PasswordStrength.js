// Lightweight password strength heuristic. Production: use zxcvbn-ts.
export function scorePassword(pw = '') {
  if (!pw) return { score: 0, label: '', tips: [] };
  let score = 0;
  const tips = [];
  if (pw.length >= 8) score += 1; else tips.push('At least 8 characters');
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw)) score += 1; else tips.push('Add an uppercase letter');
  if (/[a-z]/.test(pw)) score += 1; else tips.push('Add a lowercase letter');
  if (/\d/.test(pw)) score += 1; else tips.push('Add a number');
  if (/[^A-Za-z0-9]/.test(pw)) score += 1; else tips.push('Add a symbol');

  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong', 'Excellent'];
  return { score, label: labels[Math.min(score, labels.length - 1)], tips };
}

export default function PasswordStrength({ password }) {
  const { score, label, tips } = scorePassword(password);
  if (!password) return null;

  const colors = ['bg-red-500', 'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500', 'bg-emerald-600'];
  const widthPct = (score / 6) * 100;

  return (
    <div className="mt-2">
      <div className="h-1.5 w-full bg-ink-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${colors[score] || 'bg-ink-300'}`}
          style={{ width: `${widthPct}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="text-ink-700 font-medium">{label}</span>
        {tips.length > 0 && (
          <span className="text-ink-500">{tips.slice(0, 2).join(' · ')}</span>
        )}
      </div>
    </div>
  );
}
