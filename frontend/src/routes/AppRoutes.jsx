import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute.jsx';
import { ROLES } from '../constants/roles.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage.jsx';
import { AdminLoginPage } from '../pages/auth/AdminLoginPage.jsx';
import { AuthorPortalDemoPage } from '../pages/demo/AuthorPortalDemoPage.jsx';
import { EditorPortalDemoPage } from '../pages/demo/EditorPortalDemoPage.jsx';
import { ReviewerPortalDemoPage } from '../pages/demo/ReviewerPortalDemoPage.jsx';
import { ArchivesPage } from '../pages/public/ArchivesPage.jsx';
import { ArticleDetailsPage } from '../pages/public/ArticleDetailsPage.jsx';
import { BoardDirectoryPage } from '../pages/public/BoardDirectoryPage.jsx';
import { CmsSectionPage } from '../pages/public/CmsSectionPage.jsx';
import { ContactPage } from '../pages/public/ContactPage.jsx';
import { CurrentIssuePage } from '../pages/public/CurrentIssuePage.jsx';
import { FaqPage } from '../pages/public/FaqPage.jsx';
import { HomePage } from '../pages/public/HomePage.jsx';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/about"
          element={<CmsSectionPage slug="about" fallbackTitle="About the Journal" />}
        />
        <Route
          path="/aims-and-scope"
          element={<CmsSectionPage slug="aims-and-scope" fallbackTitle="Aims and Scope" />}
        />
        <Route
          path="/editorial-board"
          element={
            <BoardDirectoryPage
              boardType="editorial_board"
              title="Editorial Board"
              subtitle="Editor-in-Chief and Associate Editors overseeing scholarly peer review."
            />
          }
        />
        <Route
          path="/reviewers-board"
          element={
            <BoardDirectoryPage
              boardType="reviewers_board"
              title="Reviewers Board"
              subtitle="Domain experts supporting double-blind manuscript evaluation."
            />
          }
        />
        <Route
          path="/executive-team"
          element={
            <BoardDirectoryPage
              boardType="executive_team"
              title="Executive Team"
              subtitle="Publishing, editorial operations, and production leadership."
            />
          }
        />
        <Route
          path="/author-guidelines"
          element={
            <CmsSectionPage
              slug="author-guidelines"
              fallbackTitle="Author Guidelines"
              eyebrow="For Authors"
            />
          }
        />
        <Route
          path="/publication-ethics"
          element={
            <CmsSectionPage
              slug="publication-ethics"
              fallbackTitle="Publication Ethics"
              eyebrow="Editorial Policies"
            />
          }
        />
        <Route
          path="/peer-review-policy"
          element={
            <CmsSectionPage
              slug="peer-review-policy"
              fallbackTitle="Peer Review Policy"
              eyebrow="Editorial Policies"
            />
          }
        />
        <Route
          path="/copyright-policy"
          element={
            <CmsSectionPage
              slug="copyright-policy"
              fallbackTitle="Copyright Policy"
              eyebrow="Editorial Policies"
            />
          }
        />
        <Route
          path="/open-access-policy"
          element={
            <CmsSectionPage
              slug="open-access-policy"
              fallbackTitle="Open Access Policy"
              eyebrow="Editorial Policies"
            />
          }
        />
        <Route path="/current-issue" element={<CurrentIssuePage />} />
        <Route path="/archives" element={<ArchivesPage />} />
        <Route path="/articles/:id" element={<ArticleDetailsPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Clearly separated Demo Mode portals (sample data only) */}
        <Route path="/demo/author" element={<AuthorPortalDemoPage />} />
        <Route path="/demo/reviewer" element={<ReviewerPortalDemoPage />} />
        <Route path="/demo/editor" element={<EditorPortalDemoPage />} />
      </Route>

      {/* Admin Authentication */}
      <Route element={<AuthLayout />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/login" element={<AdminLoginPage />} />
      </Route>

      {/* Protected Admin Dashboard */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]} />}>
        <Route element={<DashboardLayout portalTitle="Journal Admin Dashboard" />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
