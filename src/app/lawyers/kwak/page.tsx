import LawyerProfile from "@/components/LawyerProfile";
import { getLawyer, lawyerMetadata } from "@/lib/pages";

export const metadata = lawyerMetadata("kwak");

export default function Page() {
  return <LawyerProfile lawyer={getLawyer("kwak")} />;
}
