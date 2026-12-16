import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ProductImageGallery } from "@/components/products/ProductImageGallery";
import { ProductTabs } from "@/components/products/ProductTabs";
import { getProductSpecifications, ProductSpecifications } from "@/components/products/ProductSpecifications";
import { RelatedProductsCarousel } from "@/components/products/RelatedProductsCarousel";
import { RichTextRenderer } from "@/components/content/RichTextRenderer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ProductRelatedContent } from "@/components/products/ProductRelatedContent";
import { getProductBySlug, getProductCategories, getProductRelatedContent, getRelatedProducts } from "@/lib/strapi/queries";
import { findCategoryPath } from "@/lib/i18n/category-filter";
import { isLocale } from "@/lib/i18n/config";
import { createMetadata } from "@/lib/seo/metadata";
import { localizedHref } from "@/lib/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const product = await getProductBySlug(slug, locale);
  return createMetadata(product?.seo, { title: product?.name ?? "Product", description: product?.summary ?? undefined });
}

export default async function ProductDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const product = await getProductBySlug(slug, locale);
  if (!product) notFound();
  const [related, relatedContent, categories] = await Promise.all([
    getRelatedProducts(product.category?.slug, locale, product.slug),
    getProductRelatedContent(product.slug, locale),
    product.category?.slug ? getProductCategories(locale) : Promise.resolve([]),
  ]);
  const blogs = relatedContent.articles.slice(0, 6);

  const zh = locale === "zh";
  const categoryPath = product.category?.slug ? findCategoryPath(categories, product.category.slug) : [];
  const breadcrumbCategories = categoryPath.length ? categoryPath : product.category ? [product.category] : [];
  const specifications = getProductSpecifications(product.specifications);
  const model = specifications.find(({ label }) => /^(型号|model)$/i.test(label))?.value;
  const nameWithoutModel = model && product.name.toLowerCase().startsWith(`${model.toLowerCase()} `)
    ? product.name.slice(model.length).trim()
    : null;
  const highlights = specifications.slice(0, 3);
  const contactHref = localizedHref(locale, "/contact");
  const displayCover = product.slug.toLowerCase() === "product-ea2" ? "/images/products/ea2/hero.webp" : undefined;
  const hasDetails = Boolean(product.details || product.blocks?.length);
  const details = product.details ? (
    <div className="prose prose-slate max-w-none [&_img]:mx-auto [&_img]:block [&_img]:h-auto [&_img]:max-w-full"><ReactMarkdown remarkPlugins={[remarkGfm]}>{product.details}</ReactMarkdown></div>
  ) : <RichTextRenderer blocks={product.blocks} />;

  return <article data-product-detail className="max-w-full bg-white">
    <div className="bg-[#f7faf9]">
      <div className="mx-auto min-w-0 max-w-[1720px] px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <nav aria-label={zh ? "面包屑导航" : "Breadcrumb navigation"} className="flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap text-sm text-brand-muted">
          <ol className="flex items-center gap-2">
            <li className="shrink-0"><Link href={localizedHref(locale, "/products")} className="transition hover:text-brand-blue">{zh ? "产品中心" : "Products"}</Link></li>
            {breadcrumbCategories.map((category, index) => <li key={category.slug} className="flex shrink-0 items-center gap-2">
              <ArrowRight size={14} className="shrink-0 text-brand-teal" aria-hidden="true" />
              <Link href={localizedHref(locale, `/products?category=${encodeURIComponent(category.slug)}`)} className={`transition hover:text-brand-blue ${index === breadcrumbCategories.length - 1 ? "font-semibold text-brand-ink" : ""}`}>{category.name}</Link>
            </li>)}
          </ol>
        </nav>
      </div>
      <div className="mx-auto grid max-w-[1328px] items-center gap-8 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1.52fr)_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:pb-20 xl:gap-[4.375rem]">
        <ProductImageGallery cover={product.cover} gallery={product.gallery} locale={locale} productName={product.name} displayCover={displayCover} />
        <div className="min-w-0 pb-1">
          <h1 className="mt-5 break-words text-4xl font-bold leading-[1.15] tracking-tight text-brand-ink sm:text-5xl">
            {nameWithoutModel ? <><span className="block text-6xl leading-none tracking-[-0.055em] sm:text-7xl xl:text-[5.5rem]">{model}</span>{" "}<span className="mt-3 block text-3xl sm:text-4xl">{nameWithoutModel}</span></> : product.name}
          </h1>
          {product.summary ? <p className="mt-5 max-w-lg text-base leading-8 text-brand-muted">{product.summary}</p> : null}
          {highlights.length ? (
            <dl aria-label={zh ? "参数摘要" : "Specification summary"} className="mt-7 flex flex-wrap gap-y-4 border-t border-[#dde7e8] pt-5 sm:mt-8 sm:pt-6">
              {highlights.map(({ label, value }) => {
                const [, number, unit] = value.match(/^(\d+(?:\.\d+)?) (.+)$/) ?? [];
                return <div key={label} className="flex min-w-0 flex-1 flex-col-reverse gap-1 border-l border-[#dde7e8] px-3 first:border-l-0 first:pl-0 sm:px-4">
                  <dt className="break-words text-sm text-brand-muted">{label}</dt>
                  <dd className="break-words font-bold text-brand-ink">{number ? <><span className="text-3xl leading-tight tracking-tight tabular-nums">{number}</span>{" "}<span className="text-xs text-brand-muted sm:text-sm">{unit}</span></> : <span className="text-lg">{value}</span>}</dd>
                </div>;
              })}
            </dl>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={contactHref} className="inline-flex min-h-13 items-center justify-center gap-5 rounded-lg bg-[#006c65] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#00544e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c65] sm:text-base">
              {model ? (zh ? `咨询 ${model}` : `Ask about ${model}`) : (zh ? "咨询产品" : "Ask about this product")}<ArrowRight size={18} aria-hidden="true" />
            </Link>
            {specifications.length ? <a href="#product-specifications" className="inline-flex min-h-13 items-center justify-center gap-3 rounded-lg border border-[#c9dadb] bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:border-[#006c65] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006c65]">{zh ? "查看完整参数" : "View specifications"}<ArrowDown size={17} aria-hidden="true" className="text-[#006c65]" /></a> : null}
          </div>
        </div>
      </div>
    </div>

    <ProductTabs product={{ name: product.name, productVideos: product.productVideos, videos: product.videos }} locale={locale} blogs={blogs} hasSpecifications={specifications.length > 0}>
      {hasDetails ? details : <p className="text-brand-muted">{zh ? "暂无产品详情" : "No product details yet"}</p>}
    </ProductTabs>

    <ProductSpecifications items={specifications} locale={locale} />

    <div className="mx-auto max-w-[1328px] px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[#0b3439] px-6 py-9 text-white sm:p-9 lg:min-h-44" aria-labelledby="product-contact-title">
        <div>
          <h2 id="product-contact-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{zh ? "需要产品建议？" : "Need product advice?"}</h2>
          <p className="mt-3 text-sm leading-7 text-[#cae2e1] sm:text-base">{zh ? "告诉我们你的包装场景，我们会为你推荐合适的设备与膜材。" : "Tell us about your packaging needs and we’ll help you choose the right equipment and materials."}</p>
        </div>
        <Link href={contactHref} className="inline-flex min-h-13 items-center justify-center gap-5 rounded-lg bg-[#d1f3e3] px-5 text-sm font-bold text-[#0b3439] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base">{zh ? "联系产品顾问" : "Contact a product advisor"}<ArrowRight size={18} aria-hidden="true" /></Link>
      </section>
      <ProductRelatedContent groups={relatedContent} locale={locale} />
      <RelatedProductsCarousel products={related} locale={locale} />
    </div>
  </article>;
}
