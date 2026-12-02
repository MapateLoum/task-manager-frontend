"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import axios from "axios"
import api from "@/services/api"
import AuthPageShell from "@/components/AuthPageShell"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")
    setLoading(true)
    try {
      await api.post("/auth/forgot-password", { email })
      setSubmitted(true)
    } catch (error: unknown) {
      const requestError = axios.isAxiosError<{ detail?: string }>(error)
      const detail = requestError ? error.response?.data?.detail : undefined
      setErrorMessage(
        detail === "La réinitialisation par email n'est pas configurée."
          ? "La récupération par email est momentanément indisponible. Réessaie plus tard."
          : detail ||
              (requestError && !error.response
                ? "Le serveur de récupération ne répond pas. Il est peut-être en cours de redéploiement ; réessaie dans quelques instants."
                : "Impossible d'envoyer la demande pour le moment.")
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPageShell
      title="Mot de passe oublié ?"
      description="Entre l’adresse email de ton compte. Si elle est associée à un compte, nous t’enverrons un lien temporaire pour choisir un nouveau mot de passe."
      footer={
        <Link
          href="/login"
          className="text-sm font-semibold text-violet-700 transition hover:text-violet-900"
        >
          Retour à la connexion
        </Link>
      }
    >
      {submitted ? (
        <div
          role="status"
          className="flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"
        >
          <svg
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="m5 12 4 4L19 6"
            />
          </svg>
          <p>
            Si un compte est associé à cette adresse, un lien va être envoyé.
            Pense à vérifier tes courriers indésirables.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800"
            >
              <p className="font-semibold">La demande n’a pas pu être envoyée</p>
              <p className="mt-1">{errorMessage}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Adresse email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10"
              placeholder="ton@email.com"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Envoi en cours..." : "Envoyer le lien"}
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
