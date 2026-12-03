import type { Metadata } from "next";
import Link from "next/link";
import { address, mapEmbed, mapLink, site } from "@/content/site";

export const metadata: Metadata = {
  title: "오시는 길",
  description: `${address}. 8호선 문정역 3번 출구에서 걸어서 5분, 서울동부지방법원 맞은편입니다. 전화 ${site.tel}.`,
};

export default function LocationPage() {
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1">오시는 길</h1>
        </div>

        <div className="lo-grid">
          <div className="lo-mapcol">
            <div className="lo-map">
              <iframe src={mapEmbed} title="윤익 법률사무소 위치 지도" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="lo-go" href={mapLink} target="_blank" rel="noopener">
              구글 지도에서 열기
            </a>
          </div>
          <div>
            <a className="lo-tel" href={`tel:${site.tel}`}>
              {site.tel}
            </a>
            <dl className="lo-dl">
              <dt>주소</dt>
              <dd>
                {site.address1}
                <br />
                {site.address2}
              </dd>
              <dt>팩스</dt>
              <dd>{site.fax}</dd>
              <dt>이메일</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
              <dt>상담 시간</dt>
              <dd>{site.hours}</dd>
            </dl>
            <div className="lo-btns">
              <Link className="lo-btn lo-btn-dark" href="/#contact">
                상담 예약하기
              </Link>
              <a className="lo-btn lo-btn-line" href={`tel:${site.tel}`}>
                전화 걸기
              </a>
            </div>
          </div>
        </div>

        <section className="lo-ways" aria-labelledby="lo-ways-t">
          <h2 id="lo-ways-t" className="lo-h2">
            찾아오시는 방법
          </h2>
          <div className="lo-wgrid">
            <div className="lo-way">
              <h3>지하철</h3>
              <p>8호선 문정역 3번 출구에서 걸어서 5분</p>
            </div>
            <div className="lo-way">
              <h3>건물 위치</h3>
              <p>서울동부지방법원 민원동 1번 출입구 맞은편</p>
              <small>파트너스1 건물 6층 608호입니다.</small>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
