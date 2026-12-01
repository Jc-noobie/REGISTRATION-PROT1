import { DistributionView } from "@/components/views/pipeline-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("distribution");

export const metadata = {
  title: "ID Distribution · MCC Retreat Registration",
};

export default function Page() {
  return <DistributionView station={station} />;
}
