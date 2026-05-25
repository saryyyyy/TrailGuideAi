import { GoogleLogin } from "@react-oauth/google"
import { useNavigate } from "react-router-dom"
import { googleLogin } from "../../api/authApi"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../context/ToastContext"

const GoogleAuthButton = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const toast = useToast()

  const handleSuccess = async (credentialResponse) => {
    try {
      const credential = credentialResponse?.credential

      if (!credential) {
        toast.error("Google не повернув credential")
        return
      }

      const data = await googleLogin(credential)

      login({
        token: data.token,
        user: data.user,
      })

      toast.success("Вхід через Google виконано")
      navigate("/hikes")
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Не вдалося виконати вхід через Google"
      )
    }
  }

  const handleError = () => {
    toast.error("Google авторизацію скасовано або не вдалося завершити")
  }

  return (
    <div className="google-auth-button">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        theme="outline"
        size="large"
        width="100%"
        text="continue_with"
        shape="pill"
      />
    </div>
  )
}

export default GoogleAuthButton