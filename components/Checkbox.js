export default function Checkbox({
  id,
  label,
  description,
  checked,
  onChange,
  required = false,
  className = '',
}) {
  return (
    <label
      htmlFor={id}
      className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-ink-200 hover:bg-ink-50 transition ${className}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        required={required}
        className="mt-0.5 h-5 w-5 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
      />
      <span className="flex-1">
        <span className="block text-sm font-medium text-ink-800">{label}</span>
        {description && (
          <span className="block text-sm text-ink-500 mt-0.5">{description}</span>
        )}
      </span>
    </label>
  );
}
