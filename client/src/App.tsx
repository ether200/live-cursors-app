import { useState } from 'react'
import { Login } from './components/Login'
import { LiveRoom } from './components/LiveRoom'

function App() {
  const [username, setUsername] = useState('')

  return username ? (
    <LiveRoom username={username} onLeave={() => setUsername('')} />
  ) : (
    <Login onSubmit={setUsername} />
  )
}

export default App
