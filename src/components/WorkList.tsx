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
 * The centerpiece. A giant list of titles; hovering a row fades in a
 * full-height still pinned to the right edge, the way the reference does it.
 *
 * `still` is optional by design — until Matthew supplies real frames the panel
 * shows the row's metadata instead of a fake thumbnail.
 */
export function WorkList({ work }: { work: Work[] }) {
  const [active, setActive] = useState<Work | null>(null);

  return (
    <section className="row gutter" style={{ paddingBlock: "var(--rhythm-section)" }}>
      <div className="col-3 meta" style={{ paddingTop: "1.2vw" }}>
        Work
      </div>

      <div className="col-9" style={{ position: "relative", zIndex: 1 }}>
        {work.map((item) => (
          <a
            key={item.id}
            href={item.url ?? undefined}
            target={item.url ? "_blank" : undefined}
            rel={item.url ? "noreferrer" : undefined}
            className="display"
            onMouseEnter={() => setActive(item)}
            onMouseLeave={() => setActive((current) => (current === item ? null : current))}
            onFocus={() => setActive(item)}
            onBlur={() => setActive(null)}
            style={{
              display: "block",
              transition: "opacity 0.25s",
              opacity: active && active !== item ? 0.35 : 1,
            }}
          >
            {item.title}
          </a>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.aside
            key={active.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              width: "34vw",
              height: "100vh",
              pointerEvents: "none",
              zIndex: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: "var(--gutter)",
              background: active.still ? "transparent" : "var(--color-fog)",
            }}
          >
            {active.still && (
              <Image
                src={active.still}
                alt=""
                fill
                sizes="34vw"
                style={{ objectFit: "cover", objectPosition: "0% 50%" }}
              />
            )}
            <div style={{ position: "relative" }}>
              <div className="micro" style={{ color: "var(--color-ash)" }}>
                {PLATFORM_LABEL[active.platform]}
              </div>
              <div
                className="numeral"
                style={{ fontSize: "2.4vw", lineHeight: 1.1, marginBlock: 6 }}
              >
                {isPlaceholder(active.views) ? "—" : `${formatMetric(active.views)} views`}
              </div>
              <ProvenanceBadge metric={active.views} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  );
}
