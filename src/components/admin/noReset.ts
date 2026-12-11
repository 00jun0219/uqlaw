"use client";

import { startTransition, type FormEvent } from "react";

/**
 * <form action={…}> 로 보내면 React 가 보낸 뒤 칸을 모두 비웁니다.
 * 틀린 칸이 있어 다시 고쳐야 할 때 쓴 내용이 사라지지 않도록, 직접 보내는 onSubmit 을 만듭니다.
 * (누른 단추의 name/value — 예: intent=draft — 도 함께 보냅니다)
 */
export function submitWithoutReset(action: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    startTransition(() => action(fd));
  };
}
