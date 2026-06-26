/**
 * Glow Studio — Booking backend with WhatsApp Cloud API
 * ---------------------------------------------------------
 * This sends the booking message AUTOMATICALLY (no customer action needed)
 * using Meta's official WhatsApp Business Cloud API.
 *
 * SETUP STEPS:
 * 1. Go to https://developers.facebook.com and create a Meta App (type: Business).
 * 2. Add the "WhatsApp" product to the app.
 * 3. In WhatsApp > API Setup, you'll get:
 *      - A temporary access token (or generate a permanent one via System User)
 *      - A "Phone Number ID" (this is YOUR business WhatsApp number, used to send)
 * 4. Add the studio owner's personal WhatsApp number as a verified "recipient"
 *    while in test mode, OR submit for App Review to message any number.
 * 5. Fill in the .env values below.
 * 6. Run: npm install && node server.js
 *
 * The frontend (index.html) can POST booking data to this server's
 * /api/bookings endpoint instead of (or in addition to) the wa.me link.
 */

const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const {
  WHATSAPP_TOKEN,        // permanent or temporary access token from Meta
  PHONE_NUMBER_ID,       // your business number's Phone Number ID
  OWNER_WHATSAPP_NUMBER = "916302328618", // studio owner's number to receive bookings, e.g. 919999999999
  PORT = 3000,
} = process.env;

// In-memory store for demo purposes — swap with a real DB (MongoDB, Postgres, etc.) in production.
const bookings = [];

app.post("/api/bookings", async (req, res) => {
  try {
    const { name, phone, date, time, service, location, people, notes } = req.body;

    if (!name || !phone || !date || !time || !service) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const booking = {
      id: Date.now(),
      name, phone, date, time, service, location, people, notes,
      createdAt: new Date().toISOString(),
    };
    bookings.push(booking);

    const message =
`*New Makeup Appointment Request*

*Name:* ${name}
*Phone:* ${phone}
*Service:* ${service}
*Date:* ${date}
*Time:* ${time}
*Location:* ${location || "—"}
*People:* ${people || 1}
*Notes:* ${notes || "—"}`;

    await axios.post(
      `https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: 917661869592,
        type: "text",
        text: { body: message },
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json({ success: true, booking });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Failed to send WhatsApp message." });
  }
});

app.get("/api/bookings", (req, res) => {
  res.json(bookings);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
