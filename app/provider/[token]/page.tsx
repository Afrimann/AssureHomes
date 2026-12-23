import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getPublicProviderCard } from "@/lib/api/publicProviders";
import { PublicProviderRequestState, PublicProviderShell } from "../_components/PublicProviderShell";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function PublicProviderCardPage({ params }: PageProps) {
  const { token } = await params;
  let card;

  try {
    card = await getPublicProviderCard(token);
  } catch (error) {
    return (
      <PublicProviderRequestState
        error={error}
        retryHref={`/provider/${encodeURIComponent(token)}`}
      />
    );
  }

  const initials =
    card.provider.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "P";
  const phoneLink = card.provider.phone?.replace(/[^\d+]/g, "");
  const adsHref = `/provider/${encodeURIComponent(token)}/ads`;

  return (
    <PublicProviderShell>
      <div className="mx-auto max-w-4xl">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600 px-6 py-10 text-white sm:px-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/30 bg-white/10">
                {card.business.logoUrl ? (
                  <Image
                    src={card.business.logoUrl}
                    alt={`${card.business.name} logo`}
                    fill
                    sizes="96px"
                    unoptimized
                    className="object-contain p-2"
                  />
                ) : (
                  <span className="text-3xl font-bold" aria-hidden="true">
                    {card.business.name[0]?.toUpperCase() || "B"}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="mb-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
                  {card.business.category || "General"}
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {card.business.name}
                </h1>
                {card.business.description && (
                  <p className="mt-3 max-w-2xl leading-7 text-blue-50">
                    {card.business.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 sm:flex-col sm:items-center">
                <Avatar className="size-16 border-2 border-white/70">
                  <AvatarImage
                    src={card.provider.imageUrl || undefined}
                    alt={card.provider.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-white text-lg font-bold text-blue-800">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-semibold text-blue-50 sm:text-center">
                  {card.provider.name}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-2">
            <section aria-labelledby="business-details-heading">
              <h2
                id="business-details-heading"
                className="text-lg font-bold text-slate-900"
              >
                Business details
              </h2>
              {card.business.address && (
                <p className="mt-3 leading-6 text-slate-600">
                  {card.business.address}
                </p>
              )}
              {!card.business.address && (
                <p className="mt-3 text-sm text-slate-500">
                  Business address not provided.
                </p>
              )}

              <h2 className="mt-7 text-lg font-bold text-slate-900">
                Contact
              </h2>
              <div className="mt-3 flex flex-col items-start gap-2 text-sm">
                {card.provider.phone && phoneLink && (
                  <a
                    href={`tel:${phoneLink}`}
                    className="font-semibold text-[var(--primary-color)] hover:underline"
                  >
                    {card.provider.phone}
                  </a>
                )}
                {card.provider.email && (
                  <a
                    href={`mailto:${card.provider.email}`}
                    className="break-all font-semibold text-[var(--primary-color)] hover:underline"
                  >
                    {card.provider.email}
                  </a>
                )}
                {!card.provider.phone && !card.provider.email && (
                  <p className="text-slate-500">Contact details not provided.</p>
                )}
              </div>
            </section>

            <section aria-labelledby="bank-details-heading">
              <h2
                id="bank-details-heading"
                className="text-lg font-bold text-slate-900"
              >
                Bank details
              </h2>
              {card.bankDetails ? (
                <dl className="mt-3 space-y-3">
                  {card.bankDetails.bankName && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Bank
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-slate-800">
                        {card.bankDetails.bankName}
                      </dd>
                    </div>
                  )}
                  {card.bankDetails.accountName && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Account name
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-slate-800">
                        {card.bankDetails.accountName}
                      </dd>
                    </div>
                  )}
                  {card.bankDetails.accountNumber && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Account number
                      </dt>
                      <dd className="mt-1 font-mono text-sm font-medium text-slate-800">
                        {card.bankDetails.accountNumber}
                      </dd>
                    </div>
                  )}
                  {!card.bankDetails.bankName &&
                    !card.bankDetails.accountName &&
                    !card.bankDetails.accountNumber && (
                      <dd className="text-sm text-slate-500">
                        Bank details not provided.
                      </dd>
                    )}
                </dl>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Bank details not provided.
                </p>
              )}
            </section>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-6 py-6 sm:px-10">
            <Link
              href={adsHref}
              className="inline-flex w-full items-center justify-center rounded-xl bg-[var(--primary-color)] px-6 py-3.5 text-center font-semibold text-white transition hover:opacity-90 sm:w-auto"
            >
              View My Ads &amp; Services
            </Link>
          </div>
        </section>
      </div>
    </PublicProviderShell>
  );
}
