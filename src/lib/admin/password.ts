import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

// 비밀번호는 scrypt 로 해시해서 저장합니다(원문은 어디에도 남기지 않습니다).
const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number, opt: object) => Promise<Buffer>;
const OPT = { N: 16384, r: 8, p: 1 };

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(pw, salt, 64, OPT);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scryptAsync(pw, Buffer.from(salt, "base64"), expected.length, OPT);
  return timingSafeEqual(actual, expected);
}

/** 비밀번호 규칙. 맞지 않으면 안내 문구를 돌려줍니다. */
export function passwordProblem(pw: string) {
  if (pw.length < 10) return "비밀번호는 10자 이상으로 정해 주세요.";
  if (pw.length > 200) return "비밀번호가 너무 깁니다.";
  return "";
}
