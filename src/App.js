import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AiInsightProvider } from './context/AiInsightContext';
import { AiProviderProvider } from './context/AiProviderContext';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import ProtectedUserRoute from './components/ProtectedUserRoute';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import UserAuthPage from './pages/UserAuthPage';
import HomePage from './pages/HomePage';
import DrugDetailPage from './pages/DrugDetailPage';
import AiDrugPage from './pages/AiDrugPage';
import BrowsePage from './pages/BrowsePage';
import DrugClassPage from './pages/DrugClassPage';
import DrugClassesPage from './pages/DrugClassesPage';
import DrugClassNotePage from './pages/DrugClassNotePage';
import ProceduresPage from './pages/ProceduresPage';
import ProcedureDetailPage from './pages/ProcedureDetailPage';
import DrugListsPage from './pages/DrugListsPage';
import DrugListDetailPage from './pages/DrugListDetailPage';
import AdminPage from './pages/AdminPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminReviewPage from './pages/AdminReviewPage';
import AdminMissingSearchesPage from './pages/AdminMissingSearchesPage';
import AdminIncompleteDrugsPage from './pages/AdminIncompleteDrugsPage';
import AdminClassificationPage from './pages/AdminClassificationPage';
import AdminCategoriesPage from './pages/AdminCategoriesPage';
import AdminAiInstructPage from './pages/AdminAiInstructPage';
import AllClassesPage from './pages/AllClassesPage';
import UploadPage from './pages/UploadPage';
import BulkImageUploadPage from './pages/BulkImageUploadPage';
import LabReferencePage from './pages/LabReferencePage';
import CalculatorsPage from './pages/CalculatorsPage';
import SystemPage from './pages/SystemPage';
import ProfilePage from './pages/ProfilePage';
import AllConditionsPage from './pages/AllConditionsPage';
import ConditionProfilePage from './pages/ConditionProfilePage';
import FavouritesPage from './pages/FavouritesPage';
import AllSystemsPage from './pages/AllSystemsPage';
import EssentialDrugsPage from './pages/EssentialDrugsPage';
import MorePage from './pages/MorePage';
import AiClinicalConsultPage from './pages/AiClinicalConsultPage';
import AiCreditsPage from './pages/AiCreditsPage';
import NotInSystemPage from './pages/NotInSystemPage';
import EmergencyPage from './pages/EmergencyPage';
import EmergencyDetailPage from './pages/EmergencyDetailPage';
import TreatmentProtocolsPage from './pages/TreatmentProtocolsPage';
import TreatmentProtocolDetailPage from './pages/TreatmentProtocolDetailPage';
import OfflinePage from './pages/OfflinePage';
import AppLockGate from './components/AppLockGate';
import BackButtonHandler from './components/BackButtonHandler';
import LongPressMenu from './components/LongPressMenu';
import ScrollRestorer from './components/ScrollRestorer';
function App() {
  return (
    <ErrorBoundary>
    <ThemeProvider>
    <AuthProvider>
      <AiProviderProvider>
      <AiInsightProvider>
      <AppLockGate>
      <BackButtonHandler />
      <LongPressMenu />
      <ScrollRestorer />
      <Routes>
{/* ── Auth pages (public — no login required) ──────────────────── */}
        <Route path="/login" element={<UserAuthPage />} />
        <Route path="/labs" element={<Layout><LabReferencePage /></Layout>} />
        <Route path="/emergency" element={<Layout><EmergencyPage /></Layout>} />
        <Route path="/emergency/:id" element={<Layout><EmergencyDetailPage /></Layout>} />
        <Route path="/treatment-protocols" element={<Layout><TreatmentProtocolsPage /></Layout>} />
        <Route path="/treatment-protocols/:id" element={<Layout><TreatmentProtocolDetailPage /></Layout>} />
        <Route path="/offline" element={<Layout><OfflinePage /></Layout>} />

        {/* ── User-protected public routes ─────────────────────────────── */}
        <Route path="/" element={
          <ProtectedUserRoute>
            <Layout><HomePage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/lookup" element={
          <ProtectedUserRoute>
            <Layout><NotInSystemPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/drug/:id" element={
          <ProtectedUserRoute>
            <Layout><DrugDetailPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/ai-drug/:name" element={
          <ProtectedUserRoute>
            <Layout><AiDrugPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/browse" element={
          <ProtectedUserRoute>
            <Layout><BrowsePage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/classes" element={
          <ProtectedUserRoute>
            <Layout><DrugClassesPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/classes/:classId" element={
          <ProtectedUserRoute>
            <Layout><DrugClassNotePage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/class/:classId" element={
          <ProtectedUserRoute>
            <Layout><DrugClassPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/browse/:condition" element={
          <ProtectedUserRoute>
            <Layout><BrowsePage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/procedures" element={
          <ProtectedUserRoute>
            <Layout><ProceduresPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/procedure/:id" element={
          <ProtectedUserRoute>
            <Layout><ProcedureDetailPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/lists" element={
          <ProtectedUserRoute>
            <Layout><DrugListsPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/lists/:listId" element={
          <ProtectedUserRoute>
            <Layout><DrugListDetailPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/condition/:systemId/:conditionId" element={
          <ProtectedUserRoute>
            <ConditionProfilePage />
          </ProtectedUserRoute>
        } />
        <Route path="/favourites" element={
          <ProtectedUserRoute>
            <Layout><FavouritesPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/conditions" element={
          <ProtectedUserRoute>
            <Layout><AllConditionsPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/systems" element={
          <ProtectedUserRoute>
            <Layout><AllSystemsPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/system/:systemId" element={
          <ProtectedUserRoute>
            <Layout><SystemPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/essential-drugs" element={
          <ProtectedUserRoute>
            <Layout><EssentialDrugsPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/calculators" element={
          <ProtectedUserRoute>
            <Layout><CalculatorsPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/profile" element={
          <ProtectedUserRoute>
            <Layout><ProfilePage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/more" element={
          <ProtectedUserRoute>
            <Layout><MorePage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/ai-consult" element={
          <ProtectedUserRoute>
            <Layout><AiClinicalConsultPage /></Layout>
          </ProtectedUserRoute>
        } />
        <Route path="/ai-credits" element={
          <ProtectedUserRoute>
            <Layout><AiCreditsPage /></Layout>
          </ProtectedUserRoute>
        } />

        {/* ── Admin-protected routes ────────────────────────────────────── */}
        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/upload" element={
          <ProtectedAdminRoute>
            <AdminLayout><UploadPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/bulk-images" element={
          <ProtectedAdminRoute>
            <AdminLayout><BulkImageUploadPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminUsersPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/classes" element={
          <ProtectedAdminRoute>
            <AdminLayout><AllClassesPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/review" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminReviewPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/drugs" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="drugs" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/ai-generate" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="ai-generate" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/conditions-csv" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="conditions-csv" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/clinical-csv" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="clinical-csv" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/settings" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="settings" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/ai-insight" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="ai-insight" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/clinical-sweep" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminPage view="clinical-sweep" /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/categories" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminCategoriesPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/classification" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminClassificationPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/incomplete" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminIncompleteDrugsPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/missing-searches" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminMissingSearchesPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />
        <Route path="/admin/ai-assistant" element={
          <ProtectedAdminRoute>
            <AdminLayout><AdminAiInstructPage /></AdminLayout>
          </ProtectedAdminRoute>
        } />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
      </AppLockGate>
      </AiInsightProvider>
      </AiProviderProvider>
    </AuthProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
