import Link from "next/link";
import type { ReactNode } from "react";
import { PublicProviderApiError } from "@/lib/api/publicProviders";

export function PublicProviderShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="text-xl font-bold tracking-tight">
            <span className="font-normal text-slate-700">Assure</span>{" "}
            <span className="text-[var(--primary-color)]">Homes</span>
          </Link>
          <span className="hidden text-sm text-slate-500 sm:block">
            Provider information
          </span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </main>
      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
        Public provider profile · Assure Homes
      </footer>
    </div>
  );
}

export function PublicProviderRequestState({
  error,
  retryHref,
}: {
  error: unknown;
  retryHref: string;
}) {
  const apiError =
    error instanceof PublicProviderApiError ? error : null;
  const isMissing = apiError?.code === "PROVIDER_NOT_FOUND";
  const isDisabled = apiError?.code === "CARD_DISABLED";
  const title = isMissing
    ? "Provider not found"
    : isDisabled
      ? "Card not available"
      : "Unable to load provider information";
  const message = isMissing
    ? "This provider link is invalid or has expired."
    : isDisabled
      ? "This provider has temporarily disabled their public business card."
      : error instanceof Error
        ? error.message
        : "Please try again in a moment.";

  return (
    <PublicProviderShell>
      <section
        role="alert"
        className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
      >
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-blue-50 text-2xl text-[var(--primary-color)]">
          !
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
        {!isMissing && !isDisabled && (
          <a
            href={retryHref}
            className="mt-6 inline-flex rounded-lg bg-[var(--primary-color)] px-5 py-3 font-semibold text-white transition hover:opacity-90"
          >
            Try again
          </a>
        )}
        <Link
          href="/"
          className="mt-6 block text-sm font-semibold text-[var(--primary-color)] hover:underline"
        >
          Return to Assure Homes
        </Link>
      </section>
    </PublicProviderShell>
  );
}
