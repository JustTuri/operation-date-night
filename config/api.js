/**
 * API & FEATURE FLAGS CONFIGURATION
 * ---------------------------------------------------------------------------
 * Real email OTP verification uses the Cloudflare Worker in /worker/.
 * IMPORTANT: NEVER put Resend/API keys in this frontend file!
 * Only the public Worker endpoint URL belongs here.
 */
export const apiConfig = {
  // Replace with your deployed Cloudflare Worker URL, e.g.:
  // 'https://dra-otp-worker.your-subdomain.workers.dev'
  otpEndpoint: 'https://dra-otp-worker.tuturi.workers.dev',

  // Keep FALSE in production! True bypasses real server OTP only if explicitly
  // set during local UI design previews (it will display a loud warning banner).
  devPreviewMode: false,

  // Email verification settings reflected in UI messaging
  otpLength: 6,
  otpExpiryMinutes: 10,
  resendCooldownSeconds: 60,
  maxVerifyAttempts: 5,

  // Optional debug navigation via ?stage=<id> query parameter (false for real run)
  allowStageQueryJump: false, // turn off

  // Feature toggles for annoying UX & easter eggs
  features: {
    cookieNightmare: true,
    newsletterPopup: true,
    fakeLoaders: true,
    fakeHttpErrors: true,
    chatbot: true,
    timedNotifications: true,
    gooseVirus: true,
    secretBureauB00: true,
    soundEffects: true,
  },
};

