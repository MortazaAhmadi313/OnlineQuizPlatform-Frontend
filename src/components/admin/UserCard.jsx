import { useState, useEffect, useRef } from "react";
import {
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Mail,
  ShieldCheck,
  GraduationCap,
  BookOpen,
} from "lucide-react";

const roleStyles = {
  admin: {
    label: "Admin",
    className: "bg-violet-100/80 text-violet-700 ring-violet-200",
    avatar: "bg-violet-100 text-violet-700",
    icon: ShieldCheck,
  },
  teacher: {
    label: "Teacher",
    className: "bg-sky-100/80 text-sky-700 ring-sky-200",
    avatar: "bg-sky-100 text-sky-700",
    icon: GraduationCap,
  },
  student: {
    label: "Student",
    className: "bg-emerald-100/80 text-emerald-700 ring-emerald-200",
    avatar: "bg-emerald-100 text-emerald-700",
    icon: BookOpen,
  },
};

function UserCard({ user, onView, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const role = roleStyles[user.role] || roleStyles.student;
  const RoleIcon = role.icon;

  const initials = user.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="group relative z-0 rounded-xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-slate-50/70 p-3.5 shadow-sm transition-all duration-200 hover:z-20 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-within:z-20 sm:p-4">
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Avatar */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-bold ring-1 ring-white sm:h-11 sm:w-11 ${role.avatar}`}
          >
            {user.avatar_url && !avatarError ? (
              <img
                src={user.avatar_url}
                alt={user.name}
                className="h-full w-full object-cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              initials || "?"
            )}
          </div>

          {/* User Information */}
          <div className="min-w-0">
            <h3 className="truncate text-xs font-semibold text-slate-800 sm:text-[13px]">
              {user.name}
            </h3>

            <p className="mt-0.5 text-[10px] text-slate-400">ID: #{user.id}</p>
          </div>
        </div>

        {/* More Actions */}
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="User actions"
            aria-expanded={menuOpen}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
          >
            <MoreVertical size={15} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 z-50 w-32 rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-300/50">
              {/* View Details */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onView?.(user);
                }}
                className="flex w-full items-center gap-2 whitespace-nowrap rounded-md px-2 py-1.5 text-left text-[9px] font-medium text-indigo-700 transition-colors hover:bg-indigo-50"
              >
                <Eye size={14} className="shrink-0" />
                <span className="text-[12px]">View Details</span>
              </button>

              {/* Edit User */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit?.(user);
                }}
                className="mt-0.5 flex w-full items-center gap-2 whitespace-nowrap rounded-md px-2 py-1.5 text-left text-[9px] font-medium text-blue-700 transition-colors hover:bg-blue-50"
              >
                <Pencil size={14} className="shrink-0" />
                <span className="text-[12px]">Edit User</span>
              </button>

              {/* Delete User */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete?.(user);
                }}
                className="mt-0.5 flex w-full items-center gap-2 whitespace-nowrap rounded-md px-2 py-1.5 text-left text-[9px] font-medium text-rose-700 transition-colors hover:bg-rose-50"
              >
                <Trash2 size={14} className="shrink-0" />
                <span className="text-[12px]">Delete User</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="my-3 border-t border-slate-100" />

      {/* Email */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-50">
          <Mail size={12} className="text-indigo-500" />
        </div>

        <span className="truncate text-[10px] text-slate-500 sm:text-[11px]">
          {user.email}
        </span>
      </div>

      {/* Role */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium text-slate-400">
          User Role
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ring-1 ${role.className}`}
        >
          <RoleIcon size={11} />
          {role.label}
        </span>
      </div>
    </div>
  );
}

export default UserCard;
