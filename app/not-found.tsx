import Link from "next/link";
export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-[#f7f7fa] p-6 text-center"><div><div className="text-5xl font-black text-[#7659e8]">404</div><h1 className="mt-3 text-xl font-extrabold">This page is off the chore chart.</h1><p className="mt-2 text-sm text-[#858b97]">The page you’re looking for doesn’t exist.</p><Link className="mt-5 inline-block rounded-xl bg-[#7659e8] px-4 py-3 text-xs font-bold text-white" href="/">Back to Roomie</Link></div></main>;
}