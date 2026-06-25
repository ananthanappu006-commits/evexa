import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendOTP, verifyOTP } from '../firebase';

const Login = () => {
  const { user, loginWithEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  
  // Login method toggle: 'password' or 'otp'
  const [loginMethod, setLoginMethod] = useState('password');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // For OTP method: 1 = Enter Email, 2 = Enter OTP
  const [cooldown, setCooldown] = useState(0);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const timerRef = useRef(null);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, navigate]);

  useEffect(() => {
    if (cooldown > 0) {
      timerRef.current = setTimeout(() => {
        setCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [cooldown]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setError('');
    setLoading(true);
    try {
      const loggedUser = await loginWithEmail(email.trim(), password);
      if (loggedUser.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      let msg = err.message || 'Login failed. Please try again.';
      if (err.code === 'auth/wrong-password' || err.message?.includes('wrong-password') || err.message?.includes('auth/wrong-password')) {
        msg = 'Incorrect password. Please check your credentials and try again.';
      } else if (err.code === 'auth/user-not-found' || err.message?.includes('user-not-found') || err.message?.includes('auth/user-not-found')) {
        msg = 'No account found with this email. Please register.';
      } else if (err.code === 'auth/invalid-credential' || err.message?.includes('invalid-credential')) {
        msg = 'Invalid credentials. Please verify your email and password.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) return;

    setError('');
    setLoading(true);
    setSimulatedOtp('');
    try {
      const res = await sendOTP(email.trim());
      setStep(2);
      setCooldown(30);
      if (res.otp) {
        setSimulatedOtp(res.otp);
      }
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const loggedUser = await verifyOTP(email.trim(), otp.trim());
      if (loggedUser.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError('');
    setLoading(true);
    setSimulatedOtp('');
    try {
      const res = await sendOTP(email.trim());
      setCooldown(30);
      if (res.otp) {
        setSimulatedOtp(res.otp);
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.');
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
            Welcome to Evexa
          </h1>
          <p className="text-on-surface-variant font-body text-base max-w-sm mx-auto">
            {loginMethod === 'password'
              ? 'Sign in with your email and password to access your dashboard.'
              : step === 1 
                ? 'Enter your email address to receive a 6-digit verification code.'
                : 'Please enter the 6-digit OTP code sent to your email.'}
          </p>
        </div>

        <div className="glass-elevated rounded-2xl p-8 sm:p-10 w-full relative">
          
          {/* Method Tabs */}
          <div className="flex border-b border-primary/10 mb-6">
            <button
              type="button"
              onClick={() => { setLoginMethod('password'); setError(''); }}
              className={`flex-1 pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                loginMethod === 'password'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => { setLoginMethod('otp'); setError(''); }}
              className={`flex-1 pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                loginMethod === 'otp'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Email OTP
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-error-container/40 border border-error/20 text-error text-sm font-medium">
              {error}
            </div>
          )}

          {loginMethod === 'otp' && simulatedOtp && (
            <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-mono">
              <strong>[DEMO MODE]</strong> OTP Code is: <span className="font-bold text-base text-on-surface ml-1">{simulatedOtp}</span>
            </div>
          )}

          {loginMethod === 'password' ? (
            /* Email/Password Login Form */
            <form onSubmit={handlePasswordLogin} className="space-y-6">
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
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  type="password"
                  disabled={loading}
                />
              </div>

              <button
                className="w-full glass-button-primary rounded-xl py-3.5 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2"
                type="submit"
                disabled={loading || !email || !password}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-primary"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <span className="material-symbols-outlined text-sm">login</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* OTP Login Form */
            step === 1 ? (
              <form onSubmit={handleSendOTP} className="space-y-6">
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

                <button
                  className="w-full glass-button-primary rounded-xl py-3.5 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2"
                  type="submit"
                  disabled={loading || !email}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-primary"></div>
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP Code
                      <span className="material-symbols-outlined text-sm">send</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-6">
                <div className="space-y-1">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-xs font-medium text-on-surface-variant" htmlFor="otp">Enter Verification Code</label>
                    <button 
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setSimulatedOtp('');
                        setOtp('');
                      }}
                      className="text-xs text-primary hover:text-primary/80 transition-colors"
                    >
                      Change Email
                    </button>
                  </div>
                  <input
                    className="w-full glass-input rounded-xl px-4 py-3.5 text-sm tracking-[0.75em] text-center font-mono focus:ring-0 focus:outline-none"
                    id="otp"
                    maxLength={6}
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    type="text"
                    disabled={loading}
                  />
                </div>

                <button
                  className="w-full glass-button-primary rounded-xl py-3.5 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2"
                  type="submit"
                  disabled={loading || otp.length !== 6}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-primary"></div>
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify & Sign In
                      <span className="material-symbols-outlined text-sm">login</span>
                    </>
                  )}
                </button>

                <div className="text-center text-xs text-on-surface-variant pt-2">
                  Didn't receive the email?{' '}
                  {cooldown > 0 ? (
                    <span className="text-on-surface-variant/50">Resend in {cooldown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={loading}
                      className="text-primary font-medium hover:underline focus:outline-none cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </form>
            )
          )}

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
            Sign in with Google
          </button>

          {/* Registration Link */}
          <div className="text-center text-xs text-on-surface-variant mt-6">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="text-primary font-medium hover:underline focus:outline-none cursor-pointer"
            >
              Register here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
