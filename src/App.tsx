import { Navigate, Route, Routes } from 'react-router-dom'
import { DemoBanner } from './components/DemoBanner'
import { useSession } from './lib/auth'
import Budget from './screens/Budget'
import Gap from './screens/Gap'
import Landing from './screens/Landing'
import Plan from './screens/Plan'
import Profile from './screens/Profile'
import Scholarships from './screens/Scholarships'

export default function App() {
  const session = useSession()

  if (session === undefined) {
    return (
      <p role="status" className="p-6 text-muted">
        Loading…
      </p>
    )
  }

  return (
    <>
      {session?.user.is_anonymous && <DemoBanner />}
      <Routes>
        <Route path="/" element={session ? <Navigate to="/budget" replace /> : <Landing />} />
        <Route
          path="/profile"
          element={session ? <Profile key={session.user.id} userId={session.user.id} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/budget"
          element={session ? <Budget key={session.user.id} userId={session.user.id} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/gap"
          element={session ? <Gap key={session.user.id} userId={session.user.id} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/scholarships"
          element={
            session ? <Scholarships key={session.user.id} userId={session.user.id} /> : <Navigate to="/" replace />
          }
        />
        <Route
          path="/plan"
          element={session ? <Plan key={session.user.id} userId={session.user.id} /> : <Navigate to="/" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
