/** UI copy. UK spelling. Spoken lines stay short and kind. */
export const STRINGS = {
  loading: 'Getting the house ready…',
  title: 'Welcome Home, Mummy!',
  play: 'Play',
  keepGoing: 'Keep going',
  startFresh: 'Start fresh',
  stickerBook: 'Sticker book',
  who: "Who's playing?",
  go: 'Go!',
  together: 'Together',
  turns: 'Taking turns',
  solo: 'Just Rae',
  raeTurn: "Rae's turn!",
  daddyTurn: "Daddy's turn!",
  daddyWaiting: 'Rae is playing',
  raeWaiting: 'Daddy is playing',
  intro: "Ding-dong! Mummy's home!",
  introSub: "Let's open the door.",
  skip: 'Skip',
  howMany: 'Tap the number',
  daddyMath: 'Type the number. Press Enter.',
  daddyIntro:
    'Hi Daddy. Type the answer, then press Enter. J, K, L and semicolon pick a picture. Rae sets the pace.',
  enter: 'Enter',
  backspace: 'Backspace',
  replay: 'Hear it again',
  pause: 'Pause',
  keepPlaying: 'Keep playing',
  paused: 'Paused',
  mute: 'Sound',
  teamTitle: 'Turn the knob together!',
  teamHelp: 'Rae taps. Daddy holds Enter.',
  celebrate: 'Welcome home, Mummy!',
  hooray: "Hooray! Mummy's home!",
  stickers: 'Stickers',
  togetherSparkles: 'Together you made',
  sparklesWord: 'sparkles!',
  playAgain: 'Play again',
  allDone: 'All done',
  night: 'Night night, Rae!',
  close: 'Back',
  helperJar: 'Helper jar',
  nudge: [
    "Ooh, close! Let's count together!",
    'Is it this one, or this one?',
    "Let's tap it together!",
  ] as const,
  praiseRae: ['Yes!', 'Yay!', 'Super!', 'You did it!', 'Love that!'] as const,
  praiseDad: ['Nice!', 'Lovely!', "That's it!"] as const,
  locks: {
    chain: 'The chain is off!',
    topBolt: 'Bolt open!',
    bottomBolt: 'Another bolt open!',
    shape: 'The shape lock is open!',
    knob: 'The door is open!',
  },
  steffi: [
    'Hello my darlings! I am home!',
    'Oops! The baguette bonked me!',
    'Look, a little bird!',
    'Silly Mummy! Bag on my head!',
    'The door is opening! Here I come!',
  ] as const,
  titleHello: "Hi Rae! Let's open the door for Mummy!",
  titleResume: "Mummy's still at the door! Let's keep going!",
  silentTip: 'If it is quiet, check the silent switch.',
  labTitle: 'Character lab',
  front: 'Front',
  threeQuarter: '3/4',
  side: 'Side',
  back: 'Back',
  noneLeft: 'None left!',
} as const;

export function nudgeLine(attempts: number): string {
  const i = Math.min(STRINGS.nudge.length - 1, Math.max(0, attempts - 1));
  return STRINGS.nudge[i]!;
}

export function praiseLine(player: 'rae' | 'brandon', salt: number): string {
  const bank = player === 'rae' ? STRINGS.praiseRae : STRINGS.praiseDad;
  return bank[Math.abs(salt) % bank.length]!;
}
