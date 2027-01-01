import { inject, Injectable } from '@angular/core';
import type Lenis from 'lenis';
import { Motion } from './motion';

/** Défilement fluide du site public (Lenis), synchronisé avec ScrollTrigger. */
@Injectable({ providedIn: 'root' })
export class SmoothScroll {
  private readonly motion = inject(Motion);
  private active = false;

  async start(): Promise<() => void> {
    if (this.active || this.motion.reduced) {
      return () => undefined;
    }
    this.active = true;
    const [{ gsap, ScrollTrigger }, { default: LenisClass }] = await Promise.all([
      this.motion.load(),
      import('lenis'),
    ]);
    const lenis: Lenis = new LenisClass({ anchors: { offset: -96 } });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      this.active = false;
    };
  }
}
