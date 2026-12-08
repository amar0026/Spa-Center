# Member Voucher – Expo (React Native) App

Built from the 18 provided design screens. **Expo SDK 58 · expo-router · TypeScript · Zustand · react-hook-form + zod.**

## Run it

```bash
npm install
npx expo start -c        # press a (Android) / i (iOS), or scan the QR with Expo Go
```

**Demo login (mock mode):** `john.doe@gmail.com` / `Password@123`
You can also create a new account via Sign Up. Mock data is stored on the device (AsyncStorage).

> Real Google Login needs a **Dev Build** (`npx expo run:android`), not Expo Go.
> Once you add the client IDs to `.env`, the mock Google login switches to the real one automatically.

## Folder structure

```
app/                     # expo-router screens (file = route)
  _layout.tsx            # fonts, splash, auth gate (login <-> app redirect)
  (auth)/                # login, signup, forgot-password
  (tabs)/                # Home, Card, Orders, Profile (bottom tabs)
  buy, renew, add-balance, balance, spending,
  enquiry, receipt, edit-profile, change-password, logout
src/
  theme/                 # colors, fonts (Inter), responsive font scale, spacing, radius, shadow
  components/            # Screen, Button, Input, Segmented, Dropdown, PaymentMethods ...
  store/                 # authStore (session), walletStore (balance/orders/membership)
  services/              # api.ts (axios + mock switch), mockServer, payment, google
  lib/                   # types, catalog (plans/prices), validation (zod), format, storage
```

## Auth
- Token is kept in **expo-secure-store** (AsyncStorage on web). On launch, `bootstrap()` validates it via `/me`.
- `app/_layout.tsx` redirects automatically between the login flow and the app.
- Any 401 from the API logs the user out.

## Connecting a real backend
Set `EXPO_PUBLIC_USE_MOCK=false` and `EXPO_PUBLIC_API_URL=...` in `.env`. The app calls these endpoints with a Bearer token:

| Purpose | Endpoint |
|---|---|
| Login / Register / Google | `POST /auth/login` · `/auth/register` · `/auth/google {idToken}` → `{token, user}` |
| Forgot password | `POST /auth/forgot-password {identifier}` |
| Profile | `GET /me` · `PUT /me` (multipart, avatar) · `PATCH /me/preferences {emailReceipts}` |
| Change password | `POST /me/change-password {current, next}` |
| Wallet | `GET /wallet` → `{balance, membership, transactions[], orders[]}` |
| Top-up | `POST /wallet/topup {amount, method}` → Order |
| Membership | `POST /memberships/buy {tier}` · `POST /memberships/renew {years}` → Order |
| Voucher | `POST /vouchers/buy {amount}` → Order |
| Receipt email / Enquiry | `POST /orders/:id/email-receipt` · `POST /enquiries {type, message}` |

Types live in `src/lib/types.ts`. On errors, return `{ "message": "..." }`; it is shown to the user as-is.

## Still to do on your side
1. **Payment gateway:** `src/services/payment.ts` is a stub. Add Razorpay/Cashfree (Dev Build required). The backend must verify payments before crediting the wallet.
2. **Logo/icon:** cropped from the design PNG (low resolution). Replace `assets/icon.png`, `adaptive-icon.png`, `logo.png` with the original high-res logo.
3. **Terms / Privacy links:** `src/lib/config.ts`.
4. **Notifications (bell):** placeholder only.

## Assumptions (not clear in the design)
- Membership and voucher purchases are paid from the **wallet balance** (hence "Purchase Deduction" in transactions). If the balance is too low, the user is offered "Add Balance". Receipts show Payment Mode "Wallet".
- Renewal prices for Gold come from the design (1,999 / 3,699 / 5,299). Silver and Platinum prices are my own; edit `src/lib/catalog.ts`.
- The **Enquiry** design had a "Payment Options" block that looked like a copy-paste mistake, so it was left out.
- "Balance History" and "View All" both open Spending History.
- Buying a voucher shows a Voucher Code on the receipt (auto-generated in mock mode).
