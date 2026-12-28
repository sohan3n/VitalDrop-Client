const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export const IMGBB_MAX_SIZE = MAX_SIZE;
export const IMGBB_ALLOWED_TYPES = ALLOWED_TYPES;

interface ImgBBResponse {
  success?: boolean;
  data?: { display_url?: string; url?: string };
  error?: { message?: string };
}

/**
 * Uploads an avatar to ImgBB and returns the public image URL.
 * Fails loudly (with a friendly message) instead of freezing registration.
 */
export async function uploadImageToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Image upload is not configured. Please set NEXT_PUBLIC_IMGBB_API_KEY."
    );
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Please upload a JPEG, PNG or WebP image.");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("Image must be 2 MB or smaller.");
  }

  const endpoint = `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`;
  const body = new FormData();
  body.append("image", file);

  let response: Response;
  try {
    response = await fetch(endpoint, { method: "POST", body });
  } catch {
    throw new Error("Could not reach the image host. Please check your connection.");
  }

  let payload: ImgBBResponse | null = null;
  try {
    payload = (await response.json()) as ImgBBResponse;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.error?.message ?? "Avatar upload failed. Please try again.");
  }

  const url = payload.data.display_url || payload.data.url;
  if (!url) {
    throw new Error("Avatar upload failed. Please try again.");
  }
  return url;
}

/** Releases a previously created object URL (preview cleanup). */
export function revokeObjectUrl(url: string | null | undefined): void {
  if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
}
