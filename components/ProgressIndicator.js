export default function ProgressIndicator({ steps, current }) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center gap-2">
        {steps.map((label, i) => {
          const stepNum = i + 1;
          const state =
            stepNum < current ? 'done' : stepNum === current ? 'current' : 'upcoming';
          return (
            <li key={label} className="flex-1 flex items-center gap-2">
              <div
                className={`flex-1 h-1.5 rounded-full ${
                  state === 'upcoming' ? 'bg-ink-200' : 'bg-brand-500'
                }`}
              />
              {i === steps.length - 1 && (
                <span className="text-xs text-ink-500 whitespace-nowrap ml-2">
                  Step {current} of {steps.length}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm font-medium text-ink-700">
        {steps[current - 1]}
      </p>
    </nav>
  );
}
