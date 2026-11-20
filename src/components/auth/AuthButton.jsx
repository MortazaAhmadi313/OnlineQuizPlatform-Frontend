function AuthButton({
  children,
  isLoading = false,
  loadingText = 'Please wait...',
  ...props
}) {
  return (
    <button
      type="submit"
      disabled={isLoading || props.disabled}
      className="group relative flex h-10 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-indigo-600 px-3 text-[10px] font-semibold text-white shadow-md shadow-indigo-200/70 transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200/80 active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {isLoading ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}

export default AuthButton