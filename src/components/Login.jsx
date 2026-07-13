import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Loader, Sparkles } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
        });

        if (signUpError) throw signUpError;

        if (data?.user && data?.session) {
          if (onLoginSuccess) onLoginSuccess(data.user);
        } else {
          setMessage('Registration complete! Check your email inbox for confirmation.');
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (signInError) throw signInError;

        if (data?.user && onLoginSuccess) {
          onLoginSuccess(data.user);
        }
      }
    } catch (err) {
      setError(err.message || 'An unexpected authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(-45deg, #0d0d15, #1e1e38, #14142e, #0d0d15)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite',
    }}>
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes floatOrb1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, -40px) scale(1.1); }
        }
        @keyframes floatOrb2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-50px, 50px) scale(1.15); }
        }
        @keyframes cardEntrance {
          from { opacity: 0; transform: translateY(30px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes iconPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(0, 180, 216, 0.3); }
          50% { box-shadow: 0 0 35px rgba(0, 180, 216, 0.6); }
        }
        @keyframes iconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .login-input-group input:focus {
          box-shadow: 0 0 0 3px rgba(0, 180, 216, 0.15) !important;
          border-color: var(--accent-primary) !important;
        }
        .login-submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 180, 216, 0.4) !important;
        }
        .login-submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .login-toggle-link:hover {
          opacity: 0.75;
        }
      `}</style>

      {/* Floating background orbs */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: '350px',
        height: '350px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0, 180, 216, 0.15) 0%, transparent 70%)',
        animation: 'floatOrb1 8s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '10%',
        right: '10%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(112, 0, 255, 0.15) 0%, transparent 70%)',
        animation: 'floatOrb2 10s ease-in-out infinite',
        pointerEvents: 'none',
      }} />

      <div className="glass-card" style={{
        maxWidth: '420px',
        width: '100%',
        padding: '2.5rem',
        borderRadius: '16px',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
        border: '1px solid var(--border-color)',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
        animation: 'cardEntrance 0.6s ease-out',
      }}>
        {/* Brand Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, #7000ff 100%)',
            color: '#fff',
            marginBottom: '1rem',
            animation: 'iconPulse 2.5s ease-in-out infinite, iconFloat 3s ease-in-out infinite',
          }}>
            <ShieldCheck size={28} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-heading)', color: '#fff', margin: '0 0 0.3rem 0' }}>
            ResumeFit AI
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            Built by <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>MITHUN R I</span>
          </p>
        </div>

        {/* Form panel */}
        <form onSubmit={handleAuth} style={{ textAlign: 'left' }}>
          <div className="form-group login-input-group" style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Mail size={14} style={{ color: 'var(--text-secondary)' }} /> Email Address
            </label>
            <input
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ paddingLeft: '1rem', transition: 'box-shadow 0.2s, border-color 0.2s' }}
            />
          </div>

          <div className="form-group login-input-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lock size={14} style={{ color: 'var(--text-secondary)' }} /> Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingRight: '2.5rem', paddingLeft: '1rem', transition: 'box-shadow 0.2s, border-color 0.2s' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="alert-box alert-danger" style={{ marginBottom: '1.25rem', fontSize: '0.85rem', padding: '0.75rem', animation: 'cardEntrance 0.3s ease-out' }}>
              <div>{error}</div>
            </div>
          )}

          {message && (
            <div className="alert-box" style={{ marginBottom: '1.25rem', fontSize: '0.85rem', padding: '0.75rem', backgroundColor: 'rgba(0, 180, 216, 0.1)', border: '1px solid var(--accent-primary)', color: '#fff', animation: 'cardEntrance 0.3s ease-out' }}>
              <div>{message}</div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary login-submit-btn"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              fontSize: '0.95rem',
              fontWeight: 600,
              background: 'linear-gradient(90deg, var(--accent-primary) 0%, #0096c7 100%)',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 15px rgba(0, 180, 216, 0.25)',
              transition: 'transform 0.15s, box-shadow 0.15s, opacity 0.2s'
            }}
          >
            {loading ? (
              <>
                <Loader className="loading-pulse" size={16} style={{ animation: 'spin 1s linear infinite' }} />
                Processing...
              </>
            ) : (
              <>
                {isSignUp ? 'Create Account' : 'Get Started'} <Sparkles size={16} />
              </>
            )}
          </button>
        </form>

        {/* Dynamic Mode Switch Toggle link */}
        <div style={{ marginTop: '1.5rem', fontSize: '0.9rem' }}>
          <button
            type="button"
            className="login-toggle-link"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setMessage('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent-primary)',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: 'inherit',
              transition: 'opacity 0.2s'
            }}
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Register Here"}
          </button>
        </div>

        {/* Fine-print footer information */}
        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            React &bull; Supabase Engine Live Authorization Layer
          </span>
        </div>
      </div>
    </div>
  );
}