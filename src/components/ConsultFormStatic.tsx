import { site } from "@/content/site";

/**
 * GitHub Pages 목업용 상담 예약 자리.
 * 목업은 서버가 없어 접수를 받을 수 없으므로, 양식 대신 전화 안내만 보여 줍니다.
 * 실제 양식은 ConsultForm.tsx 입니다.
 */
export default function ConsultForm() {
  return (
    <div className="v-form">
      <p className="v-note">
        온라인 접수는 준비 중입니다. 지금은 전화 <a href={`tel:${site.tel}`}>{site.tel}</a>로 예약해 주세요.
      </p>
      <a className="v-btn v-btn-tel" href={`tel:${site.tel}`}>
        전화로 상담 예약하기
      </a>
    </div>
  );
}
