import type { GameHooks } from './debug/testHooks';

declare global {
  interface Window {
    __game?: GameHooks;
  }
}

export {};
