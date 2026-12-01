import { PrintingView } from "@/components/views/pipeline-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("id-printing");

export const metadata = {
  title: "ID Printing · MCC Retreat Registration",
};

export default function Page() {
  return <PrintingView station={station} />;
}
