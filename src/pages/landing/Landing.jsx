import { Link } from "react-router-dom";
import { RupahMark } from "../../components/Logo";
import { chipTint } from "../../lib/categories";

function NavBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line dark:border-line-dark bg-white/80 dark:bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <RupahMark className="h-7 w-7 rounded-lg" />
          <span className="text-lg font-bold tracking-tight text-ink dark:text-white">Rupah</span>
        </div>
        <Link
          to="/app"
          className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.98] dark:bg-white dark:text-ink"
        >
          Open Rupah
        </Link>
      </div>
    </header>
  );
}

function RupahPreview() {
  const rows = [
    { e: "☕", c: "#fb923c", t: "Coffee with Priya", v: "-₹240" },
    { e: "🛒", c: "#4ade80", t: "Weekly groceries", v: "-₹1,860" },
    { e: "🎬", c: "#a78bfa", t: "Movie night", v: "-₹500" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-xs">
      <div
        aria-hidden
        className="absolute -inset-6 -z-10 rounded-[40px] opacity-30 blur-2xl"
        style={{ background: "radial-gradient(circle, #fb923c, #dc2626 70%, transparent 75%)" }}
      />
      <div
        aria-hidden
        className="absolute -bottom-4 left-5 right-5 h-full rounded-[28px] border border-line dark:border-line-dark bg-white/60 dark:bg-[#0a0a0b]/60"
      />
      <div className="relative rounded-[28px] border border-line dark:border-line-dark bg-white dark:bg-[#0a0a0b] p-5 shadow-[0_20px_60px_-25px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-2">
          <RupahMark className="h-6 w-6 flex-shrink-0 rounded-md" />
          <span className="text-sm font-semibold text-ink dark:text-white">Rupah</span>
          <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            On track
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-soft">This cycle</p>
            <p className="text-3xl font-bold text-ink dark:text-white">₹24,860</p>
          </div>
          <p className="text-xs text-ink-soft">of ₹35,000</p>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-key-dark">
          <div
            className="h-full w-[71%] rounded-full"
            style={{ background: "linear-gradient(90deg, #fb923c, #dc2626)" }}
          />
        </div>
        <div className="mt-5 divide-y divide-line dark:divide-line-dark">
          {rows.map((row, i) => (
            <div key={i} className="flex items-center gap-2 py-2.5">
              <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border text-sm" style={chipTint(row.c)}>
                {row.e}
              </span>
              <span className="flex-1 text-sm text-ink dark:text-white">{row.t}</span>
              <span className="text-sm font-semibold text-ink dark:text-white">{row.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-20 sm:pt-28">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-[0.07] blur-3xl dark:opacity-[0.12]"
        style={{ background: "radial-gradient(circle, #dc2626, transparent 70%)" }}
      />
      <div className="mx-auto grid max-w-5xl items-center gap-14 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line dark:border-line-dark px-3 py-1 text-xs font-semibold text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            No sign-up needed
          </span>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink dark:text-white sm:text-6xl">
            Track every rupee.
            <br />
            Effortlessly.
          </h1>
          <p className="mt-5 max-w-sm text-base text-ink-soft">
            Log a spend in seconds and see exactly where your money goes. Private by design — nothing leaves your device.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-base font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-white dark:text-ink"
            >
              Get started <span aria-hidden>→</span>
            </Link>
            <p className="text-sm text-ink-soft">Free. No account required.</p>
          </div>
        </div>
        <RupahPreview />
      </div>
    </section>
  );
}

const FEATURES = [
  { title: "Fast by default", body: "Log a spend in under five seconds. No forms, no friction." },
  { title: "Private by design", body: "Nothing leaves your device. No accounts, no tracking." },
  { title: "Built for daily use", body: "Clean, focused screens — on your phone or your desktop." },
];

function FeaturesSection() {
  return (
    <section className="px-6 pb-20">
      <div className="mx-auto grid max-w-5xl gap-8 border-t border-line pt-14 dark:border-line-dark sm:grid-cols-3">
        {FEATURES.map(({ title, body }) => (
          <div key={title}>
            <h3 className="text-sm font-semibold text-ink dark:text-white">{title}</h3>
            <p className="mt-1.5 text-sm text-ink-soft">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line px-6 py-10 dark:border-line-dark">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <RupahMark className="h-6 w-6 rounded-md" />
          <span className="text-sm font-bold tracking-tight text-ink dark:text-white">Rupah</span>
        </div>
        <p className="text-sm text-ink-soft">© {new Date().getFullYear()} Rupah</p>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <NavBar />
      <main>
        <Hero />
        <FeaturesSection />
      </main>
      <Footer />
    </div>
  );
}
