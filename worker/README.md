# DRA Email OTP Verification Worker Setup

This Cloudflare Worker sends real single-use **6-digit email OTP verification codes** using **Cloudflare KV** + **Resend**.

> **Security:** Never place `RESEND_API_KEY` inside the frontend `config/api.js`! Keep it strictly as a Cloudflare Worker secret.

## 1. Prerequisites
- A [Cloudflare](https://dash.cloudflare.com/) account (free tier works great!).
- A [Resend](https://resend.com/) account with your domain verified for sending email.
- Node.js 20+ installed locally.

## 2. Configure the Worker
```bash
cd worker
cp wrangler.toml.example wrangler.toml
npm install -g wrangler
npx wrangler login
```

Create the KV namespace:
```bash
npx wrangler kv namespace create OTP_KV
```
Paste the returned `id` into `worker/wrangler.toml`.

Edit `ALLOWED_ORIGINS` in `wrangler.toml` to match your exact frontend URLs (e.g., `https://date-auth.yourdomain.com,https://youruser.github.io`), and set `FROM_EMAIL` to your verified Resend sender address.

## 3. Add Your Resend API Key Secret
```bash
npx wrangler secret put RESEND_API_KEY
```

## 4. Deploy
```bash
npx wrangler deploy
```
Copy the deployed Worker URL (e.g., `https://dra-otp-worker.yourname.workers.dev`) into `config/api.js` as `otpEndpoint`, ensuring `devPreviewMode: false`.

## 5. Custom API Subdomain (Optional)
In the Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Domains & Routes, you can attach `api.yourdomain.com` for clean first-party URLs.
