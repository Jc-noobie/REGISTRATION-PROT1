import { OverallDashboard } from "@/components/views/overall-dashboard";
import { findStation } from "@/lib/data/accounts";

const station = findStation("overall-in-charge");

export const metadata = {
  title: "Overall In-Charge · MCC Retreat Registration",
};

export default function Page() {
  return <OverallDashboard station={station} />;
}
