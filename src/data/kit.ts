/**
 * Committed defaults for the kit.
 *
 * Rule for this file: if a number is not verifiably real, it ships as
 * `placeholder` and the UI flags it in red. A brand must never be shown an
 * invented figure that looks plausible. Real numbers arrive at runtime through
 * the overlay files in `data/` (scrape, manual paste, screenshot ingest) and
 * win over these defaults via `resolveMetric`.
 */

export type Source = "manual" | "ingest" | "scrape" | "placeholder";

export type Metric = {
  value: number;
  source: Source;
  /** ISO 8601. When this number was true, not when the file was edited. */
  capturedAt: string;
  note?: string;
};

export type PlatformId = "tiktok" | "instagram" | "youtube" | "x" | "linkedin";

export type Account = {
  id: PlatformId;
  label: string;
  handle: string;
  url: string;
  /** What this account is actually for, in a brand's terms. */
  angle: string;
  followers: Metric;
  views: Metric;
  /** Percent, e.g. 8.4 means 8.4%. */
  engagementRate: Metric;
};

export type Work = {
  id: string;
  title: string;
  platform: PlatformId;
  url?: string;
  /** Path under /public. Absent until Matthew supplies real stills. */
  still?: string;
  views: Metric;
};

export type Segment = {
  label: string;
  /** Percent share of audience. */
  share: Metric;
};

export type Service = {
  name: string;
  summary: string;
  deliverables: string[];
  usage: string;
  featured?: boolean;
};

export type AddOn = {
  name: string;
  detail: string;
};

/** An outbound link to something of Matthew's that lives elsewhere. */
export type Elsewhere = {
  label: string;
  url: string;
  blurb: string;
};

export type Kit = {
  identity: {
    name: string;
    role: string;
    location: string;
    email: string;
    availability: string;
    bio: string;
  };
  headline: {
    followers: Metric;
    views: Metric;
  };
  accounts: Account[];
  niches: string[];
  audience: {
    age: Segment[];
    gender: Segment[];
    geo: Segment[];
  };
  work: Work[];
  services: Service[];
  addOns: AddOn[];
  elsewhere: Elsewhere[];
};

/** Placeholder helper — keeps intent obvious at every call site. */
const tbd = (note: string): Metric => ({
  value: 0,
  source: "placeholder",
  capturedAt: "1970-01-01T00:00:00.000Z",
  note,
});

export const kit: Kit = {
  identity: {
    name: "Matthew Park",
    role: "Creator & filmmaker",
    location: "Houston, TX",
    // The address brands already write to.
    email: "matthew.parkk0@gmail.com",
    availability: "Open to partnerships",
    bio: "I make short-form video about building things — startups, software, and the parts of being seventeen that nobody films. Five platforms, one voice, and an audience that watches to the end.",
  },

  headline: {
    followers: {
      value: 75_000,
      source: "manual",
      capturedAt: "2026-06-28T00:00:00.000Z",
      note: "Self-reported aggregate across all five platforms.",
    },
    views: {
      value: 30_000_000,
      source: "manual",
      capturedAt: "2026-06-28T00:00:00.000Z",
      note: "Self-reported lifetime organic views.",
    },
  },

  accounts: [
    {
      id: "tiktok",
      label: "TikTok",
      handle: "mattparxy",
      url: "https://www.tiktok.com/@mattparxy",
      angle: "Where the audience actually lives. Highest reach, fastest turnaround.",
      followers: tbd("Awaiting scrape or analytics screenshot"),
      views: tbd("Awaiting scrape or analytics screenshot"),
      engagementRate: tbd("Requires native analytics — not scrapeable"),
    },
    {
      id: "instagram",
      label: "Instagram",
      handle: "matty.park",
      url: "https://www.instagram.com/matty.park/",
      angle: "Reels plus the still archive brands ask for when they license.",
      followers: tbd("Awaiting scrape or analytics screenshot"),
      views: tbd("Awaiting scrape or analytics screenshot"),
      engagementRate: tbd("Requires native analytics — not scrapeable"),
    },
    {
      id: "youtube",
      label: "YouTube",
      handle: "matty_park",
      url: "https://www.youtube.com/@matty_park",
      angle: "Long-tail. Shorts index and keep earning views months later.",
      followers: tbd("Awaiting scrape or analytics screenshot"),
      views: tbd("Awaiting scrape or analytics screenshot"),
      engagementRate: tbd("Requires native analytics — not scrapeable"),
    },
    {
      id: "x",
      label: "X",
      handle: "MattyparkW",
      url: "https://x.com/MattyparkW",
      angle: "Founders and operators. Small, but the wrong number to optimise.",
      followers: tbd("Awaiting scrape or analytics screenshot"),
      views: tbd("Awaiting scrape or analytics screenshot"),
      engagementRate: tbd("Requires native analytics — not scrapeable"),
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "matthew-park-487889350",
      url: "https://www.linkedin.com/in/matthew-park-487889350",
      angle: "B2B. Buyers with budget authority read here, not on TikTok.",
      followers: tbd("Auth-walled — screenshot ingest only"),
      views: tbd("Auth-walled — screenshot ingest only"),
      engagementRate: tbd("Auth-walled — screenshot ingest only"),
    },
  ],

  niches: [
    "Building in public",
    "Student founders",
    "Software & AI tools",
    "Productivity systems",
    "Short-form filmmaking",
  ],

  audience: {
    age: [
      { label: "13–17", share: tbd("Awaiting analytics screenshot") },
      { label: "18–24", share: tbd("Awaiting analytics screenshot") },
      { label: "25–34", share: tbd("Awaiting analytics screenshot") },
      { label: "35–44", share: tbd("Awaiting analytics screenshot") },
      { label: "45+", share: tbd("Awaiting analytics screenshot") },
    ],
    gender: [
      { label: "Men", share: tbd("Awaiting analytics screenshot") },
      { label: "Women", share: tbd("Awaiting analytics screenshot") },
      { label: "Other", share: tbd("Awaiting analytics screenshot") },
    ],
    geo: [
      { label: "United States", share: tbd("Awaiting analytics screenshot") },
      { label: "United Kingdom", share: tbd("Awaiting analytics screenshot") },
      { label: "Canada", share: tbd("Awaiting analytics screenshot") },
      { label: "Australia", share: tbd("Awaiting analytics screenshot") },
      { label: "Other", share: tbd("Awaiting analytics screenshot") },
    ],
  },

  // Titles are structural placeholders too — swap for real uploads before this
  // is sent to anyone.
  work: [
    { id: "w1", title: "Untitled One", platform: "tiktok", views: tbd("Awaiting real upload") },
    { id: "w2", title: "Untitled Two", platform: "tiktok", views: tbd("Awaiting real upload") },
    { id: "w3", title: "Untitled Three", platform: "instagram", views: tbd("Awaiting real upload") },
    { id: "w4", title: "Untitled Four", platform: "youtube", views: tbd("Awaiting real upload") },
    { id: "w5", title: "Untitled Five", platform: "x", views: tbd("Awaiting real upload") },
  ],

  services: [
    {
      name: "Single video",
      summary: "One concept, made properly, posted to the platform it was built for.",
      deliverables: [
        "1 vertical video, 15–60s",
        "Concept, script, shoot, edit",
        "1 round of revisions",
        "Posted to one channel",
      ],
      usage: "Organic post. 30-day platform usage.",
    },
    {
      name: "Campaign",
      summary: "A run of videos that build on each other instead of repeating the brief.",
      deliverables: [
        "3–5 vertical videos",
        "Cross-posted across TikTok, Reels, Shorts",
        "Hook variants for paid testing",
        "Performance recap after 30 days",
      ],
      usage: "Organic plus 90-day paid usage on supplied assets.",
      featured: true,
    },
    {
      name: "Partnership",
      summary: "An ongoing seat in the content, not a one-off mention.",
      deliverables: [
        "Monthly video commitment",
        "Product woven into the ongoing narrative",
        "Priority on launches and moments",
        "Named partner in bio and pinned content",
      ],
      usage: "Negotiated per term. Category exclusivity available.",
    },
  ],

  addOns: [
    { name: "Paid usage rights", detail: "Beyond the included window, priced by term and territory." },
    { name: "Whitelisting / Spark Ads", detail: "Run from my handle with your ad account." },
    { name: "Category exclusivity", detail: "I sit out your competitors for an agreed window." },
    { name: "Raw footage", detail: "Unedited source files delivered on request." },
  ],

  // This kit is a standalone site. These are outbound links only — nothing here
  // is deployed to, or shares a repo with, the sites below.
  elsewhere: [
    {
      label: "Portfolio",
      url: "https://matthew-sportfolio.vercel.app",
      blurb: "The building side — products, code, and what shipped.",
    },
  ],
};
