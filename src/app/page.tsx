export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-6 text-zinc-100">
      <h1 className="text-3xl font-bold">Main SaaS Platform</h1>
      <p className="mt-2 text-sm text-zinc-400">
        সাবডোমেইন টেস্ট করতে ভিজিট করুন:
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="http://mango.localhost:3000?utm_source=facebook_ads"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
        >
          mango.localhost:3000
        </a>
        <a
          href="http://fashion.localhost:3000"
          className="rounded-lg bg-rose-800 px-4 py-2 text-sm font-semibold text-white"
        >
          fashion.localhost:3000
        </a>
        <a
          href="http://honey.localhost:3000"
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-200"
        >
          honey.localhost:3000 (404 Test)
        </a>
      </div>
    </main>
  );
}
