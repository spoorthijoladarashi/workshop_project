import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { departments } from "../../shared/departments";
import type {
  DeleteAccountBody,
  PublicUser,
  UpdateProfileBody,
} from "../../shared/types";
import { postJson } from "./api";

function getSavedUser(): PublicUser | null {
  const saved = localStorage.getItem("vvUser");
  if (!saved) return null;

  try {
    return JSON.parse(saved) as PublicUser;
  } catch {
    localStorage.removeItem("vvUser");
    return null;
  }
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [initialUser] = useState(getSavedUser);

  useEffect(() => {
    if (!initialUser) navigate("/", { replace: true });
  }, [initialUser, navigate]);

  if (!initialUser) return null;
  return <AuthenticatedDashboard initialUser={initialUser} />;
}

function AuthenticatedDashboard({ initialUser }: { initialUser: PublicUser }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(initialUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editMessage, setEditMessage] = useState("");
  const [editMessageIsSuccess, setEditMessageIsSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dept, setDept] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const department = departments.find(
      ({ id }) => id === user.dept.trim().toUpperCase()
    );
    if (department) {
      document.documentElement.dataset.department = department.id;
    } else {
      delete document.documentElement.dataset.department;
    }
  }, [user.dept]);

  useEffect(() => {
    function closeMenuOnOutsideClick(event: MouseEvent) {
      if (
        event.target instanceof Node &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("click", closeMenuOnOutsideClick);
    return () => document.removeEventListener("click", closeMenuOnOutsideClick);
  }, []);

  const activeUser = user;

  const normalizedDept = activeUser.dept.trim().toUpperCase();
  const department = departments.find(({ id }) => id === normalizedDept);

  function openEditDialog() {
    setName(activeUser.name);
    setEmail(activeUser.email);
    setDept(activeUser.dept);
    setCurrentPassword("");
    setNewPassword("");
    setEditMessage("");
    setMenuOpen(false);
    editDialogRef.current?.showModal();
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data: UpdateProfileBody = {
      userId: activeUser.id,
      name,
      email,
      dept,
      currentPassword,
      newPassword: newPassword || undefined,
    };

    setIsSaving(true);
    try {
      const { ok, result } = await postJson("/api/update-profile", data);
      if (!ok || !result.user) {
        setEditMessage(result.message);
        setEditMessageIsSuccess(false);
        return;
      }

      setUser(result.user);
      localStorage.setItem("vvUser", JSON.stringify(result.user));
      setCurrentPassword("");
      setNewPassword("");
      setEditMessage(result.message);
      setEditMessageIsSuccess(true);
    } catch {
      setEditMessage("Cannot reach the server. Is it running?");
      setEditMessageIsSuccess(false);
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteAccount() {
    if (!window.confirm("Are you sure you want to permanently delete your account?")) {
      return;
    }

    const password = window.prompt("Enter your password to confirm account deletion:");
    if (!password) return;

    const data: DeleteAccountBody = { email: activeUser.email, password };
    try {
      const { ok, result } = await postJson("/api/delete-account", data);
      if (!ok) {
        window.alert(result.message);
        return;
      }

      localStorage.removeItem("vvUser");
      window.alert(result.message);
      navigate("/", { replace: true });
    } catch {
      window.alert("Cannot reach the server. Is it running?");
    }
  }

  function logout() {
    localStorage.removeItem("vvUser");
    navigate("/", { replace: true });
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <span className="brand">VV Login</span>
        <div className="dropdown" ref={dropdownRef}>
          <button
            id="menuToggle"
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="headerMenu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu <span aria-hidden="true">▾</span>
          </button>
          {menuOpen && (
            <div id="headerMenu" className="dropdown-menu">
              <button type="button" onClick={openEditDialog}>
                Edit profile
              </button>
              <button type="button" onClick={logout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="card">
        <h1>Dashboard</h1>
        <p className="welcome">
          Hello, <strong>{activeUser.name}</strong> 👋
        </p>
        <p>You are logged in as {activeUser.email}</p>
        <p className="dashboard-detail">
          Department:
          <span className="department-badge">
            <span className="department-icon" aria-hidden="true">
              {department?.icon ?? "🎓"}
            </span>
            <strong>{normalizedDept || "Not set"}</strong>
          </span>
        </p>
        {activeUser.semester && (
          <p className="dashboard-detail">
            Semester: <strong>{activeUser.semester}</strong>
          </p>
        )}
        <button
          type="button"
          className="btn btn-danger"
          onClick={deleteAccount}
        >
          Delete Account
        </button>
      </main>

      <dialog ref={editDialogRef} className="edit-dialog">
        <form onSubmit={saveProfile}>
          <h2>Edit profile</h2>

          <label htmlFor="editName">Full Name</label>
          <input
            id="editName"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label htmlFor="editEmail">Email</label>
          <input
            id="editEmail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="editDept">Dept</label>
          <input
            id="editDept"
            type="text"
            value={dept}
            onChange={(event) => setDept(event.target.value)}
            required
          />

          <label htmlFor="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />

          <label htmlFor="newPassword">New Password (optional)</label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={6}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <small className="field-hint">
            Leave blank to keep your current password.
          </small>

          <p
            id="editMessage"
            className={editMessageIsSuccess ? "success" : "error"}
            aria-live="polite"
          >
            {editMessage}
          </p>
          <button type="submit" className="btn" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => editDialogRef.current?.close()}
          >
            Cancel
          </button>
        </form>
      </dialog>
    </div>
  );
}
