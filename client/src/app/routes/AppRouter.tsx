import { lazy, Suspense, useEffect, useState, useCallback } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthLayout } from "@app/layouts/AuthLayout";
import { MainLayout } from "@app/layouts/MainLayout";
import { NotFoundPage } from "@app/routes/NotFoundPage";
import { ProtectedRoute } from "@app/routes/ProtectedRoute";
import { ROUTE_PATHS } from "@app/routes/routePaths";

import { Role } from "@features/auth/types/auth.types";

import { FullPageLoader } from "@shared/components/ui/FullPageLoader";
import { FeatureErrorBoundary } from "@shared/components/error";
import { apiClient } from "@shared/api/axios";

const LoginPage = lazy(async () => import("@features/auth/pages/LoginPage"));
const RegisterPage = lazy(
  async () => import("@features/auth/pages/RegisterPage"),
);
const ForgotPasswordPage = lazy(
  async () => import("@features/auth/pages/ForgotPasswordPage"),
);
const ResetPasswordPage = lazy(
  async () => import("@features/auth/pages/ResetPasswordPage"),
);
const ProfilePage = lazy(
  async () => import("@features/auth/pages/ProfilePage"),
);
const UnauthorizedPage = lazy(
  async () => import("@features/auth/pages/UnauthorizedPage"),
);
const DocumentManagementPage = lazy(
  async () =>
    import("@features/document-management/pages/DocumentManagementPage"),
);
const DocumentDetailPage = lazy(
  async () => import("@features/document-management/pages/DocumentDetailPage"),
);
const ContradictionAnalysisPage = lazy(
  async () =>
    import("@features/contradiction-analysis/pages/ContradictionAnalysisPage"),
);
const ContradictionAnalysisReportPage = lazy(
  async () =>
    import("@features/contradiction-analysis/pages/ContradictionAnalysisReportPage"),
);
const LegalResearchPage = lazy(
  async () => import("@features/legal-research/pages/LegalResearchPage"),
);
const LegalCaseDetailsPage = lazy(
  async () => import("@features/legal-research/pages/LegalCaseDetailsPage"),
);
const DraftGenerationPage = lazy(
  async () => import("@features/draft-generation/pages/DraftGenerationPage"),
);
const TranslationPage = lazy(
  async () => import("@features/translation/pages/TranslationPage"),
);
const HelpCenterPage = lazy(
  async () => import("@features/help/pages/HelpCenterPage"),
);

// Define types and initial mock data for the UI-level Document Simulation
export interface SharedUser {
  userId: string;
  name: string;
  role: "viewer" | "editor";
}

export interface DocumentData {
  documentId: string;
  fileName: string;
  fileType: "pdf" | "jpeg" | "png" | string;
  documentType?:
    | "FIR"
    | "witness_statement"
    | "police_report"
    | "contract"
    | "other";
  uploadedAt: string;
  status: "uploaded" | "processing" | "indexed" | "completed" | "failed" | "pendingDeletion";
  pageCount: number;
  wordCount?: number;
  ownerId: string;
  errorMessage?: string;
  processingStartedAt?: string;
  processingCompletedAt?: string;
  extractedTextPreview?: string;
  confidenceScore?: number;
  sharedWith: SharedUser[];
}

export const AppRouter = (): JSX.Element => {
  const [documents, setDocuments] = useState<DocumentData[]>([]);

  const refreshDocuments = useCallback(async (): Promise<void> => {
    try {
      const response = await apiClient.get("/documents");
      const items = (response.data as any)?.data?.items ?? [];

      const mapped: DocumentData[] = items.map((item: any) => ({
        documentId: item.documentId,
        fileName: item.fileName,
        fileType: item.fileType,
        uploadedAt: item.uploadedAt,
        status: item.status === "pending" ? "uploaded" : item.status,
        pageCount: 0,
        ownerId: item.uploadedBy ?? "unknown",
        sharedWith: [],
      }));

      setDocuments(mapped);
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    }
  }, []);

  useEffect(() => {
    // Initial load removed - let each page fetch its own data when mounted
  }, []);

  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageLoader label="Loading route..." />}>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path={ROUTE_PATHS.login} element={<LoginPage />} />
            <Route path={ROUTE_PATHS.register} element={<RegisterPage />} />
            <Route
              path={ROUTE_PATHS.forgotPassword}
              element={<ForgotPasswordPage />}
            />
            <Route
              path={ROUTE_PATHS.resetPassword}
              element={<ResetPasswordPage />}
            />
          </Route>

          <Route
            path={ROUTE_PATHS.unauthorized}
            element={<UnauthorizedPage />}
          />

          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path={ROUTE_PATHS.root}
              element={<Navigate replace to={ROUTE_PATHS.documents} />}
            />
            <Route path={ROUTE_PATHS.profile} element={<ProfilePage />} />
            <Route
              path={ROUTE_PATHS.documents}
              element={
                <FeatureErrorBoundary featureName="Document Management">
                  <DocumentManagementPage
                    documents={documents}
                    setDocuments={setDocuments}
                    refreshDocuments={refreshDocuments}
                  />
                </FeatureErrorBoundary>
              }
            />
            <Route
              path={ROUTE_PATHS.documentDetail}
              element={
                <FeatureErrorBoundary featureName="Document Details">
                  <DocumentDetailPage
                    documents={documents}
                    setDocuments={setDocuments}
                  />
                </FeatureErrorBoundary>
              }
            />
            <Route
              path={ROUTE_PATHS.contradictionAnalysis}
              element={
                <FeatureErrorBoundary featureName="Contradiction Analysis">
                  <ContradictionAnalysisPage documents={documents} refreshDocuments={refreshDocuments} />
                </FeatureErrorBoundary>
              }
            />
            <Route
              path={ROUTE_PATHS.contradictionAnalysisReport}
              element={
                <FeatureErrorBoundary featureName="Analysis Report">
                  <ContradictionAnalysisReportPage />
                </FeatureErrorBoundary>
              }
            />
            <Route
              path={ROUTE_PATHS.legalResearch}
              element={
                <ProtectedRoute allowedRoles={[Role.Judge, Role.Admin]}>
                  <FeatureErrorBoundary featureName="Legal Research">
                    <LegalResearchPage />
                  </FeatureErrorBoundary>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTE_PATHS.legalResearchCase}
              element={
                <ProtectedRoute allowedRoles={[Role.Judge, Role.Admin]}>
                  <FeatureErrorBoundary featureName="Case Details">
                    <LegalCaseDetailsPage />
                  </FeatureErrorBoundary>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTE_PATHS.draftGeneration}
              element={
                <FeatureErrorBoundary featureName="Draft Generation">
                  <DraftGenerationPage />
                </FeatureErrorBoundary>
              }
            />
            <Route
              path={ROUTE_PATHS.translation}
              element={
                <FeatureErrorBoundary featureName="Translation">
                  <TranslationPage />
                </FeatureErrorBoundary>
              }
            />
            <Route
              path={ROUTE_PATHS.help}
              element={
                <FeatureErrorBoundary featureName="Help Center">
                  <HelpCenterPage />
                </FeatureErrorBoundary>
              }
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};