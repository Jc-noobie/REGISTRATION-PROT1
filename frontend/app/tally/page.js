import { TallyView } from "@/components/views/tally-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("tally");

export const metadata = {
  title: "Tally / Lodging · MCC Retreat Registration",
};

export default function Page() {
  return <TallyView station={station} />;
}
