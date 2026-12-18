"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/routing";
import { resolveMediaUrl } from "@/lib/strapi/image";
import type { HomeProductCategory, Product } from "@/types/content";
import { ContentCarousel } from "./ContentCarousel";

gsap.registerPlugin(useGSAP);

type FeaturedProductsProps = { locale: Locale; products: Product[]; categories?: HomeProductCategory[]; title?: string | null };

export function FeaturedProducts({ locale, products, categories = [], title }: FeaturedProductsProps) {
  const hasCategories = categories.length > 0;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const categoryNavRef = useRef<HTMLDivElement>(null);
  const categoryTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const selectedIndexRef = useRef(selectedIndex);
  selectedIndexRef.current = selectedIndex;
  const { contextSafe } = useGSAP({ scope: categoryNavRef });

  const positionCategoryIndicator = (index: number, animate = false) => {
    const indicator = indicatorRef.current;
    const tab = categoryTabRefs.current[index];
    const nav = categoryNavRef.current;
    if (!indicator || !tab || !nav) return;

    const tabRect = tab.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const position = { x: tabRect.left - navRect.left, y: tabRect.bottom - navRect.top - 2, width: tabRect.width };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduceMotion) {
      gsap.set(indicator, position);
      return;
    }
    gsap.to(indicator, { ...position, duration: 0.42, ease: "power3.out", overwrite: "auto" });
  };

  const moveCategoryIndicator = contextSafe((index: number) => positionCategoryIndicator(index, true));
  const fallbackProducts = products.filter((product) => product.featured !== false);
  const activeCategory = categories[selectedIndex] ?? categories[0];
  const items = hasCategories ? activeCategory.products ?? [] : fallbackProducts;

  useGSAP(() => {
    positionCategoryIndicator(selectedIndexRef.current);
    const nav = categoryNavRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(() => positionCategoryIndicator(selectedIndexRef.current));
    observer.observe(nav);
    return () => observer.disconnect();
  }, { scope: categoryNavRef });

  if (!items.length && !hasCategories) return null;

  const heading = title ?? (locale === "zh" ? "精选产品" : "Featured products");
  const categoryLabel = (item: HomeProductCategory) => item.label || item.category?.name || "";
  const allProductsLabel = locale === "zh" ? "查看全部产品" : "View all products";
  const viewProductLabel = locale === "zh" ? "查看产品" : "View product";

  return (
    <section className="relative mx-auto max-w-[1720px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mb-8 flex flex-col gap-5 border-b border-brand-border pb-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:pb-7">
        <div className="min-w-0">
          <p className="mb-3 text-sm font-semibold text-brand-teal">{locale === "zh" ? "产品系列" : "Product range"}</p>
          <h2 className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl lg:text-[2.75rem]">{heading}</h2>
        </div>
        <Link href={localizedHref(locale, "/products")} className="group inline-flex min-h-11 w-fit shrink-0 items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-teal focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal">
          {allProductsLabel}
          <ArrowUpRight size={17} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {hasCategories ? (
        <div ref={categoryNavRef} className="relative mb-8 sm:mb-10">
          <ContentCarousel columns="productCategories" locale={locale} label={locale === "zh" ? "产品分类" : "Product categories"} onScroll={() => positionCategoryIndicator(selectedIndexRef.current)}>
            {categories.map((category, index) => {
              const selected = index === selectedIndex;
              const categoryClass = selected ? "text-brand-blue" : "text-brand-muted hover:text-brand-ink";
              return (
                <button key={category.id ?? category.category?.id ?? String(categoryLabel(category)) + "-" + index} type="button" aria-pressed={selected} onClick={() => { setSelectedIndex(index); moveCategoryIndicator(index); }} ref={(element) => { categoryTabRefs.current[index] = element; }} className={"group flex min-h-14 w-full items-center justify-center gap-2 border-b-2 border-transparent px-3 py-3 text-center text-sm font-semibold leading-5 transition-colors duration-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-teal sm:min-h-16 sm:px-4 sm:text-base " + categoryClass}>
                  <span className="line-clamp-2">{categoryLabel(category)}</span>
                </button>
              );
            })}
          </ContentCarousel>
          <span ref={indicatorRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10 h-0.5 w-0 bg-brand-blue" />
        </div>
      ) : null}

      {items.length ? (
        <ContentCarousel columns="products" locale={locale} label={activeCategory ? categoryLabel(activeCategory) : heading}>
          {items.map((product) => {
            const image = resolveMediaUrl(product.cover);
            return (
              <article key={product.id} className="group h-full overflow-hidden rounded-xl border border-brand-border bg-white transition duration-200 hover:-translate-y-0.5 hover:border-brand-teal/50 hover:shadow-[0_14px_32px_rgba(18,50,74,0.10)]">
                <Link href={localizedHref(locale, "/products/" + product.slug)} className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-teal">
                  {image ? (
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#f0f5f5]">
                      <Image src={image} alt={product.cover?.alternativeText ?? product.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]" />
                    </div>
                  ) : <div className="aspect-[4/3] bg-[#f0f5f5]" aria-hidden="true" />}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-lg font-semibold leading-snug text-brand-ink transition-colors group-hover:text-brand-blue sm:text-xl">{product.name}</h3>
                    {product.summary ? <p className="mt-3 line-clamp-3 text-base leading-7 text-brand-muted">{product.summary}</p> : null}
                    <span className="mt-auto inline-flex min-h-11 items-end gap-2 pt-5 text-sm font-semibold text-brand-blue">
                      {viewProductLabel}
                      <ArrowUpRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </ContentCarousel>
      ) : (
        <div className="grid min-h-48 place-items-center border border-dashed border-brand-border px-6 py-10 text-center text-base leading-7 text-brand-muted">
          {locale === "zh" ? "该分类暂未配置产品" : "No products configured for this category yet."}
        </div>
      )}
    </section>
  );
}
