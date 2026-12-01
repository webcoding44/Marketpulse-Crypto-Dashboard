import type { Metadata } from "next";
import { RwaExplorer } from "@/features/rwa/rwa-explorer";

export const metadata: Metadata = { title: "Tokenized Stocks" };

export default function Page() {
  return <RwaExplorer assetType="stock" />;
}
