import { DEFAULT_ACCENT } from "@/lib/site/theme";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { getPost, getSiteData } from "@/lib/site/data";
import { PostBody } from "@/components/site/post-body";
import { highlightCode } from "@/lib/highlight";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
    openGraph: { title: post.seo_title || post.title, images: post.cover_url ? [post.cover_url] : undefined },
  };
}

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, { profile }] = await Promise.all([getPost(slug), getSiteData()]);
  if (!post) notFound();
  return (
    <div style={{ ["--accent" as string]: profile.theme?.accent || DEFAULT_ACCENT }}>
      <article className="mx-auto w-[min(92%,47.5rem)] py-12 sm:py-20">
        <Link href="/" className="text-sm text-[color:var(--muted)] hover:text-[color:var(--fg)]">← {profile.full_name || "Back to portfolio"}</Link>
        <h1 className="mt-6 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{post.title}</h1>
        <p className="mt-3 text-sm text-[color:var(--muted)]">
          {post.published_at ? format(new Date(post.published_at), "dd MMMM yyyy") : ""} · {post.reading_minutes} min read
        </p>
        {post.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {post.tags.map((t: string) => <span key={t} className="rounded-md border border-[color:var(--line)] px-2.5 py-1 text-xs text-[color:var(--muted)]">{t}</span>)}
          </div>
        )}
        {post.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover_url} alt="" className="mt-8 w-full rounded-lg object-cover" />
        )}
        <PostBody className="mt-8 [&_a]:text-[color:var(--accent-ink)] [&_h1]:text-3xl [&_h2]:text-2xl" html={highlightCode(post.content_html)} />
      </article>
    </div>
  );
}

export default function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<p className="p-10 text-[color:var(--muted)]">Loading…</p>}><Article params={params} /></Suspense>;
}
