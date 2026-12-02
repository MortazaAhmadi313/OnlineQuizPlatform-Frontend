import {
    X,
    Mail,
    ShieldCheck,
    GraduationCap,
    BookOpen,
    UserRound,
    Hash,
} from 'lucide-react';

import { useLanguage } from '../../contexts/LanguageContext';

function UserDetailsDrawer({ user, onClose }) {
    const { isDari } = useLanguage();

    const text = {
        administrator: isDari ? 'مدیر سیستم' : 'Administrator',
        teacher: isDari ? 'استاد' : 'Teacher',
        student: isDari ? 'شاگرد' : 'Student',
        userDetails: isDari ? 'جزئیات کاربر' : 'User Details',
        accountInformation: isDari ? 'معلومات حساب کاربری' : 'User account information',
        close: isDari ? 'بستن' : 'Close',
        personalInformation: isDari ? 'معلومات شخصی' : 'Personal Information',
        fullName: isDari ? 'نام کامل' : 'Full Name',
        emailAddress: isDari ? 'آدرس ایمیل' : 'Email Address',
        accountRole: isDari ? 'نقش حساب کاربری' : 'Account Role',
        userId: isDari ? 'شناسه کاربر' : 'User ID',
    };

    const roleStyles = {
        admin: {
            label: text.administrator,
            color: 'bg-violet-100 text-violet-700',
            icon: ShieldCheck,
        },
        teacher: {
            label: text.teacher,
            color: 'bg-sky-100 text-sky-700',
            icon: GraduationCap,
        },
        student: {
            label: text.student,
            color: 'bg-emerald-100 text-emerald-700',
            icon: BookOpen,
        },
    };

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
                            {text.userDetails}
                        </h2>

                        <p className="mt-0.5 text-[10px] text-slate-400">
                            {text.accountInformation}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={text.close}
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
                        {text.personalInformation}
                    </h4>

                    <div className="space-y-2">

                        {/* Full Name */}
                        <div className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                <UserRound size={13} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-[9px] text-slate-400">
                                    {text.fullName}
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
                                    {text.emailAddress}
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
                                    {text.accountRole}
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
                                    {text.userId}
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