import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function useGsapReveal(dependency, selector = '.gsap-card') {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const targets = containerRef.current.querySelectorAll(selector);
    if (targets.length === 0) return;

    gsap.fromTo(targets,
      { opacity: 0, y: 24, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
      }
    );
  }, [dependency, selector]);

  return containerRef;
}

export function useGsapStagger(dependency, selector = '.gsap-row') {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const targets = containerRef.current.querySelectorAll(selector);
    if (targets.length === 0) return;

    gsap.fromTo(targets,
      { opacity: 0, x: -16 },
      {
        opacity: 1,
        x: 0,
        duration: 0.3,
        stagger: 0.03,
        ease: 'power2.out',
        clearProps: 'transform',
      }
    );
  }, [dependency, selector]);

  return containerRef;
}

export function useGsapFadeIn(dependency) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(ref.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
    );
  }, [dependency]);

  return ref;
}
