import Image from "next/image";
import { cn } from "@/lib/format";

type SmartImageProps = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Uses next/image for local /media assets (optimized, responsive) and a lazy <img> for arbitrary external URLs.
 * The parent element must be positioned (relative) and have a size.
 */
export default function SmartImage({ src, alt, className, imgClassName, sizes = "100vw", priority = false }: SmartImageProps) {
  if (!src) {
    return <div className={cn("absolute inset-0 bg-smoke", className)} aria-hidden />;
  }
  if (src.startsWith("/media/")) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imgClassName, className)}
      />
    );
  }
  if (src.startsWith("/api/files/")) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized
        className={cn("object-cover", imgClassName, className)}
      />
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("absolute inset-0 h-full w-full object-cover", imgClassName, className)}
    />
  );
}
