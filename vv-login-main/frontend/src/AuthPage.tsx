import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { departments, semesters } from "../../shared/departments";
import type { LoginBody, SignupBody } from "../../shared/types";
import { postJson } from "./api";

type AuthTab = "login" | "signup";

function getPasswordStrength(password: string): { score: number; label: string } {
  const checks = [
    password.length >= 6,
    password.length >= 10,
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = password ? Math.min(4, checks.filter(Boolean).length) : 0;
  const labels = [
    "Use at least 6 characters",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];
  return { score, label: labels[score] };
}

export function AuthPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [departmentId, setDepartmentId] = useState("");
  const [semester, setSemester] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [secondName, setSecondName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const selectedDepartment = departments.find(({ id }) => id === departmentId);
  const passwordStrength = getPasswordStrength(signupPassword);

  useEffect(() => {
    if (departmentId) {
      document.documentElement.dataset.department = departmentId;
    } else {
      delete document.documentElement.dataset.department;
    }
  }, [departmentId]);

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data: SignupBody = {
      name: `${firstName.trim()} ${secondName.trim()}`,
      email: signupEmail,
      dept: departmentId,
      semester,
      password: signupPassword,
    };

    try {
      const { ok, result } = await postJson("/api/signup", data);
      setMessage(result.message);
      setIsSuccess(ok);
      if (!ok) return;

      setFirstName("");
      setSecondName("");
      setSignupEmail("");
      setDepartmentId("");
      setSemester("");
      setSignupPassword("");
      setShowSignupPassword(false);
      window.setTimeout(() => {
        setActiveTab("login");
        setMessage("Account created. Please login.");
        setIsSuccess(true);
      }, 1500);
    } catch {
      setMessage("Cannot reach the server. Is it running?");
      setIsSuccess(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data: LoginBody = {
      name: loginName.trim(),
      email: loginEmail,
      password: loginPassword,
    };

    try {
      const { ok, result } = await postJson("/api/login", data);
      setMessage(result.message);
      setIsSuccess(ok);
      if (ok && result.user) {
        localStorage.setItem("vvUser", JSON.stringify(result.user));
        window.setTimeout(() => navigate("/dashboard"), 800);
      }
    } catch {
      setMessage("Cannot reach the server. Is it running?");
      setIsSuccess(false);
    }
  }

  function changeTab(tab: AuthTab) {
    setActiveTab(tab);
    setMessage("");
  }

  return (
    <div className="auth-page">
      <main className="auth-layout">
        <section className="campus-hero" aria-label="VVIT college campus">
          <img
            className="campus-photo"
            src="/vviet.jpeg"
            alt="VVIT college campus building"
          />
        </section>

        <section className="auth-panel" aria-label="Student account">
          <div className="card">
            <div className="tabs" role="tablist" aria-label="Account options">
              <button
                id="loginTab"
                className={`tab${activeTab === "login" ? " active" : ""}`}
                type="button"
                role="tab"
                aria-selected={activeTab === "login"}
                aria-controls="loginForm"
                onClick={() => changeTab("login")}
              >
                Login
              </button>
              <button
                id="signupTab"
                className={`tab${activeTab === "signup" ? " active" : ""}`}
                type="button"
                role="tab"
                aria-selected={activeTab === "signup"}
                aria-controls="signupForm"
                onClick={() => changeTab("signup")}
              >
                Sign Up
              </button>
            </div>

            <form
              id="loginForm"
              className={activeTab === "login" ? "" : "hidden"}
              role="tabpanel"
              aria-labelledby="loginTab"
              onSubmit={handleLogin}
            >
              <div className="field">
                <label htmlFor="loginName">Full Name</label>
                <input
                  id="loginName"
                  type="text"
                  placeholder="First and second name"
                  autoComplete="name"
                  value={loginName}
                  onChange={(event) => setLoginName(event.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="loginEmail">Email</label>
                <input
                  id="loginEmail"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="loginPassword">Password</label>
                <div className="password-control">
                  <input
                    id="loginPassword"
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="Your password"
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(event) => setLoginPassword(event.target.value)}
                    required
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    aria-label={showLoginPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowLoginPassword((visible) => !visible)}
                  >
                    {showLoginPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn">
                Login
              </button>
            </form>

            <form
              id="signupForm"
              className={activeTab === "signup" ? "" : "hidden"}
              role="tabpanel"
              aria-labelledby="signupTab"
              onSubmit={handleSignup}
            >
              <div className="signup-fields">
                <div className="field">
                  <label htmlFor="signupFirstName">First Name</label>
                  <input
                    id="signupFirstName"
                    type="text"
                    placeholder="First name"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="signupSecondName">Second Name</label>
                  <input
                    id="signupSecondName"
                    type="text"
                    placeholder="Second name"
                    autoComplete="family-name"
                    value={secondName}
                    onChange={(event) => setSecondName(event.target.value)}
                    required
                  />
                </div>

                <div className="field full-width">
                  <label htmlFor="signupEmail">Email</label>
                  <input
                    id="signupEmail"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={signupEmail}
                    onChange={(event) => setSignupEmail(event.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="signupDept">Department</label>
                  <select
                    id="signupDept"
                    value={departmentId}
                    onChange={(event) => setDepartmentId(event.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select department
                    </option>
                    {departments.map(({ id }) => (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="signupSemester">Semester</label>
                  <select
                    id="signupSemester"
                    value={semester}
                    onChange={(event) => setSemester(event.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select semester
                    </option>
                    {semesters.map((value) => (
                      <option key={value} value={value}>
                        {value} Semester
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  className={`department-preview full-width${selectedDepartment ? "" : " is-placeholder"}`}
                  aria-live="polite"
                >
                  <span className="department-icon" aria-hidden="true">
                    {selectedDepartment?.icon ?? "✦"}
                  </span>
                  <span>
                    {selectedDepartment
                      ? `${selectedDepartment.id} · ${selectedDepartment.name}`
                      : "Choose your department"}
                  </span>
                </div>

                <div className="field full-width">
                  <label htmlFor="signupPassword">Password</label>
                  <div className="password-control">
                    <input
                      id="signupPassword"
                      type={showSignupPassword ? "text" : "password"}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      minLength={6}
                      aria-describedby="passwordStrengthText"
                      value={signupPassword}
                      onChange={(event) => setSignupPassword(event.target.value)}
                      required
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      aria-label={showSignupPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowSignupPassword((visible) => !visible)}
                    >
                      {showSignupPassword ? "🙈" : "👁️"}
                    </button>
                  </div>
                  <div
                    className="password-strength"
                    data-strength={passwordStrength.score}
                    role="progressbar"
                    aria-label="Password strength"
                    aria-valuemin={0}
                    aria-valuemax={4}
                    aria-valuenow={passwordStrength.score}
                    aria-valuetext={passwordStrength.label}
                  >
                    <div className="strength-track">
                      <span className="strength-fill" />
                    </div>
                    <span id="passwordStrengthText">{passwordStrength.label}</span>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn">
                Create Account
              </button>
            </form>

            <p id="message" className={isSuccess ? "success" : "error"} aria-live="polite">
              {message}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
