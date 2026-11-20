function PageHeader({ title, description, action }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-base font-semibold tracking-tight text-slate-800 sm:text-lg">
          {title}
        </h1>

        {description && (
          <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="shrink-0">
          {action}
        </div>
      )}
    </div>
  )
}

export default PageHeader