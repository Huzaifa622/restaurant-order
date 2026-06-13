import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogs } from "@/lib/strapi";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Quinta Blog",
  description: "Insights, tips, and stories about restaurant technology, QR ordering, and running a better dining experience.",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogListPage() {
  const blogs = await getAllBlogs();

  return (
    <div className="site-content">
      <div className="blog-hero">
        <div className="blog-hero-label">QUINTA BLOG</div>
        <h1 className="blog-hero-title">
          Insights for the<br />
          <em style={{ color: "var(--accent)", fontStyle: "italic" }}>modern restaurant.</em>
        </h1>
        <p className="blog-hero-sub">
          Tips, trends, and practical guides for restaurant owners navigating digital ordering, operations, and hospitality.
        </p>
      </div>

      <div className="blog-grid">
        {blogs.map((blog) => {
          const coverUrl = blog.cover?.formats?.medium?.url ?? blog.cover?.url ?? null;
          return (
            <Link key={blog.id} href={`/${blog.slug}`} className="blog-card">
              {coverUrl && (
                <div className="blog-card-cover">
                  <Image
                    src={coverUrl}
                    alt={blog.cover?.alternativeText ?? blog.title}
                    width={blog.cover?.formats?.medium?.width ?? 750}
                    height={blog.cover?.formats?.medium?.height ?? 500}
                  />
                </div>
              )}
              <div className="blog-card-body">
                <div className="blog-card-date">{formatDate(blog.publishedAt)}</div>
                <h2 className="blog-card-title">{blog.title}</h2>
                {blog.excerpt && (
                  <p className="blog-card-excerpt">{blog.excerpt}</p>
                )}
                <div className="blog-card-cta">Read more →</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
