import { AdminView } from "@/components/views/admin-view";
import { findStation } from "@/lib/data/accounts";

const station = findStation("dev-admin");

export const metadata = {
  title: "Dev Admin · MCC Retreat Registration",
};

export default function Page() {
  return <AdminView station={station} />;
}
