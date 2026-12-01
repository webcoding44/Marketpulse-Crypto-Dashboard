import { redirect } from "next/navigation";

export default function Page() {
  redirect("/defi/pools?view=trending");
}
