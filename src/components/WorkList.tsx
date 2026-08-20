"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

import type { Work } from "@/data/kit";
import { formatMetric, isPlaceholder } from "@/lib/resolve";
import { ProvenanceBadge } from "./ProvenanceBadge";

const PLATFORM_LABEL: Record<Work["platform"], string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube",
  x: "X",
  linkedin: "LinkedIn",
};

/**
 * The centerpiece.
 *
 * Hovering a row does three things at once, matching the reference: the whole
 * page floods to a warm tone, an arrow slides in ahead of the word, and the
 * project's still fades in on the right. Deliberately no dimming of the other
 * rows — the effect is "the page becomes this project", not "this row is
 * selected", and dimming reads as the latter.
 */
export function WorkList({ work }: { work: Work[] }) {
  // Keyed by id rather than by object identity: `work` is rebuilt on every
  // server render, so holding the object itself would silently stop matching
  // the moment React handed down a fresh array.
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = work.find((item) => item.id === activeId) ?? null;

  return (
    <>
      {/* Fixed behind everything: the page floods to a warm tone while a row is
          active. Driven by a plain CSS transition rather than an animated
          colour prop — the token stays the single source of the value, and the
          declared style is inspectable, which an interpolated one is not. */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -2,
          pointerEvents: "none",
          backgroundColor: active ? "var(--color-wash)" : "var(--color-paper)",
          transition: "background-color 0.45s cubic-bezier(0.22,1,0.36,1)",
        }}
      />

      <section className="row gutter" style={{ paddingBlock: "var(--rhythm-section)" }}>
        <div className="col-3 meta" style={{ paddingTop: "1.2vw" }}>
          Work
        </div>

        <div className="col-9" style={{ position: "relative", zIndex: 1 }}>
          {work.map((item) => {
            const on = item.id === activeId;
            return (
              <a
                key={item.id}
                href={item.url ?? undefined}
                target={item.url ? "_blank" : undefined}
                rel={item.url ? "noreferrer" : undefined}
                // An anchor without an href is not focusable, so until real
                // video URLs land these rows would be unreachable by keyboard
                // and the reveal would never fire for anyone not using a mouse.
                tabIndex={0}
                className="display"
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() =>
                  setActiveId((current) => (current === item.id ? null : current))
                }
                onFocus={() => setActiveId(item.id)}
                onBlur={() => setActiveId(null)}
                style={{ display: "flex", alignItems: "baseline" }}
              >
                <span
                  aria-hidden
                  style={{
                    display: "inline-block",
                    // Collapses to zero width when idle so the titles keep a
                    // flush left edge; the arrow pushes the word, it doesn't
                    // float over it.
                    width: on ? "0.72em" : 0,
                    opacity: on ? 1 : 0,
                    transform: on ? "translateX(0)" : "translateX(-0.3em)",
                    transition:
                      "width 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.32s, transform 0.32s cubic-bezier(0.22,1,0.36,1)",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                  }}
                >
                  →
                </span>
                {item.title}
              </a>
            );
          })}
        </div>
      </section>

      <AnimatePresence>
        {active && (
          <motion.aside
            key={active.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
            style={{
              position: "fixed",
              top: "50%",
              right: "var(--gutter)",
              transform: "translateY(-50%)",
              width: "min(34vw, 460px)",
              zIndex: -1,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "relative",
                aspectRatio: "9 / 16",
                background: active.still ? "transparent" : "var(--color-fog)",
                marginBottom: "1.2rem",
              }}
            >
              {active.still && (
                <Image
                  src={active.still}
                  alt=""
                  fill
                  sizes="34vw"
                  style={{ objectFit: "cover", objectPosition: "50% 50%" }}
                />
              )}
            </div>

            <div className="micro" style={{ color: "var(--color-ash)" }}>
              {PLATFORM_LABEL[active.platform]}
            </div>
            <div className="numeral" style={{ fontSize: "1.6rem", marginBlock: 6 }}>
              {isPlaceholder(active.views) ? "—" : `${formatMetric(active.views)} views`}
            </div>
            <ProvenanceBadge metric={active.views} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
