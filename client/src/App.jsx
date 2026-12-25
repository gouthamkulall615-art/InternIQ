import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, FileSearch, FileSignature, BrainCircuit, FilePlus2, Sun, Moon, Menu, X, LogOut, ChevronDown, FileDown } from 'lucide-react';
import InstallPrompt from './components/InstallPrompt';
import UpdatePrompt from './components/UpdatePrompt';
import Dashboard from './pages/Dashboard';
import ResumeAnalyzer from './modules/resume-analyzer/ResumeAnalyzer';
import SkillGapAnalyzer from './modules/skill-gap-analyzer/SkillGapAnalyzer';
import CoverLetterGenerator from './modules/cover-letter/CoverLetterGenerator';
import AiResumeBuilder from './pages/AiResumeBuilder';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import AsciiBackground from './components/AsciiBackground';
import { warmUpBackend } from './utils/backendWarmup';
import { useTheme } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';

function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => document.body.classList.remove('overflow-hidden');
  }, [mobileMenuOpen]);

  // Derive display values from active user
  const activeUser = user;
  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const displayAvatar = user?.avatar || null;

  useEffect(() => {
    setAvatarFailed(false);
  }, [displayAvatar]);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', href: '/resume-analyzer', icon: FileSearch },
    { name: 'Resume Builder', href: '/resume-builder', icon: FilePlus2 },
    { name: 'Skill Gap', href: '/skill-gap', icon: BrainCircuit },
    { name: 'Cover Letters', href: '/cover-letter', icon: FileSignature },
  ];
  const navTokens = theme === 'dark'
    ? {
        fontFamily: "'Geist', system-ui, sans-serif",
        '--bg': '#050505', '--surface': '#101010', '--surface-muted': '#181818', '--border': '#232323',
        '--text': '#F5F5F2', '--text-muted': '#9A9A96', '--primary': '#0A66C2', '--primary-hover': '#004182',
        '--primary-soft': 'rgba(10, 102, 194, 0.14)', '--on-primary': '#FFFFFF',
      }
    : {
        fontFamily: "'Geist', system-ui, sans-serif",
        '--bg': '#F5F5F2', '--surface': '#FFFFFF', '--surface-muted': '#EEEEEA', '--border': '#DDDDD8',
        '--text': '#050505', '--text-muted': '#5F5F5B', '--primary': '#0A66C2', '--primary-hover': '#004182',
        '--primary-soft': 'rgba(10, 102, 194, 0.10)', '--on-primary': '#FFFFFF',
      };

  // Don't show app navbar on landing page (root / or /landing) or auth pages
  if (
    ['/', '/landing', '/login', '/register'].includes(location.pathname) ||
    location.pathname.startsWith('/auth/')
  ) {
    return null;
  }

  return (
    <header style={navTokens} className="app-navbar sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left side: hamburger + logo */}
          <div className="flex items-center gap-2">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden rounded-full p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Logo */}
            <Link
              to="/dashboard"
              className="flex-shrink-0 group flex items-center gap-1 rounded-full px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <h1 className="text-xl font-bold text-[var(--text)] tracking-tight">
                Intern<span className="text-[var(--primary)]">IQ</span>
              </h1>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${isActive ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]' : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'}`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Download Resume Template (Outline Style) */}
            <a
              href="/ats-resume-template.pdf"
              download
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <FileDown className="h-4 w-4" />
              Template
            </a>

            {/* Install App (PWA) */}
            <InstallPrompt />

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-full p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* User menu (desktop) */}
            {isAuthenticated && activeUser ? (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <div className="w-7 h-7 rounded-full bg-[var(--primary)] flex items-center justify-center text-[var(--on-primary)] text-xs font-semibold flex-shrink-0">
                    {displayAvatar && !avatarFailed ? (
                      <img src={displayAvatar} alt="" onError={() => setAvatarFailed(true)} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      displayName?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="max-w-[120px] truncate">{displayName}</span>
                  <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 z-50 mt-2 w-52 rounded border border-[var(--border)] bg-[var(--surface)] py-1.5">
                      <div className="px-4 py-2 border-b border-[var(--border)]">
                        <p className="text-sm font-semibold text-[var(--text)] truncate">{displayName}</p>
                        <p className="text-xs text-[var(--text-muted)] truncate">{displayEmail}</p>
                      </div>
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-full px-3.5 py-1.5 text-sm font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-sm font-semibold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile drawer — glassmorphism slide-in from left */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-200 motion-reduce:transition-none ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
      >
        {/* Backdrop overlay */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Drawer panel */}
        <div
          style={navTokens}
          className="absolute top-0 left-0 h-full w-4/5 max-w-sm border-r border-[var(--border)] bg-[var(--surface)] flex flex-col"
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between px-5 h-16 border-b border-[var(--border)]">
            <h2 className="text-lg font-bold text-[var(--text)] tracking-tight">
              Intern<span className="text-[var(--primary)]">IQ</span>
            </h2>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-full p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav items */}
          <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-[44px] items-center gap-3 rounded-full px-3 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]' : 'text-[var(--text)] hover:bg-[var(--surface-muted)]'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User section (bottom) */}
          <div className="px-4 py-4 border-t border-[var(--border)]">
            {isAuthenticated && activeUser ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-3 py-2">
                  <div className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center text-[var(--on-primary)] text-sm font-semibold flex-shrink-0">
                    {displayAvatar && !avatarFailed ? (
                      <img src={displayAvatar} alt="" onError={() => setAvatarFailed(true)} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      displayName?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--text)] truncate">{displayName}</p>
                    <p className="text-xs text-[var(--text-muted)] truncate">{displayEmail}</p>
                  </div>
                </div>
                <a
                  href="/ats-resume-template.pdf"
                  download
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <FileDown className="h-4 w-4" />
                  Download Resume Template
                </a>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-full px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-5 w-5" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <a
                  href="/ats-resume-template.pdf"
                  download
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <FileDown className="h-4 w-4" />
                  Download Resume Template
                </a>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block min-h-[44px] w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-center text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block min-h-[44px] w-full rounded-full bg-[var(--primary)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function App() {
  const location = useLocation();
  const { user, token } = useAuth();
  const showAsciiBackground = ['/login', '/register'].includes(location.pathname);

  useEffect(() => {
    warmUpBackend();
  }, []);

  return (
    <div className="app-shell relative min-h-screen w-full max-w-full overflow-x-clip bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      {showAsciiBackground && <AsciiBackground isFixed={true} />}
      <Navbar />
      <UpdatePrompt />
      <div className="app-content relative z-10 w-full max-w-full overflow-x-clip">
        <Routes>
          {/* Landing page at root / and explicit /landing */}
          <Route path="/" element={<Landing />} />
          <Route path="/landing" element={<Landing />} />

          {/* Public auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Direct dashboard route */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

          {/* Protected routes */}
          <Route path="/resume-analyzer" element={<ProtectedRoute><ResumeAnalyzer /></ProtectedRoute>} />
          <Route path="/resume-builder" element={<ProtectedRoute><AiResumeBuilder authHeaders={{ Authorization: `Bearer ${token}` }} userId={user?.id || user?._id || 'me'} /></ProtectedRoute>} />
          <Route path="/skill-gap" element={<ProtectedRoute><SkillGapAnalyzer /></ProtectedRoute>} />
          <Route path="/cover-letter" element={<ProtectedRoute><CoverLetterGenerator /></ProtectedRoute>} />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
