
import type { Metadata } from "next";

import {
  DailyFlow,
} from "@/components/one/daily-flow";

export const metadata: Metadata = {
  title: "Your day — ONE",
  description:
    "Choose what matters and turn your ambition into meaningful action.",
};

export default function TodayPage() {
  return <DailyFlow />;
}
