import React, { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: string | number;
  duration?: number;
  className?: string;
}

interface ParsedMetric {
  prefix: string;
  target: number;
  suffix: string;
}

function parseMetricValue(raw: string | number): ParsedMetric | null {
  const str = String(raw).trim();
  const match = str.match(/^([^0-9]*)(\d+)(.*)$/);
  if (!match) return null;
  const target = parseInt(match[2], 10);
  if (Number.isNaN(target)) return null;
  return {
    prefix: match[1] || '',
    target,
    suffix: match[3] || '',
  };
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 1100,
  className = '',
}) => {
  const parsed = parseMetricValue(value);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const [displayNum, setDisplayNum] = useState<number>(0);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  useEffect(() => {
    if (!parsed) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayNum(parsed.target);
      setHasStarted(true);
      return;
    }

    const node = elRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasStarted(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [parsed?.target]);

  useEffect(() => {
    if (!hasStarted || !parsed) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayNum(parsed.target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const target = parsed.target;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Fast start from 0, smooth deceleration to target
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(eased * target);
      setDisplayNum(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayNum(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hasStarted, parsed?.target, duration]);

  if (!parsed) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span ref={elRef} className={`tabular-nums inline-block ${className}`}>
      {`${parsed.prefix}${displayNum}${parsed.suffix}`}
    </span>
  );
};
