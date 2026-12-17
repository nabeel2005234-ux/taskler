import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  HeartPulse,
  Moon,
  BatteryCharging,
  Brain,
  TrendingUp,
  Layers,
  Cpu,
  Shield,
  Feather,
  Check,
  ShoppingBag,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { BAND_ADDONS, BAND_FINISHES, BAND_SIZES, TASKLER_BAND_BASE_PRICE, formatINR } from '../../bandCatalog';

interface BandStoryProps {
  selectedFinishId: string;
  onSelectFinish: (id: string) => void;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  selectedAddonIds: string[];
  onToggleAddon: (id: string) => void;
  onAddConfiguredBand: (openCartAfter?: boolean) => void;
  bandAddedFlash: boolean;
  onJumpToAct: (actIdx: number) => void;
  onJoinMovement: () => void;
}

const DESIGN_ANGLES = [
  {
    id: 'front',
    label: 'FRONT VIEW',
    title: 'Inverted V Central Architecture',
    caption: 'Symmetrical bevelled graphite casing centered around the physical Taskler emblem.',
    image: '/images/product/front.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 1,
  },
  {
    id: 'angled',
    label: 'FRONT 3/4 VIEW',
    title: 'Sculpted Amber Contour',
    caption: 'Warm #FF8C1A illuminated chamfer lines follow the tapered front chevron.',
    image: '/images/product/angled.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 0,
  },
  {
    id: 'side-left',
    label: 'LEFT PROFILE',
    title: 'Zero-Bulk Ergonomic Silhouette',
    caption: 'Curved underside arches naturally over wrist anatomy without boxy protrusion.',
    image: '/images/product/side-left.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 2,
  },
  {
    id: 'side-right',
    label: 'RIGHT PROFILE',
    title: 'Screenless Industrial Focus',
    caption: 'Zero bezels or distraction panels—built to sync telemetry quietly to TasklerOS.',
    image: '/images/product/side-right.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 2,
  },
  {
    id: 'rear',
    label: 'REAR SENSOR VIEW',
    title: 'Flush Optical Contact Dome',
    caption: 'Curved underside sensor pod houses three horizontal green PPG emitters and IR diode.',
    image: '/images/product/rear.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 2,
  },
  {
    id: 'emblem',
    label: 'EMBLEM CLOSE-UP',
    title: 'Integrated Brand Geometry',
    caption: 'Brushed metallic silver V-wings paired with an amber 4-point star center mark.',
    image: '/images/product/emblem.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 1,
  },
  {
    id: 'strap',
    label: 'STRAP TEXTURE',
    title: 'Continuous Jacquard Knit Loop',
    caption: 'Breathable twill micro-weave textile feeds seamlessly into machined clasp hardware.',
    image: '/images/product/strap.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 4,
  },
  {
    id: 'exploded',
    label: 'EXPLODED STACK',
    title: 'Internal Hardware Architecture',
    caption: 'Four modular layers: V-crest shell, flex-PCB, curved Li-Po cell, and PPG sensor pod.',
    image: '/images/product/exploded.png',
    fallbackImage: '/images/taskler-band.jpg',
    sceneIdx: 3,
  },
];

const PROPOSED_CAPABILITIES = [
  {
    icon: Activity,
    tag: 'PROPOSED CAPABILITY',
    title: 'Activity Tracking',
    detail:
      'Concept continuous movement cadence and daily strain indexing calibrated directly toward daily workflow milestones.',
  },
  {
    icon: HeartPulse,
    tag: 'PROPOSED CAPABILITY',
    title: 'Heart-Rate Monitoring',
    detail:
      'Flush optical photodiode array concept engineered for quiet wrist contact during sprints, conditioning, and rest.',
  },
  {
    icon: Moon,
    tag: 'PROPOSED CAPABILITY',
    title: 'Sleep Insights',
    detail:
      'Overnight rest pattern concept syncing readiness targets to your next morning’s TasklerAI protocol load.',
  },
  {
    icon: BatteryCharging,
    tag: 'PROPOSED CAPABILITY',
    title: 'Recovery Insights',
    detail:
      'Adaptive recovery readiness model helping Taskler Pace Coach balance ambitious deadlines without burnout.',
  },
  {
    icon: Brain,
    tag: 'PROPOSED CAPABILITY',
    title: 'Focus Tracking',
    detail:
      'Haptic Pomodoro and phone-free interval feedback concept aligned directly with Taskler Today sprints.',
  },
  {
    icon: TrendingUp,
    tag: 'PROPOSED CAPABILITY',
    title: 'Daily Performance',
    detail:
      'Unified discipline telemetry loop combining consistent movement, sleep balance, and verified milestone completion.',
  },
];

const TECH_LAYERS = [
  {
    code: '01',
    name: 'External V-Casing',
    summary: 'Anodized metallic graphite housing shaped around the inverted Taskler chevron silhouette.',
    detail: 'Machined chamfer channels cradle subtle amber light guides with screenless visual restraint.',
  },
  {
    code: '02',
    name: 'Internal Electronics Assembly',
    summary: 'Compact low-power PCB logic core and haptic actuator architecture concept.',
    detail: 'Designed to relay tactile focus nudges and Bluetooth telemetry updates cleanly to the Taskler web studio.',
  },
  {
    code: '03',
    name: 'Sensor Assembly Concept',
    summary: 'Underside sapphire contact window containing multi-diode optical sensing emitters.',
    detail: 'Recessed seamlessly flush with the inner wrist curve for skin-level comfort across extended sessions.',
  },
  {
    code: '04',
    name: 'Curved Battery Concept',
    summary: 'Form-fitting solid-state cell concept contoured to follow the 3D radial curve of the chevron shell.',
    detail: 'Engineered conceptually around multi-day screenless efficiency.',
  },
  {
    code: '05',
    name: 'Continuous Wrist Strap',
    summary: 'Interlocking black woven fabric band engineered with subtle stretch and airflow ridges.',
    detail: 'Quick-tension rear hardware lets the loop tighten smoothly without bulky buckle height.',
  },
];

const LIFESTYLE_MOMENTS = [
  {
    moment: '01 · DEEP WORK',
    title: 'Architectural Desk Focus',
    caption: 'Screenless minimalism keeps wrists clean and attention locked on deep execution blocks.',
    image: '/images/tech.jpg',
  },
  {
    moment: '02 · TRAINING & STRAIN',
    title: 'High-Output Conditioning',
    caption: 'Continuous knit weave moves flexibly through kettlebells, running intervals, and recovery drills.',
    image: '/images/fitness.jpg',
  },
  {
    moment: '03 · OUTDOOR WALKING',
    title: 'Daylight Reset & Pace',
    caption: 'Slim featherweight geometry disappears beneath outerwear while logging steady daily momentum.',
    image: '/images/wellness.jpg',
  },
  {
    moment: '04 · EVERYDAY RITUALS',
    title: 'Kitchen to Nightly Review',
    caption: 'Seamless transition from evening chef prep to winding down before tomorrow’s keystone tasks.',
    image: '/images/culinary.jpg',
  },
];

export const BandStorySections: React.FC<BandStoryProps> = ({
  selectedFinishId,
  onSelectFinish,
  selectedSize,
  onSelectSize,
  selectedAddonIds,
  onToggleAddon,
  onAddConfiguredBand,
  bandAddedFlash,
  onJumpToAct,
  onJoinMovement,
}) => {
  const [activeTechIndex, setActiveTechIndex] = useState(0);
  const selectedFinish = BAND_FINISHES.find((f) => f.id === selectedFinishId) || BAND_FINISHES[0];
  const selectedAddons = BAND_ADDONS.filter((a) => selectedAddonIds.includes(a.id));
  const configuredBundleTotal =
    TASKLER_BAND_BASE_PRICE + selectedAddons.reduce((sum, a) => sum + a.price, 0);

  return (
    <div className="w-full bg-[#050507] text-white">
      {/* ========================================================================
          SECTION A — SIGNATURE DESIGN ("ICONIC BY DESIGN.")
      ======================================================================== */}
      <section id="band-design" className="max-w-[1440px] mx-auto px-[6%] py-20 lg:py-28 border-t border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.24em] text-[#FFAD24]">
              SECTION A · SIGNATURE DESIGN
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
              ICONIC BY DESIGN.
            </h2>
            <p className="text-sm sm:text-base text-[#D9DCE2]/75 leading-relaxed">
              Every silhouette begins with the inverted Taskler chevron. Click any angle below to jump straight to that exact 3D inspection view in the stage above.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToAct(2)}
            className="self-start lg:self-auto px-5 py-2.5 rounded-full border border-white/25 hover:border-[#FFAD24] text-xs font-semibold uppercase tracking-[0.16em] text-white hover:text-[#FFAD24] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Spin 360° Model</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DESIGN_ANGLES.map((angle, i) => (
            <motion.button
              key={angle.id}
              type="button"
              onClick={() => onJumpToAct(angle.sceneIdx)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: i * 0.04 }}
              className="group text-left rounded-2xl bg-[#111317] border border-white/10 hover:border-[#FFAD24]/60 overflow-hidden transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full bg-[#08090B] overflow-hidden border-b border-white/10">
                <img
                  src={angle.image}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = angle.fallbackImage;
                    }
                  }}
                  alt={angle.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#08090B]/85 backdrop-blur-sm border border-white/15 text-[9px] font-mono font-bold uppercase tracking-[0.16em] text-[#FFAD24]">
                  {angle.label}
                </span>
              </div>
              <div className="p-4 space-y-1.5 flex-1">
                <div className="text-sm font-bold text-white group-hover:text-[#FFAD24] transition-colors flex items-center justify-between gap-2">
                  <span>{angle.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100 shrink-0" />
                </div>
                <p className="text-xs text-[#D9DCE2]/65 leading-relaxed">{angle.caption}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ========================================================================
          SECTION B — INTELLIGENCE INSIDE ("MORE INSIGHT. MORE CONTROL.")
      ======================================================================== */}
      <section id="band-features" className="max-w-[1440px] mx-auto px-[6%] py-20 lg:py-24 border-t border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl space-y-3 mb-12"
        >
          <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.24em] text-[#FFAD24]">
            SECTION B · INTELLIGENCE INSIDE
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
            MORE INSIGHT. MORE CONTROL.
          </h2>
          <p className="text-sm sm:text-base text-[#D9DCE2]/75 leading-relaxed">
            Proposed wearable telemetry pillars engineered to translate wrist signals into daily focus sprints and recovery guidance inside TasklerOS.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROPOSED_CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="rounded-2xl bg-[#17191D]/70 hover:bg-[#17191D] border border-white/10 hover:border-[#FFAD24]/45 p-6 space-y-4 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-[#08090B] border border-[#FFAD24]/30 flex items-center justify-center text-[#FFAD24]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#D9DCE2]/55 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10">
                    {cap.tag}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-white">{cap.title}</h3>
                  <p className="text-xs sm:text-sm text-[#D9DCE2]/70 leading-relaxed">{cap.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================
          SECTION C — ENGINEERED FOR COMFORT ("MADE TO MOVE WITH YOU.") + LIVE CONFIGURATOR
      ======================================================================== */}
      <section id="band-configure" className="max-w-[1440px] mx-auto px-[6%] py-20 lg:py-24 border-t border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 6 Cols: Comfort & Materials Architecture */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.24em] text-[#FFAD24]">
                SECTION C · ENGINEERED FOR COMFORT
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
                MADE TO MOVE WITH YOU.
              </h2>
              <p className="text-sm sm:text-base text-[#D9DCE2]/75 leading-relaxed">
                Designed around a featherlight screenless silhouette: continuous woven fabric conforms smoothly around the wrist while the curved V-chassis sits low and balanced.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Layers,
                  title: 'Continuous Woven Strap',
                  desc: 'High-airflow micro-knit textile with friction-free edge binding and balanced elasticity.',
                },
                {
                  icon: Shield,
                  title: 'Ergonomic Graphite Casing',
                  desc: 'Sculpted inverted-V geometry keeps the profile compact with zero bulky lug corners.',
                },
                {
                  icon: Feather,
                  title: 'Curved Wrist Contour',
                  desc: 'Gentle oval radial curvature hugs the wrist surface naturally throughout sleep and sprints.',
                },
                {
                  icon: Sparkles,
                  title: 'Featherlight Screenless Concept',
                  desc: 'No glass touchscreen glare or intrusive notifications—built purely for disciplined execution.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-[#111317] border border-white/10 p-5 space-y-2.5"
                  >
                    <Icon className="h-4 w-4 text-[#FFAD24]" />
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs text-[#D9DCE2]/65 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 6 Cols: Interactive Edition 1 Finish, Size & Add-Ons Configurator */}
          <div className="lg:col-span-6">
            <div className="rounded-[24px] bg-[#17191D] border border-[#FFAD24]/40 p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.6)] space-y-6">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#FFAD24]">
                    TASKLER BAND · EDITION 1
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                    Configure Your Taskler Band
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] uppercase tracking-wider text-[#D9DCE2]/60">Starting at</div>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {formatINR(TASKLER_BAND_BASE_PRICE)}
                  </div>
                </div>
              </div>

              {/* 1. Finish Swatches (Syncs Live With 3D Model Material!) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#D9DCE2]/70">
                    1. Select Band Finish (Updates 3D Preview)
                  </span>
                  <span className="font-bold text-[#FFAD24]">{selectedFinish.name}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {BAND_FINISHES.map((fin) => (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => onSelectFinish(fin.id)}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        selectedFinishId === fin.id
                          ? 'border-[#FFAD24] bg-[#08090B] text-white font-bold'
                          : 'border-white/12 bg-[#111317] text-[#D9DCE2]/80 hover:border-white/35'
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full shrink-0 border border-white/25 flex items-center justify-center"
                        style={{ backgroundColor: fin.swatch }}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: fin.accent }} />
                      </span>
                      <span className="text-[11px] line-clamp-1">{fin.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Wrist Size */}
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#D9DCE2]/70">
                  2. Select Wrist Size
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {BAND_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onSelectSize(sz)}
                      className={`py-2.5 px-4 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-white text-[#08090B] border-white'
                          : 'bg-[#111317] text-[#D9DCE2] border-white/15 hover:border-white/40'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Optional Hardware & AI Add-Ons */}
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#D9DCE2]/70">
                  3. Optional Hardware &amp; AI Add-Ons
                </span>
                <div className="space-y-2">
                  {BAND_ADDONS.map((addon) => {
                    const active = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => onToggleAddon(addon.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                          active
                            ? 'bg-[#08090B] border-[#FFAD24]'
                            : 'bg-[#111317] border-white/12 hover:border-white/35'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-0.5 h-4 w-4 rounded flex items-center justify-center shrink-0 border ${
                              active
                                ? 'bg-[#FFAD24] border-[#FFAD24] text-[#08090B]'
                                : 'bg-transparent border-white/30'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-white">{addon.name}</span>
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-[#FFAD24]">
                                {addon.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#D9DCE2]/65 mt-0.5">{addon.description}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-white font-mono shrink-0">
                          +{formatINR(addon.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bundle Total & Bag Actions */}
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] text-[#D9DCE2]/65">
                    Bundle Total ({1 + selectedAddons.length} item{selectedAddons.length > 0 ? 's' : ''})
                  </div>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {formatINR(configuredBundleTotal)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddConfiguredBand(false)}
                    className="px-5 py-2.5 min-h-[44px] rounded-full border border-white/35 hover:border-white text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    {bandAddedFlash ? '✓ Added to Bag' : 'Add to Bag'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddConfiguredBand(true)}
                    className="px-6 py-2.5 min-h-[44px] rounded-full bg-[#FFAD24] hover:bg-[#ffc04d] text-[#08090B] text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION D — TECHNOLOGY REVEAL (EXPLODED ARCHITECTURE CALLOUTS)
      ======================================================================== */}
      <section id="band-technology" className="max-w-[1440px] mx-auto px-[6%] py-20 lg:py-24 border-t border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.24em] text-[#FFAD24]">
                SECTION D · INTERNAL ARCHITECTURE CONCEPT
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
                FIVE LAYERED ASSEMBLIES. ZERO WASTED SPACE.
              </h2>
              <p className="text-sm sm:text-base text-[#D9DCE2]/75 leading-relaxed">
                Explore each component of the Taskler Band teardown concept—then inspect the animated exploded separation live in 3D.
              </p>
            </div>

            <div className="space-y-2.5">
              {TECH_LAYERS.map((layer, idx) => {
                const isSelected = activeTechIndex === idx;
                return (
                  <button
                    key={layer.code}
                    type="button"
                    onClick={() => setActiveTechIndex(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#17191D] border-[#FFAD24]/70'
                        : 'bg-[#111317] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-[#FFAD24]">{layer.code}</span>
                        <span className="text-sm font-bold text-white">{layer.name}</span>
                      </div>
                      <Cpu className={`h-4 w-4 ${isSelected ? 'text-[#FFAD24]' : 'text-white/35'}`} />
                    </div>
                    {isSelected && (
                      <div className="mt-2.5 pl-7 space-y-1 text-xs text-[#D9DCE2]/75 leading-relaxed">
                        <p className="text-white/90 font-medium">{layer.summary}</p>
                        <p>{layer.detail}</p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onJumpToAct(3)}
              className="px-6 py-3 rounded-full bg-white hover:bg-[#FFAD24] text-[#08090B] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Inspect Exploded 3D Model</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-[24px] bg-[#111317] border border-white/10 p-6 sm:p-8 overflow-hidden">
              <img
                src="/images/product/exploded.png"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = '1';
                    img.src = '/images/taskler-band.jpg';
                  }
                }}
                alt="Exploded 3D assembly of the Taskler Band"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover rounded-2xl border border-white/10"
              />
              {/* Animated SVG connector indicator overlay */}
              <div className="mt-5 p-4 rounded-xl bg-[#08090B] border border-[#FFAD24]/30 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#FFAD24]">
                    ACTIVE LAYER · {TECH_LAYERS[activeTechIndex].code}
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {TECH_LAYERS[activeTechIndex].name}
                  </div>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFAD24] animate-pulse shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION E — LIFESTYLE (WORK · EXERCISE · WALKING · EVERYDAY)
      ======================================================================== */}
      <section id="band-about" className="max-w-[1440px] mx-auto px-[6%] py-20 lg:py-24 border-t border-white/10">
        <div className="max-w-2xl space-y-3 mb-12">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.24em] text-[#FFAD24]">
            SECTION E · LIFESTYLE &amp; RHYTHM
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
            FROM DEEP WORK TO CONDITIONING.
          </h2>
          <p className="text-sm sm:text-base text-[#D9DCE2]/75 leading-relaxed">
            Built to match disciplined creative workdays, high-intensity training, outdoor movement, and daily task milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LIFESTYLE_MOMENTS.map((item, idx) => (
            <motion.div
              key={item.moment}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group rounded-2xl bg-[#111317] border border-white/10 overflow-hidden"
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#FFAD24]">
                    {item.moment}
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#D9DCE2]/75 leading-relaxed">{item.caption}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ========================================================================
          SECTION F — FINAL CTA ("TRACK YOUR POTENTIAL.")
      ======================================================================== */}
      <section className="max-w-[1440px] mx-auto px-[6%] py-24 lg:py-32 border-t border-white/10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto space-y-6 flex flex-col items-center"
        >
          {/* Inverted Taskler Emblem SVG Mark */}
          <svg
            width="52"
            height="52"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="opacity-95"
          >
            <path
              d="M32 48C26 35 16 25 6 21C18 24 27 29 32 37C37 29 46 24 58 21C48 25 38 35 32 48Z"
              fill="#D9DCE2"
            />
            <path
              d="M32 6L35.8 16.2L46 20L35.8 23.8L32 34L28.2 23.8L18 20L28.2 16.2L32 6Z"
              fill="#FFAD24"
            />
          </svg>

          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-white">
            TRACK YOUR POTENTIAL.
          </h2>
          <p className="text-base sm:text-lg text-[#D9DCE2]/80">
            Your next chapter starts with Taskler.
          </p>

          <button
            type="button"
            onClick={onJoinMovement}
            className="px-8 py-3.5 rounded-full bg-[#FFAD24] hover:bg-white text-[#08090B] text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] transition-colors shadow-[0_14px_40px_rgba(255,173,36,0.28)] cursor-pointer"
          >
            JOIN THE MOVEMENT.
          </button>

          <div className="pt-4 text-[11px] font-mono uppercase tracking-[0.32em] text-[#D9DCE2]/55">
            TASKLER · TRACK • FOCUS • ACHIEVE
          </div>
        </motion.div>
      </section>
    </div>
  );
};
