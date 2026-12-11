import LawyerTabs from "@/components/LawyerTabs";

export default function LawyersLayout({ children }: LayoutProps<"/lawyers">) {
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1">구성원</h1>
        </div>
        <LawyerTabs />
        {children}
      </div>
    </main>
  );
}
