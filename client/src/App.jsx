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
          <div className="kp-dark-grid flex min-h-screen flex-col">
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
            <footer className="kp-footer border-t">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs sm:flex-row sm:px-8">
                <span className="kp-display text-lg uppercase tracking-wider text-[var(--kp-heading-yellow)]">
                  KeyPair
                </span>
                <span>PG, Co-Living &amp; Flatmate Finder · Phones masked until accepted</span>
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
