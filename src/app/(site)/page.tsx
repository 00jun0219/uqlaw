import Image from "next/image";
import Link from "next/link";
import ConsultForm from "@/components/ConsultForm";
import ColumnLink from "@/components/ColumnLink";
import type { Item } from "@/content/cases";
import type { Column } from "@/content/columns";
import { lawyerHref, lawyers } from "@/content/lawyers";
import { practiceFields, practiceHref } from "@/content/practice";
import { mapEmbed, mapLink, site } from "@/content/site";
import { asset } from "@/lib/asset";
import { consultEnabled } from "@/lib/consult";
import { getPublished } from "@/lib/content";
import { homeColumns, homeFlow } from "@/lib/posts";

const slides = [
  { src: "/images/hero/shelf.jpg", pos: "30% 55%" },
  { src: "/images/hero/meeting.jpg", pos: "50% 55%" },
  { src: "/images/hero/lounge.jpg", pos: "50% 45%" },
];

const facts = [
  { t: "대한변협 등록 전문분야", d: "형사법 · 가사법" },
  { t: `변호사 ${lawyers.length}인 직접 상담`, d: "사건마다 담당 변호사 지정" },
  { t: "공공기관 위원 · 국선 경력", d: "법원 · 경찰 · 교육청 · 중앙부처" },
  { t: "찾아오시는 길", d: "8호선 문정역 · 동부지법 맞은편" },
];

// 흐르는 카드의 위쪽 띠 색. 분야마다 다릅니다.
const BAND: Record<string, string> = { 형사: "#26332D", 가사: "#4E5E4A", 민사: "#3A4740" };

function mix(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t));
  return `rgb(${ch.join(",")})`;
}

function cardBackground(item: Item) {
  const band = item.type === "review" ? "#5F6A4E" : (BAND[item.field] ?? "#2C3A33");
  return `linear-gradient(180deg, ${band} 0px, ${band} 80px, ${mix(band, 0.12)} 92px, ${mix(band, 0.4)} 106px, ${mix(band, 0.75)} 120px, ${mix(band, 0.93)} 132px, #FFFFFF 146px)`;
}

function FlowCard({ item, duplicate }: { item: Item; duplicate: boolean }) {
  const review = item.type === "review";
  return (
    <Link
      className="v-case"
      href={review ? `/cases/reviews#${item.id}` : `/cases#${item.id}`}
      aria-hidden={duplicate ? true : undefined}
      tabIndex={duplicate ? -1 : undefined}
    >
      <div className="v-cframe" style={{ background: cardBackground(item) }}>
        <div className="v-ctop">
          <div className="v-ctag">{review ? "의뢰인 후기" : `${item.field} 해결사례`}</div>
          {review ? (
            <div className="v-cq" aria-hidden="true">
              “
            </div>
          ) : (
            <div className="v-cres">{item.result}</div>
          )}
        </div>
        <div className="v-cbody">
          <div className={`v-chd${review ? " is-review" : ""}`}>{review ? `“${item.quote}”` : item.home?.title}</div>
          {!review && <p>{item.home?.summary}</p>}
          <div className="v-cgrow" />
          <div className="v-cft">
            <span>{site.name}</span>
            <b>자세히 보기</b>
          </div>
        </div>
      </div>
    </Link>
  );
}

const pauseIcon = (cls: string) => (
  <svg className={cls} aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M9 5v14M15 5v14" />
  </svg>
);
const playIcon = (cls: string) => (
  <svg className={cls} aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M8 5l11 7-11 7z" />
  </svg>
);

// 칼럼 작은 카드의 표지 글자. 정해 두지 않은 글은 제목을 그대로 씁니다.
const THUMB: Record<string, [string, string]> = {
  "crash-course": ["일타 스캔들", "선재네 집이 위험한 이유"],
  "interest-of-love": ["사랑의 이해", "은행 회장님께"],
};

function thumbTitle(c: Column) {
  const t = THUMB[c.id];
  if (!t) return c.title;
  return (
    <>
      {t[0]}
      <br />
      {t[1]}
    </>
  );
}

export default async function Home() {
  const enabled = consultEnabled();
  const published = await getPublished();
  const flow = homeFlow(published);
  const [main, second, third] = homeColumns(published);

  return (
    <main>
      {/* 히어로 */}
      <section className="v-hero" aria-label="소개">
        <input type="checkbox" id="vpause" className="v-pause-in" aria-label="사무실 사진 자동 넘김 멈춤" />
        <div className="v-slides" aria-hidden="true">
          {slides.map((s, i) => (
            <div key={s.src} className={`v-slide v-s${i}`}>
              <Image src={s.src} alt="" fill sizes="100vw" preload={i === 0} style={{ objectPosition: s.pos }} />
              <div className="v-tint" />
            </div>
          ))}
        </div>
        <div className="wrap v-hero-in">
          <div className="v-kicker">윤익 법률사무소 · 潤益</div>
          <h1 className="v-h1">
            빛나는 역량으로,
            <br />
            더 이로운 결과를.
          </h1>
          <p className="v-hero-p">역량 있는 전문가들이 모여 차별화된 법률서비스를 제공합니다.</p>
          <div className="v-hero-btns">
            <a className="v-btn-light" href="#contact">
              상담 예약하기
            </a>
            <a className="v-btn-line" href={`tel:${site.tel}`}>
              전화 {site.tel}
            </a>
          </div>
          <div className="v-hero-ctl">
            <span className="v-caps" aria-hidden="true">
              <span className="v-cap v-c0">1 / 3</span>
              <span className="v-cap v-c1">2 / 3</span>
              <span className="v-cap v-c2">3 / 3</span>
            </span>
            <label htmlFor="vpause" className="v-pause-btn" title="자동 넘김 멈춤 / 재생">
              {pauseIcon("v-ico-pause")}
              {playIcon("v-ico-play")}
            </label>
          </div>
        </div>
        <div className="v-factbar">
          <div className="wrap v-facts">
            {facts.map((f) => (
              <div key={f.t}>
                <div className="v-fact-t">{f.t}</div>
                <div className="v-fact-d">{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 구성원 */}
      <section id="lawyers" className="v-sec v-sec-alt">
        <div className="wrap">
          <div className="v-sechead">
            <h2 className="v-h2">구성원</h2>
          </div>
          <div className="v-lgrid">
            {lawyers.map((l) => (
              <Link key={l.slug} className="v-lcard" href={lawyerHref(l)} aria-label={`${l.name} ${l.title} 소개 보기`}>
                <div className="v-lph">
                  <Image src={l.cardPhoto} alt={`${l.name} ${l.title}`} fill sizes="(max-width: 860px) 50vw, 300px" />
                </div>
                <div className="v-lname">
                  <strong>{l.name}</strong>
                  <span>{l.title}</span>
                </div>
                <div className="v-ltag">{l.tagline}</div>
                <ul>
                  {l.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <span className="v-lmore">
                  약력 전체<i aria-hidden="true">→</i>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 업무분야 */}
      <section id="practice" className="v-sec">
        <div className="wrap">
          <div className="v-mhead">
            <h2 className="v-h2">업무분야</h2>
          </div>
          <div className="v-mrow">
            {practiceFields.map((f) => (
              <Link key={f.slug} className="v-mtile" href={practiceHref(f)} aria-label={`${f.name} 자세히 보기`}>
                <span className="v-mtn">
                  {f.n1}
                  {f.n2 && <span className="v-mtn2">{f.n2}</span>}
                </span>
                <Image className="v-mtimg" src={f.image} alt="" fill sizes="(max-width: 860px) 50vw, 420px" />
                <span className="v-mtk">{f.homeKeywords}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 해결사례 · 의뢰인 후기 */}
      <section id="cases" className="v-sec v-sec-line">
        <div className="wrap">
          <div className="v-chead">
            <h2 className="v-h2">해결사례 · 의뢰인 후기</h2>
            <Link className="v-tlink" href="/cases">
              전체 목록
            </Link>
          </div>
          <input type="checkbox" id="vcpause" className="v-cpause" aria-label="해결사례 흐름 멈춤" />
          <div className="v-marquee">
            <div className="v-track">
              {flow.map((item) => (
                <FlowCard key={item.id} item={item} duplicate={false} />
              ))}
              {flow.map((item) => (
                <FlowCard key={`${item.id}-2`} item={item} duplicate />
              ))}
            </div>
          </div>
          <div className="v-cfoot">
            <label htmlFor="vcpause" className="v-cpause-btn" title="흐름 멈춤 / 재생">
              {pauseIcon("v-cico-pause")}
              {playIcon("v-cico-play")}
            </label>
          </div>
        </div>
      </section>

      {/* 칼럼 */}
      <section id="columns" className="v-sec v-sec-alt v-sec-line">
        <div className="wrap">
          <div className="v-sechead">
            <h2 className="v-h2">칼럼</h2>
            <Link className="v-tlink" href="/columns">
              칼럼 전체 보기
            </Link>
          </div>
          <div className="v-c3">
            {main && (
              <ColumnLink className="v-col v-col-main" column={main}>
                <div className="v-cth v-cth-photo">
                  <Image src={main.image || "/images/office/meeting-board.jpg"} alt="" fill sizes="(max-width: 860px) 100vw, 600px" />
                </div>
                <div className="v-cmeta">
                  {main.field} · {main.author}
                </div>
                <h3>{main.title}</h3>
                <p>{main.summary}</p>
              </ColumnLink>
            )}
            {second && (
              <ColumnLink className="v-col" column={second}>
                <div className="v-cth v-cth-dark" aria-hidden="true">
                  <div className="v-cth-k">윤익 칼럼 · {second.field}</div>
                  <div className="v-cth-t">{thumbTitle(second)}</div>
                  <div className="v-cth-a">{second.author}</div>
                </div>
                <div className="v-cmeta">
                  {second.field} · {second.author}
                </div>
                <h3>{second.title}</h3>
              </ColumnLink>
            )}
            {third && (
              <ColumnLink className="v-col" column={third}>
                <div className="v-cth v-cth-light" aria-hidden="true">
                  <div className="v-cth-k">윤익 칼럼 · {third.field}</div>
                  <div className="v-cth-t">{thumbTitle(third)}</div>
                  <div className="v-cth-a">{third.author}</div>
                </div>
                <div className="v-cmeta">
                  {third.field} · {third.author}
                </div>
                <h3>{third.title}</h3>
              </ColumnLink>
            )}
          </div>
        </div>
      </section>

      {/* 오시는 길 · 상담 예약 */}
      <section id="contact" className="v-contact">
        <div
          className="v-cl"
          style={{
            backgroundImage: `linear-gradient(rgba(27,36,32,.84),rgba(27,36,32,.92)),url(${asset("/images/office/exterior.jpg")})`,
          }}
        >
          <h2 className="v-h2c">오시는 길</h2>
          <a className="v-tel" href={`tel:${site.tel}`}>
            {site.tel}
          </a>
          <dl>
            <dt>주소</dt>
            <dd>
              {site.address1}
              <br />
              {site.address2}
            </dd>
            <dt>찾아오는 길</dt>
            <dd>8호선 문정역 3번 출구 도보 5분 · 서울동부지방법원 민원동 1번 출입구 맞은편</dd>
            <dt>팩스</dt>
            <dd>{site.fax}</dd>
            <dt>상담 시간</dt>
            <dd>{site.hours}</dd>
          </dl>
          <div className="v-map">
            <iframe src={mapEmbed} title="윤익 법률사무소 위치 지도" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <a className="v-map-go" href={mapLink} target="_blank" rel="noopener">
            구글 지도에서 열기
          </a>
        </div>
        <div className="v-cr">
          <h2 className="v-h2c">상담 예약</h2>
          <p className="v-cr-p">남겨 주신 번호로 담당 변호사가 직접 전화드립니다.</p>
          <ConsultForm enabled={enabled} />
        </div>
      </section>
    </main>
  );
}
