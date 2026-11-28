declare module 'n8ao' {
  import type { Camera, Scene, WebGLRenderer, WebGLRenderTarget } from 'three';

  export class N8AOPass {
    constructor(scene: Scene, camera: Camera, width?: number, height?: number);
    configuration: {
      aoSamples: number;
      aoRadius: number;
      denoiseSamples: number;
      denoiseRadius: number;
      distanceFalloff: number;
      intensity: number;
      denoiseIterations: number;
      renderMode: number;
      gammaCorrection: boolean;
    };
    renderToScreen: boolean;
    setSize(width: number, height: number): void;
    setQualityMode(mode: string): void;
    render(
      renderer: WebGLRenderer,
      writeBuffer: WebGLRenderTarget | null,
      readBuffer: WebGLRenderTarget | null,
      deltaTime: number,
      maskActive: boolean,
    ): void;
  }
}
