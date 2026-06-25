import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { user, signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setError('');
    setLoading(true);
    try {
      const newUser = await signup(email.trim(), password);
      if (newUser.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      let msg = err.message || 'Registration failed. Please try again.';
      if (err.code === 'auth/email-already-in-use' || err.message?.includes('email-already-in-use')) {
        msg = 'This email address is already in use by another account.';
      } else if (err.code === 'auth/invalid-email' || err.message?.includes('invalid-email')) {
        msg = 'Invalid email address format.';
      } else if (err.code === 'auth/weak-password' || err.message?.includes('weak-password')) {
        msg = 'The password is too weak. Please use a stronger password.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const loggedUser = await loginWithGoogle();
      if (loggedUser) {
        if (loggedUser.role === 'admin') {
          navigate('/admin-dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.message || 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex-grow flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      {/* Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-tertiary/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>

      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-on-surface tracking-tight mb-4">
            Join Evexa
          </h1>
          <p className="text-on-surface-variant font-body text-base max-w-sm mx-auto">
            Create an account to register for events, download tickets, and track attendance.
          </p>
        </div>

        <div className="glass-elevated rounded-2xl p-8 sm:p-10 w-full relative">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-error-container/40 border border-error/20 text-error text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-1">
              <label className="text-xs font-medium text-on-surface-variant ml-1" htmlFor="email">Email Address</label>
              <input
                className="w-full glass-input rounded-xl px-4 py-3.5 text-sm focus:ring-0 focus:outline-none"
                id="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                type="email"
                disabled={loading}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-on-surface-variant ml-1" htmlFor="password">Password</label>
              <input
                className="w-full glass-input rounded-xl px-4 py-3.5 text-sm focus:ring-0 focus:outline-none"
                id="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                type="password"
                disabled={loading}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-on-surface-variant ml-1" htmlFor="confirmPassword">Confirm Password</label>
              <input
                className="w-full glass-input rounded-xl px-4 py-3.5 text-sm focus:ring-0 focus:outline-none"
                id="confirmPassword"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                type="password"
                disabled={loading}
              />
            </div>

            <button
              className="w-full glass-button-primary rounded-xl py-3.5 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2"
              type="submit"
              disabled={loading || !email || !password || !confirmPassword}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-primary"></div>
                  Creating account...
                </>
              ) : (
                <>
                  Register
                  <span className="material-symbols-outlined text-sm">person_add</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-primary/10"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface px-2 text-on-surface-variant">Or continue with</span>
            </div>
          </div>

          {/* Google Login Button */}
          <button
            onClick={handleGoogleSignIn}
            type="button"
            className="w-full glass-button-secondary rounded-xl py-3.5 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2 border border-primary/20 hover:bg-primary/5 text-on-surface"
            disabled={loading}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Sign up with Google
          </button>

          {/* Login Link */}
          <div className="text-center text-xs text-on-surface-variant mt-6">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-primary font-medium hover:underline focus:outline-none cursor-pointer"
            >
              Login here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
