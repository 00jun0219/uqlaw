import type { Metadata } from "next";
import { ChangeMyPasswordForm, CreateAccountForm, ResetPasswordForm } from "@/components/admin/AccountForms";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { setAccountActive } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "계정 관리" };

type Row = { id: number; username: string; name: string; role: "lawyer" | "staff"; active: boolean; created_at: Date };

export default async function AccountsPage() {
  const me = await requireAdmin();
  if (me.role !== "lawyer") {
    return (
      <div>
        <div className="ad-top">
          <div>
            <h1>내 비밀번호</h1>
            <p>계정을 만들거나 끄는 일은 변호사 계정으로 할 수 있습니다.</p>
          </div>
        </div>
        <div className="ad-cols">
          <ChangeMyPasswordForm />
        </div>
      </div>
    );
  }

  const rows = await db()<Row[]>`select id, username, name, role, active, created_at from accounts order by active desc, role, id`;
  return (
    <div>
      <div className="ad-top">
        <div>
          <h1>계정 관리</h1>
          <p>관리자 화면에 들어올 수 있는 사람입니다. 그만둔 직원의 계정은 바로 꺼 주세요.</p>
        </div>
      </div>
      <div className="ad-cols">
        <div>
          <table className="ad-table" style={{ marginTop: 0 }}>
            <thead>
              <tr>
                <th>이름</th>
                <th>아이디</th>
                <th>권한</th>
                <th>비밀번호 바꿔 주기</th>
                <th>
                  <span className="sr-only">켜기·끄기</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} style={r.active ? undefined : { opacity: 0.55 }}>
                  <td>
                    <span className="ad-tt">{r.name}</span>
                    {r.id === me.id && <span className="ad-ts">나</span>}
                  </td>
                  <td>{r.username}</td>
                  <td>
                    <span className={`ad-st ${r.role === "lawyer" ? "ad-st-published" : "ad-st-draft"}`}>{r.role === "lawyer" ? "변호사" : "직원"}</span>
                    {!r.active && <span className="ad-ts">꺼짐</span>}
                  </td>
                  <td>{r.id === me.id ? <span className="ad-ts">오른쪽에서 바꿉니다</span> : <ResetPasswordForm id={r.id} />}</td>
                  <td>
                    {r.id !== me.id && (
                      <form action={setAccountActive} className="ad-act">
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="active" value={r.active ? "false" : "true"} />
                        {r.active ? (
                          <ConfirmButton className="is-danger" message={`${r.name} 계정을 끌까요? 바로 로그아웃되고 다시 들어올 수 없습니다.`}>
                            끄기
                          </ConfirmButton>
                        ) : (
                          <button type="submit">다시 켜기</button>
                        )}
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside>
          <CreateAccountForm />
          <ChangeMyPasswordForm />
        </aside>
      </div>
    </div>
  );
}
