import { MediaMatcher } from '@angular/cdk/layout';
import { DestroyRef, inject, Injectable } from '@angular/core';
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ScrollTriggerPlugin } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextPlugin } from 'gsap/SplitText';

export interface MotionTools {
  gsap: typeof Gsap;
  ScrollTrigger: typeof ScrollTriggerPlugin;
  SplitText: typeof SplitTextPlugin;
}

/** Charge GSAP à la demande, respecte "animations réduites" et nettoie tout à la destruction du composant. */
@Injectable({ providedIn: 'root' })
export class Motion {
  private readonly reducedQuery = inject(MediaMatcher).matchMedia('(prefers-reduced-motion: reduce)');
  private tools?: Promise<MotionTools>;

  get reduced(): boolean {
    return this.reducedQuery.matches;
  }

  load(): Promise<MotionTools> {
    return (this.tools ??= Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      document.fonts.ready,
    ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
      gsap.registerPlugin(ScrollTrigger, SplitText);
      return { gsap, ScrollTrigger, SplitText };
    }));
  }

  async run(scope: HTMLElement, destroyRef: DestroyRef, build: (tools: MotionTools) => void): Promise<void> {
    let context: ReturnType<typeof Gsap.context> | undefined;
    let destroyed = false;
    destroyRef.onDestroy(() => {
      destroyed = true;
      context?.revert();
    });
    try {
      if (!this.reduced) {
        const tools = await this.load();
        if (!destroyed) {
          context = tools.gsap.context(() => build(tools), scope);
        }
      }
    } finally {
      scope.removeAttribute('data-intro');
      scope.querySelectorAll('[data-intro]').forEach((element) => element.removeAttribute('data-intro'));
    }
  }
}
