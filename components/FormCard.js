export default function FormCard({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-ink-50 flex flex-col">
      <header className="px-6 py-4 border-b border-ink-200 bg-white">
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-brand-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          <span className="font-semibold text-ink-900">EchoData</span>
        </div>
      </header>

      <main className="flex-1 px-6 py-10">
        <div className="max-w-xl mx-auto">
          <div className="bg-white rounded-2xl shadow-card border border-ink-200 p-6 sm:p-8">
            {title && (
              <h1 className="text-2xl font-semibold text-ink-900 tracking-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mt-2 text-ink-600">{subtitle}</p>
            )}
            <div className={title || subtitle ? 'mt-6' : ''}>{children}</div>
          </div>
          {footer && <div className="mt-6 text-center text-sm text-ink-500">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
