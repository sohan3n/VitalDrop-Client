const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export const IMGBB_MAX_SIZE = MAX_SIZE;
export const IMGBB_ALLOWED_TYPES = ALLOWED_TYPES;

interface ImgBBResponse {
  success?: boolean;
  data?: { display_url?: string; url?: string };
  error?: { message?: string };
}

function parseResponse(raw: string): ImgBBResponse | null {
  try {
    return JSON.parse(raw) as ImgBBResponse;
  } catch {
    return null;
  }
}

/**
 * Uploads an avatar to ImgBB and returns the public image URL.
 * Validates type/size first and fails loudly (friendly message) so the
 * registration form never freezes silently.
 *
 * `onProgress` reports real upload percentage (0-100).
 */
export function uploadImageToImgBB(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      reject(
        new Error("Image upload is not configured. Please set NEXT_PUBLIC_IMGBB_API_KEY.")
      );
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      reject(new Error("Please upload a JPEG, PNG or WebP image."));
      return;
    }

    if (file.size > MAX_SIZE) {
      reject(new Error("Image must be 2 MB or smaller."));
      return;
    }

    const endpoint = `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`;
    const body = new FormData();
    body.append("image", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.onprogress = (event) => {
      if (!onProgress) return;
      const percent = event.lengthComputable
        ? Math.round((event.loaded / event.total) * 100)
        : 0;
      onProgress(Math.min(percent, 99));
    };

    xhr.onload = () => {
      const payload = parseResponse(xhr.responseText);
      if (xhr.status < 200 || xhr.status >= 300 || !payload?.success || !payload.data) {
        reject(
          new Error(payload?.error?.message ?? "Avatar upload failed. Please try again.")
        );
        return;
      }
      const url = payload.data.display_url || payload.data.url;
      if (!url) {
        reject(new Error("Avatar upload failed. Please try again."));
        return;
      }
      onProgress?.(100);
      resolve(url);
    };

    xhr.onerror = () => {
      reject(new Error("Could not reach the image host. Please check your connection."));
    };
    xhr.ontimeout = () => {
      reject(new Error("The image upload timed out. Please try again."));
    };

    xhr.send(body);
  });
}
