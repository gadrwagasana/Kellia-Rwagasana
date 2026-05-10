import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoginPage } from './features/auth';
import { ListingsPage } from './features/listings';
import { Navbar } from './shared/components/Navbar';
import { NotFound } from './shared/components/NotFound';
import { ProtectedRoute } from './shared/components/ProtectedRoute';
import { RouteProgress } from './shared/components/RouteProgress';
import { Spinner } from './shared/components/Spinner';

const ListingDetail = lazy(() => import('./features/listings/pages/ListingDetail').then((module) => ({ default: module.ListingDetail })));
const DashboardPage = lazy(() => import('./features/auth/pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const MyBookingsPage = lazy(() => import('./features/bookings').then((module) => ({ default: module.MyBookingsPage })));
const HostDashboard = lazy(() => import('./features/host').then((module) => ({ default: module.HostDashboard })));
const CreateListingPage = lazy(() => import('./features/host').then((module) => ({ default: module.CreateListingPage })));
const EditListingPage = lazy(() => import('./features/host').then((module) => ({ default: module.EditListingPage })));
const AdminDashboard = lazy(() => import('./features/admin').then((module) => ({ default: module.AdminDashboard })));
const ModerationQueue = lazy(() => import('./features/admin').then((module) => ({ default: module.ModerationQueue })));
const AllBookingsPage = lazy(() => import('./features/admin').then((module) => ({ default: module.AllBookingsPage })));

function App() {
  return (
    <>
      <RouteProgress />
      <Navbar />
      <Routes>
        <Route path="/" element={<ListingsPage />} />
        <Route
          path="/listings/:id"
          element={
            <Suspense fallback={<Spinner />}>
              <ListingDetail />
            </Suspense>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <MyBookingsPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/host"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <HostDashboard />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/new"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <CreateListingPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/listings/:id/edit"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <EditListingPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <AdminDashboard />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/moderation"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <ModerationQueue />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <AllBookingsPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Suspense fallback={<Spinner />}>
                <DashboardPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
