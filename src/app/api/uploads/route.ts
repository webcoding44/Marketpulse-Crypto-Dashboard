import { auth } from "@/lib/auth/server";
import { files } from "@/lib/storage";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function hasImageSignature(bytes: Uint8Array, contentType: string) {
  if (contentType === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (contentType === "image/png") return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, i) => bytes[i] === byte);
  if (contentType === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

async function getAvatarKey() {
  const { data, error } = await auth.getSession();

  if (error) {
    return { error: Response.json({ error: "Could not verify session" }, { status: 503 }) };
  }

  if (!data?.user) {
    return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  return { key: `users/${data.user.id}/avatar` };
}

export async function GET() {
  const result = await getAvatarKey();
  if (result.error) return result.error;
  if (!await files.exists(result.key)) {
    return Response.json({ error: "Avatar not found" }, { status: 404 });
  }

  const url = await files.url(result.key, { expiresIn: 3600 });
  return new Response(null, {
    status: 302,
    headers: { location: url, "cache-control": "private, no-store" },
  });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const result = await getAvatarKey();
  if (result.error) return result.error;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "A valid image upload is required" }, { status: 400 });
  }
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "A file is required" }, { status: 400 });
  }

  if (!ACCEPTED_TYPES.has(file.type)) {
    return Response.json({ error: "Only JPEG, PNG, and WebP images are supported" }, { status: 415 });
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "Image must be smaller than 2 MB" }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasImageSignature(bytes, file.type)) {
    return Response.json({ error: "The selected file does not match its image format" }, { status: 415 });
  }

  try {
    await files.upload(result.key, bytes, { contentType: file.type });
  } catch {
    return Response.json({ error: "Could not store the profile picture" }, { status: 502 });
  }

  return Response.json({ image: `/api/uploads?v=${Date.now()}` });
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const result = await getAvatarKey();
  if (result.error) return result.error;

  try {
    if (await files.exists(result.key)) await files.delete(result.key);
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "Could not remove the profile picture" }, { status: 502 });
  }
}
