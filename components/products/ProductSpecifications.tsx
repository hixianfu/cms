import type { Product } from "@/types/content";

export function getProductSpecifications(specifications: Product["specifications"]) {
  return (specifications ?? []).filter((item) => item?.label?.trim() && item?.value?.trim()).map(({ label, value }) => ({
    label: label.trim(),
    value: value.trim()
      .replace(/^(\d+(?:\.\d+)?)\s*kgs?$/i, "$1 kg")
      .replace(/^(\d+(?:\.\d+)?)\s*m\s*\/\s*min$/i, "$1 m/min")
      .replace(/^L\s*(\d+(?:\.\d+)?)\s*[*×x]\s*W\s*(\d+(?:\.\d+)?)\s*[*×x]\s*H\s*(\d+(?:\.\d+)?)\s*\(mm\)$/i, "$1 × $2 × $3 mm"),
  }));
}

type ProductSpecificationsProps = {
  items: NonNullable<Product["specifications"]>;
  locale: string;
};

export function ProductSpecifications({ items, locale }: ProductSpecificationsProps) {
  if (!items.length) return null;
  const zh = locale === "zh";

  return (
    <section id="product-specifications" className="scroll-mt-24 bg-[#f0f6f5] py-12 lg:py-16" aria-labelledby="product-specifications-title">
      <div className="mx-auto grid max-w-[1328px] gap-7 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12 lg:px-8">
        <h2 id="product-specifications-title" className="text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">{zh ? "产品参数" : "Specifications"}</h2>
        <dl className="divide-y divide-[#dde7e8] rounded-2xl border border-[#dde7e8] bg-white px-5 sm:px-7">
          {items.map(({ label, value }, index) => (
            <div key={`${label}-${index}`} className="grid gap-1 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-6 sm:py-6">
              <dt className="break-words text-sm leading-6 text-brand-muted sm:text-base">{label === "机身尺寸" && /^([\d.]+ × ){2}[\d.]+ mm$/.test(value) ? "机身尺寸（长 × 宽 × 高）" : label}</dt>
              <dd className="break-words font-semibold leading-6 text-brand-ink sm:text-lg">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
