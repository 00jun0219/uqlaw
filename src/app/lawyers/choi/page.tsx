import LawyerProfile from "@/components/LawyerProfile";
import { getLawyer, lawyerMetadata } from "@/lib/pages";

export const metadata = lawyerMetadata("choi");

export default function Page() {
  return <LawyerProfile lawyer={getLawyer("choi")} />;
}
