/** 상담 양식의 메일 전송 설정이 되어 있는지. 설정 방법은 README를 참고하세요. */
export function consultEnabled() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONSULT_TO_EMAIL);
}
