# Public provider pages

## Routes and access

- `/provider/[token]` displays the provider's public business card.
- `/provider/[token]/ads` displays the provider's approved ads and services.
- These token routes bypass the provider login/role redirect. Existing provider dashboard routes remain protected.
- The backend remains responsible for creating the public token and sending its business-card link/QR code.

## API integration

The pages make unauthenticated `GET` requests to `/api/public/providers/{token}/card` and `/api/public/providers/{token}/ads`. Requests are not cached so disabled cards and listing updates are reflected on refresh. `NEXT_PUBLIC_API_URL` may point to the API root including `/api`; when absent, the pages use `NEXT_PUBLIC_BASE_URL` and add `/api` if needed.

Service providers can request their personal business card from the **My Profile** dialog. The frontend sends an authenticated `POST` to `/api/service-provider/business-card/email` with the bearer token and no request body. On success, it prompts the provider to check their email and follow the instructions; the backend remains responsible for creating the token, generating the QR code, and sending the email.

Responses may be wrapped in `data` or returned directly. Card normalization reads provider/user, business, contact, and bank-details records; the ads endpoint accepts an ads list directly or in a common `data`/`ads` envelope. Update the normalizer if the backend response contract changes.

HTTP 404 and 403 are shown as provider-not-found and card-disabled states. Other request or response-shape errors are shown explicitly. A successful empty ads list gets a dedicated empty state. Missing category, address, contact, or bank details are handled without breaking the page.

Media is rendered from the absolute URLs supplied by the backend. Photos appear in a responsive grid and video URLs use native controls.
