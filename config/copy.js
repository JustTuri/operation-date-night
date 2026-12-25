/**
 * COPY, DEPARTMENTS, ANNOYANCES & NO-BUTTON CONFIGURATION
 * ---------------------------------------------------------------------------
 * IMPORTANT: Never joke about multiple romantic applicants or cheating.
 * All backlog humor blames paperwork, staplers, printers, and bureaucracy.
 */
export const copyConfig = {
  agencyName: 'Department of Romantic Affairs',
  portalTitle: 'Office of Date Authorization',
  disclaimerShort: 'A completely legit website of the Department of Romantic Affairs',

  // Backlog ticker lines rotated in the header (50/50 bureaucracy + fresh lore — zero Stage 10 spoilers!)
  backlogLines: [
    'Notice: Elevator still stuck between Floors 2 and 2½.',
    'Status: Palacio de los Jugos mango shake line officially moving.',
    'Status: Break Room B stocked with black drip coffee, Josh Red Blend, and Purple Hatsu.',
    'Advisory: Robert is Here orchid inventory rated dangerously pretty.',
    'Update: Unseen Creatures tasting notes filed under "Research."',
    'Memo: Princess Mononoke runtime inquiry enters Month 4.',
    'Alert: Fax line busy sending a single PDF since 2019.',
    'System Log: Guitar lesson attendance streak remains spotless.',
    'Notice: I don’t know what to put here. mi mi mi.',
    'Status: Keys Trip sunglasses recovery committee still adjourned.',
    'Advisory: Cyberpunk rewatch approved for emergency cozy nights.',
    'Update: 3 of 4 rubber stamps currently missing from Floor 3.',
  ],

  // Fictional departments handing your case around
  departments: {
    DRA: {
      code: 'DRA',
      name: 'Department of Romantic Affairs',
      color: '#0B1F3A',
      blurb: 'Collects cariño, kisses, and complaints.',
    },
    FBDA: {
      code: 'FBDA',
      name: 'Federal Bureau of Date Authorization',
      color: '#1E4273',
      blurb: "Because Valery only remember's Arturo's birthday due to his autism.",
    },
    OEC: {
      code: 'OEC',
      name: 'Office of Emotional Compliance',
      color: '#6B21A8',
      blurb: 'When bits get so serious it needs a bureau.',
    },
    DSL: {
      code: 'DSL',
      name: 'Department of Scheduling & Logistics',
      color: '#0F766E',
      blurb: 'Confused by flags from Uruguay and Argentina.',
    },
    FDSA: {
      code: 'FDSA',
      name: 'Federal Digital Security Administration',
      color: '#B42318',
      blurb: 'Arturo cannot keep a surprise for their lives.',
    },
    GDRL: {
      code: 'GDRL',
      name: 'Dept. of Gift Delivery & Romantic Logistics',
      color: '#B57B0A',
      blurb: 'Currently investigating why shipping is slow.',
    },
    OUAP: {
      code: 'OUAP',
      name: 'Office of Unnecessary Administrative Procedures',
      color: '#4E5563',
      blurb: 'Invented the 12×12 checkbox. Unleashed Agent Honk.',
    },
    'B-00': {
      code: 'B-00',
      name: 'Bureau of Actually Wanting To Take You Out',
      color: '#731D31',
      blurb: 'Not officially listed on any org chart.',
    },
  },

  // Stage metadata (single source of truth for routing sidebar & headers)
  stages: [
    { id: 'portal',    num: '01', title: 'Portal Intake',       dept: 'DRA',  progress: 4,   label: 'Jurisdiction Pending · 4%' },
    { id: 'intake',    num: '02', title: 'Application Form',    dept: 'DRA',  progress: 14,  label: 'Form DRA-1040-R · 14%' },
    { id: 'terms',     num: '03', title: 'Terms & Conditions',  dept: 'FBDA', progress: 31,  label: 'Legal Reading · 31%' },
    { id: 'captcha',   num: '04', title: 'CAPTCHA Gauntlet',    dept: 'FDSA', progress: 48,  label: 'Human Verification · 48%' },
    { id: 'email',     num: '05', title: 'Email OTP Check',     dept: 'FDSA', progress: 62,  label: 'Security Hold · 62%' },
    { id: 'exam',      num: '06', title: 'Knowledge Exam',      dept: 'OEC',  progress: 77,  label: 'Exam Proctoring · 77%' },
    { id: 'micro',     num: '07', title: 'Micro-Certification', dept: 'OUAP', progress: 98,  label: 'Almost There · 98%' },
    { id: 'maze',      num: '08', title: 'Bureaucratic Maze',   dept: 'DSL',  progress: 41,  label: 'Audit Regression · 41%' },
    { id: 'clearance', num: '09', title: 'Clearance & HONK',    dept: 'OUAP', progress: 86,  label: 'CODE HONK ACTIVE · 86%' },
    { id: 'gift',      num: '10', title: 'Gift Apology Memo',   dept: 'GDRL', progress: 94,  label: 'Internal Memo · 94%' },
    { id: 'decision',  num: '11', title: 'Date Authorization',  dept: 'FBDA', progress: 99,  label: 'Final Review · 99.4%' },
    { id: 'approved',  num: '12', title: 'Approved!',           dept: 'B-00', progress: 100, label: 'AUTHORIZED · 100%' },
  ],

  // Cookie consent nightmare (ZERO real tracking — strictly controls in-site annoyance levels!)
  cookieNightmare: {
    title: 'Cookie Consent Preferences (Mandatory Paperwork)',
    intro:
      'Mandatory Notice: Our cookies serve as official bureaucratic "safety cushions." Accepting them keeps the portal bearable; rejecting them removes your protections and noticeably escalates site annoyance.',
    categories: [
      { id: 'necessary_form', label: 'Strictly Necessary Form Crumbs', desc: 'Keeps the actual buttons and forms from dissolving.', locked: true },
      { id: 'goose_pacifier', label: 'Goose Crumb Pacifier', desc: 'Keeps Agent Honk fed & mildly chill. Reject to unleash a feral waterfowl.', locked: false },
      { id: 'popup_buffer', label: 'Anti-Popup Buffer Cookie', desc: 'Throttles random departmental popups. Reject to double the memo spam.', locked: false },
      { id: 'scroll_grace', label: 'Scroll-Speed Leniency Cookie', desc: 'Gives slack in Terms & Conditions. Reject for stricter speed radar & longer timer.', locked: false },
      { id: 'stamp_stabilizer', label: 'Stamp Stabilizer Cookie', desc: 'Keeps the Federal Stamp target box fair. Reject to shrink the zone even tighter.', locked: false },
    ],
    rejectStep1Msg:
      'Whoa there. Rejecting your protection cookies requires a secondary confirmation because Agent Honk gets VERY excited when the crumb budget is cut.',
    rejectStep2Msg:
      'Final confirmation: Rejecting all optional cookies will NOT break the site — it will make the goose more aggressive, double the popups, tighten the Terms radar, and shrink the stamp zone. Proceed anyway?',
    acceptedToast: 'All protection cookies accepted! The site remains merely regular-annoying.',
    rejectedToast: 'Protection cookies REJECTED! Unleash feral goose mode & extra chaos. jiji.',
    customToast: 'Custom cookie stance saved! Unchecked protections are now OFF.',
  },

  // Unsolicited newsletter popup
  newsletter: {
    title: 'Subscribe to the Federal Romance Gazette',
    subtitle: 'Receive quarterly PDF newsletters about how Blur is actually Gorillaz, why Arturo loves you more, and zero useful information.',
    pitch: 'Join 0 subscribers who asked for this newsletter. Unsubscribing requires a notarized carrier pigeon.',
    acceptLabel: 'Sure, Spam My Inbox',
    declineSteps: [
      'No thanks, I prefer to remain romantically uninformed',
      'Seriously, stop asking me about the Gazette',
      'Fine, take me back to Form DRA-1040-R',
    ],
  },

  // Fake loading messages
  loaderSequences: {
    portalStart: [
      { pct: 18, text: 'Booting mainframe running Windows 98 SE (Do Not Touch)...' },
      { pct: 52, text: 'Your application is important to us. Processing unreasonable paperwork...' },
      { pct: 98, text: 'Calculating compatibility index...' },
      { pct: 64, text: 'Oops, someone unplugged the coffee pot next to Server #2. Retrying...' },
      { pct: 99, text: 'Stamping invisible triplicate carbon copies...' },
      { pct: 100, text: 'Cleared for intake!' },
    ],
    decisionConfirm: [
      { pct: 25, text: 'Contacting Federal Bureau of Date Authorization...' },
      { pct: 74, text: 'Verifying no geese altered this ballot...' },
      { pct: 99, text: 'Polishing the big green rubber stamp...' },
      { pct: 100, text: 'APPROVED!' },
    ],
  },

  // Fake HTTP errors
  fakeErrors: {
    intakeRouting: {
      code: 'HTTP 418',
      title: 'Jurisdiction Conflict — I Am A Federal Teapot',
      message:
        'Your Form DRA-1040-R was accidentally faxed to the Cafeteria Cafecito Subcommittee. We have rerouted it to FBDA for mandatory Terms review.',
      button: 'Accept Reroute & Continue',
    },
  },

  // Unified NO-button configuration (single source of truth to prevent property mismatches!)
  noButton: {
    enabled: true,
    evasionRadiusPx: 72,
    paddingPx: 14,
    maxWarningStage: 4,
    excuses: [
      'Relocated for zoning compliance.',
      'Temporarily moved by the Department of Scheduling.',
      'Button requires Form NO-404 (currently out of stock).',
      'Agent Honk nudged this button out of the way.',
      'Denied due to insufficient printer ink.',
      'Sorry, this button is currently on a mandatory lunch break.',
      'Cannot decline until you finish Haikyu!!.',
      'Blocked by Snoopy diplomatic immunity.',
      'Rerouted to Palacio de los Jugos for further review.',
      'Refused: Arturo already washed his one pair of socks for this date.',
      'Moved to prevent an unauthorized tragic mistake.',
      'Jurisdiction error: "No" is only processed on Feb 30th.',
      'Please try the nice giant green button instead.',
      'System detected low enthusiasm for declining. Relocating again.',
    ],
    rightClickWarning:
      'FDSA SECURITY ALERT: Unauthorized Right-Click detected on a restricted button! Contempt of Romance citation logged.',
    touchToast:
      'Nice try! Touch-screen evasion protocol engaged. That button is allergic to tapping.',
    escalationWarnings: [
      'Notice: Repeated attempts to click "No" have been noted by an unpaid intern.',
      'Warning: The Office of Emotional Compliance is raising one dramatic eyebrow.',
      'Alert: You have triggered 6 evasion maneuvers. Consider the green button for your own wrists.',
      'CRITICAL: Even Agent Honk thinks you should just click YES already.',
    ],
  },
};
