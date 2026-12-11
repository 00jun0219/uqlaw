"use client";

import { upload } from "@vercel/blob/client";

const MAX = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** 사진 한 장을 Vercel Blob 에 올리고 주소를 돌려줍니다. 서버(/admin/upload)가 로그인을 확인합니다. */
export async function uploadImage(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error("JPG, PNG, WEBP 사진만 올릴 수 있습니다.");
  if (file.size > MAX) throw new Error("10MB 이하 사진만 올릴 수 있습니다.");
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const blob = await upload(`posts/${Date.now()}.${ext}`, file, {
    access: "public",
    handleUploadUrl: "/admin/upload",
    contentType: file.type,
  });
  return blob.url;
}
