import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import LandingPage            from './pages/LandingPage'
import ParcelSelectionPage    from './pages/ParcelSelectionPage'
import AnalysisDashboardPage  from './pages/AnalysisDashboardPage'
import SpatialReportPage      from './pages/SpatialReportPage'
import ParcelMapPage          from './pages/ParcelMapPage'

import Sidebar from './components/Sidebar'
import Topbar  from './components/Topbar'
import AuthScreen from './components/AuthScreen'
import SeoHead from './seo/SeoHead'

import styles from './App.module.css'

function WorkspaceLayout({ authenticated, authError }) {
  return (
    <>
      <SeoHead
        lang="en"
        dir="ltr"
        title="AgriDeep Workspace | Olive Parcel Monitoring"
        description="Interactive Sentinel-2 satellite parcel monitoring workspace for AgriDeep."
        robots="noindex, nofollow"
      />
      {!authenticated ? (
        <AuthScreen error={authError} />
      ) : (
        <div className={styles.appShell}>
          <Sidebar />
          <div className={styles.mainArea}>
            <Topbar />
            <main className={styles.pageContent}>
              <Routes>
                <Route path="/parcels/new" element={<ParcelSelectionPage />} />
                <Route path="/analysis/:id" element={<AnalysisDashboardPage />} />
                <Route path="/analysis" element={<AnalysisDashboardPage />} />
                <Route path="/map/:parcelId" element={<ParcelMapPage />} />
                <Route path="/report/:parcelId/:jobId" element={<SpatialReportPage />} />
                <Route path="/report/:id" element={<SpatialReportPage />} />
                <Route path="/report" element={<SpatialReportPage />} />
                <Route path="*" element={<Navigate to="/parcels/new" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      )}
    </>
  )
}

function App({ authenticated = false, authError = '' }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage locale="en" />} />
        <Route path="/en" element={<LandingPage locale="en" />} />
        <Route path="/fr" element={<LandingPage locale="fr" />} />
        <Route path="/es" element={<LandingPage locale="es" />} />
        <Route path="/ar" element={<LandingPage locale="ar" />} />
        <Route
          path="/*"
          element={<WorkspaceLayout authenticated={authenticated} authError={authError} />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
