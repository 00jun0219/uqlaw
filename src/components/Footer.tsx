"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { address, site } from "@/content/site";

export default function Footer() {
  const home = usePathname() === "/";
  return (
    <footer className={`ft ${home ? "is-home" : "is-sub"}`}>
      <div className="wrap">
        <Image className="ft-logo" src="/images/logo.png" alt="UNIQUE LAW" width={600} height={71} />
        <div>
          <b>{site.name}</b>　{site.representative}　·　사업자등록번호 {site.bizNo}
        </div>
        <div className="ft-row">
          {address}　T {site.tel}　F {site.fax}　E {site.email}
        </div>
        <div className="ft-row">이용약관 · 개인정보처리방침 · 면책공고</div>
      </div>
    </footer>
  );
}
