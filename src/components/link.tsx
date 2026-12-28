import type { AnchorHTMLAttributes } from "react";

export function caminhoInterno(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const basePath = process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? "";
  return basePath ? `${basePath}${href}` : href;
}

export function Link({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={caminhoInterno(href)} {...props} />;
}
