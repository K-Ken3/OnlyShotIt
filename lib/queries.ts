import "server-only";
import { one, sql } from "./db";
import type { Booking, Post, Project, Reel, Service, Testimonial } from "./types";

/**
 * Public content queries never throw. If the database is missing, unreachable or not
 * migrated yet (for example a fresh Vercel deploy without DATABASE_URL), the public pages
 * still render with their static content instead of showing the error screen.
 */
let lastLogged = 0;
function report(error: unknown, scope: string): void {
  const now = Date.now();
  if (now - lastLogged < 15_000) return;
  lastLogged = now;
  console.error(`[db] public query failed (${scope}):`, error instanceof Error ? error.message : error);
}

async function list<T>(scope: string, run: () => Promise<T[]>): Promise<T[]> {
  try {
    return await run();
  } catch (error) {
    report(error, scope);
    return [];
  }
}

async function item<T>(scope: string, run: () => Promise<T | null>): Promise<T | null> {
  try {
    return await run();
  } catch (error) {
    report(error, scope);
    return null;
  }
}

export async function getPublishedProjects(): Promise<Project[]> {
  return list("projects", () => sql<Project>("SELECT * FROM projects WHERE published = true ORDER BY sort_order ASC, id DESC"));
}

export async function getFeaturedProjects(limit = 5): Promise<Project[]> {
  return list("featured projects", () =>
    sql<Project>(
      "SELECT * FROM projects WHERE published = true AND featured = true ORDER BY sort_order ASC, id DESC LIMIT $1",
      [limit],
    ),
  );
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return item("project by slug", () => one<Project>("SELECT * FROM projects WHERE slug = $1 AND published = true", [slug]));
}

export async function getRelatedProjects(project: Project, limit = 3): Promise<Project[]> {
  return list("related projects", () =>
    sql<Project>(
      `SELECT * FROM projects WHERE published = true AND id <> $1
       ORDER BY (category = $2) DESC, sort_order ASC, id DESC LIMIT $3`,
      [project.id, project.category, limit],
    ),
  );
}

export async function getPublishedServices(): Promise<Service[]> {
  return list("services", () => sql<Service>("SELECT * FROM services WHERE published = true ORDER BY sort_order ASC, id ASC"));
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return item("service by slug", () => one<Service>("SELECT * FROM services WHERE slug = $1 AND published = true", [slug]));
}

const PUBLISHED_POST = "status = 'published' AND published_at IS NOT NULL AND published_at <= now()";

export async function getPublishedPosts(opts: { category?: string; q?: string; limit?: number; offset?: number } = {}): Promise<Post[]> {
  const params: unknown[] = [];
  let where = PUBLISHED_POST;
  if (opts.category) {
    params.push(opts.category);
    where += ` AND $${params.length} = ANY(categories)`;
  }
  if (opts.q) {
    params.push(`%${opts.q}%`);
    where += ` AND (title ILIKE $${params.length} OR subtitle ILIKE $${params.length} OR excerpt ILIKE $${params.length} OR content ILIKE $${params.length} OR array_to_string(tags, ' ') ILIKE $${params.length})`;
  }
  params.push(opts.limit ?? 9);
  const limitIdx = params.length;
  params.push(opts.offset ?? 0);
  return list("posts", () =>
    sql<Post>(
      `SELECT * FROM posts WHERE ${where} ORDER BY published_at DESC LIMIT $${limitIdx} OFFSET $${params.length}`,
      params,
    ),
  );
}

export async function countPublishedPosts(opts: { category?: string; q?: string } = {}): Promise<number> {
  const params: unknown[] = [];
  let where = PUBLISHED_POST;
  if (opts.category) {
    params.push(opts.category);
    where += ` AND $${params.length} = ANY(categories)`;
  }
  if (opts.q) {
    params.push(`%${opts.q}%`);
    where += ` AND (title ILIKE $${params.length} OR subtitle ILIKE $${params.length} OR excerpt ILIKE $${params.length} OR content ILIKE $${params.length} OR array_to_string(tags, ' ') ILIKE $${params.length})`;
  }
  const row = await item("count posts", () => one<{ count: string }>(`SELECT count(*)::text AS count FROM posts WHERE ${where}`, params));
  return Number(row?.count ?? 0);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return item("post by slug", () => one<Post>(`SELECT * FROM posts WHERE slug = $1 AND ${PUBLISHED_POST}`, [slug]));
}

export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  return list("related posts", () =>
    sql<Post>(
      `SELECT * FROM posts WHERE ${PUBLISHED_POST} AND id <> $1
       ORDER BY (categories && $2::text[]) DESC, published_at DESC LIMIT $3`,
      [post.id, post.categories, limit],
    ),
  );
}

export async function getPublishedCategories(): Promise<string[]> {
  const rows = await list("post categories", () =>
    sql<{ category: string }>(`SELECT DISTINCT unnest(categories) AS category FROM posts WHERE ${PUBLISHED_POST} ORDER BY category`),
  );
  return rows.map((r) => r.category);
}

export async function getPublishedReels(): Promise<Reel[]> {
  return list("reels", () => sql<Reel>("SELECT * FROM reels WHERE published = true ORDER BY sort_order ASC, id ASC"));
}

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  return list("testimonials", () =>
    sql<Testimonial>("SELECT * FROM testimonials WHERE published = true ORDER BY sort_order ASC, id ASC"),
  );
}

export async function getBookingById(id: number): Promise<Booking | null> {
  return one<Booking>("SELECT * FROM bookings WHERE id = $1", [id]);
}

export async function getBookingByReference(reference: string): Promise<Booking | null> {
  return one<Booking>("SELECT * FROM bookings WHERE reference = $1", [reference]);
}

/** Bookings that belong to a client user: linked account or matching email. */
export async function getClientBookings(user: { id: number; email: string }): Promise<Booking[]> {
  return sql<Booking>(
    "SELECT * FROM bookings WHERE user_id = $1 OR lower(email) = lower($2) ORDER BY created_at DESC",
    [user.id, user.email],
  );
}
