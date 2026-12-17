import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INITIAL_BAND_STATE } from '../components/band3d/bandGeometry';
import type { BandScrollState } from '../components/band3d/bandGeometry';

gsap.registerPlugin(ScrollTrigger);

export interface BandActDescriptor {
  id: string;
  code: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
}

export const BAND_ACTS: BandActDescriptor[] = [
  {
    id: 'act-hero',
    code: '01',
    eyebrow: 'TRACK • PLAN • ACHIEVE',
    title: 'Wear Your',
    highlight: 'Productivity.',
    description:
      'Taskler is more than a tracker — it is your screenless daily companion for deep focus, readiness, and disciplined execution.',
  },
  {
    id: 'act-signature',
    code: '02',
    eyebrow: 'SIGNATURE DESIGN',
    title: 'Iconic. Minimal.',
    highlight: 'Powerful.',
    description:
      'Inspired by the Taskler emblem, the DLC obsidian titanium chassis forms a continuous inverted V over a jacquard twill nylon strap.',
  },
  {
    id: 'act-sensor',
    code: '03',
    eyebrow: '360° CRAFTSMANSHIP & SENSOR',
    title: 'Engineered for',
    highlight: 'Performance.',
    description:
      'Sweep past the tension clasp buckle to inspect the curved underside optical pod with three green PPG emitters pulsed to live biometric telemetry.',
  },
  {
    id: 'act-exploded',
    code: '04',
    eyebrow: 'FOUR-LAYER STACK',
    title: 'Powerful',
    highlight: 'Inside.',
    description:
      'Outer sapphire-coated V-crest, gold flex-PCB logic & haptic engine, curved Li-Po cell, and flush underside optical sensor window.',
  },
  {
    id: 'act-finale',
    code: '05',
    eyebrow: 'BUILT FOR WHAT’S NEXT',
    title: 'Your Journey.',
    highlight: 'Our Mission.',
    description:
      'From focused sprints to workouts and nightly recovery, Taskler moves effortlessly across every step and goal.',
  },
];

// Normalized timeline progress stops aligning cleanly to each of the 5 Acts
const ACT_JUMP_PROGRESS = [0.02, 0.27, 0.50, 0.74, 0.96];

export function useBandScrollTimeline(
  pinContainerRef: React.RefObject<HTMLDivElement | null>,
  reducedMotion: boolean
) {
  const scrollStateRef = useRef<BandScrollState>({ ...INITIAL_BAND_STATE });
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeAct, setActiveAct] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lastActRef = useRef(0);

  useEffect(() => {
    const container = pinContainerRef.current;
    if (!container) return;

    const animState = scrollStateRef.current;
    Object.assign(animState, INITIAL_BAND_STATE);

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        triggerRef.current = ScrollTrigger.create({
          trigger: container,
          start: 'top top',
          end: '+=160%',
          onUpdate: (self) => {
            const p = self.progress;
            setScrollProgress(p);
            const idx = Math.min(BAND_ACTS.length - 1, Math.floor(p * BAND_ACTS.length));
            if (idx !== lastActRef.current) {
              lastActRef.current = idx;
              setActiveAct(idx);
              animState.actIndex = idx;
            }
          },
        });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: '+=4400',
          scrub: 0.35,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            setScrollProgress(p);

            let idx = 0;
            if (p >= 0.85) idx = 4;
            else if (p >= 0.62) idx = 3;
            else if (p >= 0.39) idx = 2;
            else if (p >= 0.16) idx = 1;
            else idx = 0;

            if (idx !== lastActRef.current) {
              lastActRef.current = idx;
              setActiveAct(idx);
              animState.actIndex = idx;
            }
          },
        },
      });

      triggerRef.current = tl.scrollTrigger || null;

      // ACT 1 (0 -> 0.8): Hero gentle approach over volcanic slate
      tl.to(
        animState,
        {
          camZ: 3.7,
          camY: 0.25,
          idleWeight: 0.35,
          duration: 0.8,
        },
        0
      );

      // ACT 2 (0.8 -> 2.1): Symmetrical Front-On Close-Up ("Iconic. Minimal. Powerful.")
      tl.to(animState, {
        idleWeight: 0,
        rotX: 0.03,
        rotY: 0,
        rotZ: 0,
        camX: 0,
        camY: 0,
        camZ: 2.9,
        lookY: -0.02,
        lookZ: 0.72,
        amberIntensity: 3.6,
        orbitOpacity: 0.25,
        terrainOpacity: 0.15,
        horizonGlow: 0,
        duration: 1.3,
      });

      // ACT 3a (2.1 -> 3.0): 90° Side Profile showing tension clasp buckle & curved crest
      tl.to(animState, {
        rotX: 0.05,
        rotY: Math.PI / 2,
        rotZ: 0,
        camX: 0,
        camY: 0.12,
        camZ: 3.35,
        lookY: 0,
        lookZ: 0,
        amberIntensity: 2.8,
        orbitOpacity: 0.15,
        duration: 0.9,
      });

      // ACT 3b (3.0 -> 4.0): 3/4 Side-Rear aperture revealing 3 horizontal green PPG LEDs cleanly
      tl.to(animState, {
        rotX: 0.06,
        rotY: -2.28,
        rotZ: 0,
        camX: 0,
        camY: 0.16,
        camZ: 2.75,
        lookY: -0.02,
        lookZ: -0.36,
        sensorActive: 1.0,
        amberIntensity: 1.9,
        terrainOpacity: 0,
        duration: 1.0,
      });

      // ACT 4 (4.0 -> 5.4): 3/4 Isometric 4-Layer Exploded Stack ("Powerful Inside.") centered cleanly
      tl.to(animState, {
        rotX: 0.14,
        rotY: -0.96,
        rotZ: -0.03,
        camX: 2.35,
        camY: 0.42,
        camZ: 4.95,
        lookY: 0,
        lookZ: 0.34,
        explode: 1,
        sensorActive: 0.85,
        amberIntensity: 3.2,
        orbitOpacity: 0.1,
        terrainOpacity: 0,
        duration: 1.4,
      });

      // ACT 5 (5.4 -> 6.8): Reassemble & settle low-angle silhouette against Amber Horizon Arc
      tl.to(animState, {
        explode: 0,
        rotX: -0.14,
        rotY: -0.34,
        rotZ: -0.02,
        scale: 1.08,
        camX: 0.18,
        camY: -0.28,
        camZ: 3.35,
        lookY: 0.06,
        lookZ: 0.1,
        sensorActive: 0.35,
        amberIntensity: 3.8,
        orbitOpacity: 0.85,
        terrainOpacity: 0.9,
        horizonGlow: 1,
        duration: 1.4,
      });
    }, container);

    const refreshId = setTimeout(() => ScrollTrigger.refresh(), 180);

    return () => {
      clearTimeout(refreshId);
      triggerRef.current = null;
      ctx.revert();
    };
  }, [pinContainerRef, reducedMotion]);

  const jumpToAct = (idx: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const p = ACT_JUMP_PROGRESS[Math.max(0, Math.min(BAND_ACTS.length - 1, idx))];
    const targetScroll = st.start + (st.end - st.start) * p;
    const lenis = (window as Window & { __tasklerLenis?: { scrollTo: (y: number) => void } }).__tasklerLenis;
    if (lenis) {
      lenis.scrollTo(targetScroll);
    } else {
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  };

  return {
    scrollStateRef,
    activeAct,
    scrollProgress,
    jumpToAct,
  };
}
