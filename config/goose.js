/**
 * AGENT HONK — THE GOOSE VIRUS CONFIGURATION ("Operation Waterfowl-07")
 * ---------------------------------------------------------------------------
 * Tied directly into DRA lore: Agent Honk (GS-14 Compliance Waterfowl) escaped
 * from OUAP's filing basement and now roams the portal bringing in sticky
 * notes, fake memos, meme cards, and playfully dragging a DECOY visual cursor.
 */
export const gooseConfig = {
  enabled: true,
  agentName: 'Agent Honk',
  badgeTitle: 'GS-14 Compliance Waterfowl',
  department: 'OUAP (Escaped)',

  // Maximum simultaneous sticky notes/memos so the screen stays hilarious, not broken
  maxActiveNotes: 4,

  // Footprint trail toggle
  leaveFootprints: true,

  // Disabled: Agent Honk blocks proceed buttons & intercepts clicks directly instead
  allowDecoyCursorHijack: false,
  decoyHijackDurationMs: 2600,

  // Notes/memos Agent Honk drags onto the screen from off-edge (memes interleaved upfront!)
  notes: [
    {
      type: 'meme',
      title: 'EXHIBIT WF-07',
      useMemeImage: true,
      imagePath: './assets/images/goose-cat-stare.gif',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #01',
      text: 'I ate your Form DRA-1040 carbon copy. No regrets.',
    },
    {
      type: 'meme',
      title: 'EXHIBIT WF-08',
      useMemeImage: true,
      imagePath: './assets/images/goose-cat-peek.gif',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #02',
      text: 'Peace was never an option, just like date night.',
    },
    {
      type: 'meme',
      title: 'EXHIBIT WF-09',
      text: 'PWEASE COME OVERRRRR.',
      useMemeImage: true,
      imagePath: './assets/images/crying-cat-meme.jpg',
    },
    {
      type: 'memo',
      title: 'MEMO // OUAP-WF-07',
      text: 'Reminder: Stop feeding Agent Honk spreadsheets. He has achieved GS-14 clearance and cannot be fired.',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #03',
      text: 'Nice button you had there. Would be a shame if I parked a memo on top of it.',
    },
    {
      type: 'memo',
      title: 'CITATION // NOISE',
      text: 'Infraction: Failing to provide bread crumbs within 30 seconds of entering the Clearance Center.',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #04',
      text: 'I demand one (1) mamey shake from Palacio de los Jugos.',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #05',
      text: 'Swiggy, Swooty, I am coming for that booty',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #06',
      text: 'When are we watching Dune 2?',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #07',
      text: 'Unseen Creatures draft pour? Asking for a waterfowl.',
    },
    {
      type: 'sticky',
      title: 'HONK NOTE #08',
      text: 'I, the GOOSE, can still play neon unlike you.',
    },
  ],

  // Short honk speech bubbles
  barks: ['HONK!', 'AUDIT!', 'DUNE 2?', 'TOSTONE!', 'GS-14!', 'JUICE?', 'WADDLE'],

  // Responses when you shoo the goose or toss a breadcrumb
  shooReplies: [
    'HONK! (Filing an HR report!)',
    'I shall return with MORE sticky notes!',
    'Feather dislodged — logged as federal assault!',
    'You cannot fire a GS-14 waterfowl!',
  ],
  crumbReplies: [
    '*cronch* Okay fine, brief truce.',
    'Bribe accepted. Filing under "Bakery Expenses".',
    'Delicious. I will spare the NO button... for 10 seconds.',
  ],
};
