import React, { useState, useEffect } from 'react';
import { login as loginApi } from '../services/api';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [uidErr, setUidErr] = useState('');
  const [pwdErr, setPwdErr] = useState('');
  const [strengthPct, setStrengthPct] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  function validateUserId(value) {
    if (!value) return { ok: false, msg: 'User ID is required.' };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    const userRegex = /^[A-Za-z0-9_-]{4,20}$/;
    if (emailRegex.test(value)) return { ok: true };
    if (userRegex.test(value)) return { ok: true };
    return { ok: false, msg: 'Enter a valid email or 4–20 character username (letters, numbers, _ or -).' };
  }

  function passwordStrength(value) {
    let score = 0;
    if (!value) return { score: 0, percent: 0 };
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    // score 0-5
    return { score, percent: Math.min(100, score * 20) };
  }

  useEffect(() => {
    const res = validateUserId(identifier.trim());
    setUidErr(res.ok ? '' : res.msg);
  }, [identifier]);

  useEffect(() => {
    const res = passwordStrength(password);
    setStrengthPct(res.percent);
    if (password.length === 0) setPwdErr('');
    else if (res.score >= 4) setPwdErr('');
    else setPwdErr('Password must be at least 8 chars and include upper, lower, number and special char.');
  }, [password]);

  const canSubmit = () => {
    return validateUserId(identifier.trim()).ok && passwordStrength(password).score >= 4 && !isSubmitting;
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setUidErr('');
    setPwdErr('');
    const u = validateUserId(identifier.trim());
    const p = passwordStrength(password);
    if (!u.ok) {
      setUidErr(u.msg);
      return;
    }
    if (p.score < 4) {
      setPwdErr('Weak password');
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await loginApi(identifier.trim(), password);
      // store token (localStorage as example)
      localStorage.setItem('tt_token', data.token);
      alert('Login successful (demo). Token stored in localStorage.');
    } catch (err) {
      // backend may return message or errors array
      if (err?.message) alert(err.message);
      else if (err?.errors) alert(err.errors.map(x => x.msg).join('\n'));
      else alert('Login failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-card" role="main">
      <div className="brand">
        <div className="logo" aria-hidden="true">
          {/* svg same as original */}
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect width="48" height="48" rx="24" fill="url(#g)" />
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7c3aed" />
                <stop offset="1" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
            <g transform="translate(6,8)" fill="#fff">
              <path d="M6 0h4v20h-4zM20 0h4v20h-4zM6 0c2.2 0 4 1.8 4 4v4h-4V0zM20 0c2.2 0 4 1.8 4 4v4h-4V0z" opacity="0.95" />
              <rect x="6" y="10" width="18" height="3" rx="1" />
            </g>
          </svg>
        </div>
        <div>
          <div className="company-name">TECH THANOS</div>
          <div className="company-sub">Secure access portal</div>
        </div>
      </div>

      <h1>Sign in to your account</h1>

      <form id="loginForm" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="userid">User ID</label>
          <div className="input-wrap">
            <span className="icon-left" aria-hidden="true">
              {/* user svg */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5zM3 20c0-3 4-5 9-5s9 2 9 5v1H3v-1z" fill="currentColor" opacity="0.9" /></svg>
            </span>
            <input
              id="userid"
              name="userid"
              type="text"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              placeholder="Email or username"
              required
            />
            <span className="icon-right" id="useridIcon" aria-hidden="true" title="validation status">
              {/* show simple check/x */}
              {uidErr ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              ) : (
                identifier ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#10b981" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" /></svg>
                )
              )}
            </span>
          </div>
          <div id="useridHelp" className="hint">Use a company email or 4–20 character username (letters, numbers, _ or -).</div>
          {uidErr && <div id="useridErr" className="error" role="alert">{uidErr}</div>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <span className="icon-left" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 10v-2a6 6 0 0112 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /><rect x="3" y="10" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.2" /></svg>
            </span>
            <input
              id="password"
              name="password"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <span className="icon-right" id="pwdToggle" title="Show/hide" onClick={() => setShowPwd(s => !s)}>
              {showPwd ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.94 10.94 0 0112 20c-6 0-10-8-10-8a18.72 18.72 0 015.06-6.06M3 3l18 18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.2" /></svg>
              )}
            </span>
          </div>
          <div id="pwdHelp" className="hint">Minimum 8 characters, with uppercase, lowercase, number and special character.</div>
          <div style={{ height: 8 }} />
          <div className="strength" aria-hidden="true"><i id="strengthBar" style={{ width: `${strengthPct}%` }} /></div>
          {pwdErr && <div id="pwdErr" className="error" role="alert">{pwdErr}</div>}
        </div>

        <div className="row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" id="remember" /> <label htmlFor="remember" style={{ fontSize: 13, color: 'var(--muted)' }}>Remember me</label>
          </div>
          <a href="#" className="forgot" id="forgotBtn" onClick={(e) => { e.preventDefault(); alert('To reset your password, contact your admin or use the company password reset flow.'); }}>Forgot password?</a>
        </div>

        <button type="submit" className="primary" id="loginBtn" disabled={!canSubmit()}>
          {isSubmitting ? 'Signing in...' : 'Log IN'}
        </button>

        <div className="meta">By continuing you agree to TECH THANOS Terms.</div>
      </form>
    </main>
  );
}
