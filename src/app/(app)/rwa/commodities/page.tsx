import type { Metadata } from "next";
import { RwaExplorer } from "@/features/rwa/rwa-explorer";

export const metadata: Metadata = { title: "Tokenized Commodities" };

export default function Page() {
  return <RwaExplorer assetType="commodity" />;
}
