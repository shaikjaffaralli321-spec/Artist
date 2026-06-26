# Glow Studio — Makeup Appointment Booking → WhatsApp

A booking website where customer form submissions go straight to your WhatsApp.

## Files

```
makeup-booking/
├── index.html              ← the booking website (works standalone, no backend needed)
└── backend/
    ├── server.js            ← optional backend for fully automatic sending (WhatsApp Cloud API)
    ├── package.json
    └── .env.example
```

## Option 1 — Quick & free (already working, no setup)

Open `index.html` in a browser (or upload it to any static host: Netlify, Vercel, GitHub Pages,
or your own server).

1. Open `index.html` and change this line near the bottom:
   ```js
   const WHATSAPP_NUMBER = "916302328618"; // <-- put your real WhatsApp number here
   ```
   Use the international format with country code, no `+`, no spaces, no dashes.
   Example: for an Indian number +91 63023 28618 → `916302328618`

2. That's it. When a customer fills the form and taps **Send to WhatsApp**, their browser opens
   WhatsApp (app or web) with a pre-filled message containing all their booking details. They tap
   send, and you receive it on your phone instantly.

**Pros:** free, zero setup, works in 2 minutes.
**Cons:** the customer has to tap "send" themselves in WhatsApp (one extra tap); requires them to
have WhatsApp installed/accessible.

## Option 2 — Fully automatic (no tap needed from customer)

This uses Meta's official **WhatsApp Business Cloud API** so the message is sent to you
automatically the instant the form is submitted — the customer never sees WhatsApp at all.

### Setup

1. Go to https://developers.facebook.com/ → create a **Business** app.
2. Add the **WhatsApp** product.
3. Under **WhatsApp → API Setup** you'll find:
   - A temporary **Access Token** (valid 24h) — for production, create a **System User** with a
     permanent token under Business Settings.
   - Your **Phone Number ID**.
4. While your app is in development mode, add the receiving number (your studio's personal
   WhatsApp) as a verified test recipient under **API Setup → To**.
   - To message any customer number automatically (not just your own), you'd submit the app for
     **App Review** with the `whatsapp_business_messaging` permission, and use approved message
     templates for the first contact in a 24-hour window (Meta's policy for business-initiated
     messages). For a simple "booking lands in my own WhatsApp" use case, you don't need this —
     you're sending TO yourself, not to customers.
5. Copy `backend/.env.example` to `backend/.env` and fill in:
   ```
   WHATSAPP_TOKEN=your_access_token
   PHONE_NUMBER_ID=your_phone_number_id
   OWNER_WHATSAPP_NUMBER=916302328618   <-- your number, receives the bookings
   ```
6. Install and run:
   ```bash
   cd backend
   npm install
   node server.js
   ```
   Server runs at `http://localhost:3000`.

7. In `index.html`, uncomment the `fetch(...)` block at the bottom of the `<script>` and point
   it to your deployed backend URL, e.g.:
   ```js
   fetch("https://your-backend-url.com/api/bookings", { ... })
   ```

### Deploying the backend

Any Node host works: Render, Railway, Fly.io, a VPS, etc.
- Push the `backend/` folder to a repo.
- Set the same environment variables in your host's dashboard.
- Run `npm install && npm start`.

## Customizing the website

- Colors, fonts, and copy are all in the `<style>` block and HTML of `index.html` — it's a single
  self-contained file, easy to edit.
- Service options are in the `serviceChips` div — add/remove `<div class="service-chip">` entries
  as needed.
- To add date/time validation (e.g. block past dates or Sundays), add a simple JS check inside the
  form's submit handler before building the WhatsApp message.

## Notes on WhatsApp's rules

- The free `wa.me` link method (Option 1) has no restrictions — it's just a normal WhatsApp chat
  link, like the "click to chat" feature anyone can use.
- The Cloud API (Option 2) is meant for *businesses messaging customers*. Since here you're using
  it to message **yourself** with new bookings, there's no template/approval requirement — that
  requirement only kicks in if you want to message the *customer* back outside a 24-hour window.
