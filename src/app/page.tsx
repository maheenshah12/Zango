"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { TaxiIllustration } from "@/components/TaxiIllustration";
import { HeaderAccountMenu } from "@/components/HeaderAccountMenu";

const steps = [
  {
    number: "01",
    title: "Pick your path",
    copy: "Enter where you're headed and when you want to move.",
  },
  {
    number: "02",
    title: "Meet your crew",
    copy: "Find compatible riders heading along the same route.",
  },
  {
    number: "03",
    title: "Share the journey",
    copy: "Ride together, split the fare and arrive with more in hand.",
  },
];

export default function Home() {
  const reduceMotion = useReducedMotion();

  const headline = ["YOUR CITY.", "YOUR RIDE.", "SHARE THE", "JOURNEY."];

  return (
    <main className="overflow-hidden bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Main navigation">
        <Container className="flex h-20 items-center justify-between">
          <Link href="#top" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717] transition-transform group-hover:rotate-3">
              Z
            </span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">
              ZANGO
            </span>
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <Link className="text-sm font-black transition-colors hover:text-orange" href="#how-it-works">
              How it works
            </Link>
            <Link className="text-sm font-black transition-colors hover:text-orange" href="#passport">
              Trust Passport
            </Link>
            <Link className="text-sm font-black transition-colors hover:text-orange" href="/membership">
              Membership
            </Link>
          </div>

          <motion.a
            href="/membership"
            whileHover={reduceMotion ? undefined : { y: -2, x: -2 }}
            whileTap={reduceMotion ? undefined : { y: 3, x: 3 }}
            className="inline-flex min-h-11 items-center border-2 border-ink bg-taxi-yellow px-3 text-xs font-black text-ink shadow-[4px_4px_0_#171717] transition-colors hover:bg-[#FFD35A] md:hidden"
          >
            Membership
          </motion.a>

          <HeaderAccountMenu />

          <motion.a
            href="#how-it-works"
            whileHover={reduceMotion ? undefined : { y: -2, x: -2 }}
            whileTap={reduceMotion ? undefined : { y: 3, x: 3 }}
            className="hidden min-h-11 items-center border-2 border-ink bg-ink px-5 text-sm font-black text-white shadow-[4px_4px_0_#F5B800] transition-colors hover:bg-orange sm:inline-flex"
          >
            Get Zango
          </motion.a>
        </Container>
      </nav>

      <Section id="top" className="relative min-h-[calc(100vh-5rem)] pb-10 pt-10 lg:flex lg:items-center lg:pb-16 lg:pt-14">
        <motion.div
          aria-hidden="true"
          className="dot-grid absolute left-[-44px] top-24 h-32 w-32 opacity-35"
          animate={reduceMotion ? undefined : { y: [0, -10, 0], rotate: [0, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />

        <Container className="relative grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-4">
          <div className="relative z-10">
            <motion.h1
              initial={reduceMotion ? false : "hidden"}
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.09, delayChildren: 0.08 } },
              }}
              className="w-full max-w-[500px] text-left"
            >
              {headline.map((line, index) => (
                <motion.span
                  key={line}
                  variants={{
                    hidden: { opacity: 0, y: 38 },
                    show: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className={`block w-fit whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(3.1rem,5.2vw,5.25rem)] font-black leading-[0.86] tracking-[-0.065em] ${index === 2 ? "text-orange" : "text-ink"}`}
                >
                  {line}
                </motion.span>
              ))}
            </motion.h1>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.5 }}
              className="mt-8 grid max-w-[620px] gap-4 sm:grid-cols-2"
              aria-label="Ride options"
            >
              <motion.a
                href="/book-ride"
                whileHover={reduceMotion ? undefined : { y: -4, x: -4, rotate: -0.5 }}
                whileTap={reduceMotion ? undefined : { y: 4, x: 4, rotate: 0 }}
                className="group relative min-h-36 overflow-hidden border-[3px] border-ink bg-taxi-yellow p-5 shadow-[7px_7px_0_#171717] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
              >
                <span className="absolute right-[-18px] top-[-18px] h-20 w-20 rounded-full border-[3px] border-ink bg-white transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                <span className="relative block text-xs font-black uppercase tracking-[0.18em]">One clear route</span>
                <span className="relative mt-7 block font-[family-name:var(--font-display)] text-[clamp(1.75rem,4vw,2.5rem)] font-black leading-[0.9] tracking-[-0.055em]">
                  BOOK A RIDE
                </span>
                <span className="relative mt-4 inline-flex items-center gap-2 text-sm font-black">
                  <span aria-hidden="true">→</span> Go your way
                </span>
              </motion.a>

              <motion.a
                href="/split-ride"
                whileHover={reduceMotion ? undefined : { y: -4, x: -4, rotate: 0.5 }}
                whileTap={reduceMotion ? undefined : { y: 4, x: 4, rotate: 0 }}
                className="group relative min-h-36 overflow-hidden border-[3px] border-ink bg-orange p-5 text-white shadow-[7px_7px_0_#171717] focus:outline-none focus-visible:ring-4 focus-visible:ring-taxi-yellow focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
              >
                <span className="absolute right-4 top-4 grid h-14 w-14 rotate-12 place-items-center border-[3px] border-ink bg-cream text-ink transition-transform duration-200 group-hover:-rotate-6" aria-hidden="true">
                  <span className="text-xl font-black">2+</span>
                </span>
                <span className="relative block text-xs font-black uppercase tracking-[0.18em]">Share the fare</span>
                <span className="relative mt-7 block max-w-[220px] font-[family-name:var(--font-display)] text-[clamp(1.75rem,4vw,2.5rem)] font-black leading-[0.9] tracking-[-0.055em]">
                  SPLIT A RIDE
                </span>
                <span className="relative mt-4 inline-flex items-center gap-2 text-sm font-black">
                  <span aria-hidden="true">→</span> Meet your crew
                </span>
              </motion.a>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.6 }}
              className="mt-5 inline-flex flex-wrap items-center gap-2 border-2 border-ink bg-white px-4 py-2.5 text-xs font-black shadow-[4px_4px_0_#171717]"
            >
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange" aria-hidden="true" />
              <span className="uppercase tracking-[0.12em] text-orange">Karachi Live Corridor</span>
              <span>NED / SMIU → Clifton</span>
              <span className="border-l-2 border-ink pl-2 text-ink">
                Split Fare: PKR 450 <span className="text-orange">(Save PKR 450)</span>
              </span>
            </motion.div>
          </div>

          <div className="relative mx-auto w-full max-w-[610px] lg:mr-[-2rem]">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, x: 90, rotate: 5 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ duration: 0.85, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="absolute right-2 top-8 z-10 h-16 w-16 -rotate-12 border-2 border-ink bg-orange sm:h-20 sm:w-20" />
              <div className="absolute bottom-8 left-[-12px] z-10 grid h-20 w-20 rotate-6 place-items-center border-2 border-ink bg-white text-center text-xs font-black uppercase leading-tight shadow-[4px_4px_0_#171717] sm:h-24 sm:w-24">
                City<br />friendly
              </div>
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-[2]"
              >
                <TaxiIllustration />
              </motion.div>
            </motion.div>
          </div>
        </Container>
      </Section>

      <div className="border-y-2 border-ink bg-ink py-3 text-white">
        <div className="flex min-w-max items-center justify-around gap-10 text-sm font-black uppercase tracking-[0.16em] sm:text-base">
          <span>City moves</span><span className="text-taxi-yellow">◆</span>
          <span>People connect</span><span className="text-taxi-yellow">◆</span>
          <span>Fares split</span><span className="text-taxi-yellow">◆</span>
          <span>Good journeys</span>
        </div>
      </div>

      <Section id="how-it-works" className="border-b-2 border-ink bg-white">
        <Container>
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-5 border-b-2 border-ink pb-7 sm:flex-row sm:items-end">
              <div>
                <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Simple by design</p>
                <h2 className="text-[clamp(3.25rem,7vw,6.5rem)] font-black uppercase">
                  HOW IT WORKS
                </h2>
              </div>
              <p className="max-w-sm text-base font-bold leading-7 sm:text-right">
                Three moves. One shared journey. Less hassle on every block.
              </p>
            </div>
          </Reveal>

          <div className="grid border-l-2 border-t-2 border-ink md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08}>
                <article className="relative min-h-[280px] border-b-2 border-r-2 border-ink p-6 sm:p-8">
                  <div className="mb-16 flex items-start justify-between">
                    <span className="grid h-14 w-14 place-items-center border-2 border-ink bg-taxi-yellow text-lg font-black shadow-[4px_4px_0_#171717]">
                      {step.number}
                    </span>
                    {index === 1 && (
                      <span className="h-10 w-10 rotate-45 border-r-2 border-t-2 border-ink" aria-hidden="true" />
                    )}
                    {index === 2 && (
                      <span className="dot-grid h-12 w-12" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="text-3xl font-black uppercase sm:text-4xl">{step.title}</h3>
                  <p className="mt-4 max-w-xs text-base font-medium leading-7 text-[#4A4A4A]">
                    {step.copy}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section id="passport" className="border-b-2 border-ink bg-taxi-yellow">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[0.86fr_1.14fr]">
            <Reveal className="relative mx-auto w-full max-w-[430px]">
              <div className="relative rotate-[-3deg] border-2 border-ink bg-cream p-5 shadow-[10px_10px_0_#171717] sm:p-7">
                <div className="flex items-center justify-between border-b-2 border-ink pb-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em]">Zango</p>
                    <p className="mt-1 text-xl font-black uppercase">Trust Passport</p>
                  </div>
                  <div className="grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-taxi-yellow text-xl font-black">Z</div>
                </div>
                <div className="mt-5 grid grid-cols-[86px_1fr] gap-4">
                  <div className="h-28 border-2 border-ink bg-orange" aria-hidden="true">
                    <div className="mx-auto mt-5 h-14 w-14 rounded-full border-2 border-ink bg-cream" />
                  </div>
                  <div className="space-y-3 pt-1">
                    <div className="h-3 w-full border-b-2 border-ink" />
                    <div className="h-3 w-4/5 border-b-2 border-ink" />
                    <div className="h-3 w-3/5 border-b-2 border-ink" />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t-2 border-ink pt-4">
                  <span className="text-xs font-black uppercase">Community verified</span>
                  <span className="border-2 border-ink bg-white px-2 py-1 text-xs font-black">4.9 ★</span>
                </div>
              </div>
              <div className="absolute -bottom-5 -right-3 grid h-20 w-20 rotate-6 place-items-center border-2 border-ink bg-orange text-center text-xs font-black uppercase shadow-[4px_4px_0_#171717]">
                Safe<br />moves
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mb-4 text-sm font-black uppercase tracking-[0.18em]">Confidence built in</p>
              <h2 className="text-[clamp(3.5rem,8vw,7.5rem)] font-black uppercase leading-[0.82]">
                KNOW YOUR <span className="text-white text-stroke">RIDE</span>
              </h2>
              <p className="mt-6 max-w-xl text-lg font-bold leading-8">
                Trust Passport introduces the people behind every journey—bringing profiles, shared etiquette and community feedback into one clear, confident view.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {["Verified profiles", "Ride signals", "Community notes"].map((item) => (
                  <div key={item} className="border-2 border-ink bg-cream px-4 py-5 text-sm font-black">
                    <span className="mr-2 text-orange">●</span>{item}
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      <footer className="bg-ink text-white">
        <Container className="py-10 sm:py-14">
          <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-taxi-yellow">Zango shared rides</p>
              <p className="mt-4 max-w-3xl font-[family-name:var(--font-display)] text-[clamp(3.5rem,9vw,8rem)] font-black leading-[0.78] tracking-[-0.07em]">
                GO YOUR WAY.
                <span className="block text-orange">TOGETHER.</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-5 text-sm font-black md:justify-end">
              <Link className="hover:text-taxi-yellow" href="#how-it-works">How it works</Link>
              <Link className="hover:text-taxi-yellow" href="/my-rides">My Rides</Link>
              <Link className="hover:text-taxi-yellow" href="/trust-passport">Trust Passport</Link>
              <Link className="hover:text-taxi-yellow" href="/profile">Profile</Link>
              <a className="hover:text-taxi-yellow" href="mailto:hello@zango.app">hello@zango.app</a>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t-2 border-white/20 pt-5 text-xs font-bold uppercase tracking-[0.12em] text-white/70 sm:flex-row sm:justify-between">
            <span>© 2026 Zango</span>
            <span>Shared roads. Better journeys.</span>
          </div>
        </Container>
      </footer>
    </main>
  );
}
