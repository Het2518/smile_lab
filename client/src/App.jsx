import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { PageSkeleton } from './components/Skeleton.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { BootstrapProvider } from './context/BootstrapContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { ActivitiesPage } from './pages/public/ActivitiesPage.jsx';
import { ContactPage } from './pages/public/ContactPage.jsx';
import { HomePage } from './pages/public/HomePage.jsx';
import { NewsEventsPage } from './pages/public/NewsEventsPage.jsx';
import { OpeningsPage } from './pages/public/OpeningsPage.jsx';
import { PeoplePage } from './pages/public/PeoplePage.jsx';
import { PersonProfilePage } from './pages/public/PersonProfilePage.jsx';
import { PublicationsPage } from './pages/public/PublicationsPage.jsx';
import { ResearchUnifiedPage } from './pages/public/ResearchUnifiedPage.jsx';

// Lazy-loaded Admin CMS bundle (only loaded when accessing /admin)
const AdminLayout = lazy(() =>
  import('./layouts/AdminLayout.jsx').then((m) => ({ default: m.AdminLayout })),
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage.jsx').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage.jsx').then((m) => ({ default: m.AdminOverviewPage })),
);
const AdminHomepagePage = lazy(() =>
  import('./pages/admin/AdminHomepagePage.jsx').then((m) => ({ default: m.AdminHomepagePage })),
);
const AdminPeoplePage = lazy(() =>
  import('./pages/admin/AdminPeoplePage.jsx').then((m) => ({ default: m.AdminPeoplePage })),
);
const AdminResearchPage = lazy(() =>
  import('./pages/admin/AdminResearchPage.jsx').then((m) => ({ default: m.AdminResearchPage })),
);
const AdminProjectsPage = lazy(() =>
  import('./pages/admin/AdminProjectsPage.jsx').then((m) => ({ default: m.AdminProjectsPage })),
);
const AdminPublicationsPage = lazy(() =>
  import('./pages/admin/AdminPublicationsPage.jsx').then((m) => ({
    default: m.AdminPublicationsPage,
  })),
);
const AdminNewsEventsPage = lazy(() =>
  import('./pages/admin/AdminNewsEventsPage.jsx').then((m) => ({
    default: m.AdminNewsEventsPage,
  })),
);
const AdminApplicationsPage = lazy(() =>
  import('./pages/admin/AdminApplicationsPage.jsx').then((m) => ({
    default: m.AdminApplicationsPage,
  })),
);
const AdminMediaPage = lazy(() =>
  import('./pages/admin/AdminMediaPage.jsx').then((m) => ({ default: m.AdminMediaPage })),
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminMessagesPage.jsx').then((m) => ({ default: m.AdminMessagesPage })),
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage.jsx').then((m) => ({ default: m.AdminSettingsPage })),
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage.jsx').then((m) => ({ default: m.AdminUsersPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 3 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: 1,
    },
  },
});

function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-extrabold text-[var(--smile-heading)] mb-3">404</h1>
      <p className="text-[var(--smile-soft)] mb-6">The requested page could not be found.</p>
      <Link
        to="/"
        className="inline-flex items-center px-5 py-2.5 bg-[var(--smile-green)] text-white font-semibold text-sm"
      >
        Return to SMILE Lab Home
      </Link>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <BootstrapProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public Routes (0ms eager navigation, zero skeleton shimmer) */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/people" element={<PeoplePage />} />
                    <Route path="/people/:slug" element={<PersonProfilePage />} />
                    <Route path="/research" element={<ResearchUnifiedPage />} />
                    <Route path="/publications" element={<PublicationsPage />} />
                    <Route path="/news" element={<NewsEventsPage />} />
                    <Route path="/activities" element={<ActivitiesPage />} />
                    <Route path="/openings" element={<OpeningsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/about" element={<Navigate to="/" replace />} />
                    <Route path="/projects" element={<Navigate to="/research" replace />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Admin CMS Routes (lazy-loaded) */}
                  <Route
                    path="/admin/login"
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <AdminLoginPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <AdminLayout />
                      </Suspense>
                    }
                  >
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="homepage" element={<AdminHomepagePage />} />
                    <Route path="people" element={<AdminPeoplePage />} />
                    <Route path="research" element={<AdminResearchPage />} />
                    <Route path="projects" element={<AdminProjectsPage />} />
                    <Route path="publications" element={<AdminPublicationsPage />} />
                    <Route path="news" element={<AdminNewsEventsPage />} />
                    <Route path="applications" element={<AdminApplicationsPage />} />
                    <Route path="media" element={<AdminMediaPage />} />
                    <Route path="messages" element={<AdminMessagesPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </BootstrapProvider>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
