// client/src/pages/Home.tsx
import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import ProductSection from "../components/ProductSection";
import type { Product } from "../data/mockProducts";

const API_BASE = (import.meta.env.VITE_API_BASE as string) || "/api";

type TabType = "전체" | "판매" | "구매";

export default function Home() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("전체");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(`${API_BASE}/products`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok || data.ok === false)
          throw new Error(data.error || "불러오기 실패");
        if (!alive) return;
        setItems(data.products as Product[]);
      } catch (e: any) {
        if (!alive) return;
        setErr(e.message || "에러가 발생했습니다.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 탭에 따라 필터링
  const filteredItems =
    activeTab === "전체"
      ? items
      : items.filter((item) => item.listingType === activeTab);

  if (loading) {
    return (
      <>
        <Banner />
        <div className="container py-10 text-center text-gray-600">
          불러오는 중...
        </div>
      </>
    );
  }

  if (err) {
    return (
      <>
        <Banner />
        <div className="container py-10 text-center text-red-600">
          오류: {err}
        </div>
      </>
    );
  }

  return (
    <>
      <Banner />
      
      {/* 탭 네비게이션 */}
      <div className="container py-6">
        <div className="flex gap-2 border-b border-gray-200">
          {(["전체", "판매", "구매"] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium transition ${
                activeTab === tab
                  ? "text-neutral-900 border-b-2 border-neutral-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 상품 목록 */}
      {filteredItems.length > 0 ? (
        <ProductSection
          title={activeTab === "전체" ? "전체 상품" : `${activeTab} 상품`}
          products={filteredItems}
        />
      ) : (
        <div className="container py-20 text-center text-gray-500">
          {activeTab === "구매"
            ? "구매하는 상품이 없어요"
            : activeTab === "판매"
            ? "판매하는 상품이 없어요"
            : "상품이 없어요"}
        </div>
      )}
    </>
  );
}
