import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { user, loginWithGoogle } = useAuth();

  const handleGetStarted = () => {
    if (user) {
      navigate('/explore');
    } else {
      navigate('/login');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const u = await loginWithGoogle();
      if (u) navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative overflow-hidden w-full min-h-[calc(100vh-80px)] flex flex-col justify-center items-center px-6 md:px-12 py-12 max-w-7xl mx-auto">
      {/* Ambient Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-tertiary/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row items-center gap-12 pt-12 w-full">
        <div className="flex-1 space-y-8 z-10 text-left">
          <h1 className="font-display font-bold text-5xl md:text-7xl tracking-tight text-on-surface leading-tight">
            Ethereal Events,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-tertiary">
              Simplified.
            </span>
          </h1>
          <p className="font-body text-lg text-on-surface-variant max-w-xl leading-relaxed">
            The next-generation platform for college and Evexa event management. Seamless registration, dynamic ticketing, and effortless payment collection, all wrapped in a premium, atmospheric experience.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button 
              onClick={handleGetStarted}
              className="glass-panel-elevated text-primary font-semibold px-8 py-4 rounded-xl hover:bg-primary/10 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              Get Started
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            {!user && (
              <button 
                onClick={handleGoogleLogin}
                className="glass-panel text-on-surface font-medium px-8 py-4 rounded-xl hover:bg-surface-container-high transition-all active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
              >
                <img 
                  alt="Google" 
                  className="w-5 h-5" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDianT3LdFpnwAIeeUKTgItq1RO7rFxNDOKLPptJ4UoPem0MRU7RIW5s89SU7abxPz8EiJl9gWetDrROCZa1QZT8v17aOLcRD4wBBXoDIE3_82QBsMNxlwKWS63GdlnJdk3O76faP7Sgl1ZWBZJkFqTAQXhgjEcEwm3x99NdqGp8Czkiu22f5RaJ2rmjARV3Lv2gb9xUwP3Qi68I3obC150COU90bTvcWM0qobJxvJP_-lwmX7tMIT2xhENbH6BfYXhLz2KJ8AEBQs" 
                />
                Continue with Google
              </button>
            )}
          </div>
        </div>
        <div className="flex-1 w-full relative">
          <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl relative aspect-[4/3]">
            <img 
              alt="Evexa Dashboard Hero" 
              className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-700" 
              src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60"></div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="space-y-12 w-full mt-24">
        <div className="text-center space-y-4">
          <h2 className="font-headline font-bold text-3xl text-on-surface tracking-tight">Platform Features</h2>
          <p className="font-body text-on-surface-variant max-w-2xl mx-auto">Everything you need to orchestrate flawless events, engineered with precision.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px] w-full">
          {/* Feature 1 */}
          <div className="glass-panel rounded-2xl p-8 flex flex-col justify-between group hover:border-primary/30 transition-all duration-300 col-span-1 md:col-span-2 relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all"></div>
            <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center border border-primary/20 mb-6 z-10">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
            </div>
            <div className="z-10">
              <h3 className="font-headline font-semibold text-xl text-on-surface mb-2">Dynamic Forms</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                Create custom registration flows with conditional logic. Collect exactly the data you need without cluttering the user experience.
              </p>
            </div>
          </div>
          {/* Feature 2 */}
          <div className="glass-panel rounded-2xl p-8 flex flex-col justify-between group hover:border-tertiary/30 transition-all duration-300 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-tertiary/5 rounded-full blur-2xl group-hover:bg-tertiary/10 transition-all"></div>
            <div className="bg-tertiary/10 w-12 h-12 rounded-xl flex items-center justify-center border border-tertiary/20 mb-6 z-10">
              <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
            </div>
            <div className="z-10">
              <h3 className="font-headline font-semibold text-xl text-on-surface mb-2">UPI Payments</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed font-light">
                Zero-friction payment collection with instant verification directly into branch accounts using dynamic QR code generation.
              </p>
            </div>
          </div>
          {/* Feature 3 */}
          <div className="glass-panel rounded-2xl p-8 flex flex-col justify-between group hover:border-primary/30 transition-all duration-300 relative overflow-hidden">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all"></div>
            <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center border border-primary/20 mb-6 z-10 mx-auto">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>qr_code_scanner</span>
            </div>
            <div className="z-10 text-center">
              <h3 className="font-headline font-semibold text-xl text-on-surface mb-2">QR Tickets & Attendance</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                Cryptographically secure entry passes with QR check-in scanning tools for event admins.
              </p>
            </div>
          </div>
          {/* Feature 4 */}
          <div className="glass-panel rounded-2xl p-8 flex flex-col justify-between group hover:border-tertiary/30 transition-all duration-300 col-span-1 md:col-span-2 relative overflow-hidden">
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-tertiary/5 rounded-full blur-3xl group-hover:bg-tertiary/10 transition-all"></div>
            <div className="bg-tertiary/10 w-12 h-12 rounded-xl flex items-center justify-center border border-tertiary/20 mb-6 z-10">
              <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            </div>
            <div className="z-10">
              <h3 className="font-headline font-semibold text-xl text-on-surface mb-2">Instant Certificates</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                Automatically generate and issue custom digital participation certificates as PDFs immediately after attendance confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
