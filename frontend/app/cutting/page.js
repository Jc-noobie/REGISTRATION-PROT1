import { CuttingView } from "@/components/views/pipeline-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("cutting");

export const metadata = {
  title: "Cutting & Prep · MCC Retreat Registration",
};

export default function Page() {
  return <CuttingView station={station} />;
}
