/**
 * MEDIA & ASSET PATHS
 * ---------------------------------------------------------------------------
 * All paths are relative so the site works smoothly on GitHub Pages and
 * custom domains. Replace any placeholder SVG with your own photos/memes/SFX!
 */
export const mediaConfig = {
  seal: './assets/images/dra-seal.svg',

  // Photo displayed inside Stage 10: Delayed Gift Apology Memo (GDRL)
  giftPhoto: './assets/images/gift-vinyl.png',
  giftPhotoAlt: 'Custom translucent emerald green vinyl record proof',
  giftPhotoCaption: 'Exhibit A: Official proof — currently in pressing (worth the wait!)',

  // Meme or surprise image revealed upon winning the Bureaucratic Maze (Stage 7)
  mazeSurpriseImage: './assets/images/maze-husky-party.jpg',
  mazeSurpriseAlt: 'Party hat husky in a vampire cape congratulating you',
  mazeSurpriseCaption: 'You escaped the federal hallway! You deserve a corporate pizza party for your efforts.',

  // Memes/GIFs Agent Honk drags onto the screen during CODE HONK
  gooseMemeImage: './assets/images/goose-cat-stare.gif',
  gooseMemeAlt: 'Evidence WF-07 dragged in by Agent Honk',
  gooseMemeImages: [
    './assets/images/goose-cat-stare.gif',
    './assets/images/goose-cat-peek.gif',
    './assets/images/crying-cat-meme.jpg',
  ],

  // Reaction meme displayed after repeated NO-button chase attempts (Stage 11)
  noButtonReactionMeme: './assets/images/crying-cat-meme.jpg',

  // CAPTCHA Grid image tiles (4 real memories + 5 bureaucratic decoys = 3x3 grid!)
  captchaTiles: {
    memory1: './assets/images/memory-juanes.jpg',
    memory2: './assets/images/memory-grazianos.jpg',
    memory3: './assets/images/memory-bob-ross.jpg',
    memory4: './assets/images/memory-keys.jpg',
    decoyPaperwork: './assets/images/decoy-paperwork.svg',
    decoyFax: './assets/images/decoy-fax.svg',
    decoyGoose: './assets/images/decoy-goose.svg',
    decoyPrinter: './assets/images/decoy-printer.svg',
    decoyStapler: './assets/images/decoy-stapler.svg',
  },

  // Optional custom audio files (leave null to use built-in Web Audio synth!)
  sounds: {
    stamp: null,       // e.g. './assets/sounds/stamp.mp3'
    click: null,
    error: null,
    honk: null,        // e.g. './assets/sounds/honk.mp3'
    success: null,
    mazeFail: null,
    mazeWin: null,
  },
};
