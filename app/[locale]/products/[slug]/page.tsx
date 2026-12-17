import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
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
import { resolveMediaUrl, resolveStrapiAssetUrl } from "@/lib/strapi/image";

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

  const zh = locale === "zh";
  const categoryPath = product.category?.slug ? findCategoryPath(categories, product.category.slug) : [];
  const breadcrumbCategories = categoryPath.length ? categoryPath : product.category ? [product.category] : [];
  const specifications = getProductSpecifications(product.specifications);
  const model = specifications.find(({ label }) => /^(型号|model)$/i.test(label))?.value;
  const nameWithoutModel = model && product.name.toLowerCase().startsWith(`${model.toLowerCase()} `)
    ? product.name.slice(model.length).trim()
    : null;
  const highlights = specifications.slice(0, 3);
  const additionalHighlights = specifications
    .filter(({ label }) => /运行速度|速度|尺寸|speed|dimension|size/i.test(label))
    .filter(({ label }) => !highlights.some((highlight) => highlight.label === label))
    .slice(0, 2);
  const contactHref = localizedHref(locale, "/contact");
  const displayCover = product.slug.toLowerCase() === "product-ea2" ? "/images/products/ea2/hero.webp" : undefined;
  const hasDetails = Boolean(product.details || product.blocks?.length);
  const detailImageSizes = new Map<string, { width: number; height: number }>();
  for (const media of [product.cover, ...(product.gallery ?? [])]) {
    const imageUrl = resolveMediaUrl(media);
    if (imageUrl && media?.width && media.height) {
      detailImageSizes.set(imageUrl, { width: media.width, height: media.height });
    }
  }
  let detailImageIndex = 0;
  const details = product.details ? (
    <div className="prose prose-slate max-w-none [&_h2]:mt-12 [&_h3]:mt-9 [&_p:has(>span[data-product-detail-image])]:my-8 [&_p:has(>span[data-product-detail-image])]:first:mt-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
        img: ({ src, alt, title }) => {
          if (typeof src !== "string" || !src) return null;
          const imageUrl = src.startsWith("/") && !src.startsWith("/uploads/") ? src : resolveStrapiAssetUrl(src);
          if (!imageUrl) return null;
          detailImageIndex += 1;
          const providedAlt = alt?.trim() ?? "";
          const hasDescriptiveAlt = Boolean(providedAlt) && !/\.(?:jpe?g|png|webp|gif|avif)$/i.test(providedAlt);
          const imageAlt = hasDescriptiveAlt ? providedAlt : (zh ? product.name + " 产品详情图 " + detailImageIndex : product.name + " product detail image " + detailImageIndex);
          const dimensions = detailImageSizes.get(imageUrl) ?? { width: 1600, height: 900 };
          const mediaHost = process.env.STRAPI_MEDIA_HOST ?? "172.16.4.53";
          const mediaPort = process.env.STRAPI_MEDIA_PORT ?? "1337";
          let canOptimize = imageUrl.startsWith("/");
          if (!canOptimize) {
            try {
              const parsedUrl = new URL(imageUrl);
              canOptimize = parsedUrl.hostname === mediaHost && (parsedUrl.protocol === "https:" || parsedUrl.port === mediaPort);
            } catch {
              canOptimize = false;
            }
          }
          return <span data-product-detail-image className="relative my-0 block w-full" style={{ aspectRatio: `${dimensions.width} / ${dimensions.height}` }}>
            {canOptimize ? <Image src={imageUrl} alt={imageAlt} title={title} fill sizes="(min-width: 1328px) 1328px, 100vw" quality={80} loading="lazy" decoding="async" className="!m-0 max-w-none object-contain" /> : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt={imageAlt} title={title} loading="lazy" decoding="async" className="!m-0 absolute inset-0 h-full w-full max-w-none object-contain" />
            )}
          </span>;
        },
      }}>{product.details}</ReactMarkdown>
    </div>
  ) : <RichTextRenderer blocks={product.blocks} />;

  return <article className="max-w-full bg-white">
    <div className="bg-[#f7faf9]">
      <div className="mx-auto min-w-0 max-w-[1720px] px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <nav aria-label={zh ? "面包屑导航" : "Breadcrumb navigation"} className="flex min-w-0 items-center text-sm text-brand-muted">
          <ol className="hidden items-center gap-2 whitespace-nowrap sm:flex">
            <li className="shrink-0"><Link href={localizedHref(locale, "/products")} className="transition hover:text-brand-blue">{zh ? "产品中心" : "Products"}</Link></li>
            {breadcrumbCategories.map((category, index) => <li key={category.slug} className="flex shrink-0 items-center gap-2">
              <ArrowRight size={14} className="shrink-0 text-brand-teal" aria-hidden="true" />
              <Link href={localizedHref(locale, "/products?category=" + encodeURIComponent(category.slug))} className={`transition hover:text-brand-blue ${index === breadcrumbCategories.length - 1 ? "font-semibold text-brand-ink" : ""}`}>{category.name}</Link>
            </li>)}
          </ol>
          <ol className="flex min-w-0 items-center gap-2 sm:hidden">
            <li className="shrink-0"><Link href={localizedHref(locale, "/products")} className="transition hover:text-brand-blue">{zh ? "产品中心" : "Products"}</Link></li>
            {breadcrumbCategories.length > 1 ? <li className="flex min-w-0 items-center gap-2">
              <ArrowRight size={14} className="shrink-0 text-brand-teal" aria-hidden="true" />
              <span className="sr-only">{breadcrumbCategories.slice(0, -1).map((category) => category.name).join(" / ")}</span>
              <span aria-hidden="true" className="shrink-0 text-brand-muted">…</span>
            </li> : null}
            {breadcrumbCategories.length ? <li className="flex min-w-0 items-center gap-2">
              <ArrowRight size={14} className="shrink-0 text-brand-teal" aria-hidden="true" />
              <Link href={localizedHref(locale, "/products?category=" + encodeURIComponent(breadcrumbCategories[breadcrumbCategories.length - 1].slug))} className="min-w-0 truncate font-semibold text-brand-ink transition hover:text-brand-blue">{breadcrumbCategories[breadcrumbCategories.length - 1].name}</Link>
            </li> : null}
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
          {additionalHighlights.length ? (
            <dl aria-label={zh ? "选型参数" : "Key specifications"} className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-[#dde7e8] pt-4 sm:max-w-xl">
              {additionalHighlights.map(({ label, value }) => <div key={label} className="min-w-0">
                <dt className="break-words text-xs leading-5 text-brand-muted sm:text-sm">{label}</dt>
                <dd className="mt-1 break-words text-sm font-semibold leading-6 text-brand-ink sm:text-base">{value}</dd>
              </div>)}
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

    <ProductTabs product={{ name: product.name, productVideos: product.productVideos, videos: product.videos }} locale={locale} hasSpecifications={specifications.length > 0}>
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
