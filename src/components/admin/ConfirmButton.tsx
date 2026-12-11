"use client";

import type { ReactNode } from "react";

/** 누르기 전에 한 번 더 묻는 제출 단추 (예: 삭제) */
export default function ConfirmButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
