import type { ReactNode } from "react"

interface AuthPageShellProps {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

export default function AuthPageShell({
  title,
  description,
  children,
  footer,
}: AuthPageShellProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-indigo-500/25 blur-3xl"
      />

      <section className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-white shadow-2xl shadow-black/30 md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-800 p-10 text-white md:flex lg:p-12">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-20 h-72 w-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-36 -left-24 h-80 w-80 rounded-full border border-white/10"
          />

          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                <svg
                  aria-hidden="true"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="m9 12 2 2 4-4"
                  />
                </svg>
              </span>
              <span className="text-lg font-semibold tracking-wide">
                Task Manager
              </span>
            </div>
          </div>

          <div className="relative max-w-sm">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-violet-200">
              Sécurité du compte
            </p>
            <p className="text-3xl font-semibold leading-tight">
              Reprends le contrôle de ton espace de travail.
            </p>
            <p className="mt-4 leading-7 text-white/75">
              Nous t&apos;aidons à retrouver l&apos;accès à ton compte en toute
              sécurité.
            </p>
          </div>

          <p className="relative text-sm text-white/60">
            Un code à usage unique, une procédure sécurisée.
          </p>
        </aside>

        <div className="flex min-h-[560px] flex-col justify-center px-6 py-10 sm:px-10 md:px-12 lg:px-16">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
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
                  strokeWidth={1.8}
                  d="M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="m9 12 2 2 4-4"
                />
              </svg>
            </span>
            <span className="font-semibold text-slate-900">Task Manager</span>
          </div>

          <header>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-lg leading-6 text-slate-600">
              {description}
            </p>
          </header>

          <div className="mt-8">{children}</div>
          <div className="mt-8 border-t border-slate-100 pt-6">{footer}</div>
        </div>
      </section>
    </main>
  )
}
