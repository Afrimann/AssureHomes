# State management and profile media changes

## State management

- Replaced Redux Toolkit and React Redux with a Zustand store in `app/store.ts`.
- Preserved the auth state shape and login, logout, email-verification, and storage-hydration behavior. Browser storage and cookies are accessed only on the client.
- Kept TanStack React Query for server-state caching; Zustand is used only for shared client state.
- Removed the counter slice after confirming it had no consumers.
- Zustand reduces store/provider boilerplate, but is less prescriptive than Redux Toolkit about action organization and debugging conventions.

## Profile images and registration uploads

- Profile dropdowns and profile dialogs use `profile_image_url`; message headers use the conversation user's `photo_url`.
- Avatar components keep initials as the fallback when an image URL is missing or fails to load.
- Registration's optional profile-image and business-logo file controls now have associated labels and styling consistent with adjacent fields. Existing multipart field names (`profile_image` and `business_logo`) are unchanged.
- `User.profile_image_url` and `User.business_logo` allow null values to reflect absent backend media.

## Verification

- `npx tsc --noEmit` passed.
- `npm run build` passed.
- ESLint on changed source files reported no errors when suppressing `react/no-unescaped-entities` for pre-existing text in the customer chat header; it reported existing warnings.
- The full `npm run lint` still fails on existing lint errors elsewhere in the project (15 errors and 146 warnings); unrelated lint issues were left unchanged.
