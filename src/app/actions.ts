"use server";

import { consultFields, site } from "@/content/site";

export type ConsultValues = {
  field: string;
  name: string;
  phone: string;
  message: string;
  agree: boolean;
};

export type ConsultState = {
  status: "idle" | "ok" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "agree", string>>;
  values?: ConsultValues;
};

function text(formData: FormData, key: string, max: number) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function submitConsult(_prev: ConsultState, formData: FormData): Promise<ConsultState> {
  const values: ConsultValues = {
    field: text(formData, "field", 20),
    name: text(formData, "name", 40),
    phone: text(formData, "phone", 30),
    message: text(formData, "message", 2000),
    agree: formData.get("agree") === "on",
  };

  // 사람 눈에는 보이지 않는 칸입니다. 자동 프로그램만 채우므로, 채워져 있으면 조용히 버립니다.
  if (text(formData, "company", 100)) return { status: "ok" };

  const errors: ConsultState["errors"] = {};
  if (!values.name) errors.name = "성함을 적어 주세요.";
  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 12) errors.phone = "연락받으실 전화번호를 적어 주세요.";
  if (!values.agree) errors.agree = "개인정보 수집·이용에 동의해 주세요.";
  if (!(consultFields as readonly string[]).includes(values.field)) values.field = consultFields[0];
  if (Object.keys(errors).length) return { status: "error", errors, values };

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONSULT_TO_EMAIL;
  if (!key || !to) {
    return {
      status: "error",
      message: `온라인 접수는 아직 준비 중입니다. 전화 ${site.tel}로 연락 주시면 바로 안내해 드리겠습니다.`,
      values,
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONSULT_FROM_EMAIL ?? "onboarding@resend.dev",
        to: to.split(",").map((s) => s.trim()),
        subject: `[홈페이지 상담 예약] ${values.field} · ${values.name}`,
        text: [
          `상담 분야: ${values.field}`,
          `성함: ${values.name}`,
          `연락처: ${values.phone}`,
          "",
          "상담 내용:",
          values.message || "(적지 않음)",
        ].join("\n"),
      }),
    });
    if (!res.ok) throw new Error(`메일 전송 실패 (${res.status})`);
  } catch (e) {
    console.error("[상담 예약]", e);
    return {
      status: "error",
      message: `접수 중 문제가 생겼습니다. 잠시 뒤 다시 시도하시거나 전화 ${site.tel}로 연락해 주세요.`,
      values,
    };
  }

  return { status: "ok" };
}
