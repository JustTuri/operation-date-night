/**
 * Official-looking (fictional!) DRA Federal OTP Email Template
 */
export function buildOtpEmail({ code, ttlMinutes = 10 }) {
  const subject = `[FDSA] Official Date Authorization Verification Code: ${code}`;
  const text = [
    'FEDERAL DIGITAL SECURITY ADMINISTRATION (FDSA)',
    'Department of Romantic Affairs — Fictional Security Notice',
    '----------------------------------------------------------------',
    '',
    'Your single-use 6-digit email verification code is:',
    '',
    `    ${code}`,
    '',
    `This code expires in ${ttlMinutes} minutes and can only be used once.`,
    'Return to the Operation Date Night portal to complete Form FDSA-OTP-6.',
    '',
    'If you did not request this verification, you may safely ignore this email',
    '(and assume Agent Honk walked across another keyboard).',
    '',
    'AMOR PER FORMULARIUM.',
  ].join('\n');

  const html = `
    <div style="font-family:Georgia,serif;background:#e5decb;padding:24px;color:#1a1f2b">
      <div style="max-width:520px;margin:0 auto;background:#fcfaf4;border:2px solid #0b1f3a;border-top:8px solid #b42318;padding:24px">
        <p style="font-family:monospace;font-size:11px;letter-spacing:0.1em;color:#556072;margin:0 0 6px">
          FEDERAL DIGITAL SECURITY ADMINISTRATION · FORM FDSA-OTP-6
        </p>
        <h2 style="margin:0 0 12px;color:#0b1f3a;font-size:20px">
          Official Email Verification Code
        </h2>
        <p style="font-family:sans-serif;font-size:14px;line-height:1.5">
          Your federal clearance awaits! Enter this single-use 6-digit code back in the Department of Romantic Affairs portal:
        </p>
        <div style="margin:20px 0;padding:16px;text-align:center;background:#f3e8c8;border:2px dashed #0b1f3a;font-family:monospace;font-size:32px;font-weight:700;letter-spacing:0.35em;color:#0b1f3a">
          ${code}
        </div>
        <p style="font-family:sans-serif;font-size:12px;color:#556072">
          Expires in <strong>${ttlMinutes} minutes</strong> · Single-use only · Do not share with Agent Honk (GS-14).
        </p>
        <hr style="border:none;border-top:1px solid #d5cab3;margin:18px 0" />
        <p style="font-family:monospace;font-size:11px;color:#6e7582;margin:0">
          Fictional agency notice — no real U.S. government affiliation.
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
}

/**
 * Hilarious Federal Romance Gazette — Issue #01 (sent when user clicks "Sure, Spam My Inbox")
 */
export function buildNewsletterEmail() {
  const subject = '[DRA] Federal Romance Gazette — Issue #01 (You Actually Asked For This???)';
  const text = [
    'FEDERAL ROMANCE GAZETTE · ISSUE #01 · TOTALLY OFFICIAL',
    'Department of Romantic Affairs — Quarterly Edition',
    '----------------------------------------------------------------',
    '',
    'CONGRATULATIONS! You are subscriber #1 of 1.',
    '(Unsubscribing still requires a notarized carrier pigeon.)',
    '',
    'TOP STORIES THIS QUARTER:',
    '• TRAVEL DESK: Keys Trip & Graziano’s both awarded 5/5 federal stars.',
    '• MIAMI WATCH: Palacio de los Jugos officially added to Priority Date Docket.',
    '• CULTURE: Juanes & Gorillaz set the bar dangerously high.',
    '• CINEMA: Subcommittee still investigating how Princess Mononoke took three months to finish.',
    '• BUDGET CUTS: Stapler budget slashed to fund Tripping Animals outings.',
    '• WEATHER: High chance of holding hands and yelling Tostone when a dog is in the vicinity.',
    '',
    'LIMITED-TIME COUPON:',
    'Redeem this email for one (1) objectively great date with Arturo.',
    '(Valid at Pari Pari, Pho 79, Palacio de los Jugos, or our next concert.)',
    '',
    'AMOR PER FORMULARIUM.',
  ].join('\n');

  const html = `
    <div style="font-family:Georgia,serif;background:#e5decb;padding:24px;color:#1a1f2b">
      <div style="max-width:560px;margin:0 auto;background:#fcfaf4;border:3px double #0b1f3a;border-top:10px solid #0b1f3a;padding:26px">
        <p style="font-family:monospace;font-size:11px;letter-spacing:0.12em;color:#b42318;margin:0 0 6px;text-transform:uppercase">
          ★ Special Edition · Issue #01 · Subscriber #1 of 1 ★
        </p>
        <h1 style="margin:0 0 6px;color:#0b1f3a;font-size:26px;border-bottom:2px solid #0b1f3a;padding-bottom:8px">
          The Federal Romance Gazette
        </h1>
        <p style="font-family:sans-serif;font-size:13px;color:#4e5563;margin:6px 0 18px;font-style:italic">
          You clicked "Sure, Spam My Inbox." Honestly, bold move. Here is your official newsletter:
        </p>

        <ul style="font-family:sans-serif;font-size:14px;line-height:1.65;padding-left:20px;margin:0 0 18px">
          <li><strong>TRAVEL DESK:</strong> Keys Trip &amp; Graziano’s both awarded 5/5 federal stars.</li>
          <li><strong>MIAMI WATCH:</strong> Palacio de los Jugos officially added to the Priority Date Docket.</li>
          <li><strong>CULTURE:</strong> Juanes &amp; Gorillaz set the concert bar dangerously high.</li>
          <li><strong>CINEMA:</strong> Subcommittee still investigating how <em>Princess Mononoke</em> took three weekends.</li>
          <li><strong>BUDGET CUTS:</strong> Stapler allowance slashed to fund Unseen Creatures outings.</li>
          <li><strong>FORECAST:</strong> 100% chance of cute dogs, iced drinks, and zero regrets near Robert is Here.</li>
        </ul>

        <div style="margin:18px 0;padding:14px;background:#f3e8c8;border:2px dashed #6f1d2e;text-align:center">
          <div style="font-family:monospace;font-size:11px;color:#6f1d2e;letter-spacing:0.1em">CLIP &amp; REDEEM</div>
          <div style="font-size:18px;font-weight:700;color:#0b1f3a;margin:4px 0">One (1) Extraordinary Date With Arturo</div>
          <div style="font-family:sans-serif;font-size:12px;color:#4e5563">Valid at Pari Pari, Pho 79, Palacio de los Jugos, or the next great concert. No expiration date.</div>
        </div>

        <p style="font-family:monospace;font-size:11px;color:#6e7582;margin:14px 0 0">
          Unsubscribing requires a notarized carrier pigeon. · AMOR PER FORMULARIUM.
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
}
