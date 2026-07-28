import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from '@/routes/Login'
import ForgotPassword from '@/routes/ForgotPassword'
import UpdatePassword from '@/routes/UpdatePassword'
import { AppLayout } from '@/components/app-layout'
import Dashboard from '@/routes/Dashboard'
import Incidents from '@/routes/Incidents'
import IncidentDetail from '@/routes/IncidentDetail'
import Catalog from '@/routes/Catalog'
import CatalogRequest from '@/routes/CatalogRequest'
import Requests from '@/routes/Requests'
import Assets from '@/routes/Assets'
import AssetDetail from '@/routes/AssetDetail'
import KnowledgeBase from '@/routes/KnowledgeBase'
import Article from '@/routes/Article'
import NarutoExplorer from '@/routes/NarutoExplorer'

// BrowserRouter (clean URLs, no #). The mount path is never hardcoded here — the engine
// bakes it in as Vite's `base` (VITE_APP_BASE, see vite.config.ts) and the app reads it
// back as BASE_URL, so one value covers every slot it serves. A deploy build bakes '/'
// (the app's domain root → basename normalizes to undefined = root); a preview slot bakes
// its /agent-api/… path. The trailing slash goes because react-router rejects '/a/b'
// against basename '/a/b/'.
const APP_BASE = import.meta.env.BASE_URL
const basename = (APP_BASE.startsWith('/') ? APP_BASE.replace(/\/+$/, '') : '') || undefined

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/catalog/:itemId" element={<CatalogRequest />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/assets/:id" element={<AssetDetail />} />
          <Route path="/kb" element={<KnowledgeBase />} />
          <Route path="/kb/:id" element={<Article />} />
          <Route path="/naruto" element={<NarutoExplorer />} />
        </Route>
        <Route
          path="*"
          element={
            <main className="flex min-h-screen items-center justify-center">
              <p className="text-muted-foreground">Page not found.</p>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
