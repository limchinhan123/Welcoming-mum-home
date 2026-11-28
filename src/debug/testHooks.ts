import type { WebGLRenderer } from 'three';
import type { StateName } from '../app/fsm';
import type { InputIntent } from '../input/InputRouter';
import type { PlayerId, SaveFile, SessionState } from '../game/types';

export interface GameHooks {
  readonly state: { fsm: StateName; session: SessionState | null; save: SaveFile };
  renderer: WebGLRenderer;
  readonly audio: {
    musicPlaying: boolean;
    musicGain: number;
    masterGain: number;
    muted: boolean;
    musicOn: boolean;
  };
  answerCorrect(lane: PlayerId): void;
  answerWrong(lane: PlayerId): void;
  input(intent: InputIntent): void;
  skipTo(stateName: string): void;
}

export function installHooks(hooks: GameHooks): void {
  window.__game = hooks;
}
