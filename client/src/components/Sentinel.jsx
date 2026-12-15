import { useEffect, useRef } from 'react';

// Calls onVisible whenever this (invisible) element scrolls into view: infinite scroll.
export default function Sentinel({ onVisible, root = null }) {
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && onVisible(), {
      root,
      rootMargin: '400px',
    });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [onVisible, root]);
  return <div ref={ref} style={{ height: 1 }} />;
}
