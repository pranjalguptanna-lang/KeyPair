import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar from './components/Navbar.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import CreatePostPage from './pages/CreatePostPage.jsx';
import ConnectionsPage from './pages/ConnectionsPage.jsx';
import AdminModerationPage from './pages/AdminModerationPage.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="kp-page flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<ExplorePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/create" element={<CreatePostPage />} />
                <Route path="/connections" element={<ConnectionsPage />} />
                <Route path="/admin" element={<AdminModerationPage />} />
                <Route path="/admin/login" element={<AdminModerationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <footer className="border-t border-[var(--kp-border)] bg-[var(--kp-bg-soft)]">
              <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-7 text-xs text-[var(--kp-ink-muted)] sm:flex-row sm:px-8">
                <span className="text-base font-extrabold tracking-tight text-[var(--kp-ink)]">
                  Key<span className="text-[var(--kp-accent)]">Pair</span>
                </span>
                <span>
                  Verified PGs, co-living rooms &amp; flatmates · Phones masked until accepted
                </span>
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
