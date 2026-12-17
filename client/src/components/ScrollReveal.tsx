import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
}

/**
 * Scroll-Based Reveal Animation wrapper using IntersectionObserver + GPU translate3d.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delayMs = 0,
  direction = 'up',
  className = ''
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass =
    direction === 'left'
      ? 'opacity-0 -translate-x-8'
      : direction === 'right'
      ? 'opacity-0 translate-x-8'
      : direction === 'scale'
      ? 'opacity-0 scale-[0.95] translate-y-6'
      : 'opacity-0 translate-y-10';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface ScrollParallaxProps {
  children: React.ReactNode;
  speed?: number;
  scaleRange?: [number, number];
  className?: string;
}

/**
 * Continuous scroll-linked parallax & subtle zoom transform driven by requestAnimationFrame.
 */
export const ScrollParallax: React.FC<ScrollParallaxProps> = ({
  children,
  speed = 24,
  scaleRange = [0.97, 1.02],
  className = ''
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transformStyle, setTransformStyle] = useState<string>('translate3d(0, 0, 0) scale(1)');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Normalized progress from -1 (below viewport) to 1 (above viewport)
      const center = rect.top + rect.height / 2;
      const progress = Math.max(-1, Math.min(1, (vh / 2 - center) / (vh * 0.7)));
      const yOffset = progress * speed;
      const t = (progress + 1) / 2; // 0..1
      const currentScale = scaleRange[0] + (scaleRange[1] - scaleRange[0]) * Math.sin(t * Math.PI);
      setTransformStyle(`translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${currentScale.toFixed(4)})`);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [speed, scaleRange[0], scaleRange[1]]);

  return (
    <div
      ref={ref}
      style={{ transform: transformStyle }}
      className={`will-change-transform transition-transform duration-100 ease-out ${className}`}
    >
      {children}
    </div>
  );
};
