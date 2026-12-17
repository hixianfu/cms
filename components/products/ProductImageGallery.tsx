"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { resolveMediaUrl } from "@/lib/strapi/image";
import type { Media } from "@/types/content";

type GalleryItem = { media: Media; url: string };

export function ProductImageGallery({ cover, gallery, locale, productName, displayCover }: { cover?: Media | null; gallery?: Media[] | null; locale: string; productName: string; displayCover?: string }) {
  const items = useMemo(() => {
    const seen = new Set<string>();
    return [cover, ...(gallery ?? [])].flatMap((media): GalleryItem[] => {
      const url = resolveMediaUrl(media);
      if (!media || !url || seen.has(url)) return [];
      seen.add(url);
      return [{ media, url }];
    });
  }, [cover, gallery]);
  const [active, setActive] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const zh = locale === "zh";
  const current = items[active] ?? items[0];
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    thumbnailRefs.current[active]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }, [active]);
  const showPrevious = () => setActive((value) => (value - 1 + items.length) % items.length);
  const showNext = () => setActive((value) => (value + 1) % items.length);

  useEffect(() => {
    if (!previewOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewOpen(false);
      if (event.key === "ArrowLeft") setActive((value) => (value - 1 + items.length) % items.length);
      if (event.key === "ArrowRight") setActive((value) => (value + 1) % items.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", handleKey); };
  }, [previewOpen, items.length]);

  if (!current) return <div className="aspect-[17/10] rounded-[1.125rem] bg-slate-100" />;
  const updateZoomOrigin = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoomOrigin(`${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`);
  };

  return <section className="w-full min-w-0 max-w-full overflow-hidden" aria-label={zh ? "产品图片" : "Product images"}>
    <button type="button" onClick={() => setPreviewOpen(true)} onMouseMove={updateZoomOrigin} onMouseLeave={() => setZoomOrigin("50% 50%")} className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[1.125rem] bg-[#eaf1f0] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#006c65]" aria-label={zh ? "查看大图" : "View larger image"}>
      <span className="relative block aspect-[17/10] overflow-hidden">
        <Image src={active === 0 && displayCover ? displayCover : current.url} alt={current.media.alternativeText ?? productName} fill priority sizes="(min-width: 1280px) 720px, (min-width: 1024px) 55vw, 100vw" className="object-contain transition-transform duration-200 ease-out motion-safe:lg:group-hover:scale-110" style={{ transformOrigin: zoomOrigin }} />
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-xs font-semibold text-brand-ink shadow-sm sm:bottom-6 sm:right-6">
        {zh ? "查看大图" : "View larger"}<Expand size={15} className="text-[#006c65]" />
      </span>
    </button>
    {items.length > 1 ? (
      <div className="mt-4 flex items-center gap-4">
        <div className="relative min-w-0 flex-1">
          <div role="group" aria-label={zh ? "产品图片缩略图" : "Product image thumbnails"} className="flex min-w-0 gap-2 overflow-x-auto bg-white pb-1 sm:gap-3">
            {items.map(({ url }, index) => (
              <button ref={(node) => { thumbnailRefs.current[index] = node; }} type="button" key={url} onClick={() => setActive(index)} className={`relative size-14 shrink-0 overflow-hidden rounded-[0.625rem] border-2 bg-white p-1 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#006c65] sm:size-[4.5rem] ${index === active ? "border-[#006c65]" : "border-[#dde7e8] hover:border-brand-teal"}`} aria-label={`${zh ? "查看产品图片" : "View product image"} ${index + 1}`} aria-current={index === active ? "true" : undefined}>
                <span className="relative block h-full overflow-hidden rounded-md"><Image src={index === 0 && displayCover ? displayCover : url} alt="" fill sizes="72px" className="object-cover" /></span>
              </button>
            ))}
          </div>
          {items.length > 3 ? <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-white to-transparent sm:hidden" /> : null}
        </div>
        <span aria-hidden="true" className="shrink-0 text-sm tabular-nums text-brand-muted">{active + 1} / {items.length}</span>
      </div>
    ) : null}
    {previewOpen ? <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={zh ? "产品图片预览" : "Product image preview"} onClick={() => setPreviewOpen(false)}><div className="relative h-[90vh] w-full max-w-7xl" onClick={(event) => event.stopPropagation()}><Image src={current.url} alt={current.media.alternativeText ?? productName} fill sizes="100vw" className="object-contain" /><button type="button" onClick={() => setPreviewOpen(false)} className="absolute right-2 top-2 rounded-full bg-white/90 p-3 text-brand-ink shadow-lg hover:bg-white" aria-label={zh ? "关闭预览" : "Close preview"}><X size={22} /></button>{items.length > 1 ? <><button type="button" onClick={showPrevious} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 text-brand-ink shadow-lg hover:bg-white" aria-label={zh ? "上一张" : "Previous image"}><ChevronLeft size={26} /></button><button type="button" onClick={showNext} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 text-brand-ink shadow-lg hover:bg-white" aria-label={zh ? "下一张" : "Next image"}><ChevronRight size={26} /></button></> : null}<p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">{active + 1} / {items.length}</p></div></div> : null}
  </section>;
}
