import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { SessionProvider } from '@/context/SessionContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { AppLayout } from '@/components/layout/AppLayout'
import { RequireAuth } from '@/components/RequireAuth'
import { HomeGate, GuestOnly } from '@/pages/HomeGate'
import { LoginPage } from '@/pages/LoginPage'
import { SignupPage } from '@/pages/SignupPage'
import { ServicesPage } from '@/pages/ServicesPage'
import { DemoLoginPage } from '@/pages/DemoLoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ClaimsHubPage } from '@/pages/ClaimsHubPage'
import { ReadinessPage } from '@/pages/ReadinessPage'
import { ResultPage } from '@/pages/ResultPage'
import { FixPathPage } from '@/pages/FixPathPage'
import { DecoderPage } from '@/pages/DecoderPage'
import { DecoderResultPage } from '@/pages/DecoderResultPage'
import { ClaimStatusPage } from '@/pages/ClaimStatusPage'
import { KycPage } from '@/pages/KycPage'
import { PassbookPage } from '@/pages/PassbookPage'
import { TransferPage } from '@/pages/TransferPage'
import { NominationPage } from '@/pages/NominationPage'
import { GrievancePage } from '@/pages/GrievancePage'
import { HelpPage } from '@/pages/HelpPage'
import { AboutPage } from '@/pages/AboutPage'
import { ImpactPage } from '@/pages/ImpactPage'
import { DocumentReadinessPage } from '@/pages/DocumentReadinessPage'

function App() {
  return (
    <AuthProvider>
      <SessionProvider>
        <ThemeProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomeGate />} />
                <Route
                  path="/login"
                  element={
                    <GuestOnly>
                      <LoginPage />
                    </GuestOnly>
                  }
                />
                <Route
                  path="/signup"
                  element={
                    <GuestOnly>
                      <SignupPage />
                    </GuestOnly>
                  }
                />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/impact" element={<ImpactPage />} />
                <Route element={<RequireAuth />}>
                  <Route path="/demo-login" element={<DemoLoginPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/claims" element={<ClaimsHubPage />} />
                  <Route path="/claims/readiness" element={<ReadinessPage />} />
                  <Route path="/claims/readiness/result" element={<ResultPage />} />
                  <Route path="/claims/readiness/fix" element={<FixPathPage />} />
                  <Route path="/claims/decoder" element={<DecoderPage />} />
                  <Route path="/claims/decoder/result" element={<DecoderResultPage />} />
                  <Route path="/claims/status" element={<ClaimStatusPage />} />
                  <Route path="/claims/documents" element={<DocumentReadinessPage />} />
                  <Route path="/profile/kyc" element={<KycPage />} />
                  <Route path="/passbook" element={<PassbookPage />} />
                  <Route path="/transfer" element={<TransferPage />} />
                  <Route path="/nomination" element={<NominationPage />} />
                  <Route path="/grievance" element={<GrievancePage />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </SessionProvider>
    </AuthProvider>
  )
}

export default App
