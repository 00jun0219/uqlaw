"use client";

import { useActionState } from "react";
import { changeMyPassword, createAccount, resetPassword, type FormState } from "@/lib/admin/actions";

function Msg({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p className={state.ok ? "ad-toast" : "ad-alert"} role="status">
      {state.message}
    </p>
  );
}

export function CreateAccountForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createAccount, {});
  const err = state.errors ?? {};
  const val = state.values ?? {};
  return (
    // 틀린 칸이 있으면 적었던 이름·아이디를 다시 채워 둡니다.
    <form className="ad-card" action={action} key={JSON.stringify(val)}>
      <h2>계정 만들기</h2>
      <p className="ad-hint">변호사 계정은 글을 바로 공개하고 계정을 관리할 수 있습니다. 직원 계정이 올린 글은 변호사가 확인해야 공개됩니다.</p>
      <Msg state={state} />
      <label className="ad-fld">
        <span>이름</span>
        <input className="ad-in" name="name" defaultValue={val.name} placeholder="예: 홍길동 사무장" aria-invalid={!!err.name} />
        {err.name && <span className="ad-err">{err.name}</span>}
      </label>
      <label className="ad-fld">
        <span>아이디<small>영문 소문자·숫자</small></span>
        <input className="ad-in" name="username" defaultValue={val.username} autoCapitalize="none" spellCheck={false} autoComplete="off" aria-invalid={!!err.username} />
        {err.username && <span className="ad-err">{err.username}</span>}
      </label>
      <label className="ad-fld">
        <span>처음 비밀번호<small>10자 이상</small></span>
        <input className="ad-in" name="password" type="password" autoComplete="new-password" aria-invalid={!!err.password} />
        {err.password && <span className="ad-err">{err.password}</span>}
      </label>
      <div className="ad-rad">
        <label>
          <input type="radio" name="role" value="staff" defaultChecked={val.role !== "lawyer"} />
          <span>직원<small>글을 쓰면 변호사 확인 후 공개</small></span>
        </label>
        <label>
          <input type="radio" name="role" value="lawyer" defaultChecked={val.role === "lawyer"} />
          <span>변호사<small>바로 공개, 계정 관리 가능</small></span>
        </label>
      </div>
      <div className="ad-go">
        <button className="ad-btn ad-btn-dark" type="submit" disabled={pending}>
          만들기
        </button>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(resetPassword, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <div className="ad-inline">
        <input className="ad-in" name="password" type="password" placeholder="새 비밀번호" aria-label="새 비밀번호" autoComplete="new-password" />
        <button className="ad-btn ad-btn-line" type="submit" disabled={pending}>
          바꾸기
        </button>
      </div>
      <Msg state={state} />
    </form>
  );
}

export function ChangeMyPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changeMyPassword, {});
  const err = state.errors ?? {};
  return (
    <form className="ad-card" action={action}>
      <h2>내 비밀번호 바꾸기</h2>
      <Msg state={state} />
      <label className="ad-fld">
        <span>지금 비밀번호</span>
        <input className="ad-in" name="current" type="password" autoComplete="current-password" aria-invalid={!!err.current} />
        {err.current && <span className="ad-err">{err.current}</span>}
      </label>
      <label className="ad-fld">
        <span>새 비밀번호<small>10자 이상</small></span>
        <input className="ad-in" name="next" type="password" autoComplete="new-password" aria-invalid={!!err.next} />
        {err.next && <span className="ad-err">{err.next}</span>}
      </label>
      <div className="ad-go">
        <button className="ad-btn ad-btn-dark" type="submit" disabled={pending}>
          바꾸기
        </button>
      </div>
    </form>
  );
}
