import { useLanguage } from '../../contexts/LanguageContext'

function DataTable({
  columns,
  data = [],
  loading = false,
  emptyMessage,
  keyField = 'id',
}) {
  const { isDari } = useLanguage()

  const translatedEmptyMessage =
    emptyMessage || (isDari ? 'اطلاعاتی یافت نشد.' : 'No data found.')

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left">
        <thead className="border-y border-indigo-100 bg-indigo-50/60">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 text-[11px] font-semibold tracking-wide text-indigo-800 sm:px-5 ${
                  column.className || ''
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center"
              >
                <div className="mx-auto h-6 w-6 animate-spin rounded-full border-[2.5px] border-indigo-600 border-t-transparent" />

                <p className="mt-2 text-xs text-slate-500">
                  {isDari ? 'در حال بارگذاری اطلاعات...' : 'Loading data...'}
                </p>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-12 text-center"
              >
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-400">
                  <span className="text-lg">—</span>
                </div>

                <p className="mt-3 text-xs font-medium text-slate-600">
                  {translatedEmptyMessage}
                </p>
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={row[keyField]}
                className="transition-colors duration-150 hover:bg-indigo-50/40"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3.5 text-xs leading-5 text-slate-600 sm:px-5 ${
                      column.className || ''
                    }`}
                  >
                    {column.render
                      ? column.render(row)
                      : row[column.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable