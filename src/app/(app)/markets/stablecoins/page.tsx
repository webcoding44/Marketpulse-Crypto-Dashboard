import { redirect } from 'next/navigation';

export default function Page() {
  redirect('/markets?tab=stablecoins');
}
