import {
  ACESFilmicToneMapping,
  NoToneMapping,
  type Camera,
  type Scene,
  type Vector3,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import { N8AOPass } from 'n8ao';
import {
  BloomEffect,
  DepthOfFieldEffect,
  EffectComposer,
  EffectPass,
  Pass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from 'postprocessing';
import type { Tier } from './tiers';

export function wantsPost(tier: Tier, width: number): boolean {
  if (tier === 'low') return false;
  if (width < 1024) return false;
  if (window.matchMedia('(pointer: coarse)').matches && width < 1280) return false;
  return true;
}

class AoPass extends Pass {
  private readonly ao: N8AOPass;

  constructor(world: Scene, lens: Camera, width: number, height: number) {
    super('N8AO');
    this.needsSwap = false;
    this.ao = new N8AOPass(world, lens, width, height);
    this.ao.configuration.aoRadius = 0.42;
    this.ao.configuration.intensity = 1.05;
    this.ao.configuration.distanceFalloff = 0.65;
    this.ao.configuration.aoSamples = 8;
    this.ao.configuration.denoiseSamples = 4;
    this.ao.configuration.denoiseRadius = 6;
    this.ao.configuration.gammaCorrection = false;
    this.ao.setQualityMode('Performance');
    const quad = (
      this.ao as N8AOPass & {
        effectCompisterQuad?: {
          material: {
            depthWrite: boolean;
            depthTest: boolean;
            fragmentShader?: string;
            needsUpdate: boolean;
          };
        };
      }
    ).effectCompisterQuad?.material;
    if (quad) {
      quad.depthWrite = false;
      quad.depthTest = false;
      if (quad.fragmentShader?.includes('LinearTosRGB')) {
        quad.fragmentShader = quad.fragmentShader.replace(
          /if \(gammaCorrection\) \{[\s\S]*?\}/,
          '',
        );
        quad.needsUpdate = true;
      }
    }
  }

  override setSize(width: number, height: number): void {
    this.ao.setSize(width, height);
  }

  override render(
    renderer: WebGLRenderer,
    inputBuffer: WebGLRenderTarget | null,
    _outputBuffer: WebGLRenderTarget | null,
    deltaTime?: number,
  ): void {
    if (!inputBuffer) return;
    this.ao.renderToScreen = false;
    // postprocessing's EffectComposer turns renderer.autoClear off. N8AO renders the
    // scene into its own beauty target, so without autoClear that target is never
    // cleared and every frame accumulates on top of the last one (ghost trails).
    const autoClear = renderer.autoClear;
    renderer.autoClear = true;
    this.ao.render(renderer, inputBuffer, inputBuffer, deltaTime ?? 0, false);
    renderer.autoClear = autoClear;
  }
}

export class PostFx {
  readonly composer: EffectComposer;
  private readonly dof: DepthOfFieldEffect;
  private failed = false;

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly scene: Scene,
    private readonly camera: Camera,
    tier: Tier,
    width: number,
    height: number,
  ) {
    this.renderer.toneMapping = NoToneMapping;
    this.composer = new EffectComposer(this.renderer, { multisampling: tier === 'high' ? 0 : 4 });
    if (tier === 'high') this.composer.addPass(new AoPass(scene, camera, width, height));
    else this.composer.addPass(new RenderPass(scene, camera));

    const bloom = new BloomEffect({
      luminanceThreshold: 0.97,
      luminanceSmoothing: 0.22,
      intensity: 0.2,
      mipmapBlur: true,
      radius: 0.55,
    });
    this.dof = new DepthOfFieldEffect(camera, {
      worldFocusDistance: 8,
      worldFocusRange: 4.2,
      bokehScale: 1.35,
      resolutionScale: 0.5,
    });
    const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.42 });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    this.composer.addPass(new EffectPass(camera, bloom, vignette, tone));
    this.composer.setSize(width, height);
  }

  setSize(width: number, height: number): void {
    this.composer.setSize(width, height);
  }

  focus(point: Vector3, tight: boolean): void {
    this.dof.target = point;
    this.dof.cocMaterial.worldFocusRange = tight ? 1.4 : 5.2;
    this.dof.bokehScale = tight ? 1.4 : 1.05;
  }

  render(delta: number): void {
    if (this.failed) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    try {
      this.composer.render(delta);
    } catch {
      this.failed = true;
      this.renderer.toneMapping = ACESFilmicToneMapping;
      this.renderer.render(this.scene, this.camera);
    }
  }
}
