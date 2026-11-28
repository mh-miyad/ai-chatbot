export default function SiteNotFound() {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-zinc-100">
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          404 — Subdomain Available
        </p>
        <h1 className="mt-3 text-2xl font-bold">এই শপটি এখনো চালু হয়নি</h1>
        <p className="mt-2 text-sm text-zinc-400">
          আপনি চাইলে এখনই এই সাবডোমেইনটি নিয়ে আপনার নিজের ল্যান্ডিং পেজ তৈরি করতে
          পারেন।
        </p>
        <a
          href={`http://${rootDomain}`}
          className="mt-6 inline-block rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
        >
          নতুন শপ তৈরি করুন
        </a>
      </div>
    </main>
  );
}
