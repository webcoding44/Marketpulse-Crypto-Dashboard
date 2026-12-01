import type { Metadata } from "next";
import { RwaExplorer } from "@/features/rwa/rwa-explorer";

export const metadata: Metadata = { title: "Tokenized ETFs" };

export default function Page() {
  return <RwaExplorer assetType="etf" />;
}
