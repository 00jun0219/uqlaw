"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { login, type FormState } from "@/lib/admin/actions";
import { submitWithoutReset } from "./noReset";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  // 비밀번호가 틀려도 아이디는 지워지지 않게 직접 들고 있습니다.
  const [username, setUsername] = useState("");
  return (
    <form onSubmit={submitWithoutReset(action)}>
      <Image src="/images/logo.png" alt="UNIQUE LAW 윤익 법률사무소" width={600} height={71} />
      <h1>홈페이지 관리</h1>
      {state.message && (
        <p className="ad-alert" role="alert">
          {state.message}
        </p>
      )}
      <label className="ad-fld">
        <span>아이디</span>
        <input className="ad-in" name="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required autoCapitalize="none" spellCheck={false} />
      </label>
      <label className="ad-fld">
        <span>비밀번호</span>
        <input className="ad-in" name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="ad-btn ad-btn-dark" type="submit" disabled={pending}>
        {pending ? "확인 중…" : "로그인"}
      </button>
    </form>
  );
}
