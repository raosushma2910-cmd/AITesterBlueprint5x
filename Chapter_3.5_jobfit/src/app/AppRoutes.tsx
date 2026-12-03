import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { PipelinePage } from '../features/applications/PipelinePage'
import { ApplicationDetailsPage } from '../features/applications/ApplicationDetailsPage'
import { FollowUpsPage } from '../features/followups/FollowUpsPage'
import { InterviewHubPage } from '../features/interviews/InterviewHubPage'
import { ResumeLibraryPage } from '../features/resumes/ResumeLibraryPage'
import { RecruiterCRMPage } from '../features/recruiters/RecruiterCRMPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { OffersPage } from '../features/offers/OffersPage'
import { AnalyticsPage } from '../features/analytics/AnalyticsPage'
import { JobDescriptionAnalyzerPage } from '../features/job-analyzer/JobDescriptionAnalyzerPage'
import { CareerPreparationPage } from '../features/career-preparation/CareerPreparationPage'
import { SettingsPage } from '../features/settings/SettingsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="offers" element={<OffersPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="job-description-analyzer" element={<JobDescriptionAnalyzerPage />} />
        <Route path="career-preparation" element={<CareerPreparationPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="pipeline" element={<PipelinePage />} />
        <Route path="pipeline/:id" element={<ApplicationDetailsPage />} />
        <Route path="follow-ups" element={<FollowUpsPage />} />
        <Route path="interviews" element={<InterviewHubPage />} />
        <Route path="resumes" element={<ResumeLibraryPage />} />
        <Route path="recruiters" element={<RecruiterCRMPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
