function StatCard({ title, value, icon: Icon, description, iconColor }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md sm:p-4 xl:rounded-lg xl:p-3.5 2xl:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium leading-5 text-slate-500 sm:text-sm xl:text-xs 2xl:text-[13px]">
            {title}
          </p>

          <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl xl:mt-1.5 xl:text-[21px] 2xl:text-[23px]">
            {value ?? 0}
          </h3>

          {description && (
            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs xl:text-[11px] 2xl:text-xs">
              {description}
            </p>
          )}
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 xl:h-8 xl:w-8 2xl:h-9 2xl:w-9 ${
              iconColor || "bg-indigo-50 text-indigo-600"
            }`}
          >
            <Icon size={21} className="sm:hidden" />
            <Icon size={22} className="hidden sm:block xl:hidden" />
            <Icon size={21} className="hidden xl:block 2xl:hidden" />
            <Icon size={22} className="hidden 2xl:block" />
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;
