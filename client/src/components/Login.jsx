import { useState } from "react"
import { loginUser } from "../api"
import styles from "../App.module.css"

export default function Login({ setToken }) {  
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await loginUser(email, password)
    setMessage(JSON.stringify(res))
    if (res.token) setToken(res.token)  
  }

  return (
    <div className={styles.formContainer}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>
      <pre>{message}</pre>
    </div>
  )
}