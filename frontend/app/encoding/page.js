import { EncodingView } from "@/components/views/encoding-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("encoding");

export const metadata = {
  title: "Encoding / Checking · MCC Retreat Registration",
};

export default function Page() {
  return <EncodingView station={station} />;
}
