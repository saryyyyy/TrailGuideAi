import { useState } from "react"
import { getProfile } from "../api"

export default function Profile({ token }) {
  const [profile, setProfile] = useState(null)

  const handleFetch = async () => {
    const res = await getProfile(token)
    setProfile(res)
  }

  return (
    <div>
      <h2>Profile</h2>
      <button onClick={handleFetch} disabled={!token}>Get Profile</button>
      <pre>{profile && JSON.stringify(profile, null, 2)}</pre>
    </div>
  )
}