import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import BlogCover from "../../../components/BlogCover";
import { posts, readingTime } from "../../../lib/blog";
import { absoluteUrl, pageMetadata } from "../../../lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return {};
  const metadata = pageMetadata({ title: `${post.title} | Polarisk`, description: post.description, path: `/blog/${slug}/` });
  const image = post.cover && { url: absoluteUrl(post.cover.src), width: post.cover.width, height: post.cover.height, alt: post.cover.alt };
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      authors: [post.author],
      ...(post.datePublished ? { publishedTime: post.datePublished } : {}),
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

function ArticleBlock({ block }) {
  if (block.type === "paragraph") {
    return <p className={block.note ? "blog-table-note" : undefined}>{block.strong ? <strong>{block.text}</strong> : block.text}</p>;
  }
  if (block.type === "list") {
    return (
      <ul className="blog-article-list">
        {block.items.map(({ label, text }, index) => (
          <li key={index}><strong>{label}:</strong> {text}</li>
        ))}
      </ul>
    );
  }
  if (block.type === "table") {
    return (
      <div className="blog-table-scroll" role="region" aria-label={block.label} tabIndex={0}>
        <table className="blog-article-table" aria-label={block.label}>
          <thead><tr>{block.headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>
            {block.rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => cellIndex === 0
                  ? <th key={cellIndex} scope="row">{cell}</th>
                  : <td key={cellIndex}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return null;
}

export default async function BlogArticlePage({ params }) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    author: { "@type": "Organization", name: post.author, url: absoluteUrl("/") },
    publisher: { "@type": "Organization", name: "Polarisk", url: absoluteUrl("/") },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}/`),
    ...(post.datePublished ? { datePublished: post.datePublished } : {}),
    ...(post.cover ? { image: absoluteUrl(post.cover.src) } : {}),
  };

  return (
    <div className="blog-container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <Link href="/blog/" className="blog-back"><ArrowLeft size={15} /> All articles</Link>
      <article>
        <header className="blog-article-header">
          <div className="blog-meta"><span>{post.category}</span><span>{readingTime(post)}</span>{post.datePublished && <span><time dateTime={post.datePublished}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(post.datePublished))}</time></span>}</div>
          <h1>{post.title}</h1>
          <p className="blog-article-deck">{post.description}</p>
        </header>
        <figure className="blog-article-figure">
          <BlogCover post={post} eager />
          {!post.cover && <figcaption>Reviewed scenarios carry risk intent from the original concern to control evidence.</figcaption>}
        </figure>
        <div className="blog-reading-layout">
          <aside className="blog-toc">
            <nav aria-label="On this page">
              <p>On this page</p>
              {post.sections.map((section) => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}
              {post.sources?.length > 0 && <a href="#sources">Sources</a>}
            </nav>
          </aside>
          <div className="blog-prose">
            {post.intro.map((paragraph, index) => <p key={paragraph} className={index === 0 ? "blog-opening" : undefined}>{paragraph}</p>)}
            {post.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id}>{section.title}</h2>
                {section.blocks
                  ? section.blocks.map((block, index) => <ArticleBlock key={index} block={block} />)
                  : section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}
            {post.note && <p className="blog-note">{post.note}</p>}
            {post.sources?.length > 0 && (
              <section aria-labelledby="sources">
                <h2 id="sources">Sources</h2>
                <ul className="blog-article-list blog-sources">
                  {post.sources.map(({ title, url }) => (
                    <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{title}</a></li>
                  ))}
                </ul>
              </section>
            )}
            <div className="blog-article-cta">
              <p className="blog-eyebrow">Polarisk Scenario Studio</p>
              <h2>Keep risk intent close to the work.</h2>
              <p>Turn risk concerns into reviewed scenarios, corresponding data, and evidence your team can use.</p>
              <Link href="/contact/" className="blog-read-link">Talk to our team <ArrowRight size={16} /></Link>
            </div>
            <Link href="/blog/" className="blog-back"><ArrowLeft size={15} /> Back to the blog</Link>
          </div>
        </div>
      </article>
    </div>
  );
}
