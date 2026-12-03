"use client";

import { Fragment, useActionState, useState } from "react";
import { submitConsult, type ConsultState } from "@/app/actions";
import { consultFields, site } from "@/content/site";

const initial: ConsultState = { status: "idle" };

export default function ConsultForm({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState(submitConsult, initial);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const v = state.values;
  const err = state.errors ?? {};

  if (state.status === "ok") {
    return (
      <p className="v-note is-ok" role="status" style={{ marginTop: 24 }}>
        상담 예약이 접수되었습니다. 남겨 주신 번호로 담당 변호사가 직접 전화드리겠습니다.
      </p>
    );
  }

  return (
    <form className="v-form" action={action} noValidate>
      <fieldset>
        <legend>상담 분야</legend>
        <div className="v-seg">
          {consultFields.map((f, i) => (
            <Fragment key={f}>
              <input
                type="radio"
                name="field"
                id={`cf-${i}`}
                value={f}
                defaultChecked={v ? v.field === f : i === 0}
              />
              <label htmlFor={`cf-${i}`}>{f}</label>
            </Fragment>
          ))}
        </div>
      </fieldset>

      <label className="v-field">
        <span className="v-lbl">성함</span>
        <input
          className="v-in"
          name="name"
          autoComplete="name"
          maxLength={40}
          required
          defaultValue={v?.name}
          aria-invalid={err.name ? true : undefined}
          aria-describedby={err.name ? "cf-name-err" : undefined}
        />
        {err.name && (
          <span className="v-err" id="cf-name-err">
            {err.name}
          </span>
        )}
      </label>

      <label className="v-field">
        <span className="v-lbl">연락처</span>
        <input
          className="v-in"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={30}
          required
          defaultValue={v?.phone}
          aria-invalid={err.phone ? true : undefined}
          aria-describedby={err.phone ? "cf-phone-err" : undefined}
        />
        {err.phone && (
          <span className="v-err" id="cf-phone-err">
            {err.phone}
          </span>
        )}
      </label>

      <label className="v-field">
        <span className="v-lbl">
          상담 내용 <small>(간단히 적어 주셔도 됩니다)</small>
        </span>
        <textarea className="v-in" name="message" maxLength={2000} defaultValue={v?.message} />
      </label>

      {/* 자동 프로그램을 걸러 내는 칸. 화면에는 보이지 않습니다. */}
      <div className="v-hp" aria-hidden="true">
        <label>
          회사
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="v-field">
        <div className="v-agree">
          <input type="checkbox" name="agree" id="cf-agree" required defaultChecked={v?.agree} aria-describedby={err.agree ? "cf-agree-err" : undefined} />
          <span>
            <label htmlFor="cf-agree">개인정보 수집·이용에 동의합니다.</label>
            <button
              type="button"
              className="v-agree-more"
              aria-expanded={showPrivacy}
              aria-controls="cf-privacy"
              onClick={() => setShowPrivacy((s) => !s)}
            >
              {showPrivacy ? "내용 접기" : "내용 보기"}
            </button>
          </span>
        </div>
        {err.agree && (
          <span className="v-err" id="cf-agree-err">
            {err.agree}
          </span>
        )}
        {showPrivacy && (
          <div className="v-privacy" id="cf-privacy">
            <dl>
              <dt>수집 항목</dt>
              <dd>성함, 연락처, 상담 분야, 상담 내용</dd>
              <dt>이용 목적</dt>
              <dd>상담 예약 확인과 연락</dd>
              <dt>보유 기간</dt>
              <dd>상담이 끝나면 지체 없이 파기합니다. 다만 법령에 따라 보관해야 하는 경우는 그 기간 동안 보관합니다.</dd>
            </dl>
            <p>동의하지 않으실 수 있으며, 그 경우 온라인 예약 대신 전화({site.tel})로 상담을 예약하실 수 있습니다.</p>
          </div>
        )}
      </div>

      {state.message && (
        <p className="v-note is-error" role="alert">
          {state.message}
        </p>
      )}
      {!enabled && !state.message && (
        <p className="v-note">
          온라인 접수는 준비 중입니다. 지금은 전화 <a href={`tel:${site.tel}`}>{site.tel}</a>로 예약해 주세요.
        </p>
      )}

      <button className="v-btn" type="submit" disabled={pending || !enabled}>
        {pending ? "접수하는 중…" : "상담 예약하기"}
      </button>
    </form>
  );
}
