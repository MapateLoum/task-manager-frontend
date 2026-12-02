"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import axios from "axios"
import api from "@/services/api"
import toast from "react-hot-toast"
import PageWrapper from "@/components/PageWrapper"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    try {
      const response = await api.post("/auth/forgot-password", { email })
      setSubmitted(true)
      toast.success(response.data.message)
    } catch (error: unknown) {
      const detail = axios.isAxiosError<{ detail?: string }>(error)
        ? error.response?.data?.detail
        : undefined
      toast.error(
        detail ||
          "Impossible d'envoyer la demande pour le moment."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageWrapper>
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 p-6">
        <section className="w-full max-w-md rounded-3xl bg-white/10 p-8 text-white shadow-2xl backdrop-blur-md sm:p-10">
          <h1 className="mb-2 text-3xl font-bold">Mot de passe oublié ?</h1>
          <p className="mb-6 text-white/80">
            Saisis l&apos;adresse email de ton compte. Si elle est associée à un
            compte, tu recevras un lien temporaire pour choisir un nouveau mot
            de passe.
          </p>

          {submitted ? (
            <div className="rounded-xl bg-white/10 p-4 text-sm">
              Si un compte est associé à cette adresse, un lien de
              réinitialisation va être envoyé. Vérifie aussi tes courriers
              indésirables.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block font-medium">
                  Adresse email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="ton@email.com"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-violet-700 transition hover:bg-white/90 disabled:opacity-50"
              >
                {loading ? "Envoi en cours..." : "Envoyer le lien"}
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
