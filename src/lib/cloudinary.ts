// Cloudinary unsigned 업로드 (카드 불필요, 무료). 이미지·동영상 모두 지원.
// cloud name + unsigned preset 은 공개돼도 안전(쓰기 전용).
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

export interface CloudinaryResult {
  url: string;       // secure_url (https)
  publicId: string;  // 관리용 식별자
}

export function cloudinaryConfigured(): boolean {
  return CLOUD !== '' && PRESET !== '';
}

// /auto/upload : 파일 타입(이미지/동영상) 자동 감지. XHR로 업로드 진행률 보고.
export function uploadToCloudinary(
  file: File,
  onProgress?: (pct: number) => void
): Promise<CloudinaryResult> {
  return new Promise((resolve, reject) => {
    if (!cloudinaryConfigured()) {
      reject(new Error('Cloudinary 환경변수 미설정 (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME / _UPLOAD_PRESET). Vercel 환경변수 + 재배포 확인.'));
      return;
    }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD}/auto/upload`);
    xhr.timeout = 600000; // 10분 (모바일 느린 업로드 대응)
    xhr.ontimeout = () => reject(new Error('업로드 시간 초과 — 네트워크가 느립니다. Wi-Fi에서 다시 시도하거나 YouTube 링크를 이용하세요.'));

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        // 99%까지만 전송 진행률로 표시. 100%는 서버 응답까지 끝난 뒤.
        onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (onProgress) onProgress(100);
          resolve({ url: data.secure_url as string, publicId: data.public_id as string });
        } catch {
          reject(new Error('Cloudinary 응답 파싱 실패'));
        }
      } else {
        let msg = `Cloudinary 업로드 실패 (HTTP ${xhr.status})`;
        try {
          const err = JSON.parse(xhr.responseText)?.error?.message;
          if (err) msg = 'Cloudinary: ' + err;
        } catch {}
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => reject(new Error('네트워크 오류 (Cloudinary 연결 실패)'));
    xhr.send(fd);
  });
}

// 목록용 썸네일 주소. Cloudinary 이미지면 가로 400px, 4:3 비율로 줄인 사본을 받아온다.
// 사본은 처음 한 번만 만들어지고 이후엔 캐시되어, 원본(최대 1600px)을 매번 보내는 것보다 전송량이 크게 줄어든다.
// Cloudinary 주소가 아니면 원래 주소를 그대로 돌려준다.
export function thumbnailUrl(url: string): string {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', '/image/upload/c_fill,w_400,h_300,q_auto,f_auto/');
}
