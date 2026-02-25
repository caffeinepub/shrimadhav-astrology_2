import { createRootRoute, createRoute, createRouter, RouterProvider, Outlet } from '@tanstack/react-router';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import LessonViewerPage from './pages/LessonViewerPage';
import BookConsultationPage from './pages/BookConsultationPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import WorkshopsPage from './pages/WorkshopsPage';
import DashboardPage from './pages/DashboardPage';
import BlogListingPage from './pages/BlogListingPage';
import BlogDetailPage from './pages/BlogDetailPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminConsultationPage from './pages/admin/AdminConsultationPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminWorkshopsPage from './pages/admin/AdminWorkshopsPage';
import AdminBlogPage from './pages/admin/AdminBlogPage';
import AdminLayout from './components/admin/AdminLayout';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Layout>
        <Outlet />
      </Layout>
      <Toaster richColors position="top-right" />
    </>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const coursesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/courses',
  component: CoursesPage,
});

const courseDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/courses/$courseId',
  component: CourseDetailPage,
});

const lessonViewerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/courses/$courseId/lesson/$lessonId',
  component: LessonViewerPage,
});

const bookConsultationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/book-consultation',
  component: BookConsultationPage,
});

const bookingConfirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/booking-confirmation',
  component: BookingConfirmationPage,
});

const workshopsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/workshops',
  component: WorkshopsPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: DashboardPage,
});

const blogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/blog',
  component: BlogListingPage,
});

const blogDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/blog/$slug',
  component: BlogDetailPage,
});

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminLayout,
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/',
  component: AdminDashboardPage,
});

const adminConsultationRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/consultations',
  component: AdminConsultationPage,
});

const adminCoursesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/courses',
  component: AdminCoursesPage,
});

const adminStudentsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/students',
  component: AdminStudentsPage,
});

const adminWorkshopsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/workshops',
  component: AdminWorkshopsPage,
});

const adminBlogRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/blog',
  component: AdminBlogPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  coursesRoute,
  courseDetailRoute,
  lessonViewerRoute,
  bookConsultationRoute,
  bookingConfirmationRoute,
  workshopsRoute,
  dashboardRoute,
  blogRoute,
  blogDetailRoute,
  adminLayoutRoute.addChildren([
    adminIndexRoute,
    adminConsultationRoute,
    adminCoursesRoute,
    adminStudentsRoute,
    adminWorkshopsRoute,
    adminBlogRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
