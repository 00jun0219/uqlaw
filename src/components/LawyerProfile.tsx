import Image from "next/image";
import LawyerActs from "@/components/LawyerActs";
import type { Lawyer } from "@/content/lawyers";

function List({ items }: { items: string[] }) {
  return (
    <ul className="l-list">
      {items.map((it) => (
        <li key={it}>
          <span aria-hidden="true">·</span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export default function LawyerProfile({ lawyer: l }: { lawyer: Lawyer }) {
  return (
    <section className="l-panel" aria-label={`${l.name} ${l.title} 약력`}>
      <div className="l-photo">
        <div className="l-photo-in">
          <Image src={l.photo} alt={`${l.name} ${l.title}`} fill sizes="300px" preload />
        </div>
      </div>

      <div>
        <div className="l-title">{l.title}</div>
        <h2 className="l-name">{l.name}</h2>
        <p className="l-intro">{l.intro}</p>
        <dl className="l-facts">
          {l.facts.map((f) => (
            <div key={f.k} className="l-fact">
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="l-col3">
        <div className="l-lbl">학력</div>
        <List items={l.edu} />
        <div className="l-lbl">경력</div>
        <List items={l.career} />
        <div className="l-lbl">{l.actsLabel ?? "주요 활동"}</div>
        <LawyerActs key={l.slug} acts={l.acts} />
      </div>
    </section>
  );
}
