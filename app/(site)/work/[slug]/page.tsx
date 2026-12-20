import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import ShareButtons from "@/components/ShareButtons";
import SmartImage from "@/components/SmartImage";
import VideoPlayer from "@/components/VideoPlayer";
import Reveal, { ImageMask } from "@/components/motion/Reveal";
import { ArrowIcon } from "@/components/SocialIcons";
import { formatDate } from "@/lib/format";
import { getProjectBySlug, getRelatedProjects } from "@/lib/queries";
import { parseVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const title = project.title.replace(/^Sample — /, "Sample project — ");
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title,
      description: project.summary,
      url: `/work/${project.slug}`,
      type: "article",
      images: project.thumbnail_url ? [{ url: project.thumbnail_url, alt: project.title }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description: project.summary, images: project.thumbnail_url ? [project.thumbnail_url] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const related = await getRelatedProjects(project, 3);
  const video = parseVideo(project.video_url);
  const isSample = project.title.startsWith("Sample");
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": video ? "VideoObject" : "CreativeWork",
    name: project.title,
    description: project.summary,
    thumbnailUrl: project.thumbnail_url ? [`${siteUrl}${project.thumbnail_url.startsWith("/") ? project.thumbnail_url : ""}`] : undefined,
    uploadDate: project.created_at,
    creator: { "@type": "Organization", name: "O N 1 Y Creatives" },
    ...(video && video.kind === "file" ? { contentUrl: video.embedUrl } : {}),
    ...(video && video.kind === "youtube" ? { embedUrl: video.embedUrl } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="bg-ink pt-32 md:pt-40">
        <div className="container-x">
          <Link href="/work" className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-mist transition-colors hover:text-bone">
            ← All work
          </Link>

          {isSample && (
            <p className="mt-6 inline-block border border-ember/40 bg-ember/10 px-3 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-ember">
              Sample project — replace with real O N 1 Y work in the dashboard
            </p>
          )}

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="kicker">
                {project.category}
                {project.year ? ` · ${project.year}` : ""}
              </p>
              <h1 className="display mt-4 text-[clamp(2.4rem,6vw,6rem)] text-bone">{project.title}</h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[1rem] leading-relaxed text-bone/70">{project.summary}</p>
              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                {project.client && (
                  <div>
                    <p className="font-mono text-[0.55rem] uppercase tracking-[0.22em] text-mist">Client</p>
                    <p className="mt-1 text-sm text-bone">{project.client}</p>
                  </div>
                )}
                <div>
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.22em] text-mist">Category</p>
                  <p className="mt-1 text-sm text-bone">{project.category}</p>
                </div>
                {project.created_at && (
                  <div>
                    <p className="font-mono text-[0.55rem] uppercase tracking-[0.22em] text-mist">Published</p>
                    <p className="mt-1 text-sm text-bone">{formatDate(project.created_at)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Film */}
          <Reveal className="mt-12" y={20}>
            <div className="relative aspect-video w-full overflow-hidden border border-white/10 bg-black">
              {video ? (
                <VideoPlayer url={project.video_url} poster={project.thumbnail_url} label={project.title} />
              ) : (
                <SmartImage src={project.thumbnail_url} alt={project.title} sizes="100vw" />
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">
                {video?.kind === "file" ? "Sample footage: Blender Foundation — Big Buck Bunny (CC BY 3.0). Streaming from its original host." : "Video plays from its original host. No third-party content is re-uploaded."}
              </p>
              <ShareButtons url={`${siteUrl}/work/${project.slug}`} title={project.title} />
            </div>
          </Reveal>

          {/* Story + credits */}
          <div className="mt-16 grid gap-12 border-t border-white/10 pt-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="kicker">About the project</p>
              <div className="mt-6 space-y-5 text-[1rem] leading-relaxed text-bone/70 md:text-[1.05rem]">
                {project.description.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="kicker">Production credits</p>
              {project.credits.length ? (
                <dl className="mt-5 border-t border-white/10">
                  {project.credits.map((credit, index) => (
                    <div key={index} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3.5">
                      <dt className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-mist">{credit.role}</dt>
                      <dd className="text-right text-sm font-semibold text-bone">{credit.name}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-sm text-mist">Credits are added by the studio for each project.</p>
              )}
              <Link href="/book" className="btn-primary btn-sm mt-8">
                Start a project like this <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Gallery */}
        {project.gallery.length > 0 && (
          <section className="container-x mt-20 border-t border-white/10 pt-14">
            <p className="kicker">Stills & frames</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {project.gallery.map((image, index) => (
                <ImageMask key={`${image}-${index}`} className={`relative bg-smoke ${index === 0 && project.gallery.length > 2 ? "aspect-[16/10] sm:col-span-2 sm:aspect-[16/9]" : "aspect-[4/3]"}`} delay={index * 0.05}>
                  <SmartImage src={image} alt={`${project.title} — still ${index + 1}`} sizes="(max-width: 1024px) 100vw, 50vw" />
                </ImageMask>
              ))}
            </div>
          </section>
        )}

        {/* Related */}
        {related.length > 0 && (
          <section className="container-x mt-20 border-t border-white/10 py-16 md:mt-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="kicker">Next in the reel</p>
                <h2 className="display mt-3 text-[clamp(1.9rem,4vw,3.4rem)] text-bone">Related projects</h2>
              </div>
              <Link href="/work" className="btn-ghost btn-sm">All work</Link>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {related.map((item, index) => (
                <ProjectCard key={item.id} project={item} index={index} aspect="aspect-[4/3]" sizes="(max-width: 768px) 100vw, 33vw" />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
