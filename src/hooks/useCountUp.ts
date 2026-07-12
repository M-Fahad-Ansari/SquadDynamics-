import { useEffect, useRef, useState } from 'react';

interface CountUpOptions {
  end: number;
  duration?: number;
  start?: number;
}

const easeOutQuad = (t: number) => t * (2 - t);

export function useCountUp({ end, duration = 1200, start = 0 }: CountUpOptions) {
  const [value, setValue] = useState(start);
  const frame = useRef<number>();

  useEffect(() => {
    let startedAt: number | null = null;

    const step = (timestamp: number) => {
      if (startedAt === null) startedAt = timestamp;
      const progress = Math.min((timestamp - startedAt) / duration, 1);

      setValue(Math.round(start + (end - start) * easeOutQuad(progress)));

      if (progress < 1) {
        frame.current = requestAnimationFrame(step);
      }
    };

    frame.current = requestAnimationFrame(step);

    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [end, duration, start]);

  return value;
}
