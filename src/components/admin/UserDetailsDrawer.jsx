import {
    X,
    Mail,
    ShieldCheck,
    GraduationCap,
    BookOpen,
    UserRound,
    Hash,
} from 'lucide-react';

const roleStyles = {
    admin: {
        label: 'Administrator',
        color: 'bg-violet-100 text-violet-700',
        icon: ShieldCheck,
    },
    teacher: {
        label: 'Teacher',
        color: 'bg-sky-100 text-sky-700',
        icon: GraduationCap,
    },
    student: {
        label: 'Student',
        color: 'bg-emerald-100 text-emerald-700',
        icon: BookOpen,
    },
};

function UserDetailsDrawer({ user, onClose }) {
    if (!user) return null;

    const role = roleStyles[user.role] || roleStyles.student;
    const RoleIcon = role.icon;

    const initials = user.name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('');

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">

            {/* Outside Click */}
            <div
                className="absolute inset-0"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="user-details-title"
                className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
            >

                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                        <h2
                            id="user-details-title"
                            className="text-[13px] font-bold text-slate-800"
                        >
                            User Details
                        </h2>

                        <p className="mt-0.5 text-[10px] text-slate-400">
                            User account information
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                        <X size={15} />
                    </button>
                </div>

                {/* Avatar Section */}
                <div className="flex justify-center bg-gradient-to-br from-indigo-50/70 to-white px-4 py-6">

                    <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-indigo-100 text-2xl font-bold text-indigo-700 ring-4 ring-white shadow-md">
                        {user.avatar_url ? (
                            <img
                                src={user.avatar_url}
                                alt={user.name}
                                className="h-full w-full object-cover object-center"
                            />
                        ) : (
                            initials || <UserRound size={32} />
                        )}
                    </div>

                </div>

                {/* Personal Information */}
                <div className="px-4 pb-4">

                    <h4 className="mb-3 text-[11px] font-bold text-slate-700">
                        Personal Information
                    </h4>

                    <div className="space-y-2">

                        {/* Full Name */}
                        <div className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                <UserRound size={13} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-[9px] text-slate-400">
                                    Full Name
                                </p>

                                <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
                                    {user.name}
                                </p>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                                <Mail size={13} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-[9px] text-slate-400">
                                    Email Address
                                </p>

                                <p className="mt-0.5 break-all text-[11px] font-semibold text-slate-700">
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        {/* Account Role */}
                        <div className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                                <ShieldCheck size={13} />
                            </div>

                            <div>
                                <p className="text-[9px] text-slate-400">
                                    Account Role
                                </p>

                                <p className="mt-0.5 text-[11px] font-semibold capitalize text-slate-700">
                                    {role.label}
                                </p>
                            </div>
                        </div>

                        {/* User ID */}
                        <div className="flex items-center gap-3 rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                                <Hash size={13} />
                            </div>

                            <div>
                                <p className="text-[9px] text-slate-400">
                                    User ID
                                </p>

                                <p className="mt-0.5 text-[11px] font-bold text-indigo-700">
                                    #{user.id}
                                </p>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default UserDetailsDrawer;
