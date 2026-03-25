import { useState } from "react";
import { useNavigate } from "react-router-dom";

// ✅ Uses env variable
const API = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/login`;
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required"); return; }
    setLoading(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Login failed"); return; }
      if (data.user?.role !== "admin") { setError("Access denied. Admins only."); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch {
      setError("Cannot connect to server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Georgia', serif",
      position: "relative", overflow: "hidden",
    }}>
      {/* Background pattern */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.04,
        backgroundImage: "repeating-linear-gradient(0deg, #f59e0b 0px, #f59e0b 1px, transparent 1px, transparent 60px), repeating-linear-gradient(90deg, #f59e0b 0px, #f59e0b 1px, transparent 1px, transparent 60px)",
      }} />

      {/* Glow */}
      <div style={{
        position: "absolute", width: "500px", height: "500px",
        background: "radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%)",
        top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }} />

      <div style={{
        position: "relative", width: "100%", maxWidth: "420px",
        margin: "0 20px",
      }}>
        {/* Card */}
        <div style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(245,158,11,0.2)",
          borderRadius: "20px",
          padding: "48px 40px",
          backdropFilter: "blur(20px)",
          boxShadow: "0 40px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}>
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              width: "56px", height: "56px", borderRadius: "16px",
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              fontSize: "24px", marginBottom: "16px",
              boxShadow: "0 8px 24px rgba(245,158,11,0.3)",
            }}>🔧</div>
            <h1 style={{
              margin: 0, fontSize: "22px", fontWeight: 700,
              color: "#f8fafc", letterSpacing: "0.02em",
            }}>AMTECH Admin</h1>
            <p style={{
              margin: "6px 0 0", fontSize: "13px",
              color: "rgba(148,163,184,0.8)", letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}>Sign in to continue</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
              color: "#fca5a5", padding: "12px 14px", borderRadius: "10px",
              fontSize: "13px", marginBottom: "20px", textAlign: "center",
            }}>{error}</div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin}>
            {/* Email */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{
                display: "block", fontSize: "11px", fontWeight: 600,
                color: "rgba(148,163,184,0.9)", marginBottom: "8px",
                textTransform: "uppercase", letterSpacing: "0.08em",
              }}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@amtech.com"
                autoComplete="email"
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.05)",
                  color: "#f8fafc", fontSize: "14px",
                  outline: "none", boxSizing: "border-box",
                  transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "rgba(245,158,11,0.5)"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: "28px" }}>
              <label style={{
                display: "block", fontSize: "11px", fontWeight: 600,
                color: "rgba(148,163,184,0.9)", marginBottom: "8px",
                textTransform: "uppercase", letterSpacing: "0.08em",
              }}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{
                    width: "100%", padding: "12px 44px 12px 14px", borderRadius: "10px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.05)",
                    color: "#f8fafc", fontSize: "14px",
                    outline: "none", boxSizing: "border-box",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={e => e.target.style.borderColor = "rgba(245,158,11,0.5)"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: "absolute", right: "12px", top: "50%",
                    transform: "translateY(-50%)", background: "none",
                    border: "none", cursor: "pointer", color: "rgba(148,163,184,0.6)",
                    fontSize: "16px", padding: "0",
                  }}
                >{showPass ? "🙈" : "👁️"}</button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "13px",
                background: loading
                  ? "rgba(245,158,11,0.5)"
                  : "linear-gradient(135deg, #f59e0b, #d97706)",
                color: "#0f172a", border: "none", borderRadius: "10px",
                fontSize: "14px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                letterSpacing: "0.04em", transition: "opacity 0.2s, transform 0.1s",
                boxShadow: loading ? "none" : "0 4px 20px rgba(245,158,11,0.35)",
              }}
              onMouseEnter={e => { if (!loading) e.target.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { e.target.style.transform = "translateY(0)"; }}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>
        </div>

        <p style={{
          textAlign: "center", marginTop: "20px",
          fontSize: "12px", color: "rgba(100,116,139,0.6)",
        }}>AMTECH Admin Panel · Restricted Access</p>
      </div>
    </div>
  );
}