import type { ReactNode } from "react";

// 칼럼 본문을 화면에 그립니다. HTML 을 그대로 넣지 않고 정해진 몇 가지 표시만 바꿉니다(글쓴이가 넣은 코드가 실행되지 않게).
//   ## 제목   ### 소제목   > 인용   - 목록
//   **굵게**   __밑줄__   [글자](https://주소)   ![설명](https://사진 주소)  ← 사진은 한 줄에 따로

function safeUrl(url: string) {
  return /^https?:\/\//i.test(url) || (url.startsWith("/") && !url.startsWith("//")) ? url : "";
}

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|__(.+?)__|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], k)}</strong>);
    else if (m[2] !== undefined) out.push(<u key={k}>{inline(m[2], k)}</u>);
    else {
      const href = safeUrl(m[4]);
      out.push(
        href ? (
          <a key={k} href={href} target={href.startsWith("/") ? undefined : "_blank"} rel="noopener">
            {m[3]}
          </a>
        ) : (
          m[3]
        ),
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function lines(text: string, key: string): ReactNode[] {
  return text.split("\n").flatMap((line, i) => (i === 0 ? inline(line, `${key}-${i}`) : [<br key={`${key}-br${i}`} />, ...inline(line, `${key}-${i}`)]));
}

export function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const out: ReactNode[] = [];
  blocks.forEach((raw, bi) => {
    const block = raw.trim();
    if (!block) return;
    const key = `b${bi}`;
    const rows = block.split("\n");
    const img = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (img) {
      const src = safeUrl(img[2]);
      if (src) {
        out.push(
          <figure key={key}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 글쓴이가 올린 사진이라 크기를 미리 알 수 없습니다 */}
            <img src={src} alt={img[1]} loading="lazy" />
            {img[1] && <figcaption>{img[1]}</figcaption>}
          </figure>,
        );
      }
    } else if (block.startsWith("### ")) out.push(<h3 key={key}>{inline(block.slice(4), key)}</h3>);
    else if (block.startsWith("## ")) out.push(<h2 key={key}>{inline(block.slice(3), key)}</h2>);
    else if (rows.every((r) => r.startsWith(">"))) {
      out.push(<blockquote key={key}>{lines(rows.map((r) => r.replace(/^>\s?/, "")).join("\n"), key)}</blockquote>);
    } else if (rows.every((r) => /^[-*]\s/.test(r))) {
      out.push(
        <ul key={key}>
          {rows.map((r, i) => (
            <li key={i}>{inline(r.replace(/^[-*]\s/, ""), `${key}-${i}`)}</li>
          ))}
        </ul>,
      );
    } else out.push(<p key={key}>{lines(block, key)}</p>);
  });
  return <>{out}</>;
}
