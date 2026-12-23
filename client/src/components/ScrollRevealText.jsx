import { useEffect, useRef, useState } from 'react';

/**
 * Scroll-linked editorial text reveal inspired by modern stay-booking showcases.
 * Each word smoothly transitions from muted faint ink to full contrast as the user scrolls past.
 */
export default function ScrollRevealText({ text, className = '' }) {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Start filling as element enters lower 82% of viewport; finish around upper 28%
      const start = vh * 0.85;
      const end = vh * 0.25;
      const raw = (start - rect.top) / (start - end);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        update();
        rafId = null;
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const words = text.split(' ');

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const wordStart = idx / words.length;
        const wordEnd = (idx + 1.4) / words.length;
        const local = Math.max(0, Math.min(1, (progress - wordStart) / (wordEnd - wordStart)));
        const opacity = 0.2 + local * 0.8;
        return (
          <span
            key={`${word}-${idx}`}
            style={{ opacity, transition: 'opacity 0.14s linear' }}
            className="inline-block mr-[0.26em]"
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
