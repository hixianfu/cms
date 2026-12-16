"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductVideos } from "@/components/products/ProductVideos";
import { localizedHref } from "@/lib/i18n/routing";
import type { Locale, Product } from "@/types/content";

type TabKey = "details" | "video" | "blog";

type ProductTabsProps = {
  product: Pick<Product, "name" | "productVideos" | "videos">;
  locale: Locale;
  blogs: { title: string; slug: string }[];
  hasSpecifications: boolean;
  children: ReactNode;
};

export function ProductTabs({ product, locale, blogs, hasSpecifications, children }: ProductTabsProps) {
  const [tab, setTab] = useState<TabKey>("details");
  const zh = locale === "zh";
  const tabs = {
    details: zh ? "产品概览" : "Overview",
    video: zh ? "产品视频" : "Product videos",
    blog: zh ? "相关博客" : "Related blog",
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
    <section aria-label={zh ? "产品内容" : "Product content"}>
      <div className="border-y border-[#dde7e8] bg-white">
        <div className="mx-auto flex max-w-[1328px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-stretch gap-5 overflow-x-auto whitespace-nowrap sm:gap-12">
            <div role="tablist" aria-label={zh ? "产品内容" : "Product content"} className="flex gap-5 sm:gap-12">
              {tabButton("details")}
              {tabButton("video")}
              {tabButton("blog")}
            </div>
            {hasSpecifications ? <a href="#product-specifications" className="flex min-h-16 shrink-0 items-center border-b-2 border-transparent text-sm font-semibold text-brand-muted hover:text-[#006c65] sm:text-base">{zh ? "产品参数" : "Specifications"}</a> : null}
          </div>
          <span className="hidden shrink-0 text-sm text-brand-muted md:block">{product.name}</span>
        </div>
      </div>
      <div id={`product-panel-${tab}`} role="tabpanel" aria-labelledby={`product-tab-${tab}`} className="mx-auto max-w-[1328px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {tab === "details" ? children : tab === "video" ? (
          <ProductVideos items={product.productVideos} legacyVideos={product.videos} locale={locale} />
        ) : blogs.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {blogs.map((blog) => <Link key={blog.slug} href={localizedHref(locale, `/blog/${blog.slug}`)} className="flex items-center justify-between gap-4 rounded-xl border border-[#dde7e8] p-5 font-semibold hover:border-[#006c65]">{blog.title}<ArrowRight size={17} aria-hidden="true" className="shrink-0 text-[#006c65]" /></Link>)}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-8 text-center text-brand-muted">{zh ? "暂无相关文章" : "No related articles yet"}</p>
        )}
      </div>
    </section>
  );
}
