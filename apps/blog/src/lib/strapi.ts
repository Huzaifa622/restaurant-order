const STRAPI_URL = process.env.STRAPI_URL ?? "http://178.128.114.197:1341";
const STRAPI_TOKEN = process.env.STRAPI_TOKEN ?? "";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface StrapiTextNode {
  type: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}

export interface StrapiLinkNode {
  type: "link";
  url: string;
  children: StrapiTextNode[];
}

export type StrapiInlineNode = StrapiTextNode | StrapiLinkNode;

export interface StrapiParagraph {
  type: "paragraph";
  children: StrapiInlineNode[];
}

export interface StrapiHeading {
  type: "heading";
  level: 1 | 2 | 3 | 4 | 5 | 6;
  children: StrapiInlineNode[];
}

export interface StrapiListItem {
  type: "list-item";
  children: StrapiInlineNode[];
}

export interface StrapiList {
  type: "list";
  format: "ordered" | "unordered";
  children: StrapiListItem[];
}

export interface StrapiQuote {
  type: "quote";
  children: StrapiInlineNode[];
}

export interface StrapiCode {
  type: "code";
  children: StrapiInlineNode[];
}

export type StrapiBlock =
  | StrapiParagraph
  | StrapiHeading
  | StrapiList
  | StrapiQuote
  | StrapiCode;

export interface StrapiImage {
  url: string;
  alternativeText: string | null;
  width: number;
  height: number;
  formats: {
    large?: { url: string; width: number; height: number };
    medium?: { url: string; width: number; height: number };
    small?: { url: string; width: number; height: number };
    thumbnail?: { url: string; width: number; height: number };
  };
}

export interface Blog {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: StrapiBlock[];
  meta_title: string | null;
  meta_description: string | null;
  cover: StrapiImage | null;
  publishedAt: string;
  createdAt: string;
}

// ── Fetch helpers ─────────────────────────────────────────────────────────────

async function fetchStrapi<T>(path: string): Promise<T> {
  const url = `${STRAPI_URL}/api${path}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${STRAPI_TOKEN}` },
    next: { revalidate: 60 }, // ISR — revalidate every 60 seconds
  });
  if (!res.ok) throw new Error(`Strapi fetch failed: ${res.status} ${url}`);
  return res.json() as Promise<T>;
}

export async function getAllBlogs(): Promise<Blog[]> {
  const data = await fetchStrapi<{ data: Blog[] }>(
    "/blogs?populate=cover&sort=publishedAt:desc&pagination[limit]=100"
  );
  return data.data;
}

export async function getBlogBySlug(slug: string): Promise<Blog | null> {
  const data = await fetchStrapi<{ data: Blog[] }>(
    `/blogs?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=cover`
  );
  return data.data[0] ?? null;
}

export async function getAllBlogSlugs(): Promise<string[]> {
  const data = await fetchStrapi<{ data: Pick<Blog, "slug">[] }>(
    "/blogs?fields=slug&pagination[limit]=100"
  );
  return data.data.map((b) => b.slug);
}
