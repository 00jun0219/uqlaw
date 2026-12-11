import PracticeTabs from "@/components/PracticeTabs";

export default function PracticeLayout({ children }: LayoutProps<"/practice">) {
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1">업무분야</h1>
        </div>
        <PracticeTabs />
        {children}
      </div>
    </main>
  );
}
