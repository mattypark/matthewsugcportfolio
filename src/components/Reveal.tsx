"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Horizontal slide-in on scroll, desktop only.
 *
 * The reference does this with a translate3d pre-state applied under a
 * `min-width: 992px` media query — below that, content simply appears. Same
 * here, and reduced-motion skips the animation entirely (globals.css forces
 * `[data-reveal]` back to visible so nothing is left blank).
 */
export function Reveal({
  children,
  from = "left",
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  from?: "left" | "right";
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add(
        {
          animate: "(min-width: 992px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          if (!ctx.conditions?.animate) return;
          gsap.from(element, {
            opacity: 0,
            x: from === "left" ? -120 : 120,
            duration: 0.9,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          });
        },
      );
    }, element);

    return () => context.revert();
  }, [from, delay]);

  return (
    <div ref={ref} data-reveal className={className}>
      {children}
    </div>
  );
}
