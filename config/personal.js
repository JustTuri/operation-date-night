/**
 * PERSONALIZATION CONFIGURATION
 * ---------------------------------------------------------------------------
 * Replace the clearly marked placeholders below with your real names, inside
 * jokes, gift delay explanation, and date ideas. Zero facts are invented!
 */
export const personalConfig = {
  // Case metadata
  caseNumber: 'DRA-2026-0419',
  applicantName: 'Valery Butto',                 // TODO_PERSONALIZE: Confirm/change her name
  applicantDefaultNickname: 'La Patrona',
  senderName: 'Arturo Corral',               // TODO_PERSONALIZE: Your name
  senderTitle: 'Your Simp',

  // Inside jokes & personalization tokens usable in copy via {{token}}
  insideJokes: {
    sharedFood: 'mochi and Zambos',
    favoriteSpot: 'Pari Pari, Pho 79, or a Gorillaz / Juanes / Hayley Williams concert',
    drinkOrder: 'drip coffee black & Josh Red Blend',
    vinylSongs: 'Maine (Noah Kahan), Backseat (Balu Brigada), Home (Toby Fox), & MCR "Na Na Na" live',
    phraseISay: 'Blur is actually Gorillaz',
    phraseSheSays: 'mimimi / mao mao mao',
    funnyDisagreement: 'who loves the other more (and whether "splash pattern" is a real flower)',
    futureDogName: 'Tostone',
    favoriteShow: 'Cyberpunk',
    unfinishedAnime: 'Haikyu!!',
    mascot: 'Snoopy',
  },

  // Stage 9 — Delayed Gift Apology Memorandum (Department of Gift Delivery & Romantic Logistics)
  giftApology: {
    memoNumber: 'GDRL-2026-OOPS-01',
    heading: 'Formal Memorandum of Delayed Gift Delivery',
    stampLabel: 'INTERNAL INVESTIGATION',
    toLine: '{{applicantName}}, Sole Priority Recipient',
    fromLine: 'Department of Gift Delivery & Romantic Logistics (GDRL)',
    subject: 'Acknowledgment of Custom Vinyl Velocity & Sincere Apology',
    mainText:
      'Following a four-hour emergency subcommittee hearing, three shattered wine glasses, and one uncooperative tracking page, the GDRL formally acknowledges that your custom vinyl did not arrive in time for Christmas.',
    delayReason:
      'Official Reason: The Christmas order frenzy completely slammed the vinyl pressing queue. Unofficial Bureaucratic Excuse: Our subcommittee refuses to rule out that My Chemical Romance is currently personally recording "Na Na Na" live in a studio just for your pressing.',
    supportingText:
      'All paperwork blaming pressing plants and MCR studio sessions aside: I am genuinely sorry your gift is late. You deserve thoughtful things right on time, and I promise this vinyl is going to be worth every second of the wait.',
    signatureName: '{{senderName}}',
    signatureTitle: 'Acting Director of Making It Up To You (and Your Simp)',
  },

  // Secret Easter Egg Desk (Bureau B-00 in footer)
  secretBureauNote: {
    title: 'Bureau B-00 — Unredacted File',
    heading: 'Okay, drop the government voice for one second.',
    body:
      'From Marko’s birthday game night, to guitar lessons, to explaining Pascal’s Wager with a Punnett square, to somehow sitting next to THAT car during Backrooms, I built this ridiculously over-engineered portal because making you laugh is my favorite thing in the world. Behind every fake form, stubborn checkbox, and chaotic goose is just me really excited to contiously step forward with you.',
    signoff: '— {{senderName}}',
  },

  // Stage 11 — Final Approved Romantic Message & Date Planner
  approval: {
    certificateTitle: 'APPLICATION APPROVED',
    headline: 'Official Authorization for One (1) Extraordinary Date',
    message:
      'After enduring twelve stages of absurd bureaucracy, modern and federal web design, one silly goose, and approximately 3,600 words of nonsense, the Department of Romantic Affairs hereby grants final, enthusiastic approval. Beyond all the jokes, I really adore you and I cannot wait to take you out properly and see where the future takes us.',
    dateIdeas: [
      {
        id: 'pari-pari',
        title: 'Pari Pari or Toni Sushi Bar Date Night',
        description: "You get to try A5 Wagyu or a new restaurant again.",
        tag: 'FAVORITE TIER',
      },
      {
        id: 'pho-79',
        title: 'Romantic Dinner Cooked by Arturo',
        description: 'He cannot promise it will come out well, but at least it will be memorable.',
        tag: 'COMFORT TIER',
      },
      {
        id: 'concert-night',
        title: 'Surprise Concert Night',
        description: 'Live music, singing loudly, and good beer.',
        tag: 'LIVE MUSIC TIER',
      },
      {
        id: 'palacio-jugos',
        title: 'Palacio de los Jugos Date',
        description: 'El verdadero sabor de nuestra tierra.',
        tag: 'MIAMI TIER',
      },
      {
        id: 'wildcard',
        title: 'Surprise Itinerary',
        description: 'I plan the whole thing end-to-end. You just show up looking amazing, La Patrona.',
        tag: 'SURPRISE TIER',
      },
    ],
    timeWindows: [
      'This Friday Evening',
      'This Saturday Night',
      'Sunday Afternoon / Evening',
      'Pick a custom date below',
    ],
  },
};
