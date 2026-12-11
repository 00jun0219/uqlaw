import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin/auth";

// 관리자 화면에서 사진을 올릴 때, 로그인한 사람에게만 Vercel Blob 업로드 허가를 내줍니다.
// 사진 파일은 브라우저에서 Blob 으로 바로 올라가고, 이 서버를 거치지 않습니다.

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await getAdmin())) throw new Error("로그인이 필요합니다.");
        if (!pathname.startsWith("posts/")) throw new Error("올릴 수 없는 위치입니다.");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(json);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "업로드 실패" }, { status: 400 });
  }
}
