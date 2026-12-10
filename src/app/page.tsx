
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Target,
  BookOpen,
  Focus,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Compass,
    title: "Find your direction.",
    description:
      "Step away from the noise. Identify what truly matters and reconnect with your main objective.",
  },
  {
    number: "02",
    icon: Target,
    title: "Choose one action.",
    description:
      "Compare your possibilities and commit to the action that brings you closer to your objective.",
  },
  {
    number: "03",
    icon: BookOpen,
    title: "Reflect on the result.",
    description:
      "Look at what you actually accomplished, understand what you learned, and move forward.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f4ee] text-[#202820]">

      {/* NAVIGATION */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 md:px-12">

        <Link
          href="/"
          className="text-4xl font-bold tracking-tighter"
        >
          one<span className="text-[#718a69]">.</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-[#616b60] md:flex">
          <a
            href="#philosophy"
            className="transition-colors hover:text-[#202820]"
          >
            Philosophy
          </a>

          <a
            href="#how-it-works"
            className="transition-colors hover:text-[#202820]"
          >
            How it works
          </a>
        </nav>

        <Link
          href="/today"
          className="inline-flex items-center gap-2 rounded-full border border-[#354d37] px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[#354d37] hover:text-white"
        >
          Begin
          <ArrowUpRight size={16} />
        </Link>

      </header>

      {/* HERO SECTION */}
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-16 text-center md:pb-32 md:pt-24">

        {/* Geometric illustration */}
        <div
          aria-hidden="true"
          className="relative mb-10 flex h-40 w-40 items-center justify-center"
        >
          <div className="absolute inset-0 rounded-full border border-[#354d37]/15" />

          <div className="absolute inset-4 rounded-full border border-[#354d37]/25" />

          <div className="absolute inset-8 rounded-full border border-[#354d37]/35" />

          <div className="absolute inset-12 rounded-full border border-[#354d37]/50" />

          <div className="h-6 w-6 rounded-full bg-[#354d37]" />
        </div>

        <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.3em] text-[#616b60]">
          Less noise. More meaning.
        </p>

        <h1 className="max-w-4xl text-5xl font-semibold leading-[1.05] tracking-[-0.06em] sm:text-6xl md:text-8xl">
          A busy day is not
          <span className="block text-[#354d37]">
            a meaningful one.
          </span>
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#616b60] md:text-xl">
          You have enough tools, information and
          opportunities. What you need is clarity
          about what deserves your attention.
        </p>

        <Link
          href="/today"
          className="mt-10 inline-flex items-center gap-4 rounded-full bg-[#354d37] px-8 py-4 font-medium text-white transition-colors hover:bg-[#293d2b]"
        >
          Make today count
          <ArrowRight size={19} />
        </Link>

        <p className="mt-5 text-xs text-[#616b60]">
          Free to use · No account · No distractions
        </p>

      </section>

      {/* PHILOSOPHY SECTION */}
      <section
        id="philosophy"
        className="scroll-mt-12 border-y border-[#d7dcd3] bg-[#e9ede4]"
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:items-center md:px-12 md:py-28">

          <div>
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.25em] text-[#616b60]">
              The philosophy
            </p>

            <h2 className="text-4xl font-semibold leading-tight tracking-tighter md:text-6xl">
              Activity is not
              <span className="block text-[#354d37]">
                achievement.
              </span>
            </h2>
          </div>

          <div className="space-y-5 text-lg leading-relaxed text-[#616b60]">
            <p>
              We live in a world that constantly
              encourages us to do more, learn more,
              consume more and start more.
            </p>

            <p>
              Artificial intelligence makes it easier
              than ever to produce work. But producing
              more does not always mean moving forward.
            </p>

            <p className="font-medium text-[#202820]">
              ONE exists to help you choose what matters,
              act with intention and measure progress
              through meaningful results.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-12 px-6 py-24 md:px-12 md:py-32"
      >

        <div className="mb-14">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-[#616b60]">
            The method
          </p>

          <h2 className="text-4xl font-semibold tracking-tighter md:text-6xl">
            Three deliberate steps.
          </h2>

          <p className="mt-5 max-w-xl leading-relaxed text-[#616b60]">
            No complicated systems. No endless planning.
            Just a simple process to turn intention into action.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="flex min-h-72 flex-col rounded-3xl border border-[#d7dcd3] bg-[#fafaf6] p-8"
              >
                <div className="mb-12 flex items-center justify-between">

                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e9ede4]">
                    <Icon
                      size={24}
                      strokeWidth={1.5}
                      className="text-[#354d37]"
                    />
                  </div>

                  <span className="text-sm text-[#616b60]">
                    {step.number}
                  </span>

                </div>

                <h3 className="mb-4 text-2xl font-semibold tracking-tight">
                  {step.title}
                </h3>

                <p className="leading-relaxed text-[#616b60]">
                  {step.description}
                </p>

              </article>
            );
          })}

        </div>

      </section>

      {/* PRODUCT EXAMPLE */}
      <section className="border-y border-[#d7dcd3]">

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:px-12">

          <div>
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.25em] text-[#616b60]">
              A different kind of productivity
            </p>

            <h2 className="text-4xl font-semibold leading-tight tracking-tighter md:text-5xl">
              Measure progress,
              <span className="block text-[#354d37]">
                not busyness.
              </span>
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-[#616b60]">
              Imagine ending your day knowing that
              you moved closer to something important,
              instead of wondering where all your time went.
            </p>

            <div className="mt-8 space-y-4">

              <div className="flex items-center gap-3">
                <Focus
                  size={20}
                  className="shrink-0 text-[#354d37]"
                />
                <span>Protect your attention.</span>
              </div>

              <div className="flex items-center gap-3">
                <Target
                  size={20}
                  className="shrink-0 text-[#354d37]"
                />
                <span>Choose your own priorities.</span>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck
                  size={20}
                  className="shrink-0 text-[#354d37]"
                />
                <span>Stay responsible for your decisions.</span>
              </div>

            </div>
          </div>

          {/* Illustrative commitment card */}
          <div className="rounded-3xl border border-[#d7dcd3] bg-white p-8 shadow-sm">

            <div className="mb-8 flex items-center justify-between">
              <span className="text-2xl font-bold tracking-tighter">
                one.
              </span>

              <span className="rounded-full bg-[#e9ede4] px-3 py-1 text-xs text-[#354d37]">
                Example
              </span>
            </div>

            <div className="space-y-7">

              <div>
                <p className="mb-2 text-[10px] uppercase tracking-widest text-[#616b60]">
                  My objective
                </p>

                <p className="text-xl font-medium">
                  Build a sustainable business.
                </p>
              </div>

              <div className="border-t border-[#d7dcd3] pt-6">
                <p className="mb-2 text-[10px] uppercase tracking-widest text-[#616b60]">
                  My one action
                </p>

                <p className="text-xl font-medium">
                  Contact five qualified prospects.
                </p>
              </div>

              <div className="border-t border-[#d7dcd3] pt-6">
                <p className="mb-2 text-[10px] uppercase tracking-widest text-[#616b60]">
                  Definition of done
                </p>

                <p className="leading-relaxed text-[#616b60]">
                  Five personalized proposals
                  successfully sent.
                </p>
              </div>

              <div className="rounded-xl bg-[#e9ede4] p-4 text-center text-sm font-medium text-[#354d37]">
                One action. Full attention.
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="bg-[#263728] px-6 py-24 text-center text-[#f5f4ee] md:py-32">

        <div className="mx-auto max-w-3xl">

          <p className="mb-6 text-xs uppercase tracking-[0.3em] text-[#bdcbb7]">
            Your attention belongs to you
          </p>

          <h2 className="text-5xl font-semibold leading-tight tracking-tighter md:text-7xl">
            You don&apos;t need to do more.
            <span className="block text-[#bdcbb7]">
              You need to do what matters.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-lg leading-relaxed text-[#bdcbb7]">
            One objective. One action.
            One meaningful result.
          </p>

          <Link
            href="/today"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#d2e0cc] px-8 py-4 font-medium text-[#263728] transition-colors hover:bg-white"
          >
            Start your day
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 md:flex-row md:px-12">

        <Link
          href="/"
          className="text-3xl font-bold tracking-tighter"
        >
          one.
        </Link>

        <p className="text-center text-xs text-[#616b60]">
          Built for meaningful progress, not endless engagement.
        </p>

        <span className="text-xs text-[#616b60]">
          © 2026 ONE
        </span>

      </footer>

    </main>
  );
}
