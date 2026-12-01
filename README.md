# Neeshanz Mobile App

Expo (React Native) app for neeshanz.com. Black and white, light and dark. Login is optional.

## Run (development)

```bash
# 1) website + API (project root) — reads MONGO_URI from ../.env, port 4000
npm run dev

# 2) app
cd mobile-app
npm install
npx expo start -c
```

Phone and computer must be on the same Wi-Fi. The app finds the API at `http://<your computer>:4000`.

## Environment (`mobile-app/.env`)

| Variable | Meaning |
| --- | --- |
| `EXPO_PUBLIC_IMAGE_URL` | Optional. Where product images are served. Defaults to the API address (files under `/uploads/`) |
| `EXPO_PUBLIC_USE_MOCK` | `1` shows demo data without a server (development only). Orders and login do not work |
| `EXPO_PUBLIC_API_URL` | Optional. Force an API address. Release builds default to `https://neeshanz.com` |

Never put `MONGO_URI` or other secrets here — these values are bundled into the app.

## Before releasing

Deploy the website with the new `app/api/app/` routes and `next.config.mjs`, so `https://neeshanz.com/api/home` responds.

## How it connects to the website

Orders go through the website's own `placeOrder`, so prices, offers, coupons, stock, SMS and admin
notifications behave the same. Payment proof is sent to `/api/orders/[orderId]/payment`. Login is the
website's phone + OTP, or Google (the website's sign-in opened in a browser; keys stay in the root `.env`). Guest orders are remembered on the phone with a per-order secret token.
Wishlist is stored on the phone only.

## Structure

- `app/` screens (`(tabs)` = Home, Categories, Cart, Orders, Account, product list)
- `components/` UI pieces
- `lib/` API client, theme, formatting
- `store/` saved state (cart, login, wishlist, guest address and orders)
