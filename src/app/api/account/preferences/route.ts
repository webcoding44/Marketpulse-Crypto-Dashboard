import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db } from "@/db";
import { userPreferences } from "@/db/schema";
import {
  DEFAULT_PREFERENCES,
  LANDING_PAGES,
  isUserPreferences,
  type UserPreferences,
} from "@/lib/account/preferences";

export const runtime = "nodejs";

async function getAuthenticatedUser() {
  const { data, error } = await auth.getSession();
  if (error) return { response: Response.json({ error: "Could not verify session" }, { status: 503 }) };
  if (!data?.user) return { response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  return { user: data.user };
}

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

function toPreferences(row: typeof userPreferences.$inferSelect): UserPreferences {
  return {
    currency: row.preferredCurrency as UserPreferences["currency"],
    theme: row.preferredTheme as UserPreferences["theme"],
    defaultTimeframe: row.preferredTimeframe as UserPreferences["defaultTimeframe"],
    tableDensity: row.tableDensity as UserPreferences["tableDensity"],
    numberFormat: row.numberFormat as UserPreferences["numberFormat"],
    defaultSort: row.defaultSort as UserPreferences["defaultSort"],
    landingPage: LANDING_PAGES.includes(row.preferredLandingPage as UserPreferences["landingPage"])
      ? row.preferredLandingPage as UserPreferences["landingPage"]
      : DEFAULT_PREFERENCES.landingPage,
  };
}

export async function GET() {
  const result = await getAuthenticatedUser();
  if (result.response) return result.response;

  try {
    await db.insert(userPreferences)
      .values({ userId: result.user.id, preferredTheme: DEFAULT_PREFERENCES.theme })
      .onConflictDoNothing();
    const [row] = await db.select().from(userPreferences).where(eq(userPreferences.userId, result.user.id)).limit(1);
    if (!row) return Response.json(DEFAULT_PREFERENCES);
    return Response.json(toPreferences(row));
  } catch {
    return Response.json({ error: "Could not load preferences" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const result = await getAuthenticatedUser();
  if (result.response) return result.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!isUserPreferences(body)) {
    return Response.json({ error: "One or more preference values are invalid" }, { status: 400 });
  }

  const values = {
    preferredCurrency: body.currency,
    preferredTheme: body.theme,
    preferredTimeframe: body.defaultTimeframe,
    tableDensity: body.tableDensity,
    numberFormat: body.numberFormat,
    defaultSort: body.defaultSort,
    preferredLandingPage: body.landingPage,
    updatedAt: new Date(),
  };

  try {
    const [saved] = await db.insert(userPreferences)
      .values({ userId: result.user.id, ...values })
      .onConflictDoUpdate({ target: userPreferences.userId, set: values })
      .returning();
    return Response.json(saved ? toPreferences(saved) : body);
  } catch {
    return Response.json({ error: "Could not save preferences" }, { status: 500 });
  }
}
