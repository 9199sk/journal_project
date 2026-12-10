export const PageHeader = ({ title, subtitle, eyebrow, actions }) => {
  return (
    <div className="border-b border-slate-200 bg-navy-50/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
        <div>
          {eyebrow && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-teal-700">
              {eyebrow}
            </p>
          )}
          <h1 className="font-serif text-2xl font-bold text-navy-900 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm text-slate-600">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
};
