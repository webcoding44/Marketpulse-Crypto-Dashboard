import { redirect } from "next/navigation";

// Keep old portfolio URLs from breaking external bookmarks.
export default function LegacyPortfolioRedirect() {
  redirect("/dashboard");
}
