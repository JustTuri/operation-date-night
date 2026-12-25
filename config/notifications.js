/**
 * INTERDEPARTMENTAL NOTIFICATIONS & CHATBOT CONFIGURATION
 * ---------------------------------------------------------------------------
 * 44 distinct, configurable notifications across all fictional departments:
 * contradictions, duplicate notices, escalations, clarifications, incident
 * reports, and CODE HONK waterfowl breaches!
 */
export const notificationsConfig = {
  // Minimum priority tickets the user must acknowledge in Stage 8 (Clearance Center)
  requiredPriorityClears: 5,

  // Full notification pool (shuffled/staged in Clearance Center + occasional live toasts)
  items: [
    // DRA
    { id: 'n01', dept: 'DRA', urgency: 'routine', priority: false, title: 'Receipt of Application', body: 'Your application is important to us. Our systems are currently processing an unreasonable amount of paperwork.' },
    { id: 'n02', dept: 'DRA', urgency: 'warn', priority: false, title: 'Duplicate Confirmation #2', body: 'Disregard Notification n01. Actually, keep it. We forgot which copy has the wet ink signature.' },
    { id: 'n03', dept: 'DRA', urgency: 'urgent', priority: true, title: 'ACTION REQUIRED: Confirm Intent', body: 'Please confirm you still intend to enjoy one (1) objectively lovely date. Click Acknowledge.' },
    { id: 'n04', dept: 'DRA', urgency: 'routine', priority: false, title: 'Beverage Desk Update', body: 'Fresh pot of black drip coffee brewed exclusively for Valery. Josh Red Blend reserved in Locker B.' },
    { id: 'n05', dept: 'DRA', urgency: 'warn', priority: false, title: 'Parking Enforcement Notice', body: 'Reminder for Pari Pari: pay for the car you ACTUALLY drove, not the one parked at home.' },
    { id: 'n06', dept: 'DRA', urgency: 'routine', priority: false, title: 'Stapler Ration Notice', body: 'Effective Monday, each desk is limited to 14 staples per emotional crisis.' },

    // FBDA
    { id: 'n07', dept: 'FBDA', urgency: 'urgent', priority: true, title: 'Triplicate Stamp Check', body: 'Confirm the bottom-left margin of your enthusiasm has been stamped at least once.' },
    { id: 'n08', dept: 'FBDA', urgency: 'warn', priority: false, title: 'Contradictory Directive', body: 'Do NOT fold your digital PDF. Also, please fold your digital PDF into a neat triangle.' },
    { id: 'n09', dept: 'FBDA', urgency: 'routine', priority: false, title: 'Stamp Pad Low', body: 'Approved ink is running faint; denials remain fully saturated and dramatic.' },
    { id: 'n10', dept: 'FBDA', urgency: 'routine', priority: false, title: 'Drive-In Incident Review', body: 'File notes confirm Backrooms was terrifying — mostly because of the parked car directly next to us.' },
    { id: 'n11', dept: 'FBDA', urgency: 'warn', priority: false, title: 'Venue Permit: Palacio de los Jugos', body: 'Emergency clearance granted for batidos, chicharrón & pretending we only came for "one small cup."' },
    { id: 'n12', dept: 'FBDA', urgency: 'routine', priority: false, title: 'Typo Retraction', body: 'Earlier memo referenced "Form 1040-BIRD". That was supposed to be a metaphor. Or was it?' },

    // OEC
    { id: 'n13', dept: 'OEC', urgency: 'routine', priority: false, title: 'Vibe Assessment Update', body: 'Preliminary scans confirm Gorillaz, Juanes & Hayley Williams concerts all produced dangerously beautiful memories.' },
    { id: 'n14', dept: 'OEC', urgency: 'warn', priority: false, title: 'Sarcasm Quota Exceeded', body: 'Our sensors detected eye-rolling during Stage 3. This is entirely expected and legally allowed.' },
    { id: 'n15', dept: 'OEC', urgency: 'urgent', priority: true, title: 'Mandatory Check-In', body: 'Confirm you are still smiling at least slightly despite our terrible popups.' },
    { id: 'n16', dept: 'OEC', urgency: 'routine', priority: false, title: 'Clarification Request', body: 'When you say "fine, whatever works", please attach a 4-page addendum quantifying enthusiasm.' },
    { id: 'n17', dept: 'OEC', urgency: 'warn', priority: false, title: 'Duplicate Emotional Log', body: 'You already passed the exam. We are notifying you again because the system feels needy.' },
    { id: 'n18', dept: 'OEC', urgency: 'routine', priority: false, title: 'Smile Compliance', body: 'Good news: Genuine affection is exempt from federal sales tax.' },

    // DSL
    { id: 'n19', dept: 'DSL', urgency: 'routine', priority: false, title: 'Streaming Backlog Alert', body: 'Cyberpunk: Approved. Princess Mononoke: Finally finished. Haikyu!!: Still tragically unfinished.' },
    { id: 'n20', dept: 'DSL', urgency: 'warn', priority: false, title: 'Maze Wall Repainting', body: 'Maintenance painted the maze walls while wet. If your cursor sticks, pretend it is realism.' },
    { id: 'n21', dept: 'DSL', urgency: 'urgent', priority: true, title: 'Logistics Sign-Off', body: 'Sign off that dinner logistics may include spontaneous dessert without a Senate vote.' },
    { id: 'n22', dept: 'DSL', urgency: 'routine', priority: false, title: 'Calendar Outage', body: 'Our mainframe temporarily lost "Saturday." Interns are redrawing the week in crayon.' },
    { id: 'n23', dept: 'DSL', urgency: 'warn', priority: false, title: 'VIP Mascot Clearance', body: 'Snoopy has been granted honorary lifetime diplomatic immunity across all DRA buildings.' },
    { id: 'n24', dept: 'DSL', urgency: 'routine', priority: false, title: 'Wardrobe Audit', body: 'Petitioner cleared to attend formal dinner using his singular pair of socks.' },

    // FDSA
    { id: 'n25', dept: 'FDSA', urgency: 'critical', priority: true, title: 'SECURITY: Suspicious Cursor', body: 'Detected erratic cursor activity near buttons. Confirm you are not a rogue raccoon.' },
    { id: 'n26', dept: 'FDSA', urgency: 'warn', priority: false, title: 'Password Reminder', body: 'We forgot your password too, which honestly feels like great zero-knowledge security.' },
    { id: 'n27', dept: 'FDSA', urgency: 'routine', priority: false, title: 'Firewall Patch Notes', body: 'Patched vulnerability where forms loaded too quickly and accidentally pleased citizens.' },
    { id: 'n28', dept: 'FDSA', urgency: 'urgent', priority: false, title: 'Fake Incident Report #404', body: 'Someone unplugged the ethernet cable to charge their phone. Crisis downgraded to "mild sigh".' },
    { id: 'n29', dept: 'FDSA', urgency: 'warn', priority: false, title: 'Right-Click Surveillance', body: 'Our interns are watching the DevTools panel nervously. Hello if you opened it.' },
    { id: 'n30', dept: 'FDSA', urgency: 'routine', priority: false, title: 'Two-Factor Clarification', body: 'We call it Email OTP Verification because honesty is our favorite compliance framework.' },

    // GDRL
    { id: 'n31', dept: 'GDRL', urgency: 'warn', priority: false, title: 'Classified Logistics Inquiry', body: 'Internal shipping investigation entered Phase 3: aggressively refreshing the tracking page.' },
    { id: 'n32', dept: 'GDRL', urgency: 'routine', priority: false, title: 'Field Trip Archive', body: 'Graziano’s dinner and the Keys Trip officially cleared all federal audit standards.' },
    { id: 'n33', dept: 'GDRL', urgency: 'urgent', priority: false, title: 'Sealed Memorandum Incoming', body: 'A confidential GDRL apology memorandum awaits in Stage 10. (No peeking ahead!)' },
    { id: 'n34', dept: 'GDRL', urgency: 'routine', priority: false, title: 'Lost Bubble Wrap', body: 'A forklift driver popped all protective bubble wrap for "stress relief."' },
    { id: 'n35', dept: 'GDRL', urgency: 'warn', priority: false, title: 'Game Night Incident #02', body: 'Marko’s birthday game night still holds the agency record for unscheduled philosophical debates.' },

    // OUAP / CODE HONK
    { id: 'n36', dept: 'OUAP', urgency: 'critical', priority: true, honk: true, title: 'CODE HONK: Waterfowl Breach', body: 'Agent Honk (GS-14) escaped Basement B and is dragging sticky notes across live dossiers.' },
    { id: 'n37', dept: 'OUAP', urgency: 'urgent', priority: false, honk: true, title: 'Goose IT Ticket #901', body: 'The copy machine tray now contains three feathers and one suspiciously chewed guitar pick.' },
    { id: 'n38', dept: 'OUAP', urgency: 'warn', priority: false, honk: true, title: 'Breadcrumb Protocol', body: 'DO NOT give Agent Honk sourdough unless prepared for lifelong administrative loyalty.' },
    { id: 'n39', dept: 'OUAP', urgency: 'routine', priority: false, title: 'Micro-Checkbox Commendation', body: 'Your 12×12 precision has been framed right next to a Snoopy sticker in the Hall of Achievements.' },
    { id: 'n40', dept: 'OUAP', urgency: 'warn', priority: false, honk: true, title: 'Button Ambush Advisory', body: 'If Agent Honk drops a sticky note or meme right on top of a button, drag it aside or click ×.' },
    { id: 'n41', dept: 'OUAP', urgency: 'routine', priority: false, title: 'Duplicate Memo (Again)', body: 'We sent n02 twice by mistake. Please acknowledge neither to maintain cosmic balance.' },
    { id: 'n42', dept: 'OUAP', urgency: 'critical', priority: true, honk: true, title: 'FINAL HONK CLEARANCE', body: 'Sign Form WF-99 acknowledging that ducks are fine, but geese rule the federal government.' },
    { id: 'n43', dept: 'DRA', urgency: 'routine', priority: false, title: 'Wait — Good News!', body: 'Despite literally everything above, you are doing great and you are almost to the approval page.' },
    { id: 'n44', dept: 'B-00', urgency: 'routine', priority: false, title: '[MISROUTED TRANSMITTAL]', body: 'Psst — check the tiny "Form B-00" link in the footer whenever you want the unredacted version.' },
  ],

  // Unhelpful Corner Chatbot (CLIPPY-GS1)
  chatbot: {
    greeting:
      'Hello! I am CLIPPY-GS1, your Automated Inefficiency Assistant. I cannot solve your problem, but I can quote nonexistent regulations at you.',
    quickQuestions: [
      'Why is there a goose?',
      'Is this a real gov site?',
      'Where is the exam answer?',
      'Can I skip ahead?',
    ],
    quickReplies: {
      'Why is there a goose?':
        'Agent Honk (GS-14) escaped OUAP Basement B in 2024. Nobody has the budget to negotiate with him. Try tossing a crumb.',
      'Is this a real gov site?':
        'This is the Department of Romantic Affairs (DRA). Our authority is strictly romantic and completely indisputable. Check your form number.',
      'Where is the exam answer?':
        'One answer is literally hiding inside Section 7.4(b) of the Terms & Conditions (Form DRA-TC). I have already said too much.',
      'Can I skip ahead?':
        'I have placed you on hold for 47 business years. Enjoy this smooth jazz: ♪ doo-doo-doot ♪',
    },
    fallbacks: [
      'Great question! Please resubmit it on Form Q-404 in cyan ink and wait for the next leap year.',
      'Have you tried turning your patience off and back on again?',
      'I escalated this to the Department of Romantic Affairs, who forwarded it to a potted fern.',
      'HONK. (Sorry, Agent Honk walked across my keyboard.)',
      'Error 000: Too much helpfulness detected. Throttling assistant back to factory uselessness.',
      'That falls under Subsection 12.9: "Read the tiny footer link labeled Form B-00 if you want the honest answer."',
    ],
  },
};
