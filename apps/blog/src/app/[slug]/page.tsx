import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogSlugs, getBlogBySlug } from "@/lib/strapi";
import { RichText } from "@/components/rich-text";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) return { title: "Post not found" };
  return {
    title: blog.meta_title ?? blog.title,
    description: blog.meta_description ?? blog.excerpt,
    openGraph: {
      title: blog.meta_title ?? blog.title,
      description: blog.meta_description ?? blog.excerpt ?? undefined,
      images: blog.cover?.url ? [{ url: blog.cover.url }] : [],
      type: "article",
      publishedTime: blog.publishedAt,
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) notFound();

  const coverUrl = blog.cover?.formats?.large?.url ?? blog.cover?.url ?? null;
  const coverW = blog.cover?.formats?.large?.width ?? blog.cover?.width ?? 1200;
  const coverH = blog.cover?.formats?.large?.height ?? blog.cover?.height ?? 800;

  return (
    <div className="site-content">
      <Link href="/" className="post-back">← All posts</Link>

      <div className="post-header">
        <div className="post-label">QUINTA BLOG</div>
        <h1 className="post-title">{blog.title}</h1>
        <div className="post-meta">{formatDate(blog.publishedAt)}</div>
      </div>

      {coverUrl && (
        <div className="post-cover">
          <Image
            src={coverUrl}
            alt={blog.cover?.alternativeText ?? blog.title}
            width={coverW}
            height={coverH}
            priority
          />
        </div>
      )}

      <RichText blocks={blog.content} />
    </div>
  );
}
