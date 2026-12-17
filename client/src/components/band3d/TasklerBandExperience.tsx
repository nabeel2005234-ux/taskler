import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ArrowDown, Compass, HeartPulse, ShoppingBag, Zap } from 'lucide-react';
import { BAND_FINISHES } from '../../bandCatalog';
import { ProductScene } from './ProductScene';
import { BAND_ACTS, useBandScrollTimeline } from '../../hooks/useBandScrollTimeline';
import { BandStorySections } from './BandStorySections';
import { tasklerUsdEngine } from '../../simulation/tasklerTelemetryUsd';
import type { UsdStageSnapshot } from '../../simulation/tasklerTelemetryUsd';

interface TasklerBandExperienceProps {
  selectedFinishId: string;
  onSelectFinish: (id: string) => void;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  selectedAddonIds: string[];
  onToggleAddon: (id: string) => void;
  onAddConfiguredBand: (openCartAfter?: boolean) => void;
  bandAddedFlash: boolean;
  onJoinMovement: () => void;
}

export const TasklerBandExperience: React.FC<TasklerBandExperienceProps> = ({
  selectedFinishId,
  onSelectFinish,
  selectedSize,
  onSelectSize,
  selectedAddonIds,
  onToggleAddon,
  onAddConfiguredBand,
  bandAddedFlash,
  onJoinMovement,
}) => {
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [usdSnapshot, setUsdSnapshot] = useState<UsdStageSnapshot>(() =>
    tasklerUsdEngine.getSnapshot()
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    tasklerUsdEngine.start();
    const unsub = tasklerUsdEngine.subscribe((snap) => setUsdSnapshot(snap));
    return () => {
      unsub();
      tasklerUsdEngine.stop();
    };
  }, []);

  const { scrollStateRef, activeAct, scrollProgress, jumpToAct } =
    useBandScrollTimeline(pinContainerRef, reducedMotion);

  const selectedFinish =
    BAND_FINISHES.find((f) => f.id === selectedFinishId) || BAND_FINISHES[0];
  const currentAct = BAND_ACTS[activeAct] || BAND_ACTS[0];
  const attr = usdSnapshot.attributes;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  const scrollToSubAnchor = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="taskler-band-store"
      className="relative w-full bg-[#050507] text-white border-t border-white/10"
    >
      {/* Product Sub-Navigation Bar */}
      <div className="w-full border-b border-white/10 bg-[#050507]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-[6%] h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="h-2 w-2 rounded-full bg-[#FF8C1A] shadow-[0_0_12px_#FF8C1A]" />
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-white">
              TASKLER
            </span>
            <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-[0.2em] text-[#D9DCE2]/55">
              · TRACK • FOCUS • ACHIEVE
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#D9DCE2]/80">
            <button
              type="button"
              onClick={() => jumpToAct(0)}
              className="hover:text-[#FF9A2E] transition-colors cursor-pointer"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => scrollToSubAnchor('band-design')}
              className="hover:text-[#FF9A2E] transition-colors cursor-pointer"
            >
              Product
            </button>
            <button
              type="button"
              onClick={() => scrollToSubAnchor('band-features')}
              className="hover:text-[#FF9A2E] transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSubAnchor('band-technology')}
              className="hover:text-[#FF9A2E] transition-colors cursor-pointer"
            >
              Technology
            </button>
            <button
              type="button"
              onClick={() => scrollToSubAnchor('band-about')}
              className="hover:text-[#FF9A2E] transition-colors cursor-pointer"
            >
              About
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSubAnchor('band-configure')}
            className="px-4 py-1.5 rounded-full border border-[#FF9A2E]/70 hover:bg-[#FF9A2E] text-white hover:text-[#050507] text-[11px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Get Yours</span>
          </button>
        </div>
      </div>

      {/* ========================================================================
          PINNED 5-ACT 3D SCROLL EXPERIENCE (GSAP + R3F + Postprocessing + OpenUSD)
      ======================================================================== */}
      <div
        ref={pinContainerRef}
        onPointerMove={handlePointerMove}
        className="relative w-full h-[100dvh] min-h-[640px] max-h-[1080px] overflow-hidden bg-[#050507]"
      >
        {/* Subtle Radial Volumetric Haze */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_58%_48%,rgba(255,140,26,0.14)_0%,rgba(23,25,29,0.36)_40%,#050507_82%)]"
        />

        {/* Real-Time Interactive 3D Product Canvas */}
        <div className="absolute inset-0 z-10">
          <ProductScene
            scrollStateRef={scrollStateRef}
            strapColor={selectedFinish.swatch}
            accentColor="#FF8C1A"
            activeAct={activeAct}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* Foreground Storytelling HUD Overlay */}
        <div className="relative z-20 h-full max-w-[1440px] mx-auto px-[6%] py-7 sm:py-10 flex flex-col justify-between pointer-events-none">
          {/* Top Bar: OpenUSD Prim Badge + Live Biometric Stream + Finish Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#17191D]/85 backdrop-blur-md border border-white/12 text-[10px] font-mono uppercase tracking-[0.2em] text-[#D9DCE2]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF8C1A] animate-pulse" />
                <span>{currentAct.eyebrow}</span>
              </div>

              <div className="hidden xl:inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#0B0C10]/85 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#D9DCE2]/75">
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <HeartPulse className="h-3 w-3" />
                  {attr['telemetry:heartRateBpm']} BPM
                </span>
                <span>HRV {attr['telemetry:hrvMs']} ms</span>
                <span className="text-[#FFD27D] inline-flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  Focus {attr['telemetry:focusScore']}
                </span>
                <span className="text-white/45">{usdSnapshot.rendererMode}</span>
              </div>
            </div>

            {/* Finish Swatches */}
            <div className="flex items-center gap-2 bg-[#17191D]/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/12">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#D9DCE2]/65 hidden sm:inline">
                Finish:
              </span>
              {BAND_FINISHES.map((fin) => (
                <button
                  key={fin.id}
                  type="button"
                  title={fin.name}
                  onClick={() => onSelectFinish(fin.id)}
                  className={`h-5 w-5 rounded-full border transition-transform cursor-pointer ${
                    selectedFinishId === fin.id
                      ? 'border-[#FF9A2E] scale-115 shadow-[0_0_12px_rgba(255,154,46,0.55)]'
                      : 'border-white/25 opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: fin.swatch }}
                  aria-label={`Preview ${fin.name} in 3D`}
                />
              ))}
            </div>
          </div>

          {/* Center-Left Editorial 5-Act Typography + Floating Telemetry Specs in Act 4 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center my-auto gap-6">
            <div className="lg:col-span-5 pointer-events-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentAct.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 bg-[#050507]/60 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 rounded-2xl max-w-md"
                >
                  <div className="text-[11px] font-mono font-bold uppercase tracking-[0.24em] text-[#FF9A2E]">
                    ACT {currentAct.code} · {currentAct.eyebrow}
                  </div>
                  <h2 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-[-0.03em] leading-[1.06] text-white">
                    {currentAct.title}{' '}
                    {currentAct.highlight && (
                      <span className="text-[#FF9A2E]">{currentAct.highlight}</span>
                    )}
                  </h2>
                  <p className="text-sm sm:text-base text-[#D9DCE2]/80 leading-relaxed">
                    {currentAct.description}
                  </p>

                  {activeAct === 0 && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => jumpToAct(1)}
                        className="px-6 py-2.5 rounded-full border border-[#FF9A2E] bg-[#FF9A2E]/15 hover:bg-[#FF9A2E] text-white hover:text-[#050507] text-xs font-bold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>Explore the Band</span>
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSubAnchor('band-configure')}
                        className="px-6 py-2.5 rounded-full border border-white/30 hover:border-white text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Compass className="h-3.5 w-3.5 text-[#FF9A2E]" />
                        <span>Get Yours</span>
                      </button>
                    </div>
                  )}

                  {activeAct === 3 && (
                    <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] font-mono">
                      <div className="rounded-xl bg-[#111317]/90 border border-white/12 p-2.5">
                        <div className="text-[#D9DCE2]/55">FOCUS INDEX</div>
                        <div className="text-sm font-bold text-[#FFD27D] mt-0.5">
                          {attr['telemetry:focusScore']}%
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#111317]/90 border border-white/12 p-2.5">
                        <div className="text-[#D9DCE2]/55">PPG RATE</div>
                        <div className="text-sm font-bold text-emerald-400 mt-0.5">
                          {attr['device:ppgSampleRateHz']} Hz
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#111317]/90 border border-white/12 p-2.5">
                        <div className="text-[#D9DCE2]/55">SKIN TEMP</div>
                        <div className="text-sm font-bold text-white mt-0.5">
                          {attr['telemetry:skinTempC']}°C
                        </div>
                      </div>
                    </div>
                  )}

                  {activeAct === 4 && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => scrollToSubAnchor('band-configure')}
                        className="px-6 py-2.5 rounded-full bg-[#FF9A2E] hover:bg-white text-[#050507] text-xs font-extrabold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                      >
                        Join the Taskler Movement →
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right-Side Compact Capability Stack during Act 1 */}
            {activeAct === 0 && (
              <div className="hidden lg:flex lg:col-span-7 justify-end pointer-events-none">
                <div className="space-y-3 bg-[#050507]/45 backdrop-blur-sm border border-white/10 rounded-2xl p-4 max-w-[230px]">
                  {[
                    { icon: HeartPulse, title: 'Health Tracking', sub: 'Know your readiness' },
                    { icon: Zap, title: 'Focus Mode', sub: 'Block distractions' },
                    { icon: Activity, title: 'Achieve More', sub: 'Reach daily goals' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="flex items-start gap-2.5">
                        <span className="h-7 w-7 rounded-full border border-[#FF9A2E]/40 bg-[#FF9A2E]/10 flex items-center justify-center shrink-0">
                          <Icon className="h-3.5 w-3.5 text-[#FF9A2E]" />
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white">{item.title}</div>
                          <div className="text-[10px] text-[#D9DCE2]/65">{item.sub}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Bar: 5-Act Stepper + Scrub Bar */}
          <div className="space-y-2.5 pointer-events-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {BAND_ACTS.map((act, idx) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => jumpToAct(idx)}
                    className={`px-3 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider transition-all cursor-pointer border ${
                      activeAct === idx
                        ? 'bg-[#FF9A2E] text-[#050507] border-[#FF9A2E]'
                        : 'bg-[#17191D]/80 text-[#D9DCE2]/70 border-white/12 hover:text-white hover:border-white/35'
                    }`}
                  >
                    {act.code} · {act.title.split('.')[0]}
                  </button>
                ))}
              </div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D9DCE2]/60">
                OpenUSD Stage Scroll · {Math.round(scrollProgress * 100)}%
              </span>
            </div>

            <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF8C1A] via-[#FFD27D] to-[#FF8C1A] transition-all duration-150"
                style={{ width: `${Math.max(4, Math.round(scrollProgress * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product Storytelling Sections A -> F & Integrated Configurator */}
      <BandStorySections
        selectedFinishId={selectedFinishId}
        onSelectFinish={onSelectFinish}
        selectedSize={selectedSize}
        onSelectSize={onSelectSize}
        selectedAddonIds={selectedAddonIds}
        onToggleAddon={onToggleAddon}
        onAddConfiguredBand={onAddConfiguredBand}
        bandAddedFlash={bandAddedFlash}
        onJumpToAct={jumpToAct}
        onJoinMovement={onJoinMovement}
      />
    </section>
  );
};
