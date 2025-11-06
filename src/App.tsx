import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

// Placeholder pages
function TasksPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Tasks</h1>
      <p className="text-muted-foreground">Task management view coming soon...</p>
    </div>
  )
}

function PlannerPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Weekly Planner</h1>
      <p className="text-muted-foreground">Weekly planning view coming soon...</p>
    </div>
  )
}

function InsightsPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Insights</h1>
      <p className="text-muted-foreground">Calibration dashboard coming soon...</p>
    </div>
  )
}

function SettingsPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Settings</h1>
      <p className="text-muted-foreground">Calendar sync and settings coming soon...</p>
    </div>
  )
}

export default App
