"use client";

import { useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, ArrowRight, Check } from "lucide-react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { Button } from "@/components/ui/button";
import { dateOptions } from "@/lib/booking";
import type { Station } from "@/lib/api";
import heroImage from "@/app/assets/Hero.png";
import bkashLogo from "@/app/assets/bKash_logo.png";
import nagadLogo from "@/app/assets/Nagad_logo.png";
import rocketLogo from "@/app/assets/Rocket_logo.png";

const bookingTabs: { label: string; active?: boolean }[] = [
  { label: "Book a seat", active: true },
  { label: "Find my booking", active: false },
] as const;

const trustItems = ["No overbooking, ever", "Instant PNR on payment"] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function VisaBadge() {
  return (
    <motion.span
      aria-label="VISA"
      whileHover={{ y: -3, scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      className="flex h-6 w-10 items-center justify-center rounded bg-white"
    >
      <svg
        viewBox="0 0 48 16"
        className="h-3.5 w-auto"
        role="img"
        aria-hidden
      >
        <text
          x="24"
          y="12"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontWeight="700"
          fontStyle="italic"
          fontSize="14"
          fill="#1A1F71"
        >
          VISA
        </text>
      </svg>
    </motion.span>
  );
}

function MastercardBadge() {
  return (
    <motion.span
      aria-label="Mastercard"
      whileHover={{ y: -3, scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      className="flex h-6 w-10 items-center justify-center rounded bg-white"
    >
      <svg viewBox="0 0 36 22" className="h-4 w-auto" role="img" aria-hidden>
        <circle cx="13" cy="11" r="9" fill="#EB001B" />
        <circle cx="23" cy="11" r="9" fill="#F79E1B" />
        <path
          d="M18 4.2a9 9 0 0 1 0 13.6 9 9 0 0 1 0-13.6Z"
          fill="#FF5F00"
        />
      </svg>
    </motion.span>
  );
}

function Field({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="min-w-0 flex-1 px-5 py-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-base font-semibold text-foreground">
        {value}
      </p>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function PayBadge({ src, alt }: { src: ImageProps["src"]; alt: string }) {
  return (
    <motion.span
      whileHover={{ y: -3, scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      className="flex h-6 w-10 items-center justify-center rounded bg-white"
    >
      <Image
        src={src}
        alt={alt}
        width={32}
        height={16}
        className="h-4 w-auto object-contain"
      />
    </motion.span>
  );
}

export function Hero({ stations }: { stations: Station[] }) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [from, setFrom] = useState(stations[0]?.code ?? "");
  const [to, setTo] = useState(stations[1]?.code ?? stations[0]?.code ?? "");
  const [date, setDate] = useState(() => dateOptions(1)[0]?.value ?? "");
  const [passengers, setPassengers] = useState(1);

  function search() {
    if (!from || !to || !date || from === to) return;
    const query = new URLSearchParams({ from, to, date, passengers: String(passengers) });
    router.push(`/search?${query.toString()}`);
  }

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", prefersReducedMotion ? "0%" : "5%"],
  );

  const rise = (distance: number): Variants => ({
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : distance },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.75, ease: EASE },
    },
  });

  const stack: Variants = {
    hidden: {},
    visible: { transition: { delayChildren: 0.15, staggerChildren: 0.12 } },
  };

  const list: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
  };

  return (
    <MotionConfig reducedMotion="user">
      <section ref={sectionRef} className="relative">
        <div className="relative min-h-[520px] overflow-hidden md:min-h-[560px]">
          <motion.div
            className="absolute inset-0"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.3 }}
            animate={{ opacity: 1, scale: 1.16 }}
            transition={{ duration: 1.5, ease: EASE }}
            style={{ y: imageY }}
          >
            <Image
              src={heroImage}
              alt="View of lush green hills through a Bangladesh train window"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/45"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: EASE }}
          />

          <motion.div
            className="relative z-10 mx-auto flex min-h-[520px] max-w-3xl flex-col items-center justify-center px-4 pb-28 pt-16 text-center md:min-h-[560px] md:pb-32"
            variants={stack}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={rise(36)}
              className="font-heading text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl"
            >
              Book your Bangladesh
              <br />
              train seat in minutes.
            </motion.h1>

            <motion.p
              variants={rise(24)}
              className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
            >
              Compare intercity trains, see live seats in every class and pay
              securely. No queues at the counter.
            </motion.p>

            <motion.div
              variants={rise(20)}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <span className="text-sm font-medium text-white/90">
                Pay with
              </span>
              <div className="flex items-center gap-2">
                <PayBadge src={bkashLogo} alt="bKash" />
                <PayBadge src={nagadLogo} alt="Nagad" />
                <PayBadge src={rocketLogo} alt="Rocket" />
                <VisaBadge />
                <MastercardBadge />
              </div>
            </motion.div>

            <motion.ul
              variants={list}
              className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
            >
              {trustItems.map((item) => (
                <motion.li
                  key={item}
                  variants={rise(14)}
                  className="flex items-center gap-1.5 text-sm text-white/90"
                >
                  <Check className="size-4 shrink-0" aria-hidden />
                  <span>{item}</span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        </div>

        <motion.div
          className="relative z-20 mx-auto -mt-20 max-w-6xl px-4 md:-mt-24"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 48 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <div className="rounded-xl bg-white shadow-[0_18px_50px_-12px_rgba(0,0,0,0.25)] ring-1 ring-black/5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 pt-1 sm:px-6">
              <div role="tablist" aria-label="Booking options" className="flex">
                {bookingTabs.map((tab) => (
                  <motion.button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={tab.active}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    className={`-mb-px border-b-2 px-1 pb-3 pt-3 text-sm transition-colors sm:px-2 ${
                      tab.active
                        ? "border-foreground font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    } ${tab.label === "Book a seat" ? "mr-5 sm:mr-7" : ""}`}
                  >
                    {tab.label}
                  </motion.button>
                ))}
              </div>
              <p className="hidden pb-3 text-xs text-muted-foreground sm:block">
                One-way · up to 4 passengers per booking
              </p>
            </div>

            <div className="flex flex-col gap-0 px-2 py-2 lg:flex-row lg:items-stretch lg:gap-0 lg:px-3">
              <div className="flex flex-1 items-center">
                <label className="min-w-0 flex-1 px-5 py-4">
                  <span className="block text-xs font-medium text-muted-foreground">
                    From
                  </span>
                  <select
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                    className="mt-1 w-full truncate bg-transparent text-base font-semibold text-foreground outline-none"
                  >
                    {stations.map((station) => (
                      <option key={station._id} value={station.code}>
                        {station.city} · {station.name}
                      </option>
                    ))}
                  </select>
                  <span className="block truncate text-xs text-muted-foreground">
                    {stations.find((station) => station.code === from)?.name ?? "Choose a station"}
                  </span>
                </label>
                <motion.button
                  type="button"
                  aria-label="Swap stations"
                  onClick={() => {
                    setFrom(to);
                    setTo(from);
                  }}
                  whileHover={{ rotate: 180 }}
                  whileTap={{ scale: 0.85 }}
                  transition={{ type: "spring", stiffness: 380, damping: 22 }}
                  className="mx-1 flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ArrowLeftRight className="size-4" aria-hidden />
                </motion.button>
                <label className="min-w-0 flex-1 px-5 py-4">
                  <span className="block text-xs font-medium text-muted-foreground">
                    To
                  </span>
                  <select
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                    className="mt-1 w-full truncate bg-transparent text-base font-semibold text-foreground outline-none"
                  >
                    {stations.map((station) => (
                      <option key={station._id} value={station.code}>
                        {station.city} · {station.name}
                      </option>
                    ))}
                  </select>
                  <span className="block truncate text-xs text-muted-foreground">
                    {stations.find((station) => station.code === to)?.name ?? "Choose a station"}
                  </span>
                </label>
              </div>

              <div
                aria-hidden
                className="mx-4 hidden w-px self-stretch bg-border lg:block"
              />
              <div
                aria-hidden
                className="mx-4 my-1 h-px w-auto bg-border lg:hidden"
              />

              <label className="min-w-0 flex-1 px-5 py-4">
                <span className="block text-xs font-medium text-muted-foreground">
                  Journey date
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="mt-1 w-full bg-transparent text-base font-semibold text-foreground outline-none"
                />
                <span className="block text-xs text-muted-foreground">
                  Wednesday to Tuesday
                </span>
              </label>

              <div
                aria-hidden
                className="mx-4 hidden w-px self-stretch bg-border lg:block"
              />
              <div
                aria-hidden
                className="mx-4 my-1 h-px w-auto bg-border lg:hidden"
              />

              <label className="min-w-0 flex-1 px-5 py-4">
                <span className="block text-xs font-medium text-muted-foreground">
                  Passengers
                </span>
                <select
                  value={passengers}
                  onChange={(event) => setPassengers(Number(event.target.value))}
                  className="mt-1 w-full bg-transparent text-base font-semibold text-foreground outline-none"
                >
                  {[1, 2, 3, 4].map((count) => (
                    <option key={count} value={count}>
                      {count} passenger{count > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
                <span className="block text-xs text-muted-foreground">Up to 4</span>
              </label>

              <div
                aria-hidden
                className="mx-4 hidden w-px self-stretch bg-border lg:block"
              />
              <div
                aria-hidden
                className="mx-4 my-1 h-px w-auto bg-border lg:hidden"
              />

              <Field
                label="Class"
                value="Any class"
                hint="Shovan Chair to AC Berth"
              />

              <div className="mt-2 p-2 lg:mt-0 lg:flex lg:items-center lg:p-3">
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  className="w-full lg:w-auto"
                >
                  <Button
                    onClick={search}
                    className="h-12 w-full gap-2 rounded-lg bg-[#15653D] px-6 text-sm font-semibold text-white hover:bg-[#15653D]/90 lg:w-auto"
                    size="lg"
                  >
                    Search trains
                    <ArrowRight className="size-4" aria-hidden />
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
