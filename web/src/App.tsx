import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { BoardPage } from './pages/BoardPage'
import { PipelinePage } from './pages/PipelinePage'
import { DashboardPage } from './pages/DashboardPage'
import { RunsPage } from './pages/RunsPage'
import { RunDetailPage } from './pages/RunDetailPage'
import {
  AgentDetailPage,
  AgentsPage,
  AutomationsPage,
  BenchmarkRunPage,
  BenchmarkSuitePage,
  BenchmarksPage,
  FactoryDefinitionPage,
  ScorerDetailPage,
  ScorersPage,
  SelfImprovementPage,
  SettingsPage,
} from './pages/FactoryPages'
import { ChatPage, InboxPage, IntegrationsPage, McpsPage, SecretsPage, UsersPage } from './pages/OtherPages'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<BoardPage />} />
          <Route path="pipeline" element={<PipelinePage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="runs" element={<RunsPage />} />
          <Route path="runs/:id" element={<RunDetailPage />} />
          <Route path="mcps" element={<McpsPage />} />
          <Route path="secrets" element={<SecretsPage />} />
          <Route path="integrations" element={<IntegrationsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="factory/dashboard" element={<DashboardPage />} />
          <Route path="factory/agents" element={<AgentsPage />} />
          <Route path="factory/agents/:kind" element={<AgentDetailPage />} />
          <Route path="factory/automations" element={<AutomationsPage />} />
          <Route path="factory/scorers" element={<ScorersPage />} />
          <Route path="factory/scorers/:id" element={<ScorerDetailPage />} />
          <Route path="factory/self-improvement" element={<SelfImprovementPage />} />
          <Route path="factory/benchmarks" element={<BenchmarksPage />} />
          <Route path="factory/benchmarks/:suiteId" element={<BenchmarkSuitePage />} />
          <Route path="factory/benchmarks/:suiteId/run" element={<BenchmarkRunPage />} />
          <Route path="factory/definition" element={<FactoryDefinitionPage />} />
          <Route path="factory/settings" element={<SettingsPage />} />
          <Route path="*" element={<div className="empty">Page not found.</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
