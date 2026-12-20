import type { Metadata } from "next";
import Link from "next/link";
import WorkExplorer from "@/components/WorkExplorer";
import Reveal, { RevealLines } from "@/components/motion/Reveal";
import { getPublishedProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio — Video Production & Cinematography in Kigali",
  description:
    "Explore the O N 1 Y Creatives portfolio: commercial films, music videos, brand campaigns, social reels, photography, documentary-style stories and behind-the-scenes productions in Kigali, Rwanda.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Portfolio — O N 1 Y Creatives",
    description: "Commercial films, music videos, brand campaigns, social content and photography from Kigali, Rwanda.",
    url: "/work",
    images: ["/media/work-01.jpg"],
  },
};

export default async function WorkPage() {
  const projects = await getPublishedProjects();
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10 bg-ink pb-14 pt-36 md:pb-20 md:pt-48">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(255,77,0,0.16),transparent_45%)]" aria-hidden />
        <div className="container-x relative grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <p className="kicker">Portfolio · Films, campaigns and stills</p>
            </Reveal>
            <RevealLines
              className="display mt-6 text-[clamp(2.8rem,8vw,8rem)] text-bone"
              lineClassName="text-bone"
              lines={["WORK THAT", "MOVES PEOPLE."]}
              delay={0.1}
            />
          </div>
          <Reveal className="lg:col-span-4" delay={0.2}>
            <p className="text-[0.98rem] leading-relaxed text-bone/70">
              Commercials, artist visuals, brand stories, reels, photography and documentary-style films. Filter by category, search by client or credit, and open any project to watch the film.
            </p>
            <p className="mt-4 border-l-2 border-ember pl-3 font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.2em] text-mist">
              Projects marked “Sample” are placeholders for layout. Real O N 1 Y work replaces them in the dashboard.
            </p>
            <Link href="/book" className="mt-6 inline-flex font-mono text-[0.62rem] uppercase tracking-[0.24em] text-ember hover:text-bone">
              Start a project →
            </Link>
          </Reveal>
        </div>
      </section>

      <WorkExplorer projects={projects} />
    </>
  );
}
