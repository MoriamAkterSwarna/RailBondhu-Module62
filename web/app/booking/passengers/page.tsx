import type { Metadata } from "next";
import { PassengerDetails } from "@/components/booking/PassengerDetails";

export const metadata: Metadata = {
  title: "Passengers | RailBondhu",
};

export default function PassengersPage() {
  return <PassengerDetails />;
}
