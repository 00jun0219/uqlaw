import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "윤익 소개",
  description:
    "윤익(潤益)은 역량 있는 전문가들이 모여 차별화(UNIQUE)된 법률서비스로 더 이로운 사회를 만들어 나가는 법률사무소입니다.",
};

export default function AboutPage() {
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1">윤익 소개</h1>
        </div>
        <p className="ab-sub" lang="en">
          UNIQUE is a “Client-Centered Team”. <br />
          Establishing long-standing client relationships is the mission that we were founded on.
        </p>
      </div>

      <section className="ab-name" aria-labelledby="ab-t">
        <div className="wrap ab-grid">
          <div className="ab-photo">
            <Image
              src="/images/office/meeting-board.jpg"
              alt="윤익 법률사무소의 서신과 나뭇가지"
              fill
              sizes="(max-width: 1000px) 100vw, 520px"
            />
          </div>
          <div>
            <h2 id="ab-t" className="ab-t">
              윤익. 潤益. <span>UNIQUE.</span>
            </h2>
            <div className="ab-list">
              <div>
                <div className="ab-k">
                  <i lang="zh-Hant">潤</i>
                  <span>윤</span>
                </div>
                <div className="ab-d">
                  <strong>‘윤(潤)’은 반질반질하고 매끄러운 기운을 의미합니다.</strong>
                  <p>
                    어디서든 빛나는 구성원들의 성격과 역량, 존재감을 나타내며 탁월한 법률서비스를 제공하겠다는 구성원의
                    다짐입니다.
                  </p>
                </div>
              </div>
              <div>
                <div className="ab-k">
                  <i lang="zh-Hant">益</i>
                  <span>익</span>
                </div>
                <div className="ab-d">
                  <strong>
                    ‘익(益)’은 이롭다, 유익하다(有益), <br />
                    진보(進步)하다, 향상(向上)되다를 뜻합니다.
                  </strong>
                  <p>
                    ‘고객과 사회에 도움이 되는 변호사’, <br />
                    저희가 추구하는 가치와 설립 목적을 담고 있습니다.
                  </p>
                </div>
              </div>
            </div>
            <p className="ab-say">
              “윤익(潤益)”은 역량있는 전문가들이 모여
              <br className="ab-br" /> 차별화(UNIQUE)된 법률서비스로
              <br className="ab-br" /> 더 이로운 사회를 만들어 나가는 법률사무소입니다.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
