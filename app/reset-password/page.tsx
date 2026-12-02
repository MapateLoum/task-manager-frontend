"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import axios from "axios"
import api from "@/services/api"
import toast from "react-hot-toast"
import PageWrapper from "@/components/PageWrapper"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [token, setToken] = useState("")
  const [tokenLoaded, setTokenLoaded] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "")
    setTokenLoaded(true)
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!token) {
      toast.error("Le lien de réinitialisation est invalide.")
      return
    }
    if (password !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.")
      return
    }
    if (
      password.length < 8 ||
      password.length > 100 ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*(),.?":{}|<>]/.test(password)
    ) {
      toast.error(
        "Le mot de passe doit avoir 8 à 100 caractères, une majuscule, un chiffre et un caractère spécial."
      )
      return
    }

    setLoading(true)
    try {
      const response = await api.post("/auth/reset-password", {
        token,
        new_password: password,
      })
      toast.success(response.data.message)
      router.push("/login")
    } catch (error: unknown) {
      const detail = axios.isAxiosError<{ detail?: string }>(error)
        ? error.response?.data?.detail
        : undefined
      toast.error(
        detail ||
          "Impossible de réinitialiser le mot de passe."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageWrapper>
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 p-6">
        <section className="w-full max-w-md rounded-3xl bg-white/10 p-8 text-white shadow-2xl backdrop-blur-md sm:p-10">
          <h1 className="mb-2 text-3xl font-bold">Nouveau mot de passe</h1>
          <p className="mb-6 text-white/80">
            Choisis un mot de passe contenant une majuscule, un chiffre et un
            caractère spécial.
          </p>

          {!tokenLoaded ? (
            <p className="text-white/80">Vérification du lien...</p>
          ) : !token ? (
            <div className="space-y-5">
              <p className="rounded-xl bg-white/10 p-4 text-sm">
                Le lien est invalide ou incomplet. Demande un nouveau lien de
                réinitialisation.
              </p>
              <Link
                href="/forgot-password"
                className="block rounded-xl bg-white px-4 py-3 text-center font-semibold text-violet-700 transition hover:bg-white/90"
              >
                Demander un nouveau lien
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="password" className="mb-2 block font-medium">
                  Nouveau mot de passe
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block font-medium"
                >
                  Confirmer le mot de passe
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-violet-700 transition hover:bg-white/90 disabled:opacity-50"
              >
                {loading ? "Enregistrement..." : "Changer le mot de passe"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-white/80">
            <Link href="/login" className="font-semibold text-white hover:underline">
              Retour à la connexion
            </Link>
          </p>
        </section>
      </main>
    </PageWrapper>
  )
}
