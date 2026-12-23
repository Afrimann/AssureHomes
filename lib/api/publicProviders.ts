export interface PublicProviderCardData {
  provider: {
    name: string;
    imageUrl: string | null;
    email: string | null;
    phone: string | null;
  };
  business: {
    name: string;
    logoUrl: string | null;
    description: string | null;
    category: string | null;
    address: string | null;
  };
  bankDetails: {
    bankName: string | null;
    accountName: string | null;
    accountNumber: string | null;
  } | null;
}

export interface PublicProviderAd {
  id: string | number;
  title: string;
  description: string | null;
  price: string | null;
  status: string | null;
  listingType: string | null;
  category: string | null;
  location: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  photos: string[];
  videos: string[];
}

export class PublicProviderApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "PublicProviderApiError";
  }
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function getString(record: JsonRecord | null, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function getNumber(record: JsonRecord, key: string): number | null {
  const value = record[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function getStringArray(...values: unknown[]): string[] {
  const value =
    values.find((item) => Array.isArray(item) && item.length > 0) ??
    values.find(Array.isArray);
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && !!item.trim())
    : [];
}

function getApiBaseUrl(): string {
  const configuredBase =
    process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
  if (!configuredBase) {
    throw new Error(
      "Configure NEXT_PUBLIC_API_URL or NEXT_PUBLIC_BASE_URL to load public provider pages.",
    );
  }

  const trimmedBase = configuredBase.trim().replace(/\/+$/, "");
  return /\/api$/i.test(trimmedBase) ? trimmedBase : `${trimmedBase}/api`;
}

function getEndpoint(token: string, resource: "card" | "ads"): string {
  return `${getApiBaseUrl()}/public/providers/${encodeURIComponent(token)}/${resource}`;
}

async function readJson(response: Response): Promise<unknown> {
  const responseText = await response.text();
  if (!responseText) {
    if (!response.ok) return null;
    throw new Error("Public provider endpoint returned an empty response.");
  }

  try {
    return JSON.parse(responseText) as unknown;
  } catch {
    if (!response.ok) return null;
    throw new Error("Public provider endpoint returned invalid JSON.");
  }
}

function createApiError(status: number, payload: unknown): PublicProviderApiError {
  const root = asRecord(payload);
  const data = asRecord(root?.data);
  const nestedError = asRecord(root?.error) ?? asRecord(data?.error);
  const code =
    status === 404
      ? "PROVIDER_NOT_FOUND"
      : status === 403
        ? "CARD_DISABLED"
        : getString(root, "code", "error_code") ??
          getString(nestedError, "code", "error_code") ??
          "PUBLIC_PROVIDER_ERROR";
  const message =
    getString(root, "message") ??
    getString(nestedError, "message") ??
    `Public provider request failed with status ${status}.`;

  return new PublicProviderApiError(message, status, code);
}

async function fetchPublicResource(
  token: string,
  resource: "card" | "ads",
): Promise<unknown> {
  if (!token.trim()) throw new Error("A provider token is required.");

  const response = await fetch(getEndpoint(token, resource), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const payload = await readJson(response);

  if (!response.ok) throw createApiError(response.status, payload);
  return payload;
}

function normalizeCard(payload: unknown): PublicProviderCardData {
  const root = asRecord(payload);
  const data = asRecord(root?.data) ?? root;
  const card =
    asRecord(data?.business_card) ?? asRecord(data?.card) ?? data;

  if (!card) {
    throw new Error("Public provider card response is not an object.");
  }

  const business =
    asRecord(card.business) ?? asRecord(data?.business) ?? card;
  const provider =
    asRecord(card.provider) ??
    asRecord(card.user) ??
    asRecord(data?.provider) ??
    asRecord(business.user);
  const contact = asRecord(card.contact) ?? asRecord(data?.contact);
  const bank =
    asRecord(card.bank_details) ??
    asRecord(data?.bank_details) ??
    asRecord(business.bank_details);
  const nestedBank = asRecord(bank?.bank);
  const businessName = getString(business, "business_name", "name");

  if (!businessName) {
    throw new Error("Public provider card is missing its business name.");
  }

  const firstName =
    getString(provider, "first_name") ?? getString(card, "provider_first_name");
  const lastName =
    getString(provider, "last_name") ?? getString(card, "provider_last_name");
  const combinedName = [firstName, lastName].filter(Boolean).join(" ");
  const name =
    getString(provider, "full_name", "name") ??
    getString(card, "provider_name", "provider_full_name") ??
    (combinedName || "Provider");
  const category = asRecord(business.category);
  const categoryName =
    getString(category, "name") ??
    (typeof business.category === "string" ? business.category : null) ??
    getString(business, "category_name");
  const phone =
    getString(provider, "phone_e164", "phone") ??
    getString(card, "provider_phone_e164", "provider_phone") ??
    getString(contact, "phone_e164", "phone") ??
    getString(business, "phone_e164", "phone");

  return {
    provider: {
      name,
      imageUrl:
        getString(provider, "profile_image_url", "photo_url") ??
        getString(card, "provider_image_url", "profile_image_url"),
      email:
        getString(provider, "email") ??
        getString(card, "provider_email") ??
        getString(contact, "email") ??
        getString(business, "email"),
      phone,
    },
    business: {
      name: businessName,
      logoUrl: getString(business, "logo", "business_logo", "logo_url"),
      description: getString(business, "description"),
      category: categoryName,
      address:
        [
          getString(business, "address_line1"),
          getString(business, "address_line2"),
          getString(business, "city"),
          getString(business, "state"),
          getString(business, "country"),
        ]
          .filter(Boolean)
          .join(", ") || null,
    },
    bankDetails: bank
      ? {
          bankName:
            getString(bank, "bank_name", "name") ??
            getString(nestedBank, "name") ??
            (typeof bank.bank === "string" ? bank.bank : null),
          accountName: getString(bank, "account_name", "account_holder"),
          accountNumber: getString(bank, "account_number"),
        }
      : null,
  };
}

export async function getPublicProviderCard(
  token: string,
): Promise<PublicProviderCardData> {
  return normalizeCard(await fetchPublicResource(token, "card"));
}

function findAds(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;

  const root = asRecord(payload);
  const data = root?.data;
  const dataRecord = asRecord(data);
  const provider = asRecord(root?.provider) ?? asRecord(dataRecord?.provider);
  const candidates = [
    root?.ads,
    data,
    dataRecord?.ads,
    dataRecord?.data,
    dataRecord?.items,
    provider?.ads,
  ];
  const ads = candidates.find(Array.isArray);

  if (!Array.isArray(ads)) {
    throw new Error("Public provider ads response does not contain an ads list.");
  }
  return ads;
}

function normalizeAd(value: unknown, index: number): PublicProviderAd {
  const ad = asRecord(value);
  const id = ad?.id;
  const title = getString(ad, "title");

  if (
    !ad ||
    (typeof id !== "string" && typeof id !== "number") ||
    !title
  ) {
    throw new Error(`Public provider ads response contains an invalid ad at index ${index}.`);
  }

  const category = asRecord(ad.category);
  const price = ad.price;
  const status = getString(ad, "status");

  return {
    id,
    title,
    description: getString(ad, "description"),
    price:
      typeof price === "string"
        ? price
        : typeof price === "number"
          ? String(price)
          : null,
    status,
    listingType: getString(ad, "listing_type"),
    category:
      getString(category, "name") ??
      (typeof ad.category === "string" ? ad.category : null),
    location:
      [
        getString(ad, "area", "street"),
        getString(ad, "lga"),
        getString(ad, "state"),
        getString(ad, "country"),
      ]
        .filter(Boolean)
        .join(", ") || null,
    bedrooms: getNumber(ad, "bedrooms"),
    bathrooms: getNumber(ad, "bathrooms"),
    photos: getStringArray(ad.photo_urls, ad.photos),
    videos: getStringArray(ad.video_urls, ad.videos),
  };
}

export async function getPublicProviderAds(
  token: string,
): Promise<PublicProviderAd[]> {
  const payload = await fetchPublicResource(token, "ads");
  return findAds(payload).map(normalizeAd);
}
