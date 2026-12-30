import { createElement, useEffect, useState } from 'react';
import '@zachleat/snow-fall';

export function SnowFallLayer({
  className,
  count = 24,
}: {
  className: string;
  count?: number;
}) {
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const update = () => setMotionAllowed(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  if (!motionAllowed) return null;
  return createElement('snow-fall', {
    count: String(count),
    className,
    'aria-hidden': true,
  } as never);
}
