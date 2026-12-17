"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ProductVideos } from "@/components/products/ProductVideos";
import type { Locale, Product } from "@/types/content";

type TabKey = "details" | "video";

type ProductTabsProps = {
  product: Pick<Product, "name" | "productVideos" | "videos">;
  locale: Locale;
  hasSpecifications: boolean;
  children: ReactNode;
};

export function ProductTabs({ product, locale, hasSpecifications, children }: ProductTabsProps) {
  const [tab, setTab] = useState<TabKey>("details");
  const sectionRef = useRef<HTMLElement>(null);
  const previousTab = useRef(tab);

  useLayoutEffect(() => {
    if (previousTab.current === tab) return;
    previousTab.current = tab;

    const section = sectionRef.current;
    if (!section) return;

    const top = window.scrollY + section.getBoundingClientRect().top - 80;
    window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
  }, [tab]);
  const zh = locale === "zh";
  const tabs = {
    details: zh ? "产品概览" : "Overview",
    video: zh ? "产品视频" : "Product videos",
  };

  function tabButton(key: TabKey) {
    return (
      <button
        id={`product-tab-${key}`}
        type="button"
        role="tab"
        aria-selected={tab === key}
        aria-controls={`product-panel-${key}`}
        onClick={() => setTab(key)}
        className={`flex min-h-16 shrink-0 items-center border-b-2 text-sm font-semibold transition-colors hover:text-[#006c65] sm:text-base ${tab === key ? "border-[#006c65] text-[#006c65]" : "border-transparent text-brand-muted"}`}
      >
        {tabs[key]}
      </button>
    );
  }

  return (
    <section ref={sectionRef} aria-label={zh ? "产品内容" : "Product content"}>
      <div className="sticky top-20 z-30 border-y border-[#dde7e8] bg-white">
        <div className="mx-auto flex max-w-[1328px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-stretch gap-5 overflow-x-auto whitespace-nowrap sm:gap-12">
            <div role="tablist" aria-label={zh ? "产品内容" : "Product content"} className="flex gap-5 sm:gap-12">
              {tabButton("details")}
              {tabButton("video")}
            </div>
            {hasSpecifications ? <a href="#product-specifications" className="flex min-h-16 shrink-0 items-center border-b-2 border-transparent text-sm font-semibold text-brand-muted hover:text-[#006c65] sm:text-base">{zh ? "产品参数" : "Specifications"}</a> : null}
          </div>
        </div>
      </div>
      <div id={`product-panel-${tab}`} role="tabpanel" aria-labelledby={`product-tab-${tab}`} className="mx-auto max-w-[1328px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {tab === "details" ? children : (
          <ProductVideos items={product.productVideos} legacyVideos={product.videos} locale={locale} />
        )}
      </div>
    </section>
  );
}
