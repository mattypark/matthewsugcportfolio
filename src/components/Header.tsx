"use client";

import { useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";

import type { Kit } from "@/data/kit";

/**
 * Four equal columns, all left-aligned, no gutter — the reference's masthead.
 * Collapses 2-up on tablet and stacks on phones via the .col-3 rules.
 */
export function Header({ identity }: { identity: Kit["identity"] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    animate(root.querySelectorAll("[data-word]"), {
      opacity: [0, 1],
      y: [12, 0],
      duration: 700,
      delay: stagger(90),
      ease: "outExpo",
    });
  }, []);

  return (
    <header
      ref={ref}
      className="row gutter masthead"
      style={{ paddingBottom: "var(--rhythm-bar)" }}
    >
      <div className="col-3" data-word>
        {identity.name}
      </div>
      <div className="col-3" data-word>
        {identity.role}
      </div>
      <div className="col-3" data-word>
        <CopyEmail email={identity.email} />
      </div>
      <div className="col-3" data-word>
        {identity.availability}
      </div>
    </header>
  );
}

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard is blocked in some contexts; the mailto link below still works.
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${email} to clipboard`}
      style={{ textAlign: "left", transition: "opacity 0.2s" }}
      onMouseEnter={(event) => (event.currentTarget.style.opacity = "0.6")}
      onMouseLeave={(event) => (event.currentTarget.style.opacity = "1")}
    >
      {copied ? "Copied" : email}
    </button>
  );
}
