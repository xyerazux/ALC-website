import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { ProtectedRoute } from './components/admin/ProtectedRoute';

// Code splitting untuk halaman sekunder & dashboard admin agar muatan awal tetap ringan
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const UnitsPage = lazy(() =>
  import('./pages/public/UnitsPage').then((m) => ({ default: m.UnitsPage })),
);
const TeachersPage = lazy(() =>
  import('./pages/public/TeachersPage').then((m) => ({ default: m.TeachersPage })),
);
const GalleryPage = lazy(() =>
  import('./pages/public/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const ArticlesPage = lazy(() =>
  import('./pages/public/ArticlesPage').then((m) => ({ default: m.ArticlesPage })),
);
const ArticleDetailPage = lazy(() =>
  import('./pages/public/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage })),
);
const ContactPage = lazy(() =>
  import('./pages/public/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const AdminLayout = lazy(() =>
  import('./layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminProfilePage = lazy(() =>
  import('./pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage })),
);
const AdminUnitsPage = lazy(() =>
  import('./pages/admin/AdminUnitsPage').then((m) => ({ default: m.AdminUnitsPage })),
);
const AdminTeachersPage = lazy(() =>
  import('./pages/admin/AdminTeachersPage').then((m) => ({ default: m.AdminTeachersPage })),
);
const AdminGalleryPage = lazy(() =>
  import('./pages/admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage })),
);
const AdminArticlesPage = lazy(() =>
  import('./pages/admin/AdminArticlesPage').then((m) => ({ default: m.AdminArticlesPage })),
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
);

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-[var(--alc-offwhite)] px-4">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--alc-navy)] border-t-transparent" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Website Publik */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/tentang" element={<AboutPage />} />
            <Route path="/unit-pendidikan" element={<UnitsPage />} />
            <Route path="/pengajar" element={<TeachersPage />} />
            <Route path="/galeri" element={<GalleryPage />} />
            <Route path="/artikel" element={<ArticlesPage />} />
            <Route path="/artikel/:slug" element={<ArticleDetailPage />} />
            <Route path="/kontak" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Autentikasi Admin */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Dashboard Admin Terproteksi */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="profil" element={<AdminProfilePage />} />
              <Route path="unit" element={<AdminUnitsPage />} />
              <Route path="pengajar" element={<AdminTeachersPage />} />
              <Route path="galeri" element={<AdminGalleryPage />} />
              <Route path="artikel" element={<AdminArticlesPage />} />
              <Route path="pengaturan" element={<AdminSettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
export default App;
