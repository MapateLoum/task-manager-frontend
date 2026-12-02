import axios from "axios"

const api = axios.create({
  baseURL: "https://task-manager-backend-tdi2.onrender.com",
  headers: {
    "Content-Type": "application/json"
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestPath = (error.config?.url ?? "")
      .split("?")[0]
      .replace(/\/+$/, "")
    const isLoginRequest =
      requestPath === "/auth/login" || requestPath.endsWith("/auth/login")

    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("token")
      if (window.location.pathname !== "/login") {
        window.location.href = "/login"
      }
    }
    return Promise.reject(error)
  }
)

export default api