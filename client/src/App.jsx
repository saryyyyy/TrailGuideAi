import { useState } from "react"
import Register from "./components/Register"
import Login from "./components/Login"
import Profile from "./components/Profile"
import styles from "./App.module.css"

function App() {
  const [token, setToken] = useState("")
  const [isLogin, setisLogin] = useState(true)

  return (
    <div className={styles.container}>
      <h1>TrailGuide AI</h1>

      <div className={styles.switchContainer}>
        <button
          className={`${styles.switchButton} ${isLogin ? styles.active : ""}`}
          onClick={() => setisLogin(true)}
        >
          Login
        </button>
        <button
          className={`${styles.switchButton} ${!isLogin ? styles.active : ""}`}
          onClick={() => setisLogin(false)}
        >
          Register
        </button>
      </div>

      {isLogin ? (
        <Login setToken={setToken} />
      ) : (
        <Register />
      )}

      <Profile token={token} />
    </div>
  )
}

export default App