"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import { scrollState } from "@/lib/scrollState";
import ScrollVideo from "./ScrollVideo";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pinned full-screen hero. The wrapper is 500vh of scroll runway;
 * ScrollTrigger pins the stage and writes progress (0→1) into scrollState,
 * which the scroll-scrubbed video reads every frame.
 */
export default function Hero() {
  const wrapper = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!wrapper.current || !stage.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapper.current,
        start: "top top",
        end: "bottom bottom",
        pin: stage.current,
        pinSpacing: false,
        scrub: true,
        onUpdate: (self) => {
          scrollState.progress = self.progress;
        },
      });

      // Map hero progress p (0→1 across the 400vh scroll runway) to a
      // wrapper-relative trigger position: the point at p·80% of the wrapper
      // crosses the viewport top exactly when pin progress reaches p.
      const at = (p: number) => `${p * 80}% top`;

      // Headline + logo: fade in from ~80%, drift up, then release into Shop.
      gsap.fromTo(
        "[data-hero-brand]",
        { autoAlpha: 0, y: 48, filter: "blur(10px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          ease: "power2.out",
          scrollTrigger: {
            trigger: wrapper.current,
            start: at(0.76),
            end: at(0.92),
            scrub: 1.2,
          },
        }
      );

      // Intro copy fades away as the journey begins.
      gsap.to("[data-hero-intro]", {
        autoAlpha: 0,
        y: -36,
        filter: "blur(8px)",
        ease: "power1.inOut",
        scrollTrigger: {
          trigger: wrapper.current,
          start: at(0.01),
          end: at(0.1),
          scrub: 1,
        },
      });

      // Chapter captions along the journey.
      const captions = gsap.utils.toArray<HTMLElement>("[data-caption]");
      captions.forEach((el) => {
        const from = Number(el.dataset.from);
        const to = Number(el.dataset.to);
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 28 },
          {
            keyframes: [
              { autoAlpha: 1, y: 0, duration: 0.35 },
              { autoAlpha: 1, y: -6, duration: 0.3 },
              { autoAlpha: 0, y: -30, duration: 0.35 },
            ],
            ease: "none",
            scrollTrigger: {
              trigger: wrapper.current,
              start: at(from),
              end: at(to),
              scrub: 1,
            },
          }
        );
      });

      // Stage gently hands off — fades slightly as Shop arrives underneath.
      gsap.to(stage.current, {
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper.current,
          start: at(0.97),
          end: at(1),
          scrub: true,
        },
      });
    }, wrapper);

    return () => ctx.revert();
  }, [mounted]);

  return (
    <div ref={wrapper} className="relative h-[500vh]">
      <div
        ref={stage}
        className="h-screen w-full overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, #FBD0C6 0%, #F9C4B8 32%, #F7B29E 64%, #F99A7A 100%)",
        }}
      >
        {/* scroll-scrubbed video */}
        {mounted && <ScrollVideo src="/hero-scrub.mp4" />}

        {/* soft vignette so overlay copy stays readable on any frame */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(20,8,4,0.28) 100%)",
          }}
        />

        {/* ——— overlay UI ——— */}

        {/* top bar */}
        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="flex items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.webp"
              alt="BioMicks"
              className="h-9 w-auto drop-shadow-[0_1px_6px_rgba(74,44,36,0.45)] sm:h-11"
            />
          </motion.div>
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
            className="hidden gap-8 text-xs font-medium tracking-[0.18em] text-ink-soft sm:flex"
          >
            <a href="#directory" className="transition-colors hover:text-ink">DIRECTORY</a>
            <a href="#shop" className="transition-colors hover:text-ink">SHOP</a>
            <a href="#contact" className="transition-colors hover:text-ink">CONTACT</a>
          </motion.nav>
        </header>

        {/* opening copy */}
        <div
          data-hero-intro
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
            className="text-[11px] font-medium tracking-[0.42em] text-ink-soft"
          >
            PREMIUM RESEARCH PEPTIDES
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.7 }}
            className="mt-5 max-w-3xl font-display text-4xl font-light leading-[1.08] text-ink text-balance sm:text-6xl md:text-7xl"
          >
            99% Certified
            <span className="italic"> Purity</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 1 }}
            className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base"
          >
            Synthesized, tested, and certified in state-of-the-art laboratories.
          </motion.p>
          <motion.a
            href="#shop"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 1.2 }}
            className="mt-8 rounded-full bg-ink px-8 py-3 text-xs font-semibold tracking-[0.22em] text-coral-50 transition-colors duration-300 hover:bg-coral-500"
          >
            SHOP NOW
          </motion.a>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.6 }}
            className="absolute bottom-10 flex flex-col items-center gap-3"
          >
            <span className="text-[10px] tracking-[0.34em] text-ink-soft">SCROLL</span>
            <motion.span
              animate={reduced ? undefined : { y: [0, 8, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="block h-9 w-px bg-gradient-to-b from-ink-soft/70 to-transparent"
            />
          </motion.div>
        </div>

        {/* journey captions */}
        <Caption from={0.14} to={0.3} title="GMP-compliant synthesis" body="Peptides synthesized in GMP-compliant, state-of-the-art facilities." />
        <Caption from={0.46} to={0.62} title="99% purity guaranteed" body="Every batch HPLC tested with a Certificate of Analysis." align="right" />
        <Caption from={0.62} to={0.76} title="Fast global dispatch" body="Temperature-controlled, discreet delivery to 40+ countries within 24–48 hours." />

        {/* brand reveal at 80% */}
        <div
          data-hero-brand
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center opacity-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.webp"
            alt="BioMicks Laboratory"
            className="h-16 w-auto drop-shadow-[0_2px_10px_rgba(74,44,36,0.5)] sm:h-20"
          />
          <p className="mt-6 text-[11px] font-medium tracking-[0.48em] text-ink-soft">
            WHY BIOMICKS
          </p>
          <h2 className="mt-4 font-display text-4xl font-light tracking-tight text-ink sm:text-6xl">
            Pure Science. <span className="italic">Proven Purity.</span>
          </h2>
          <p className="mt-8 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
            Premium research peptides, synthesized, tested, and certified in
            state-of-the-art laboratories.
          </p>
        </div>
      </div>
    </div>
  );
}

function Caption({
  from,
  to,
  title,
  body,
  align = "left",
}: {
  from: number;
  to: number;
  title: string;
  body: string;
  align?: "left" | "right";
}) {
  return (
    <div
      data-caption
      data-from={from}
      data-to={to}
      className={`absolute z-10 max-w-xs opacity-0 sm:max-w-sm ${
        align === "left"
          ? "left-6 sm:left-16 top-[58%]"
          : "right-6 sm:right-16 top-[30%] text-right"
      }`}
    >
      <h3 className="font-display text-2xl font-light text-ink sm:text-3xl">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{body}</p>
    </div>
  );
}
