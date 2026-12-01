import { PaymentView } from "@/components/views/payment-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("payment");

export const metadata = {
  title: "Payment · MCC Retreat Registration",
};

export default function Page() {
  return <PaymentView station={station} />;
}
