"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import axios from "axios"
import api from "@/services/api"
import AuthPageShell from "@/components/AuthPageShell"

type Step = "email" | "code" | "password" | "success"

function getRequestErrorMessage(error: unknown, fallback: string) {
  const requestError = axios.isAxiosError<{ detail?: unknown }>(error)
  const detail =
    requestError && typeof error.response?.data?.detail === "string"
      ? error.response.data.detail
      : undefined

  if (detail === "La réinitialisation par email n'est pas configurée.") {
    return "La récupération par email est momentanément indisponible. Réessaie plus tard."
  }
  if (detail) {
    return detail
  }
  if (requestError && !error.response) {
    return "Le serveur de récupération ne répond pas. Réessaie dans quelques instants."
  }
  return fallback
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [verificationToken, setVerificationToken] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [step, setStep] = useState<Step>("email")
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [notice, setNotice] = useState("")

  const requestCode = async (isResend = false) => {
    setErrorMessage("")
    setNotice("")
    if (isResend) {
      setResending(true)
    } else {
      setLoading(true)
    }

    try {
      await api.post("/auth/forgot-password", { email })
      setStep("code")
      setNotice(
        "Si un compte est associé à cette adresse, un code a été envoyé. Vérifie aussi tes courriers indésirables."
      )
    } catch (error: unknown) {
      setErrorMessage(
        getRequestErrorMessage(
          error,
          "Impossible d'envoyer le code pour le moment."
        )
      )
    } finally {
      setLoading(false)
      setResending(false)
    }
  }

  const handleEmailSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void requestCode()
  }

  const handleCodeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")
    setNotice("")

    if (!/^\d{6}$/.test(code)) {
      setErrorMessage("Saisis le code à 6 chiffres reçu par email.")
      return
    }

    setLoading(true)
    try {
      const response = await api.post<{ verification_token: string }>(
        "/auth/verify-reset-code",
        { email, code }
      )
      setVerificationToken(response.data.verification_token)
      setCode("")
      setNotice(
        "Code validé. Tu as 15 minutes pour choisir et enregistrer ton nouveau mot de passe."
      )
      setStep("password")
    } catch (error: unknown) {
      setErrorMessage(
        getRequestErrorMessage(error, "Impossible de vérifier le code.")
      )
    } finally {
      setLoading(false)
    }
  }

  const handleResetSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")
    setNotice("")

    if (password !== confirmPassword) {
      setErrorMessage("Les mots de passe ne correspondent pas.")
      return
    }
    if (
      password.length < 8 ||
      password.length > 100 ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*(),.?":{}|<>]/.test(password)
    ) {
      setErrorMessage(
        "Le mot de passe doit avoir 8 à 100 caractères, une majuscule, un chiffre et un caractère spécial."
      )
      return
    }

    setLoading(true)
    try {
      await api.post("/auth/reset-password-verified", {
        verification_token: verificationToken,
        new_password: password,
      })
      setVerificationToken("")
      setPassword("")
      setConfirmPassword("")
      setStep("success")
    } catch (error: unknown) {
      setErrorMessage(
        getRequestErrorMessage(
          error,
          "Impossible de réinitialiser le mot de passe."
        )
      )
    } finally {
      setLoading(false)
    }
  }

  const changeEmail = () => {
    setStep("email")
    setCode("")
    setVerificationToken("")
    setPassword("")
    setConfirmPassword("")
    setErrorMessage("")
    setNotice("")
  }

  return (
    <AuthPageShell
      title={
        step === "email"
          ? "Mot de passe oublié ?"
          : step === "code"
            ? "Vérifie ton email"
            : step === "password"
              ? "Nouveau mot de passe"
              : "Mot de passe modifié"
      }
      description={
        step === "email"
          ? "Entre l’adresse email de ton compte. Nous t’enverrons un code de vérification à 6 chiffres."
          : step === "code"
            ? "Saisis le code reçu par email. Il est valable pendant une heure."
            : step === "password"
              ? "Ton code est vérifié. Tu as 15 minutes pour choisir ton nouveau mot de passe sécurisé."
              : "Ton nouveau mot de passe est enregistré. Tu peux maintenant te connecter."
      }
      footer={
        <Link
          href="/login"
          className="text-sm font-semibold text-violet-700 transition hover:text-violet-900"
        >
          Retour à la connexion
        </Link>
      }
    >
      {step === "success" ? (
        <div
          role="status"
          className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-6 text-emerald-900"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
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
            </span>
            <p className="font-semibold">Réinitialisation terminée</p>
          </div>
          <p>Ton mot de passe a été changé avec succès.</p>
          <Link
            href="/login"
            className="block w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 text-center font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5"
          >
            Se connecter
          </Link>
        </div>
      ) : step === "email" ? (
        <form onSubmit={handleEmailSubmit} className="space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800"
            >
              <p className="font-semibold">Le code n’a pas pu être envoyé</p>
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
            {loading ? "Envoi du code..." : "Recevoir un code"}
          </button>
        </form>
      ) : step === "code" ? (
        <form onSubmit={handleCodeSubmit} className="space-y-5">
          {notice && (
            <div
              role="status"
              className="rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm leading-6 text-violet-900"
            >
              {notice}
            </div>
          )}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800"
            >
              <p className="font-semibold">La réinitialisation a échoué</p>
              <p className="mt-1">{errorMessage}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="code"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Code reçu par email
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-center font-mono text-2xl tracking-[0.5em] text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10"
              placeholder="000000"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Vérification..." : "Vérifier le code"}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={changeEmail}
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Modifier l’adresse email
            </button>
            <button
              type="button"
              onClick={() => void requestCode(true)}
              disabled={resending}
              className="text-sm font-semibold text-violet-700 transition hover:text-violet-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {resending ? "Renvoi..." : "Renvoyer le code"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleResetSubmit} className="space-y-5">
          {notice && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"
            >
              {notice}
            </div>
          )}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800"
            >
              <p className="font-semibold">Le mot de passe n’a pas pu être changé</p>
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
              Confirmer le nouveau mot de passe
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

          <button
            type="button"
            onClick={changeEmail}
            className="w-full text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            Recommencer la vérification
          </button>
        </form>
      )}
    </AuthPageShell>
  )
}
