import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { PromisesSection } from "@/components/PromisesSection";
import { PopularRoutes } from "@/components/PopularRoutes";
import { DeparturesSection } from "@/components/DeparturesSection";
import { BoardingTips } from "@/components/BoardingTips";
import { PaymentSection } from "@/components/PaymentSection";
import { FaqSection } from "@/components/FaqSection";
import { CtaSection } from "@/components/CtaSection";
import { Footer } from "@/components/Footer";
import { fetchSchedule, fetchStations } from "@/lib/api";

export const dynamic = "force-dynamic";

const getDhakaDate = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = (type: string) =>
    parts.find((part) => part.type === type)?.value;
  const year = value("year");
  const month = value("month");
  const day = value("day");

  if (!year || !month || !day) {
    throw new Error("Could not determine today's date in Bangladesh.");
  }
  return `${year}-${month}-${day}`;
};

export default async function HomePage() {
  const [stationResult, scheduleResult] = await Promise.allSettled([
    fetchStations(),
    fetchSchedule(),
  ]);
  const stations =
    stationResult.status === "fulfilled" ? stationResult.value : [];
  const trips =
    scheduleResult.status === "fulfilled" ? scheduleResult.value : [];
  const departuresError =
    scheduleResult.status === "rejected"
      ? scheduleResult.reason instanceof Error
        ? scheduleResult.reason.message
        : "Could not load the train schedule."
      : undefined;

  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero stations={stations} />
        <PromisesSection />
        <PopularRoutes />
        <DeparturesSection
          trips={trips}
          date={getDhakaDate()}
          error={departuresError}
        />
        <BoardingTips />
        <PaymentSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
