import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProductDetailPage from "./page";
import { getProductBySlug, getProductRelatedContent, getRelatedProducts } from "@/lib/strapi/queries";

vi.mock("@/lib/strapi/queries", () => ({
  getProductBySlug: vi.fn(),
  getProductCategories: vi.fn(),
  getProductRelatedContent: vi.fn(),
  getRelatedProducts: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getProductRelatedContent).mockResolvedValue({ solutions: [], scenarios: [], cases: [], articles: [], faqs: [] });
  vi.mocked(getRelatedProducts).mockResolvedValue([]);
});
afterEach(cleanup);

async function renderProduct(slug: string) {
  render(await ProductDetailPage({ params: Promise.resolve({ locale: "zh", slug }) }));
}

describe("Product detail overview", () => {
  it("shows the first three valid specifications in CMS order and leaves the complete list available", async () => {
    vi.mocked(getProductBySlug).mockResolvedValue({
      id: 81,
      name: "EA2S 迷你型缓冲气垫机",
      slug: "product-ea2s",
      details: "EA2S 使用说明",
      specifications: [
        { label: "品牌", value: "MINI AIR" },
        { label: "空白参数", value: " " },
        { label: "型号", value: "EA2S" },
        { label: "适用卷膜", value: "HDPE气泡枕/葫芦膜" },
        { label: "运行速度", value: "4m/min" },
      ],
    });
    await renderProduct("product-ea2s");
    const summary = within(screen.getByLabelText("参数摘要"));
    expect(summary.getAllByRole("term").map((term) => term.textContent)).toEqual(["品牌", "型号", "适用卷膜"]);
    const specifications = within(screen.getByRole("region", { name: "产品参数" }));
    expect(specifications.getByText("4 m/min")).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("EA2S 使用说明");
    expect(screen.queryByRole("heading", { name: "产品特点" })).not.toBeInTheDocument();
  });

  it("shows only the available parameters when there are fewer than three", async () => {
    vi.mocked(getProductBySlug).mockResolvedValue({ id: 2, name: "包装设备", slug: "packaging-machine", specifications: [{ label: "机身重量", value: "4kg" }] });
    await renderProduct("packaging-machine");
    const summary = within(screen.getByLabelText("参数摘要"));
    expect(summary.getAllByRole("term")).toHaveLength(1);
    expect(summary.getByRole("term")).toHaveTextContent("机身重量");
  });
});
