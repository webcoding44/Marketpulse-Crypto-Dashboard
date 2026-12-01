import type { Metadata } from "next";
import { RwaExplorer } from "@/features/rwa/rwa-explorer";

export const metadata: Metadata = { title: "Real World Assets" };

export default function Page() {
  return <RwaExplorer />;
}
