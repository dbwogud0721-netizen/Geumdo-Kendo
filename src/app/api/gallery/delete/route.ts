import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getDocument, findIdsWhere } from '@/lib/firestore-rest';

// 갤러리 사진의 Cloudinary 원본 삭제.
// 클라이언트가 보낸 public_id를 그대로 믿지 않고, 갤러리 목록(Firestore)에 실제로 있는 사진의
// storagePath만 지운다. 비밀키(CLOUDINARY_API_SECRET)는 서버에서만 쓰인다.
const clean = (v?: string) => (v || '').replace(/[^\x20-\x7E]/g, '').trim();
const CLOUD = clean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
const API_KEY = clean(process.env.CLOUDINARY_API_KEY);
const API_SECRET = clean(process.env.CLOUDINARY_API_SECRET);

export async function POST(req: NextRequest) {
  if (!CLOUD || !API_KEY || !API_SECRET) {
    return NextResponse.json({ ok: false, error: 'Cloudinary 서버 키 미설정' }, { status: 500 });
  }

  let id = '';
  try {
    id = String((await req.json())?.id || '');
  } catch {}
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ ok: false, error: '잘못된 요청' }, { status: 400 });
  }

  const item = await getDocument<{ storagePath?: string }>('gallery', id);
  if (!item) {
    console.info('[gallery/delete] 목록에 없는 사진', { id });
    return NextResponse.json({ ok: false, error: '없는 사진' }, { status: 404 });
  }
  const publicId = item.storagePath;
  if (!publicId) return NextResponse.json({ ok: true, skipped: true });

  // 같은 파일 이름으로 다시 올리면 같은 원본을 여러 사진이 함께 쓴다.
  // 다른 사진이 아직 이 원본을 쓰고 있으면 원본은 남겨 둔다.
  try {
    const users = await findIdsWhere('gallery', 'storagePath', publicId);
    if (users.some((other) => other !== id)) {
      console.info('[gallery/delete] 다른 사진이 같은 원본을 사용 중이라 원본 유지', { id, publicId });
      return NextResponse.json({ ok: true, skipped: 'shared' });
    }
  } catch (e) {
    console.info('[gallery/delete] 공유 여부 확인 실패, 원본 유지', { id, publicId, error: (e as Error).message });
    return NextResponse.json({ ok: true, skipped: 'check-failed' });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  // 서명: 파라미터를 알파벳 순으로 이어 붙이고 비밀키를 더해 SHA-1
  const signature = createHash('sha1')
    .update(`invalidate=true&public_id=${publicId}&timestamp=${timestamp}${API_SECRET}`)
    .digest('hex');

  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    invalidate: 'true',
    api_key: API_KEY,
    signature,
  });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/destroy`, {
    method: 'POST',
    body,
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as { result?: string; error?: { message?: string } };
  console.info('[gallery/delete]', { id, publicId, status: res.status, result: data.result, error: data.error?.message });
  if (!res.ok) {
    return NextResponse.json({ ok: false, error: data.error?.message || `HTTP ${res.status}` }, { status: 502 });
  }
  // result: 'ok' (삭제됨) 또는 'not found' (이미 없음)
  return NextResponse.json({ ok: true, result: data.result });
}
