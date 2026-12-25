/**
 * MINI-GAMES CONFIGURATION
 * ---------------------------------------------------------------------------
 * Customize CAPTCHA tiles, Relationship Exam Q&A (strict — wrong answers
 * never advance!), Terms Look-Back clause link, Tiny Checkbox size, and
 * Bureaucratic Maze levels.
 */
export const gamesConfig = {
  // Stage 3: 3-Part CAPTCHA Gauntlet
  captcha: {
    // Intentional comedic first-attempt recalibration gag on the grid CAPTCHA
    triggerFirstAttemptRecalibration: true,
    recalibrationMessage:
      'Our Server Skipped a Beat: Our 2001 server is powered by a tostone on a treadmill. Same question — please try again!',
    gridPrompt: 'Select all squares containing',
    gridTargetLabel: 'SHARED ROMANTIC MEMORIES',
    tiles: [
      { id: 't1', imgKey: 'memory1', caption: 'Juanes Concert', isTarget: true },
      { id: 't2', imgKey: 'decoyPaperwork', caption: 'Form 1040-B', isTarget: false },
      { id: 't3', imgKey: 'memory2', caption: "Graziano's", isTarget: true },
      { id: 't4', imgKey: 'decoyFax', caption: '1998 Fax Machine', isTarget: false },
      { id: 't5', imgKey: 'memory4', caption: 'Keys Trip', isTarget: true },
      { id: 't6', imgKey: 'decoyGoose', caption: 'Suspicious Goose', isTarget: false },
      { id: 't7', imgKey: 'decoyPrinter', caption: 'Printer #4', isTarget: false },
      { id: 't8', imgKey: 'memory3', caption: 'Bob Ross & Painting', isTarget: true },
      { id: 't9', imgKey: 'decoyStapler', caption: 'CLIPPY-GS1', isTarget: false },
    ],
    sliderPrompt: 'Precision Stamp Check: Slide the Official Stamp into the narrow green Authorization Box (between 78% and 83%).',
    sliderMin: 78,
    sliderMax: 83,
    sliderRelocatedMin: 31,
    sliderRelocatedMax: 36,
    sliderGlitchOnce: true,
    sliderRelocateMessage:
      'A cat just swiped at the Federal Stamp! Your stamp got kicked back to 14% and the green zone moved for zoning compliance. Line it up again (31% – 36%)!',
    sliderResetValue: 14,
  },

  // Stage 5: Relationship Knowledge Examination (STRICT: wrong never advances!)
  exam: {
    hintsUnlockAfterAttempts: 2,
    wrongFeedbackPool: [
      'That answer has been stamped in crimson and filed under "Bold Guess".',
      'Incorrect! The Office of Emotional Compliance heard a sad trombone in the distance.',
      'Not quite! Please remain seated and reconsider your relationship history.',
      'Rejected by subcommittee (vote: 0–1). Try again — you know this!',
      'Negative. Even Agent Honk tilted his head in judgment.',
    ],
    questions: [
      {
        id: 'q-terms-clause',
        type: 'text',
        isTermsLookback: true,
        prompt:
          'Terms & Conditions Audit: According to Section 7.4(b) of Form DRA-TC, what is the official authorized reference code word buried in the legal document?',
        // MUST match termsConfig.hiddenClauseCodeWord (checked by automated test!)
        acceptedAnswers: ['SNOOPY-7', 'SNOOPY 7', 'SNOOPY7'],
        hint: 'Click "Re-open Terms (DRA-TC)" above and check Section 7.4(b) right after 7.4(a)!',
        explanation: 'Correct! Snoopy officially approves your fine-print reading skills.',
      },
      {
        id: 'q-inside-joke-1',
        type: 'choice',
        prompt:
          'Culinary Audit: Which treat is officially sanctioned by the Department of Romantic Affairs?',
        options: [
          'Pelly',
          'Zambos',
          'Josh Red Blend',
          'Mochi',
        ],
        correctIndex: 3,
        hint: 'Think about what I ate with Rajiv at FIU.',
        explanation: 'Stamped & certified! Mochi and Zambos forever.',
      },
      {
        id: 'q-ozzy',
        type: 'choice',
        prompt:
          'Historical Music Compliance: Which frontman took us an embarrassingly long time to realize was the exact same person from Black Sabbath?',
        options: [
          'Ozzy Osbourne',
          'Damon Albarn',
          'Gerard Way',
          'Agent Honk (GS-14)',
        ],
        correctIndex: 0,
        hint: 'Prince of Darkness.',
        explanation: 'OEC logs confirm: yes, it was Ozzy Osbourne the whole time. Jiji.',
      },
      {
        id: 'q-phrase',
        type: 'choice',
        prompt:
          'Acoustic Surveillance Check: Which vocalization do we definitely say way too often?',
        options: [
          '"Per my last email" and "synergy"',
          '"maomaomao"',
          '"mimimi"',
          '"jijiji"',
        ],
        correctIndex: 2,
        hint: 'Our single brain cell shares this tiny silly sound.',
        explanation: 'Correct! Certified mimimi fluency.',
      },
      {
        id: 'q-flower-pattern',
        type: 'choice',
        prompt:
          'Botanical Technicality Tribunal: When Valery tested Arturo on her favorite "flower," what was his legally undefeated defense?',
        options: [
          'He guessed roses immediately',
          'He said orchids due to the beautiful ones at "Robert is Here"',
          'He did not know which flower it was and pondered for too long while shifting the question to you.',
          '"Splash pattern" is a pattern, NOT a species of flower, so he technically knew all along.',
        ],
        correctIndex: 3,
        hint: 'Think "technically correct" botanical defense that earned zero forgiveness.',
        explanation: 'Court notes that while Valery still gave him grief, the pattern vs. flower defense remains correct.',
      },
      {
        id: 'q-pascals-wager',
        type: 'choice',
        prompt:
          'Origin Story Certification: How did Arturo successfully woo Valery after Marko’s birthday and game night, and guitar lessons?',
        options: [
          'Bought her beer at Unseen Creatures',
          'Became her best guitar student and it stayed that way with continuous practice',
          'Explained Pascal’s Wager using a Punnett square',
          'Bought her flowers and Zambos',
        ],
        correctIndex: 2,
        hint: 'Biology chart meets religious philosophy!',
        explanation: 'History books agree: peak romantic rizz. (And we will never forget that car next to us.)',
      },
      {
        id: 'q-empanada-vs-pastelito',
        type: 'choice',
        prompt:
          'Culinary Tribunal (Official Definition): Which of the following accurately defines an empanada (NOT a pastelito)?',
        options: [
          'A folded half-moon turnover made from a denser cornmeal or wheat dough, crimped along the curved edge and baked or fried',
          'A light, flaky puff-pastry pocket (usually square or rectangular) with crisp laminated layers, typically baked',
          'A round flat cornmeal patty split open after cooking on a griddle and stuffed with savory fillings',
          'A cylindrical stuffed dough strip wrapped around melted cheese and fried until golden brown',
        ],
        correctIndex: 0,
        hint: 'Pastelitos = flaky puff pastry! Empanadas = folded half-moon with crimped edges.',
        explanation: 'Court rules in favor of precision: flaky puff pastry is a pastelito; folded crimped half-moon is an empanada!',
      },
      {
        id: 'q-debate',
        type: 'choice',
        prompt:
          'Supreme Tribunal Question: In our eternal debate over who loves the other more, what is the ONLY correct official ruling by this website?',
        options: [
          'Valery loves Arturo more',
          'Arturo loves Valery more',
          'Tie — zero winners',
          'Neither',
        ],
        correctIndex: 1,
        hint: 'Remember who coded this portal and gave himself the title "Your Simp".',
        explanation: 'Final federal verdict: Arturo loves Valery more. (No appeals permitted, jiji)',
      },
    ],
  },

  // Stage 6: Micro-Certification (12x12 CSS px checkbox)
  microCertification: {
    formCode: 'OUAP-0.01',
    checkboxSizePx: 12,
    requiredText:
      'I certify under penalty of mildly dramatic side-eye that I read every word, survived Agent Honk’s breathing near the fax machine, and am emotionally prepared for an unreasonably fun date.',
    adaFormCode: 'ADA-LOVE',
  },

  // Stage 7: Bureaucratic Maze ("Route the Folder" — Scary-Maze-style canvas game)
  maze: {
    canvasWidth: 640,
    canvasHeight: 380,
    // Each level has an explicit list of walkable axis-aligned corridor rectangles.
    // Leaving all walkable rects (or leaving canvas bounds) triggers instant reset!
    levels: [
      {
        id: 1,
        name: 'Level 1: The Lobby Hallway',
        start: { x: 24, y: 150, w: 72, h: 80 },
        finish: { x: 544, y: 150, w: 72, h: 80 },
        corridors: [
          { x: 24, y: 150, w: 220, h: 80 },
          { x: 184, y: 66, w: 70, h: 164 },
          { x: 184, y: 66, w: 240, h: 66 },
          { x: 364, y: 66, w: 66, h: 170 },
          { x: 364, y: 150, w: 252, h: 80 },
        ],
      },
      {
        id: 2,
        name: 'Level 2: Tax-Season Switchback',
        start: { x: 20, y: 300, w: 64, h: 56 },
        finish: { x: 556, y: 24, w: 64, h: 56 },
        corridors: [
          { x: 20, y: 300, w: 510, h: 52 },
          { x: 486, y: 186, w: 44, h: 166 },
          { x: 100, y: 186, w: 430, h: 42 },
          { x: 100, y: 68, w: 42, h: 160 },
          { x: 100, y: 68, w: 460, h: 40 },
          { x: 520, y: 24, w: 100, h: 84 },
        ],
      },
      {
        id: 3,
        name: 'Level 3: The Narrow Federal Gauntlet',
        start: { x: 18, y: 162, w: 54, h: 56 },
        finish: { x: 566, y: 162, w: 54, h: 56 },
        corridors: [
          { x: 18, y: 162, w: 132, h: 56 },
          { x: 118, y: 38, w: 32, h: 180 },
          { x: 118, y: 38, w: 192, h: 30 },
          { x: 280, y: 38, w: 30, h: 296 },
          { x: 280, y: 304, w: 184, h: 30 },
          { x: 436, y: 92, w: 28, h: 242 },
          { x: 436, y: 92, w: 106, h: 28 },
          { x: 514, y: 92, w: 28, h: 98 },
          { x: 514, y: 162, w: 106, h: 56 },
        ],
      },
    ],
  },
};
