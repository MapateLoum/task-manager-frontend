"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import axios from "axios"
import api from "@/services/api"
import toast from "react-hot-toast"
import AuthPageShell from "@/components/AuthPageShell"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [token, setToken] = useState("")
  const [tokenLoaded, setTokenLoaded] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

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

    setErrorMessage("")
    setLoading(true)
    try {
      const response = await api.post("/auth/reset-password", {
        token,
        new_password: password,
      })
      toast.success(response.data.message)
      router.push("/login")
    } catch (error: unknown) {
      const requestError = axios.isAxiosError<{ detail?: string }>(error)
      const detail = requestError ? error.response?.data?.detail : undefined
      setErrorMessage(
        detail === "La réinitialisation par email n'est pas configurée."
          ? "La récupération par email est momentanément indisponible. Réessaie plus tard."
          : detail ||
              (requestError && !error.response
                ? "Le serveur ne répond pas. Il est peut-être en cours de redéploiement ; réessaie dans quelques instants."
                : "Impossible de réinitialiser le mot de passe.")
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPageShell
      title="Nouveau mot de passe"
      description="Choisis un mot de passe sécurisé avec au moins 8 caractères, une majuscule, un chiffre et un caractère spécial."
      footer={
        <Link
          href="/login"
          className="text-sm font-semibold text-violet-700 transition hover:text-violet-900"
        >
          Retour à la connexion
        </Link>
      }
    >
      {!tokenLoaded ? (
        <p role="status" className="text-sm text-slate-600">
          Vérification du lien...
        </p>
      ) : !token ? (
        <div className="space-y-5">
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Ce lien est invalide ou incomplet. Demande un code de vérification
            pour réinitialiser ton mot de passe.
          </p>
          <Link
            href="/forgot-password"
            className="block w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 text-center font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5"
          >
            Demander un code
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800"
            >
              <p className="font-semibold">
                Le mot de passe n’a pas pu être changé
              </p>
              <p className="mt-1">{errorMessage}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Nouveau mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm font-semibold text-slate-800"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Enregistrement..." : "Changer le mot de passe"}
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
