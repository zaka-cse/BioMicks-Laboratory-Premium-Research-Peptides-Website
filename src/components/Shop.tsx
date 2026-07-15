"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const MARQUEE = [
  "Glutathione 600mg",
  "BPC-157 5mg + TB-500 5mg",
  "BPC-157 10mg + TB-500 10mg",
  "MOTS-c",
  "CJC-1295 without DAC",
  "CJC-1295 with DAC",
  "CJC-1295 + Ipamorelin 5mg",
  "Retatrutide",
  "Tirzepatide",
  "Ipamorelin",
  "BPC-157",
  "TB-500 (Thymosin β4 Acetate)",
  "GHK-Cu",
  "NAD+",
  "KPV",
  "PT-141",
  "Klow80",
  "Glow70",
];

const DIRECTORY = [
  {
    num: "01",
    items: [
      "BPC-157",
      "TB-500 (Thymosin β4 Acetate)",
      "BPC-157 5mg + TB-500 5mg",
      "BPC-157 10mg + TB-500 10mg",
      "KPV",
    ],
  },
  {
    num: "02",
    items: [
      "CJC-1295 without DAC",
      "CJC-1295 with DAC",
      "Ipamorelin",
      "CJC-1295 (W/o DAC) + Ipamorelin 5mg",
      "Tesamorelin",
    ],
  },
  {
    num: "03",
    items: ["Tirzepatide", "Retatrutide", "MOTS-c"],
  },
  {
    num: "04",
    items: ["NAD+", "Glutathione 600mg"],
  },
];

const FEATURES = [
  {
    title: "GMP-Compliant Synthesis",
    desc: "Peptides synthesized in GMP-compliant facilities",
  },
  {
    title: "Expert Guidance",
    desc: "Expert team available to guide your peptide selection",
  },
  {
    title: "Fast Global Dispatch",
    desc: "Orders dispatched within 24–48 hours globally",
  },
  {
    title: "99% Purity Guaranteed",
    desc: "Every batch HPLC tested with Certificate of Analysis",
  },
  {
    title: "Worldwide Discreet Shipping",
    desc: "Temperature-controlled delivery to 40+ countries",
  },
];

const PRODUCTS = [
  {
    name: "BPC-157",
    badge: "Best Seller",
    spec: "5mg · 99%+ Purity · COA Included",
    price: "£39.99",
  },
  {
    name: "TB-500",
    badge: "Popular",
    spec: "5mg · 99%+ Purity · COA Included",
    price: "£44.99",
  },
  {
    name: "NAD+",
    badge: "New",
    spec: "500mg · 99%+ Purity · COA Included",
    price: "£49.99",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
};

export default function Shop() {
  return (
    <section
      id="shop"
      className="relative z-10 overflow-hidden pb-28 pt-20"
      style={{
        background:
          "linear-gradient(180deg, #F99A7A 0%, #F7B29E 26%, #F9C4B8 62%, #FBD0C6 100%)",
      }}
    >
      {/* ——— peptide marquee ——— */}
      <div className="border-y border-ink/10 py-4">
        <div className="marquee flex w-max items-center gap-6">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex items-center gap-6 text-xs font-medium tracking-[0.18em] text-ink-soft"
            >
              {MARQUEE.map((name) => (
                <span key={name} className="flex items-center gap-6 whitespace-nowrap">
                  {name.toUpperCase()}
                  <span className="text-coral-500">◆</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-16">
        {/* ——— peptide directory ——— */}
        <motion.div
          id="directory"
          {...fadeUp}
          transition={{ duration: 1, ease: EASE }}
          className="mt-24 max-w-2xl"
        >
          <p className="text-[11px] font-medium tracking-[0.42em] text-ink-soft">
            BIOMICKS LABORATORY
          </p>
          <h2 className="mt-4 font-display text-4xl font-light leading-tight text-ink text-balance sm:text-5xl">
            The Peptide Directory
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DIRECTORY.map((col, i) => (
            <motion.div
              key={col.num}
              {...fadeUp}
              transition={{ duration: 0.9, ease: EASE, delay: i * 0.1 }}
              className="rounded-3xl border border-white/50 bg-white/40 p-7 backdrop-blur-md"
            >
              <p className="font-display text-3xl font-light text-coral-500">{col.num}</p>
              <ul className="mt-5 space-y-3">
                {col.items.map((item) => (
                  <li
                    key={item}
                    className="cursor-pointer text-sm leading-snug text-ink transition-colors hover:text-coral-500"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* ——— why biomicks / features ——— */}
        <motion.div
          {...fadeUp}
          transition={{ duration: 1, ease: EASE }}
          className="mt-28 max-w-2xl"
        >
          <p className="text-[11px] font-medium tracking-[0.42em] text-ink-soft">
            WHY BIOMICKS
          </p>
          <h2 className="mt-4 font-display text-4xl font-light leading-tight text-ink text-balance sm:text-5xl">
            Pure Science. <span className="italic">Proven Purity.</span>
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              {...fadeUp}
              transition={{ duration: 0.9, ease: EASE, delay: (i % 3) * 0.1 }}
              className="rounded-3xl border border-white/50 bg-white/40 p-7 backdrop-blur-md"
            >
              <h3 className="font-display text-xl font-light text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* ——— featured products ——— */}
        <div className="mt-28 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <motion.article
              key={p.name}
              {...fadeUp}
              transition={{ duration: 0.9, ease: EASE, delay: (i % 3) * 0.12 }}
              className="group relative overflow-hidden rounded-3xl border border-white/50 bg-white/40 p-7 shadow-[0_20px_50px_-24px_rgba(122,58,40,0.35)] backdrop-blur-md transition-transform duration-500 hover:-translate-y-1.5"
            >
              <span className="absolute right-5 top-5 rounded-full bg-coral-500 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-white">
                {p.badge.toUpperCase()}
              </span>
              {/* vial illustration */}
              <div className="mb-7 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-b from-white/60 to-coral-100/60">
                <Vial />
              </div>
              <p className="text-[10px] font-medium tracking-[0.28em] text-coral-500">
                PEPTIDE
              </p>
              <h3 className="mt-2 font-display text-2xl font-light text-ink">{p.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.spec}</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="font-display text-xl text-ink">{p.price}</span>
                <span className="rounded-full border border-ink/15 px-4 py-1.5 text-xs font-medium text-ink transition-colors duration-300 group-hover:border-coral-500 group-hover:bg-coral-500 group-hover:text-white">
                  Add to Cart
                </span>
              </div>
            </motion.article>
          ))}
        </div>

        {/* ——— contact CTA ——— */}
        <motion.div
          id="contact"
          {...fadeUp}
          transition={{ duration: 1, ease: EASE }}
          className="mt-28 rounded-3xl border border-white/50 bg-white/40 px-8 py-14 text-center backdrop-blur-md sm:px-16"
        >
          <h2 className="font-display text-3xl font-light leading-tight text-ink text-balance sm:text-4xl">
            Have questions about <span className="italic">our products?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-base">
            Our team is ready to help you find the right peptides for your
            research. Get in touch and we&apos;ll respond within 24 hours.
          </p>
          <a
            href="mailto:info@biomicks.com"
            className="mt-8 inline-block rounded-full bg-ink px-8 py-3 text-xs font-semibold tracking-[0.22em] text-coral-50 transition-colors duration-300 hover:bg-coral-500"
          >
            CONTACT US
          </a>
        </motion.div>

        <motion.footer
          {...fadeUp}
          transition={{ duration: 1, ease: EASE }}
          className="mt-24 border-t border-ink/10 pt-10 text-center"
        >
          <p className="text-[10px] tracking-[0.4em] text-ink-soft">
            BIOMICKS LABORATORY — FOR RESEARCH USE ONLY
          </p>
        </motion.footer>
      </div>
    </section>
  );
}

function Vial() {
  return (
    <svg width="52" height="110" viewBox="0 0 52 110" fill="none" aria-hidden>
      <defs>
        <linearGradient id="vialLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F99A7A" />
          <stop offset="1" stopColor="#F98C72" />
        </linearGradient>
        <linearGradient id="vialGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      {/* cap */}
      <rect x="16" y="4" width="20" height="12" rx="3" fill="#4a2c24" opacity="0.85" />
      <rect x="18" y="14" width="16" height="5" rx="2" fill="#7a4a3c" opacity="0.6" />
      {/* body */}
      <rect x="12" y="20" width="28" height="82" rx="10" fill="url(#vialGlass)" stroke="#ffffff" strokeOpacity="0.8" />
      {/* liquid */}
      <rect x="15" y="52" width="22" height="47" rx="8" fill="url(#vialLiquid)" opacity="0.9" />
      {/* highlight */}
      <rect x="17" y="24" width="4" height="70" rx="2" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}
