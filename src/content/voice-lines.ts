export interface VoiceLine {
  id: string;
  text: string;
  speaker: 'narrator' | 'steffi' | 'brandon';
}

const lines: VoiceLine[] = [];

function add(id: string, text: string, speaker: VoiceLine['speaker'] = 'narrator'): void {
  lines.push({ id, text, speaker });
}

for (let n = 0; n <= 20; n += 1) add(`num-${n}`, String(n));
for (const letter of 'abcdefghijklmnopqrstuvwxyz') add(`letter-${letter}`, letter.toUpperCase());

const words = [
  'rae',
  'mum',
  'hi',
  'cat',
  'dog',
  'sun',
  'yes',
  'up',
  'bag',
  'hat',
  'bus',
  'egg',
  'pig',
  'red',
  'box',
  'cup',
  'hen',
  'jam',
  'muse',
  'love',
  'home',
  'door',
  'milk',
  'cake',
  'fish',
  'book',
  'duck',
  'star',
];
for (const word of words) add(`word-${word}`, word);

const phrases = [
  'hi mummy',
  'i love you',
  'open door',
  'big hug',
  'my muse',
  'red apple',
  'i see a cat',
  'mummy is home',
  'i love muse',
  'open the door',
  'i can type',
];
for (const phrase of phrases) add(`phrase-${phrase.replaceAll(' ', '-')}`, phrase);

const items = [
  'apple',
  'orange',
  'banana',
  'carrot',
  'egg',
  'strawberry',
  'tomato',
  'bread',
  'broccoli',
  'milk',
];
for (const item of items) add(`count-${item}`, `How many ${item}?`);

const praise = [
  'Yes!',
  'Yay!',
  'Super!',
  'You did it!',
  'Love that!',
  'Nice!',
  'Lovely!',
  "That's it!",
  'Wonderful!',
  'Hooray!',
];
praise.forEach((text, i) => add(`praise-${i + 1}`, text));

const nudges = [
  'Ooh, so close!',
  "Let's look again!",
  'Muse has an idea!',
  'Have another look.',
  'Almost!',
];
nudges.forEach((text, i) => add(`nudge-${i + 1}`, text));

const steffi = [
  'Hello my darlings! I am home!',
  'Oops! The baguette bonked me!',
  'Look, a little bird!',
  'Silly Mummy! Bag on my head!',
  'I am HOME!',
  'What a clever team!',
  'The door is opening!',
  'I brought snacks!',
  'Hug please!',
  'Night night, my loves.',
  'Ding-dong!',
  'See you inside!',
];
steffi.forEach((text, i) => add(`steffi-${i + 1}`, text, 'steffi'));

const ui = [
  ['title-hello', "Hi Rae! Let's open the door for Mummy!"],
  ['title-resume', "Mummy's still at the door! Let's keep going!"],
  ['intro', "Ding-dong! Mummy's home!"],
  ['team', 'Turn the knob together!'],
  ['celebrate', 'Welcome home, Mummy!'],
  ['night', 'Night night, Rae!'],
  ['chain', 'The chain is off!'],
  ['top-bolt', 'Bolt open!'],
  ['bottom-bolt', 'Another bolt open!'],
  ['shape', 'The shape lock is open!'],
  ['knob', 'The door is open!'],
  ['daddy-intro', 'Hi Daddy. Type the answer, then press Enter.'],
] as const;
for (const [id, text] of ui) add(id, text);

export const VOICE_LINES: readonly VoiceLine[] = lines;
