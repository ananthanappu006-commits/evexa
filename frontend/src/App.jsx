import React from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Login from './pages/Login';
import Register from './pages/Register';
import ParticipantDashboard from './pages/ParticipantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RegisterEvent from './pages/RegisterEvent';
import PaymentPage from './pages/PaymentPage';
import AttendanceScanner from './pages/AttendanceScanner';

const Navigation = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 w-full bg-surface/60 backdrop-blur-xl border-b border-primary/10 shadow-[0_0_30px_rgba(125,211,252,0.05)] z-50 transition-all duration-300 ease-out flex justify-between items-center px-8 py-4">
      <div className="flex items-center gap-8">
        <Link to="/" className="text-xl font-semibold tracking-tight text-primary font-headline flex items-center gap-2 cursor-pointer active:scale-95 transition-transform duration-200">
          <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>ac_unit</span>
          <span>Evexa</span>
        </Link>
        <div className="hidden md:flex gap-6 items-center">
          <Link 
            to="/explore" 
            className={`font-body text-sm font-medium transition-all ${
              isActive('/explore') ? 'text-primary border-b-2 border-primary pb-1' : 'text-on-surface-variant hover:text-primary hover:bg-primary/10 px-3 py-1 rounded-md'
            }`}
          >
            Explorer
          </Link>
          {user && (
            <Link 
              to={user.role === 'admin' ? '/admin-dashboard' : '/dashboard'} 
              className={`font-body text-sm font-medium transition-all ${
                isActive('/dashboard') || isActive('/admin-dashboard') ? 'text-primary border-b-2 border-primary pb-1' : 'text-on-surface-variant hover:text-primary hover:bg-primary/10 px-3 py-1 rounded-md'
              }`}
            >
              Dashboard
            </Link>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-xs text-on-surface-variant hidden sm:inline">
              Logged in as <strong className="text-on-surface">{user.email}</strong> ({user.role})
            </span>
            <button 
              onClick={handleLogout}
              className="text-on-surface-variant hover:text-error transition-colors font-body text-sm px-4 py-2 hover:bg-error/10 rounded-full cursor-pointer"
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link 
              to="/login" 
              className="text-on-surface-variant hover:text-on-surface transition-colors font-body text-sm px-4 py-2 hover:bg-primary/10 rounded-full"
            >
              Login
            </Link>
            <Link 
              to="/register" 
              className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors rounded-full px-6 py-2 font-body text-sm font-medium"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

const ProtectedAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading || !user || user.role !== 'admin') return null;
  return children;
};

const ProtectedParticipantRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    } else if (!loading && user && user.role === 'admin') {
      navigate('/admin-dashboard');
    }
  }, [user, loading, navigate]);

  if (loading || !user || user.role === 'admin') return null;
  return children;
};

const AppContent = () => {
  return (
    <div className="min-h-screen flex flex-col pt-20">
      <Navigation />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register/:eventId" element={<RegisterEvent />} />
          <Route path="/payment/:registrationId" element={<PaymentPage />} />
          
          <Route path="/dashboard" element={
            <ProtectedParticipantRoute>
              <ParticipantDashboard />
            </ProtectedParticipantRoute>
          } />
          
          <Route path="/admin-dashboard" element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          } />

          <Route path="/admin/scanner" element={
            <ProtectedAdminRoute>
              <AttendanceScanner />
            </ProtectedAdminRoute>
          } />
        </Routes>
      </main>
      
      {/* Global Footer */}
      <footer className="w-full py-8 mt-auto bg-surface-container-lowest border-t border-primary/5 flex flex-col md:flex-row justify-between items-center px-12 max-w-7xl mx-auto">
        <div className="font-headline font-bold text-on-surface mb-4 md:mb-0">
          Evexa
        </div>
        <div className="flex gap-6 mb-4 md:mb-0">
          <a className="font-body text-xs text-on-surface-variant hover:text-tertiary transition-colors opacity-80 hover:opacity-100" href="#">Privacy Policy</a>
          <a className="font-body text-xs text-on-surface-variant hover:text-tertiary transition-colors opacity-80 hover:opacity-100" href="#">Terms of Service</a>
          <a className="font-body text-xs text-on-surface-variant hover:text-tertiary transition-colors opacity-80 hover:opacity-100" href="#">Contact Us</a>
        </div>
        <div className="font-body text-xs text-on-surface-variant">
          © 2026 Student Branch. Built with Evexa.
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
