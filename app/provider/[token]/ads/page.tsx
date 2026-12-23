import Image from "next/image";
import Link from "next/link";
import {
  getPublicProviderAds,
  type PublicProviderAd,
} from "@/lib/api/publicProviders";
import {
  PublicProviderRequestState,
  PublicProviderShell,
} from "../../_components/PublicProviderShell";

interface PageProps {
  params: Promise<{ token: string }>;
}

function isApproved(ad: PublicProviderAd): boolean {
  return !ad.status || ad.status.toLowerCase() === "approved";
}

function PublicAdCard({ ad }: { ad: PublicProviderAd }) {
  const [mainPhoto, ...additionalPhotos] = ad.photos;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {mainPhoto ? (
        <div className="relative aspect-[16/10] bg-slate-100">
          <Image
            src={mainPhoto}
            alt={ad.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px"
            unoptimized
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-slate-100 text-sm text-slate-500">
          No photos available
        </div>
      )}

      {additionalPhotos.length > 0 && (
        <div className="grid grid-cols-4 gap-1 border-b border-slate-100 bg-slate-100">
          {additionalPhotos.slice(0, 4).map((photo, index) => (
            <div key={`${photo}-${index}`} className="relative aspect-[4/3]">
              <Image
                src={photo}
                alt={`${ad.title}, photo ${index + 2}`}
                fill
                sizes="(max-width: 768px) 25vw, 140px"
                unoptimized
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="min-w-0 flex-1 text-xl font-bold text-slate-900">
            {ad.title}
          </h2>
          {ad.price && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-[var(--primary-color)]">
              {ad.price}
            </span>
          )}
        </div>
        {(ad.category || ad.listingType) && (
          <p className="mt-2 text-sm font-medium text-slate-500">
            {[ad.category, ad.listingType].filter(Boolean).join(" · ")}
          </p>
        )}
        {ad.location && (
          <p className="mt-3 text-sm text-slate-600">{ad.location}</p>
        )}
        {ad.description && (
          <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
            {ad.description}
          </p>
        )}
        {(ad.bedrooms !== null || ad.bathrooms !== null) && (
          <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
            {ad.bedrooms !== null && <span>{ad.bedrooms} bedrooms</span>}
            {ad.bathrooms !== null && <span>{ad.bathrooms} bathrooms</span>}
          </div>
        )}
        {ad.videos.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {ad.videos.map((video, index) => (
              <video
                key={`${video}-${index}`}
                controls
                preload="metadata"
                className="w-full rounded-lg bg-black"
                aria-label={`${ad.title} video ${index + 1}`}
              >
                <source src={video} />
                Your browser does not support embedded video.
              </video>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default async function PublicProviderAdsPage({ params }: PageProps) {
  const { token } = await params;
  let ads: PublicProviderAd[];

  try {
    ads = await getPublicProviderAds(token);
  } catch (error) {
    return (
      <PublicProviderRequestState
        error={error}
        retryHref={`/provider/${encodeURIComponent(token)}/ads`}
      />
    );
  }

  const approvedAds = ads.filter(isApproved);

  return (
    <PublicProviderShell>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary-color)]">
            Provider listings
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Ads &amp; Services
          </h1>
          <p className="mt-2 text-slate-600">
            Approved listings from this provider.
          </p>
        </div>
        <Link
          href={`/provider/${encodeURIComponent(token)}`}
          className="text-sm font-semibold text-[var(--primary-color)] hover:underline"
        >
          Back to business card
        </Link>
      </div>

      {approvedAds.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            No services listed
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            This provider has no approved ads or services available right now.
          </p>
        </section>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {approvedAds.map((ad) => (
            <PublicAdCard key={ad.id} ad={ad} />
          ))}
        </div>
      )}
    </PublicProviderShell>
  );
}
