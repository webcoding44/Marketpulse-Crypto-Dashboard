import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export async function PATCH(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const { data: session, error: sessionError } = await auth.getSession();
  if (sessionError) return Response.json({ error: "Could not verify session" }, { status: 503 });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Invalid profile data" }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  if (Object.keys(input).length !== 1) return Response.json({ error: "Update one profile field at a time" }, { status: 400 });

  if ("name" in input) {
    if (typeof input.name !== "string") return Response.json({ error: "Display name is required" }, { status: 400 });
    const name = input.name.trim();
    if (name.length < 2 || name.length > 60 || /[<>]/.test(name)) {
      return Response.json({ error: "Use a display name between 2 and 60 characters" }, { status: 400 });
    }
    try {
      const { data, error } = await auth.updateUser({ name });
      if (error || !data?.status) return Response.json({ error: error?.message || "Could not update display name" }, { status: 400 });
      return Response.json({ name });
    } catch {
      return Response.json({ error: "Could not update display name" }, { status: 502 });
    }
  }

  if ("image" in input) {
    const image = input.image;
    if (image !== null && (typeof image !== "string" || !/^\/api\/uploads(?:\?v=\d{13})?$/.test(image))) {
      return Response.json({ error: "Invalid avatar reference" }, { status: 400 });
    }
    try {
      const { data, error } = await auth.updateUser({ image });
      if (error || !data?.status) return Response.json({ error: error?.message || "Could not update profile picture" }, { status: 400 });
      return Response.json({ image });
    } catch {
      return Response.json({ error: "Could not update profile picture" }, { status: 502 });
    }
  }

  return Response.json({ error: "Unsupported profile field" }, { status: 400 });
}
