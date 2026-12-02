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

import { useLanguage } from "../../contexts/LanguageContext";
import userService from "../../services/userService";
import UserCard from "../../components/admin/UserCard";
import Pagination from "../../components/common/Pagination";
import UserDetailsDrawer from "../../components/admin/UserDetailsDrawer";
import UserEditModal from "../../components/admin/UserEditModal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import UserForm from "../../components/admin/UserForm";

function UsersPage() {
  const { isDari } = useLanguage();

  const text = {
    title: isDari ? "مدیریت کاربران" : "Users Management",
    description: isDari
      ? "مدیریت شاگردان، استادان و مدیران سیستم."
      : "Manage students, teachers and administrators.",
    addUser: isDari ? "افزودن کاربر جدید" : "Add New User",
    allUsers: isDari ? "همه کاربران" : "All Users",
    admins: isDari ? "مدیران" : "Admins",
    teachers: isDari ? "استادان" : "Teachers",
    students: isDari ? "شاگردان" : "Students",
    search: isDari
      ? "جستجو بر اساس نام یا ایمیل..."
      : "Search users by name or email...",
    clearSearch: isDari ? "پاک کردن جستجو" : "Clear search",
    usersFound: isDari ? "کاربر یافت شد" : "users found",
    loading: isDari ? "در حال بارگذاری کاربران..." : "Loading users...",
    updating: isDari ? "در حال به‌روزرسانی کاربران..." : "Updating users...",
    unableToLoad: isDari
      ? "بارگذاری کاربران ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Unable to load users. Please try again.",
    tryAgain: isDari ? "تلاش دوباره" : "Try again",
    noUsers: isDari ? "هیچ کاربری یافت نشد" : "No users found",
    noUsersDescription: isDari
      ? "لطفاً عبارت جستجو یا فیلتر نقش را تغییر دهید."
      : "Try changing your search or role filter.",
    deleteUser: isDari ? "حذف کاربر" : "Delete User",
    deleteConfirmation: isDari
      ? (name) =>
          `آیا مطمئن هستید که می‌خواهید کاربر «${name}» را حذف کنید؟ این عمل قابل بازگشت نیست.`
      : (name) =>
          `Are you sure you want to delete "${name}"? This action cannot be undone.`,
    cancel: isDari ? "لغو" : "Cancel",
    failedToCreate: isDari
      ? "ایجاد کاربر ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Failed to create user. Please try again.",
    failedToUpdate: isDari
      ? "به‌روزرسانی کاربر ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Failed to update user. Please try again.",
    failedToDelete: isDari
      ? "حذف کاربر ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Failed to delete user. Please try again.",
  };

  const roles = [
    {
      label: text.allUsers,
      value: "",
      icon: Users,
      activeClass: "bg-indigo-600 text-white shadow-md shadow-indigo-200",
      inactiveClass:
        "border-indigo-100 bg-indigo-50/70 text-indigo-600 hover:bg-indigo-100",
    },
    {
      label: text.admins,
      value: "admin",
      icon: ShieldCheck,
      activeClass: "bg-violet-600 text-white shadow-md shadow-violet-200",
      inactiveClass:
        "border-violet-100 bg-violet-50/70 text-violet-700 hover:bg-violet-100",
    },
    {
      label: text.teachers,
      value: "teacher",
      icon: GraduationCap,
      activeClass: "bg-sky-600 text-white shadow-md shadow-sky-200",
      inactiveClass: "border-sky-100 bg-sky-50/70 text-sky-700 hover:bg-sky-100",
    },
    {
      label: text.students,
      value: "student",
      icon: UserRound,
      activeClass: "bg-emerald-600 text-white shadow-md shadow-emerald-200",
      inactiveClass:
        "border-emerald-100 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100",
    },
  ];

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
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createErrors, setCreateErrors] = useState({});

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
          err.response?.data?.message || text.unableToLoad,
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

  const handleCreateUser = async (userData) => {
    setIsCreating(true);
    setCreateError("");
    setCreateErrors({});

    try {
      await userService.createUser(userData);

      setIsAddUserOpen(false);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        setCreateErrors(responseData.errors);
      }

      setCreateError(
        responseData?.message || text.failedToCreate,
      );
    } finally {
      setIsCreating(false);
    }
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

      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      const response = error.response?.data;

      const validationErrors = response?.errors
        ? Object.values(response.errors).flat().join(" ")
        : "";

      setUpdateError(
        validationErrors ||
          response?.message ||
          text.failedToUpdate,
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
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      const response = error.response?.data;

      setError(response?.message || text.failedToDelete);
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
            {text.title}
          </h1>

          <p className="mt-1 text-[10px] text-slate-500 sm:text-[11px]">
            {text.description}
          </p>
        </div>

        {/* Add User - Keep Current Style */}
        <button
          type="button"
          onClick={() => {
            setCreateError("");
            setCreateErrors({});
            setIsAddUserOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-200 transition hover:shadow-lg"
        >
          <Users size={15} />
          {text.addUser}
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
            placeholder={text.search}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 placeholder:text-[10px]"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label={text.clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
          {pagination.total} {text.usersFound}
        </span>
      </div>

      {/* Initial Loading */}
      {loading && users.length === 0 && !error && (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-14">
          <RefreshCw size={18} className="animate-spin text-indigo-600" />

          <span className="ml-2 text-[11px] text-slate-500">
            {text.loading}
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
            {text.tryAgain}
          </button>
        </div>
      )}

      {/* Loading Indicator - Existing Users */}
      {loading && users.length > 0 && (
        <div className="flex items-center justify-center gap-2 text-[10px] text-indigo-600">
          <RefreshCw size={12} className="animate-spin" />
          {text.updating}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && users.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <Users size={30} className="mx-auto text-slate-300" />

          <h3 className="mt-3 text-xs font-semibold text-slate-700">
            {text.noUsers}
          </h3>

          <p className="mt-1 text-[11px] text-slate-500">
            {text.noUsersDescription}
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
        title={text.deleteUser}
        message={
          deletingUser
            ? text.deleteConfirmation(deletingUser.name)
            : ""
        }
        confirmText={text.deleteUser}
        cancelText={text.cancel}
        loading={isDeleting}
      />

      <UserForm
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSubmit={handleCreateUser}
        isSubmitting={isCreating}
        errors={createErrors}
        error={createError}
      />
    </div>
  );
}

export default UsersPage;