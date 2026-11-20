import { useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  ShieldCheck,
  Search,
  UserRound,
  RefreshCw,
  X,
} from "lucide-react";

import userService from "../../services/userService";
import UserCard from "../../components/admin/UserCard";
import Pagination from "../../components/common/Pagination";
import UserDetailsDrawer from "../../components/admin/UserDetailsDrawer";
import UserEditModal from "../../components/admin/UserEditModal";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const roles = [
  {
    label: "All Users",
    value: "",
    icon: Users,
    activeClass: "bg-indigo-600 text-white shadow-md shadow-indigo-200",
    inactiveClass:
      "border-indigo-100 bg-indigo-50/70 text-indigo-600 hover:bg-indigo-100",
  },
  {
    label: "Students",
    value: "student",
    icon: UserRound,
    activeClass: "bg-emerald-600 text-white shadow-md shadow-emerald-200",
    inactiveClass:
      "border-emerald-100 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100",
  },
  {
    label: "Teachers",
    value: "teacher",
    icon: GraduationCap,
    activeClass: "bg-sky-600 text-white shadow-md shadow-sky-200",
    inactiveClass: "border-sky-100 bg-sky-50/70 text-sky-700 hover:bg-sky-100",
  },
  {
    label: "Admins",
    value: "admin",
    icon: ShieldCheck,
    activeClass: "bg-violet-600 text-white shadow-md shadow-violet-200",
    inactiveClass:
      "border-violet-100 bg-violet-50/70 text-violet-700 hover:bg-violet-100",
  },
];

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [activeRole, setActiveRole] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [perPage, setPerPage] = useState(() =>
    window.matchMedia("(max-width: 639px)").matches ? 5 : 10,
  );

  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [deletingUser, setDeletingUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Responsive pagination
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)");

    const handleScreenChange = (event) => {
      setPerPage(event.matches ? 5 : 10);
      setPage(1);
    };

    mediaQuery.addEventListener("change", handleScreenChange);

    return () => {
      mediaQuery.removeEventListener("change", handleScreenChange);
    };
  }, []);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch users
  useEffect(() => {
    let cancelled = false;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await userService.getUsers({
          role: activeRole || undefined,
          search: debouncedSearch || undefined,
          page,
          per_page: perPage,
          sort: "created_at",
          direction: "desc",
        });

        if (cancelled) return;

        setUsers(response.data || []);

        setPagination({
          currentPage: response.meta?.current_page || 1,
          lastPage: response.meta?.last_page || 1,
          total: response.meta?.total || 0,
        });
      } catch (err) {
        if (cancelled) return;

        setError(
          err.response?.data?.message ||
            "Unable to load users. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [activeRole, debouncedSearch, page, perPage, refreshKey]);

  // Handle role filter
  const handleRoleChange = (role) => {
    setActiveRole(role);
    setPage(1);
  };

  // Retry loading users
  const handleRetry = () => {
    setRefreshKey((current) => current + 1);
  };

  const handleUpdateUser = async (updatedData) => {
    if (!editingUser) return;

    setIsUpdating(true);
    setUpdateError("");

    try {
      await userService.updateUser(editingUser.id, updatedData);

      setEditingUser(null);
      setUpdateError("");

      // Refresh users list
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      const response = error.response?.data;

      const validationErrors = response?.errors
        ? Object.values(response.errors).flat().join(" ")
        : "";

      setUpdateError(
        validationErrors ||
          response?.message ||
          "Failed to update user. Please try again.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;

    setIsDeleting(true);

    try {
      await userService.deleteUser(deletingUser.id);

      setDeletingUser(null);

      // Refresh users list
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      const response = error.response?.data;

      setError(response?.message || "Failed to delete user. Please try again.");

      setDeletingUser(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[15px] font-bold text-slate-800 sm:text-base">
            Users Management
          </h1>

          <p className="mt-1 text-[10px] text-slate-500 sm:text-[11px]">
            Manage students, teachers and administrators.
          </p>
        </div>

        {/* Add User - Keep Current Style */}
        <button
          type="button"
          disabled
          title="User creation will be available soon"
          className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white opacity-60 shadow-md shadow-indigo-200"
        >
          <Users size={15} />
          Add New User
        </button>
      </div>

      {/* Role Filters */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {roles.map((role) => {
          const Icon = role.icon;
          const active = activeRole === role.value;

          return (
            <button
              key={role.value || "all"}
              type="button"
              onClick={() => handleRoleChange(role.value)}
              className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-semibold transition-all duration-200 sm:w-auto sm:px-3.5 ${
                active
                  ? `${role.activeClass} border-transparent`
                  : role.inactiveClass
              }`}
            >
              <Icon size={14} />
              {role.label}
            </button>
          );
        })}
      </div>

      {/* Search and Result Count */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/70 p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 placeholder:text-[10px]"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
          {pagination.total} users found
        </span>
      </div>

      {/* Initial Loading */}
      {loading && users.length === 0 && !error && (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-14">
          <RefreshCw size={18} className="animate-spin text-indigo-600" />

          <span className="ml-2 text-[11px] text-slate-500">
            Loading users...
          </span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
          <p className="text-[11px] font-medium text-rose-600">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-3 text-[11px] font-semibold text-rose-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading Indicator - Existing Users */}
      {loading && users.length > 0 && (
        <div className="flex items-center justify-center gap-2 text-[10px] text-indigo-600">
          <RefreshCw size={12} className="animate-spin" />
          Updating users...
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && users.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <Users size={30} className="mx-auto text-slate-300" />

          <h3 className="mt-3 text-xs font-semibold text-slate-700">
            No users found
          </h3>

          <p className="mt-1 text-[11px] text-slate-500">
            Try changing your search or role filter.
          </p>
        </div>
      )}

      {/* Users Grid */}
      {!error && users.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onView={(user) => setSelectedUser(user)}
              onEdit={(selectedUser) => setEditingUser(selectedUser)}
              onDelete={(selectedUser) => setDeletingUser(selectedUser)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!error && pagination.lastPage > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          lastPage={pagination.lastPage}
          onPageChange={setPage}
        />
      )}

      {selectedUser && (
        <UserDetailsDrawer
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}

      {editingUser && (
        <UserEditModal
          user={editingUser}
          onClose={() => {
            if (!isUpdating) {
              setEditingUser(null);
              setUpdateError("");
            }
          }}
          onSubmit={handleUpdateUser}
          isSubmitting={isUpdating}
          error={updateError}
        />
      )}

      {/* Delete User Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingUser}
        onClose={() => {
          if (!isDeleting) {
            setDeletingUser(null);
          }
        }}
        onConfirm={handleDeleteUser}
        title="Delete User"
        message={
          deletingUser
            ? `Are you sure you want to delete "${deletingUser.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete User"
        cancelText="Cancel"
        loading={isDeleting}
      />
    </div>
  );
}

export default UsersPage;
