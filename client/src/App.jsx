import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { PageSkeleton } from './components/Skeleton.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { BootstrapProvider } from './context/BootstrapContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { HomePage } from './pages/public/HomePage.jsx';

// Lazy-loaded public routes for optimal bundle splitting
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage.jsx').then((m) => ({ default: m.AboutPage })),
);
const ResearchAreasPage = lazy(() =>
  import('./pages/public/ResearchAreasPage.jsx').then((m) => ({ default: m.ResearchAreasPage })),
);
const ResearchAreaDetailPage = lazy(() =>
  import('./pages/public/ResearchAreaDetailPage.jsx').then((m) => ({
    default: m.ResearchAreaDetailPage,
  })),
);
const PeoplePage = lazy(() =>
  import('./pages/public/PeoplePage.jsx').then((m) => ({ default: m.PeoplePage })),
);
const PersonProfilePage = lazy(() =>
  import('./pages/public/PersonProfilePage.jsx').then((m) => ({ default: m.PersonProfilePage })),
);
const ProjectsPage = lazy(() =>
  import('./pages/public/ProjectsPage.jsx').then((m) => ({ default: m.ProjectsPage })),
);
const ProjectDetailPage = lazy(() =>
  import('./pages/public/ProjectDetailPage.jsx').then((m) => ({ default: m.ProjectDetailPage })),
);
const PublicationsPage = lazy(() =>
  import('./pages/public/PublicationsPage.jsx').then((m) => ({ default: m.PublicationsPage })),
);
const NewsEventsPage = lazy(() =>
  import('./pages/public/NewsEventsPage.jsx').then((m) => ({ default: m.NewsEventsPage })),
);
const FacilitiesPage = lazy(() =>
  import('./pages/public/FacilitiesPage.jsx').then((m) => ({ default: m.FacilitiesPage })),
);
const ContactPage = lazy(() =>
  import('./pages/public/ContactPage.jsx').then((m) => ({ default: m.ContactPage })),
);

// Lazy-loaded Admin CMS bundle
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
      retry: 1,
    },
  },
});

function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-extrabold text-[var(--smile-navy)] mb-3">404</h1>
      <p className="text-[var(--smile-soft)] mb-6">The requested page could not be found.</p>
      <Link
        to="/"
        className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[var(--smile-green)] text-white font-semibold text-sm"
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
                <Suspense fallback={<PageSkeleton />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route element={<PublicLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/research" element={<ResearchAreasPage />} />
                      <Route path="/research/:slug" element={<ResearchAreaDetailPage />} />
                      <Route path="/people" element={<PeoplePage />} />
                      <Route path="/people/:slug" element={<PersonProfilePage />} />
                      <Route path="/projects" element={<ProjectsPage />} />
                      <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                      <Route path="/publications" element={<PublicationsPage />} />
                      <Route path="/news" element={<NewsEventsPage />} />
                      <Route path="/facilities" element={<FacilitiesPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    {/* Admin CMS Routes */}
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminOverviewPage />} />
                      <Route path="homepage" element={<AdminHomepagePage />} />
                      <Route path="people" element={<AdminPeoplePage />} />
                      <Route path="research" element={<AdminResearchPage />} />
                      <Route path="projects" element={<AdminProjectsPage />} />
                      <Route path="publications" element={<AdminPublicationsPage />} />
                      <Route path="news" element={<AdminNewsEventsPage />} />
                      <Route path="media" element={<AdminMediaPage />} />
                      <Route path="messages" element={<AdminMessagesPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                      <Route path="users" element={<AdminUsersPage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </BootstrapProvider>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
