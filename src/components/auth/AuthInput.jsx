function AuthInput({
  id,
  name,
  label,
  type = 'text',
  icon: Icon,
  error,
  hint,
  rightElement,
  ...props
}) {
  return (
    <div className="w-full">
      <div className="relative">
        {Icon && (
          <Icon
            size={14}
            className="pointer-events-none absolute start-3 top-1/2 z-10 -translate-y-1/2 text-slate-400 transition-colors peer-focus:text-indigo-600"
          />
        )}

        <input
          id={id}
          name={name}
          type={type}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          className={`peer h-10 w-full rounded-lg border bg-slate-50/70 px-3 !text-[13px] leading-normal text-slate-900 outline-none transition-all duration-200 placeholder-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 ${
            Icon ? 'ps-9' : ''
          } ${
            rightElement ? 'pe-9' : ''
          } ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
              : 'border-slate-300'
          }`}
          {...props}
        />

        <label
          htmlFor={id}
          className={`pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 text-[10px] text-slate-500 transition-all duration-200 peer-focus:-top-2 peer-focus:scale-90 peer-focus:bg-white peer-focus:px-1 peer-focus:text-indigo-600 peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:scale-90 peer-[:not(:placeholder-shown)]:bg-slate-50/70 peer-[:not(:placeholder-shown)]:px-1 ${
            Icon ? 'start-9' : 'start-3'
          }`}
        >
          {label}
        </label>

        {rightElement && (
          <div className="absolute end-2 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-[9px] font-medium text-red-600"
        >
          {error}
        </p>
      )}

      {!error && hint && (
        <p
          id={`${id}-hint`}
          className="mt-1 text-[9px] text-slate-500"
        >
          {hint}
        </p>
      )}
    </div>
  )
}

export default AuthInput