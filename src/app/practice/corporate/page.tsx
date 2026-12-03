import PracticeDetail from "@/components/PracticeDetail";
import { getPractice, practiceMetadata } from "@/lib/pages";

export const metadata = practiceMetadata("corporate");

export default function Page() {
  return <PracticeDetail field={getPractice("corporate")} />;
}
