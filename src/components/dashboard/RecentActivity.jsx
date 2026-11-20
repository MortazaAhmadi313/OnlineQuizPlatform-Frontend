function getStatusStyle(status) {
  const styles = {
    completed: 'bg-green-100 text-green-700',
    in_progress: 'bg-blue-100 text-blue-700',
    expired: 'bg-red-100 text-red-700',
  }

  return styles[status] || 'bg-slate-100 text-slate-600'
}

function RecentActivity({ activities = [], role }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="border-b border-slate-100 px-4 py-3 sm:px-5">
        <h3 className="text-sm font-semibold text-slate-800">
          Recent Activity
        </h3>

        <p className="mt-0.5 text-xs text-slate-500">
          Latest quiz activities
        </p>
      </div>

      {/* Empty State */}
      {activities.length === 0 ? (
        <div className="px-4 py-10 text-center sm:px-5">
          <p className="text-sm text-slate-500">
            No recent activity available.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">

            {/* Table Header */}
            <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 sm:text-xs">
              <tr>
                {role !== 'student' && (
                  <th className="whitespace-nowrap px-4 py-3 font-medium sm:px-5">
                    Student
                  </th>
                )}

                <th className="whitespace-nowrap px-4 py-3 font-medium sm:px-5">
                  Quiz
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-medium sm:px-5">
                  Score
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-medium sm:px-5">
                  Status
                </th>

                <th className="whitespace-nowrap px-4 py-3 font-medium sm:px-5">
                  Date
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-100">
              {activities.map((activity) => (
                <tr
                  key={activity.id}
                  className="transition hover:bg-slate-50"
                >
                  {role !== 'student' && (
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 sm:px-5">
                      {activity.student || '—'}
                    </td>
                  )}

                  <td className="min-w-40 px-4 py-3 text-slate-700 sm:px-5">
                    {activity.quiz || '—'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 sm:px-5">
                    {activity.score ?? '—'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 sm:px-5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${getStatusStyle(activity.status)}`}
                    >
                      {activity.status?.replace('_', ' ') || 'Unknown'}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-slate-500 sm:px-5">
                    {activity.completed_at
                      ? new Date(activity.completed_at).toLocaleDateString()
                      : 'In progress'}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </div>
  )
}

export default RecentActivity