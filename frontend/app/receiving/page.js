import { ReceivingView } from "@/components/views/receiving-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("receiving");

export const metadata = {
  title: "Receiving · MCC Retreat Registration",
};

export default function Page() {
  return <ReceivingView station={station} />;
}
