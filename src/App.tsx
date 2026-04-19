import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useAutomation } from './hooks/useAutomation'
import { RequireRole } from './components/auth/RequireRole'
import { ToastContainer } from './components/ui/ToastContainer'
import RootRedirect from './pages/RootRedirect'
import NotFoundPage from './pages/NotFoundPage'
import RoleLayout from './pages/layouts/RoleLayout'

import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import NotificationsPage from './pages/shared/NotificationsPage'

import InterneeOverviewPage from './pages/internee/InterneeOverviewPage'
import InterneeCVPage from './pages/internee/InterneeCVPage'
import InterneeAttendancePage from './pages/internee/InterneeAttendancePage'
import InterneeTasksPage from './pages/internee/InterneeTasksPage'
import InterneeKanbanPage from './pages/internee/InterneeKanbanPage'
import InterneeLogsPage from './pages/internee/InterneeLogsPage'
import InterneeReportsPage from './pages/internee/InterneeReportsPage'
import InterneeRateCoachPage from './pages/internee/InterneeRateCoachPage'
import InterneeCertificatePage from './pages/internee/InterneeCertificatePage'
import CoachOverviewPage from './pages/coach/CoachOverviewPage'
import CoachCVsPage from './pages/coach/CoachCVsPage'
import CoachInterneesPage from './pages/coach/CoachInterneesPage'
import CoachAssignTasksPage from './pages/coach/CoachAssignTasksPage'
import CoachLogsPage from './pages/coach/CoachLogsPage'
import CoachEvaluationPage from './pages/coach/CoachEvaluationPage'
import CoachAlertsPage from './pages/coach/CoachAlertsPage'
import CoachCompletionPage from './pages/coach/CoachCompletionPage'

import UniversityDashboardPage from './pages/university/UniversityDashboardPage'
import UniversityInterneesPage from './pages/university/UniversityInterneesPage'
import UniversityAttendancePage from './pages/university/UniversityAttendancePage'
import UniversityCloPloPage from './pages/university/UniversityCloPloPage'
import UniversityEvaluationsPage from './pages/university/UniversityEvaluationsPage'
import UniversityAlertsPage from './pages/university/UniversityAlertsPage'
import UniversityCertificatesPage from './pages/university/UniversityCertificatesPage'

export default function App() {
  useAutomation()

  return (
    <>
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<RootRedirect />} />

        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/signup" element={<SignupPage />} />

        <Route element={<RequireRole role="INTERNEE" />}>
          <Route element={<RoleLayout role="INTERNEE" />}>
            <Route path="/internee" element={<InterneeOverviewPage />} />
            <Route path="/internee/cv" element={<InterneeCVPage />} />
            <Route path="/internee/attendance" element={<InterneeAttendancePage />} />
            <Route path="/internee/tasks" element={<InterneeTasksPage />} />
            <Route path="/internee/kanban" element={<InterneeKanbanPage />} />
            <Route path="/internee/logs" element={<InterneeLogsPage />} />
            <Route path="/internee/reports" element={<InterneeReportsPage />} />
            <Route path="/internee/rate-coach" element={<InterneeRateCoachPage />} />
            <Route path="/internee/certificate" element={<InterneeCertificatePage />} />
            <Route path="/internee/notifications" element={<NotificationsPage role="INTERNEE" />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="COACH" />}>
          <Route element={<RoleLayout role="COACH" />}>
            <Route path="/coach" element={<CoachOverviewPage />} />
            <Route path="/coach/cvs" element={<CoachCVsPage />} />
            <Route path="/coach/internees" element={<CoachInterneesPage />} />
            <Route path="/coach/assign" element={<CoachAssignTasksPage />} />
            <Route path="/coach/logs" element={<CoachLogsPage />} />
            <Route path="/coach/evaluation" element={<CoachEvaluationPage />} />
            <Route path="/coach/alerts" element={<CoachAlertsPage />} />
            <Route path="/coach/completion" element={<CoachCompletionPage />} />
            <Route path="/coach/notifications" element={<NotificationsPage role="COACH" />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="UNIVERSITY" />}>
          <Route element={<RoleLayout role="UNIVERSITY" />}>
            <Route path="/university" element={<UniversityDashboardPage />} />
            <Route path="/university/internees" element={<UniversityInterneesPage />} />
            <Route path="/university/attendance" element={<UniversityAttendancePage />} />
            <Route path="/university/clo-plo" element={<UniversityCloPloPage />} />
            <Route path="/university/evaluations" element={<UniversityEvaluationsPage />} />
            <Route path="/university/alerts" element={<UniversityAlertsPage />} />
            <Route path="/university/certificates" element={<UniversityCertificatesPage />} />
            <Route path="/university/notifications" element={<NotificationsPage role="UNIVERSITY" />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </BrowserRouter>
      <ToastContainer />
    </>
  )
}
