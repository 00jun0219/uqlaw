"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import { importBlog, savePost, type FormState } from "@/lib/admin/actions";
import { Markdown } from "@/lib/markdown";
import type { PostKind, PostRow } from "@/lib/posts";
import { uploadImage } from "./upload";
import { submitWithoutReset } from "./noReset";

// 글쓰기 화면 (시안 Admin-Write). 칼럼 · 해결사례 · 의뢰인 후기를 한 화면에서 씁니다.

type Props = {
  kind: PostKind;
  post: PostRow | null;
  role: "lawyer" | "staff";
  authors: string[];
  fields: string[];
  uploadEnabled: boolean;
  /** 직원이 공개된 글을 열었을 때처럼 고칠 수 없는 경우 */
  readOnly?: boolean;
};

const KIND_INFO: Record<PostKind, { label: string; path: string; write: string; who: string; imgTitle: string; imgHint: string }> = {
  column: {
    label: "칼럼",
    path: "columns",
    write: "직접 쓰거나, 블로그에 올린 글의 주소를 붙여 넣을 수 있습니다.",
    who: "글쓴이",
    imgTitle: "대표 사진",
    imgHint: "글 맨 위와 메인 페이지 큰 칼럼 카드에 쓰입니다. 넣지 않아도 됩니다.",
  },
  case: {
    label: "해결사례",
    path: "cases",
    write: "카드에 보이는 순서대로 적으면 됩니다.",
    who: "담당 변호사",
    imgTitle: "카드뉴스 사진",
    imgHint: "세로 4:5(1080×1350) 사진을 권합니다. 넣으면 카드에 '카드뉴스 보기' 링크가 생깁니다.",
  },
  review: {
    label: "의뢰인 후기",
    path: "reviews",
    write: "편지나 문자를 옮겨 적고, 원본 사진을 함께 올릴 수 있습니다.",
    who: "담당 변호사",
    imgTitle: "편지 사진",
    imgHint: "이름, 주소, 사건번호가 보이는 부분은 반드시 가린 사진을 올려 주세요.",
  },
};

const SAMPLE = {
  column: { title: "칼럼 제목", summary: "목록에서 제목 아래 보이는 요약 한 줄입니다.", body: "여기에 본문이 들어갑니다.\n\n문단을 나누면 홈페이지에서도 그대로 나뉘어 보입니다." },
  case: { title: "사건 이름", result: "결과", body: "사건 요약이 들어갑니다.", steps: ["해결 과정 1", "해결 과정 2", "해결 과정 3"] },
  review: { title: "한 줄 인용", summary: "어떤 사건이었는지 한 줄", body: "편지 내용이 들어갑니다." },
};

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function PostEditor({ kind, post, role, authors, fields, uploadEnabled, readOnly }: Props) {
  const info = KIND_INFO[kind];
  const [state, formAction, saving] = useActionState<FormState, FormData>(savePost, {});
  const [v, setV] = useState({
    title: post?.title ?? "",
    summary: post?.summary ?? "",
    body: post?.body ?? "",
    result: post?.result ?? "",
    step1: post?.steps[0] ?? "",
    step2: post?.steps[1] ?? "",
    step3: post?.steps[2] ?? "",
    field: post?.field ?? "",
    author: post?.author ?? (kind === "case" ? "" : (authors[0] ?? "")),
    date: post?.date ?? today(),
    href: post?.href ?? "",
    image: post?.image ?? "",
    home: post?.home ?? false,
    home_title: post?.home_title ?? "",
    home_summary: post?.home_summary ?? "",
    home_rank: String(post?.home_rank ?? 0),
    visibility: post?.status === "hidden" ? "hidden" : "published",
  });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const [view, setView] = useState<"write" | "preview">("write");
  const [dev, setDev] = useState<"pc" | "m">("pc");
  const err = state.errors ?? {};

  // 블로그 글 가져오기
  const [blogUrl, setBlogUrl] = useState("");
  const [blogMsg, setBlogMsg] = useState("");
  const [importing, startImport] = useTransition();
  const doImport = () =>
    startImport(async () => {
      setBlogMsg("");
      const r = await importBlog(blogUrl);
      if (r.href) setV((s) => ({ ...s, href: r.href ?? s.href }));
      if (r.ok) {
        setV((s) => ({ ...s, title: r.title || s.title, summary: r.summary || s.summary, image: r.image || s.image }));
        setBlogMsg("제목과 요약을 채웠습니다. 확인하고 고쳐 주세요. 목록에서 누르면 블로그 글로 이동합니다.");
      } else setBlogMsg(r.message ?? "가져오지 못했습니다.");
    });

  // 사진 올리기
  const [upMsg, setUpMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const bodyPicRef = useRef<HTMLInputElement>(null);
  async function doUpload(file: File | undefined, then: (url: string) => void) {
    if (!file) return;
    setUpMsg("");
    setUploading(true);
    try {
      then(await uploadImage(file));
    } catch (e) {
      setUpMsg(e instanceof Error ? e.message : "사진을 올리지 못했습니다.");
    } finally {
      setUploading(false);
    }
  }

  // 본문 꾸미기 단추: 고른 글자 앞뒤에 표시를 넣습니다.
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  function wrap(before: string, after = "", line = false) {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: a, selectionEnd: b, value } = ta;
    let start = a;
    if (line) start = value.lastIndexOf("\n", a - 1) + 1;
    const sel = value.slice(a, b);
    const next = line ? value.slice(0, start) + before + value.slice(start) : value.slice(0, a) + before + sel + after + value.slice(b);
    setV((s) => ({ ...s, body: next }));
    requestAnimationFrame(() => {
      ta.focus();
      const pos = line ? b + before.length : a + before.length + sel.length + (sel ? after.length : 0);
      ta.setSelectionRange(pos, pos);
    });
  }
  function insertBlock(text: string) {
    const ta = bodyRef.current;
    const value = v.body;
    const at = ta ? ta.selectionEnd : value.length;
    const pre = value.slice(0, at).replace(/\n*$/, "");
    const next = `${pre}${pre ? "\n\n" : ""}${text}\n\n${value.slice(at).replace(/^\n*/, "")}`;
    setV((s) => ({ ...s, body: next }));
  }
  function addLink() {
    const url = window.prompt("연결할 주소를 넣어 주세요 (https://…)");
    if (url && /^https?:\/\//.test(url)) wrap("[", `](${url})`);
  }

  // 미리보기 값 (빈칸은 예시 문구로)
  const pick = (val: string, sample: string) => (val.trim() ? val : sample);
  const pvSample =
    kind === "column"
      ? !v.title.trim() || !v.summary.trim() || (!v.body.trim() && !v.href)
      : kind === "case"
        ? !v.title.trim() || !v.result.trim() || !v.body.trim()
        : !v.title.trim() || !v.body.trim() || !v.summary.trim();
  const field = v.field || "분야";
  const steps = [v.step1, v.step2, v.step3].filter((s) => s.trim());

  const isStaff = role === "staff";
  const disabled = readOnly || saving;

  return (
    <form onSubmit={submitWithoutReset(formAction)}>
      <input type="hidden" name="kind" value={kind} />
      {post && <input type="hidden" name="id" value={post.id} />}

      {/* ───────── 글쓰기 ───────── */}
      <div hidden={view !== "write"}>
        <Link className="ad-back" href={`/admin/${info.path}`}>
          ← {info.label} 목록
        </Link>
        <div className="ad-top">
          <div>
            <h1>
              {info.label} {post ? "고치기" : "글쓰기"}
            </h1>
            <p>{info.write}</p>
          </div>
        </div>
        {readOnly && <p className="ad-alert">이미 공개했거나 숨긴 글은 변호사 계정으로만 고칠 수 있습니다.</p>}
        {state.message && (
          <p className="ad-alert" role="alert">
            {state.message}
          </p>
        )}

        <div className="ad-form">
          <div>
            {kind === "column" && (
              <>
                <div className="ad-card">
                  <h2>블로그 글 가져오기</h2>
                  <p className="ad-hint">
                    네이버 블로그에 이미 올린 글이라면 주소만 붙여 넣으세요. 제목과 요약을 자동으로 채우고, 목록에서 누르면 블로그 글로
                    이동합니다.
                  </p>
                  <div className="ad-url">
                    <input
                      className="ad-in"
                      type="url"
                      placeholder="https://blog.naver.com/unqlaw/..."
                      aria-label="블로그 글 주소"
                      value={blogUrl}
                      onChange={(e) => setBlogUrl(e.target.value)}
                    />
                    <button className="ad-btn ad-btn-line" type="button" onClick={doImport} disabled={!blogUrl || importing}>
                      {importing ? "읽는 중…" : "가져오기"}
                    </button>
                  </div>
                  {blogMsg && <p className="ad-hint" role="status">{blogMsg}</p>}
                  <label className="ad-fld">
                    <span>
                      연결할 글 주소<small>비워 두면 아래 본문을 홈페이지 안에서 보여 줍니다</small>
                    </span>
                    <input className="ad-in" name="href" type="url" value={v.href} onChange={set("href")} aria-invalid={!!err.href} />
                    {err.href && <span className="ad-err">{err.href}</span>}
                  </label>
                </div>
                <div className="ad-card">
                  <h2>직접 쓰기</h2>
                  <label className="ad-fld">
                    <span>제목</span>
                    <input className="ad-in" name="title" placeholder="예: 더 글로리 송혜교에게 필요한 3가지" value={v.title} onChange={set("title")} aria-invalid={!!err.title} />
                    {err.title && <span className="ad-err">{err.title}</span>}
                  </label>
                  <label className="ad-fld">
                    <span>
                      요약 한 줄<small>목록에 제목 아래로 보입니다</small>
                    </span>
                    <input className="ad-in" name="summary" value={v.summary} onChange={set("summary")} aria-invalid={!!err.summary} />
                    {err.summary && <span className="ad-err">{err.summary}</span>}
                  </label>
                  <div className="ad-fld">
                    <span>본문</span>
                    <div className="ad-ed">
                      <div className="ad-tools" role="toolbar" aria-label="글 꾸미기">
                        <button type="button" onClick={() => wrap("## ", "", true)}>
                          제목
                        </button>
                        <button type="button" onClick={() => wrap("### ", "", true)}>
                          소제목
                        </button>
                        <i />
                        <button type="button" style={{ fontWeight: 800 }} onClick={() => wrap("**", "**")}>
                          굵게
                        </button>
                        <button type="button" onClick={() => wrap("__", "__")}>
                          밑줄
                        </button>
                        <button type="button" onClick={() => wrap("> ", "", true)}>
                          인용
                        </button>
                        <i />
                        <button type="button" onClick={() => wrap("- ", "", true)}>
                          목록
                        </button>
                        <button type="button" onClick={addLink}>
                          링크
                        </button>
                        <button type="button" onClick={() => bodyPicRef.current?.click()} disabled={!uploadEnabled || uploading}>
                          사진
                        </button>
                      </div>
                      <textarea
                        ref={bodyRef}
                        name="body"
                        aria-label="본문"
                        aria-invalid={!!err.body}
                        placeholder="내용을 입력하세요. 한글이나 워드에서 복사해 붙여 넣어도 됩니다."
                        value={v.body}
                        onChange={set("body")}
                      />
                    </div>
                    <input
                      ref={bodyPicRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={(e) => {
                        void doUpload(e.target.files?.[0], (url) => insertBlock(`![사진 설명](${url})`));
                        e.target.value = "";
                      }}
                    />
                    <p className="ad-edhelp">빈 줄로 문단을 나눕니다. 단추를 누르면 표시(## 제목, **굵게** 등)가 들어가고, 홈페이지에서는 꾸며진 모양으로 보입니다.</p>
                    {err.body && <span className="ad-err">{err.body}</span>}
                  </div>
                </div>
              </>
            )}

            {kind === "case" && (
              <div className="ad-card">
                <h2>사건 내용</h2>
                <p className="ad-hint">의뢰인을 알아볼 수 있는 이름, 회사명, 지역, 정확한 날짜는 빼고 적어 주세요.</p>
                <label className="ad-fld">
                  <span>사건 이름</span>
                  <input className="ad-in" name="title" placeholder="예: 강제집행 채권자에 대한 부당이득반환청구 사건" value={v.title} onChange={set("title")} aria-invalid={!!err.title} />
                  {err.title && <span className="ad-err">{err.title}</span>}
                </label>
                <label className="ad-fld">
                  <span>
                    결과<small>카드에 크게 보입니다. 12자 안팎</small>
                  </span>
                  <input className="ad-in" name="result" placeholder="예: 추심금·이자 전액 회수" value={v.result} onChange={set("result")} aria-invalid={!!err.result} />
                  {err.result && <span className="ad-err">{err.result}</span>}
                </label>
                <label className="ad-fld">
                  <span>
                    사건 요약<small>두세 문장</small>
                  </span>
                  <textarea className="ad-in" name="body" rows={4} value={v.body} onChange={set("body")} aria-invalid={!!err.body} />
                  {err.body && <span className="ad-err">{err.body}</span>}
                </label>
                <div className="ad-fld">
                  <span>
                    이렇게 해결했어요<small>세 가지</small>
                  </span>
                  <input className="ad-in" name="step1" aria-label="해결 과정 1" placeholder="1." value={v.step1} onChange={set("step1")} />
                  <input className="ad-in" name="step2" aria-label="해결 과정 2" placeholder="2." value={v.step2} onChange={set("step2")} />
                  <input className="ad-in" name="step3" aria-label="해결 과정 3" placeholder="3." value={v.step3} onChange={set("step3")} />
                  {err.steps && <span className="ad-err">{err.steps}</span>}
                </div>
              </div>
            )}

            {kind === "review" && (
              <div className="ad-card">
                <h2>후기 내용</h2>
                <p className="ad-hint">의뢰인의 동의를 받은 글만 올려 주세요. 이름과 사건을 알아볼 수 있는 부분은 빼고 적습니다.</p>
                <label className="ad-fld">
                  <span>
                    한 줄 인용<small>카드 제목으로 보입니다. 따옴표는 자동으로 붙습니다</small>
                  </span>
                  <input className="ad-in" name="title" placeholder="예: 공감해주시며 위로해주신게 너무 와닿고 힘이 되었습니다" value={v.title} onChange={set("title")} aria-invalid={!!err.title} />
                  {err.title && <span className="ad-err">{err.title}</span>}
                </label>
                <label className="ad-fld">
                  <span>편지 내용</span>
                  <textarea className="ad-in" name="body" rows={7} value={v.body} onChange={set("body")} aria-invalid={!!err.body} />
                  {err.body && <span className="ad-err">{err.body}</span>}
                </label>
                <label className="ad-fld">
                  <span>
                    어떤 사건이었나요<small>한 줄</small>
                  </span>
                  <input className="ad-in" name="summary" placeholder="예: 수감 중인 의뢰인이 교도소에서 보내온 감사 편지" value={v.summary} onChange={set("summary")} aria-invalid={!!err.summary} />
                  {err.summary && <span className="ad-err">{err.summary}</span>}
                </label>
                <div className="ad-fld">
                  <span>
                    덧붙임<small>카드 아래 작은 글씨. 예: 약 1년간 변호, 한경희 변호사 담당</small>
                  </span>
                  <input className="ad-in" name="step1" aria-label="덧붙임 1" value={v.step1} onChange={set("step1")} />
                  <input className="ad-in" name="step2" aria-label="덧붙임 2" value={v.step2} onChange={set("step2")} />
                  <input className="ad-in" name="step3" aria-label="덧붙임 3" value={v.step3} onChange={set("step3")} />
                </div>
              </div>
            )}

            <div className="ad-card">
              <h2>{info.imgTitle}</h2>
              <p className="ad-hint">{info.imgHint}</p>
              <input type="hidden" name="image" value={v.image} />
              {v.image ? (
                <div className="ad-pic">
                  {/* eslint-disable-next-line @next/next/no-img-element -- 올린 사진 미리보기 */}
                  <img src={v.image} alt="" />
                  <button className="ad-btn ad-btn-line" type="button" onClick={() => setV((s) => ({ ...s, image: "" }))}>
                    사진 빼기
                  </button>
                </div>
              ) : uploadEnabled ? (
                <button
                  type="button"
                  className={`ad-drop${over ? " is-over" : ""}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    void doUpload(e.dataTransfer.files[0], (url) => setV((s) => ({ ...s, image: url })));
                  }}
                  disabled={uploading}
                >
                  <b>{uploading ? "올리는 중…" : "사진을 끌어다 놓거나 눌러서 고르세요"}</b>
                  JPG, PNG · 10MB 이하
                </button>
              ) : (
                <p className="ad-hint">사진 저장소(Vercel Blob)가 아직 연결되지 않아 사진을 올릴 수 없습니다.</p>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  void doUpload(e.target.files?.[0], (url) => setV((s) => ({ ...s, image: url })));
                  e.target.value = "";
                }}
              />
              {upMsg && (
                <p className="ad-err" role="alert">
                  {upMsg}
                </p>
              )}
              {err.image && <span className="ad-err">{err.image}</span>}
            </div>
          </div>

          <aside>
            <div className="ad-card">
              <h2>글 정보</h2>
              <label className="ad-fld">
                <span>분야</span>
                <input className="ad-in" name="field" list="ad-fields" value={v.field} onChange={set("field")} aria-invalid={!!err.field} placeholder="골라 주세요" />
                <datalist id="ad-fields">
                  {fields.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
                {err.field && <span className="ad-err">{err.field}</span>}
              </label>
              <label className="ad-fld">
                <span>{info.who}</span>
                <select className="ad-in" name="author" value={v.author} onChange={set("author")} aria-invalid={!!err.author}>
                  {kind !== "column" && <option value="">(표시 안 함)</option>}
                  {authors.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                  {v.author && !authors.includes(v.author) && <option>{v.author}</option>}
                </select>
                {err.author && <span className="ad-err">{err.author}</span>}
              </label>
              <label className="ad-fld">
                <span>
                  올린 날<small>최근 날짜가 앞에 옵니다</small>
                </span>
                <input className="ad-in" name="date" type="date" value={v.date} onChange={set("date")} />
              </label>
            </div>

            <div className="ad-card">
              <h2>메인 페이지</h2>
              {kind === "column" ? (
                <label className="ad-fld">
                  <span>칼럼 자리</span>
                  <select className="ad-in" name="home_rank" value={v.home_rank} onChange={set("home_rank")}>
                    <option value="0">메인에 따로 두지 않음</option>
                    <option value="1">큰 카드 (첫째 자리)</option>
                    <option value="2">작은 카드 (둘째 자리)</option>
                    <option value="3">작은 카드 (셋째 자리)</option>
                  </select>
                  <small className="ad-hint">자리를 고르면 그 자리에 있던 글은 빠집니다. 빈자리는 최근 글로 채웁니다.</small>
                </label>
              ) : (
                <>
                  <label className="ad-check">
                    <input type="checkbox" name="home" checked={v.home} onChange={(e) => setV((s) => ({ ...s, home: e.target.checked }))} />
                    메인 페이지 흐르는 카드에 보이기
                  </label>
                  {kind === "case" && v.home && (
                    <>
                      <label className="ad-fld">
                        <span>
                          메인 카드 제목<small>비우면 사건 이름</small>
                        </span>
                        <input className="ad-in" name="home_title" value={v.home_title} onChange={set("home_title")} />
                      </label>
                      <label className="ad-fld">
                        <span>
                          메인 카드 한 줄<small>비우면 사건 요약</small>
                        </span>
                        <textarea className="ad-in" name="home_summary" rows={3} value={v.home_summary} onChange={set("home_summary")} />
                      </label>
                    </>
                  )}
                </>
              )}
              {kind === "case" && !v.home && (
                <>
                  <input type="hidden" name="home_title" value={v.home_title} />
                  <input type="hidden" name="home_summary" value={v.home_summary} />
                </>
              )}
            </div>

            <div className="ad-card">
              <h2>공개 설정</h2>
              <div className="ad-rad">
                <label data-off={isStaff}>
                  <input type="radio" name="visibility" value="published" checked={!isStaff && v.visibility === "published"} disabled={isStaff} onChange={set("visibility")} />
                  <span>
                    바로 공개<small>게시하면 홈페이지에 바로 보입니다</small>
                  </span>
                </label>
                <label data-off={!isStaff}>
                  <input type="radio" checked={isStaff} disabled={!isStaff} readOnly />
                  <span>
                    변호사 확인 후 공개<small>직원 계정으로 올린 글은 변호사가 목록에서 공개하면 보입니다</small>
                  </span>
                </label>
                <label data-off={isStaff}>
                  <input type="radio" name="visibility" value="hidden" checked={!isStaff && v.visibility === "hidden"} disabled={isStaff} onChange={set("visibility")} />
                  <span>
                    숨김<small>목록에는 남고 홈페이지에는 안 보입니다</small>
                  </span>
                </label>
              </div>
              <div className="ad-go">
                <button className="ad-btn ad-btn-dark" type="submit" name="intent" value="publish" disabled={disabled}>
                  {saving ? "저장 중…" : isStaff ? "확인 요청하기" : "게시하기"}
                </button>
                <button className="ad-btn ad-btn-line" type="button" onClick={() => setView("preview")}>
                  미리보기
                </button>
                <button className="ad-btn ad-btn-text" type="submit" name="intent" value="draft" disabled={disabled}>
                  임시저장
                </button>
              </div>
              {post?.updated_by_name && <p className="ad-meta">마지막 저장: {post.updated_by_name}</p>}
            </div>
          </aside>
        </div>
      </div>

      {/* ───────── 미리보기 ───────── */}
      {view === "preview" && (
        <div>
          <button className="ad-back" type="button" onClick={() => setView("write")}>
            ← 글쓰기로 돌아가기
          </button>
          <div className="ad-top">
            <div>
              <h1>미리보기</h1>
              <p>게시하면 홈페이지에 이렇게 보입니다.</p>
            </div>
            <button className="ad-btn ad-btn-dark" type="submit" name="intent" value="publish" disabled={disabled}>
              {isStaff ? "확인 요청하기" : "게시하기"}
            </button>
          </div>
          <div className="pv-bar">
            <div className="ad-seg" role="group" aria-label="화면 크기">
              <button type="button" aria-pressed={dev === "pc"} onClick={() => setDev("pc")}>
                PC 화면
              </button>
              <button type="button" aria-pressed={dev === "m"} onClick={() => setDev("m")}>
                모바일 화면
              </button>
            </div>
            <button className="ad-btn ad-btn-line" type="button" onClick={() => setView("write")}>
              계속 고치기
            </button>
          </div>
          {pvSample && <p className="pv-note">아직 입력하지 않은 칸은 예시 문구로 채워서 보여 줍니다.</p>}
          <div className="pv-stage">
            <div className={`pv-frame${dev === "m" ? " is-m" : ""}`}>
              {kind === "column" && (
                <div>
                  <div className="pv-lab">칼럼 목록에서</div>
                  <div className="q-item">
                    <h2 className="q-t">{pick(v.title, SAMPLE.column.title)}</h2>
                    <div className="q-meta">
                      <span>{field}</span>
                      {v.author}
                    </div>
                    <p className="q-a">{pick(v.summary, SAMPLE.column.summary)}</p>
                  </div>
                  <div className="pv-lab pv-gap">글을 열었을 때</div>
                  {v.href ? (
                    <p className="pv-note">블로그 글 주소가 있어, 목록에서 누르면 블로그 글이 새 창으로 열립니다.</p>
                  ) : (
                    <article className="q-art">
                      <h1>{pick(v.title, SAMPLE.column.title)}</h1>
                      <div className="q-by">
                        {field} · {v.author}
                      </div>
                      {v.image && (
                        // eslint-disable-next-line @next/next/no-img-element -- 미리보기
                        <img className="q-cover" src={v.image} alt="" />
                      )}
                      <div className="q-body">
                        <Markdown text={pick(v.body, SAMPLE.column.body)} />
                      </div>
                    </article>
                  )}
                </div>
              )}
              {kind === "case" && (
                <div>
                  <div className="pv-lab">해결사례 목록에서</div>
                  <div className="pv-cardw c-item">
                    <div className="c-doc is-case">
                      <div className="c-lab">결과</div>
                      <div className="c-res">{pick(v.result, SAMPLE.case.result)}</div>
                      <p className="c-db">{pick(v.body, SAMPLE.case.body)}</p>
                      <div className="c-good">
                        <mark>이렇게 해결했어요</mark>
                      </div>
                      <ul className="c-goodl">
                        {(steps.length ? steps : SAMPLE.case.steps).map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="c-cap">
                      {field} | {pick(v.title, SAMPLE.case.title)}
                    </div>
                  </div>
                </div>
              )}
              {kind === "review" && (
                <div>
                  <div className="pv-lab">의뢰인 후기 목록에서</div>
                  <div className="pv-cardw c-item">
                    <div className="c-doc">
                      <div className="c-dt">“{pick(v.title, SAMPLE.review.title)}”</div>
                      <p className="c-db">{pick(v.body, SAMPLE.review.body)}</p>
                      <div className="c-good">
                        <mark>의뢰인이 보내온 감사 편지</mark>
                      </div>
                      <ul className="c-goodl">
                        {steps.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="c-cap">
                      {field} | {pick(v.summary, SAMPLE.review.summary)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
