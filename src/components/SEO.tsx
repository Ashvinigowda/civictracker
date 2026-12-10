import { useEffect } from "react";

export interface SEOProps {
  /** Page title shown in browser tab and social previews. */
  title: string;
  /** Concise meta description for search engines and social cards. */
  description: string;
  /** Route path (e.g. "/report") used for canonical and og:url. */
  path?: string;
  /** Optional comma-separated keywords for the page. */
  keywords?: string;
  /** Open Graph / Twitter preview image path. Defaults to /dashboard.png. */
  image?: string;
  /** Alt text for the Open Graph / Twitter preview image. */
  imageAlt?: string;
  /** Robots directive (e.g. "index, follow" or "noindex, nofollow"). */
  robots?: string;
}

const DEFAULT_IMAGE = "/dashboard.png";
const DEFAULT_IMAGE_ALT =
  "CivicTrack AI Dashboard showing live civic issue statistics and complaint management";
const DEFAULT_KEYWORDS =
  "CivicTrack AI, civic issue reporting, municipal complaint tracker, AI pothole detection, public issues map, complaint status tracking";

function upsertMeta(attrName: "name" | "property", attrValue: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "";
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
}

/**
 * Updates document title, meta description, canonical link, robots directive,
 * Open Graph tags, and Twitter card metadata for the active route.
 */
export function SEO({
  title,
  description,
  path = "/",
  keywords = DEFAULT_KEYWORDS,
  image = DEFAULT_IMAGE,
  imageAlt = DEFAULT_IMAGE_ALT,
  robots = "index, follow",
}: SEOProps) {
  useEffect(() => {
    const canonicalUrl = toAbsoluteUrl(path);
    const imageUrl = toAbsoluteUrl(image);

    document.title = title;

    upsertMeta("name", "title", title);
    upsertMeta("name", "description", description);
    upsertMeta("name", "keywords", keywords);
    upsertMeta("name", "robots", robots);
    upsertCanonical(canonicalUrl);

    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", imageUrl);
    upsertMeta("property", "og:image:alt", imageAlt);

    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", imageUrl);
    upsertMeta("name", "twitter:image:alt", imageAlt);
  }, [title, description, path, keywords, image, imageAlt, robots]);

  return null;
}
