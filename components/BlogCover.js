import Image from "next/image";
import BlogIllustration from "./BlogIllustration";

export default function BlogCover({ post, eager = false }) {
  if (!post.cover) return <BlogIllustration />;

  const { src, width, height, alt } = post.cover;
  return (
    <Image
      className="blog-cover-image"
      src={src}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      sizes={eager ? "(max-width: 1128px) 100vw, 1080px" : "(max-width: 680px) 100vw, 550px"}
    />
  );
}
