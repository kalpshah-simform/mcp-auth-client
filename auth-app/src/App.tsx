import { useEffect } from 'react'
import { AppRouter } from './routes/router'
import { useAuthStore } from './auth/auth.store'

function App() {
  const bootstrap = useAuthStore((state) => state.bootstrap)

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  return <AppRouter />
}

export default App
