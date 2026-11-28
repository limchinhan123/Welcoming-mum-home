export type PlayerId = 'rae' | 'brandon';
export type Skill =
  | 'count'
  | 'add'
  | 'sub'
  | 'type'
  | 'shape'
  | 'colour'
  | 'pattern'
  | 'odd'
  | 'compare'
  | 'jigsaw'
  | 'phonics'
  | 'b_math'
  | 'b_odd'
  | 'b_family'
  | 'b_dare';
export type QuestionType = Skill;
export type Level = 1 | 2 | 3 | 4 | 5;
export type Mode = 'together' | 'turns' | 'solo';
export type Length = 'short' | 'normal' | 'long';
export type LockId = 'chain' | 'topBolt' | 'bottomBolt' | 'shape' | 'knob';
export type Item =
  | 'apple'
  | 'orange'
  | 'banana'
  | 'carrot'
  | 'egg'
  | 'strawberry'
  | 'tomato'
  | 'bread'
  | 'broccoli'
  | 'milk'
  | 'penguin'
  | 'bunny'
  | 'noodle'
  | 'dumpling'
  | 'pizza'
  | 'chawanmushi'
  | 'fishcake';

export interface VoicePrompt {
  say: string;
  clips: string[];
  speaker?: 'narrator' | 'steffi' | 'brandon';
}

export type Visual =
  | {
      kind: 'objects';
      item: Item;
      groups: number[];
      op?: '+' | '-';
      removeCount?: number;
      taker?: 'bird' | 'muse' | 'daddy';
      layout?: 'row' | 'tenframe' | 'cluster';
      showNumerals?: boolean;
    }
  | { kind: 'picture'; pictureId: string }
  | { kind: 'sequence'; items: Item[] }
  | { kind: 'compare'; item: Item; counts: [number, number] }
  | { kind: 'jigsaw'; pictureId: string; pieces: 2 | 3 | 4; decoy?: boolean }
  | { kind: 'shapes'; holeShape: string }
  | { kind: 'none' }
  | { kind: 'math'; a: number; b: number; op: '+' | '-' | '×' | '÷' };

export interface QuestionBase {
  id: string;
  type: QuestionType;
  skill: Skill;
  level: Level;
  player: PlayerId;
  prompt: VoicePrompt;
  visual: Visual;
  hintScaffold:
    | 'countAlong'
    | 'mergeAndCount'
    | 'removeAndCount'
    | 'glowKey'
    | 'pulseHole'
    | 'chantPattern'
    | 'highlight'
    | 'none';
}

export interface ChoiceQuestion<T = string | number> extends QuestionBase {
  input: 'choice';
  options: T[];
  answer: T;
  optionIcons?: string[];
}

export interface TypeQuestion extends QuestionBase {
  input: 'type';
  target: string;
  typeables: string[];
  stripOptions: 3;
  distractorPolicy: 'visuallyDistinct' | 'any';
}

export interface NumberEntryQuestion extends QuestionBase {
  input: 'number';
  answer: number;
  maxDigits: 1 | 2;
}

export interface DragQuestion extends QuestionBase {
  input: 'drag';
  targets: string[];
  pieces: string[];
  solution: Record<string, string>;
}

export interface ConfirmQuestion extends QuestionBase {
  input: 'confirm';
  confirmBy: PlayerId;
  autoConfirmMs: number;
}

export type Question =
  | ChoiceQuestion
  | TypeQuestion
  | NumberEntryQuestion
  | DragQuestion
  | ConfirmQuestion;

export interface AnswerRecord {
  questionId: string;
  skill: Skill;
  level: Level;
  player: PlayerId;
  attempts: number;
  hintsUsed: 0 | 1 | 2 | 3;
  firstTry: boolean;
  ms: number;
  at: number;
}

export interface SkillState {
  level: Level;
  streakUp: number;
  streakDown: number;
  seen: number;
  firstTryRate: number;
}

export interface Player {
  id: PlayerId;
  displayName: string;
  active: boolean;
  skills: Record<Skill, SkillState>;
  badges: string[];
}

export interface LockProgress {
  id: LockId;
  sparkles: { by: PlayerId | 'team'; at: number }[];
  needed: number;
  open: boolean;
}

export interface SessionStats {
  correctBySkill: Partial<Record<Skill, number>>;
  hintsUsedTotal: number;
  superHighFives: number;
  daresDone: number;
  sparklesBy: { rae: number; brandon: number; team: number };
}

export interface SessionState {
  id: string;
  startedAt: number;
  seed: number;
  mode: Mode;
  length: Length;
  locks: LockProgress[];
  lockIndex: number;
  helperJar: number;
  round: number;
  cardsServed: number;
  /** Whose card comes next in Together mode. Persisted so a reload keeps the turn. */
  serve: PlayerId;
  lanes: Record<
    PlayerId,
    { current?: Question; hintStep: 0 | 1 | 2 | 3; attempts: number; shownAt: number }
  >;
  keyboardOwner: PlayerId;
  streak: Record<PlayerId, number>;
  stats: SessionStats;
  flags: {
    museMagicUsedThisLock: boolean;
    doorbellSongDone: boolean;
    teamCardsDone: number;
    shapeServedThisLock: boolean;
    needsComfortCard: boolean;
    /** A skill may move one level per session. */
    levelMoved: Partial<Record<Skill, true>>;
    lastRaeType?: QuestionType;
  };
  /** Cards dealt this session, used by the deck quotas. */
  typeCounts: Partial<Record<QuestionType, number>>;
  /** Team Turn fill, 0–10 (8 in solo). Runtime-persisted so a reload can resume the ring. */
  teamCharge: number;
}

export interface Settings {
  names: { child: string; dad: string; mum: string };
  volume: { voice: number; music: number; sfx: number; muted: boolean };
  mode: 'auto' | Mode;
  length: Length;
  difficulty: { auto: boolean; pinned: Partial<Record<Skill, Level>> };
  enabledTypes: Partial<Record<QuestionType, boolean>>;
  reducedMotion: 'system' | 'on' | 'off';
  subtitles: boolean;
  quality: 'auto' | 'high' | 'mid' | 'low';
  voiceSource: 'clips' | 'device';
  familyTrivia: { q: string; options: [string, string, string, string]; answer: 0 | 1 | 2 | 3 }[];
}

export interface SaveFile {
  version: 1;
  settings: Settings;
  players: Record<PlayerId, Player>;
  session?: SessionState;
  history: { recentHashes: string[]; recentTargets: string[]; answers: AnswerRecord[] };
  tutorials: { firstCount: boolean; firstType: boolean; brandonIntro: boolean };
  cosmetics: { lastGroceries: Item[]; museCostume?: string };
  device: { tier?: 'high' | 'mid' | 'low' };
}

export interface GenHistory {
  recentHashes: string[];
  recentTargets: string[];
}

export const ALL_SKILLS: Skill[] = [
  'count',
  'add',
  'sub',
  'type',
  'shape',
  'colour',
  'pattern',
  'odd',
  'compare',
  'jigsaw',
  'phonics',
  'b_math',
  'b_odd',
  'b_family',
  'b_dare',
];

export const LOCKS_FULL: LockId[] = ['chain', 'topBolt', 'bottomBolt', 'shape', 'knob'];
export const LOCKS_SHORT: LockId[] = ['chain', 'topBolt', 'knob'];
