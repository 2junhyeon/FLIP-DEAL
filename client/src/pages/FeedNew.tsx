// client/src/pages/FeedNew.tsx
import { useEffect, useState } from "react";
import ProductSection from "../components/ProductSection";
import type { Product } from "../data/mockProducts";

const API_BASE = (import.meta.env.VITE_API_BASE as string) || "/api";

export default function FeedNew() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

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

        const allProducts = data.products as Product[];
        
        // 7일 미만인 상품만 필터링
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const recentProducts = allProducts.filter((product) => {
          if (!product.createdAt) return false;
          const createdAt = new Date(product.createdAt);
          return createdAt >= sevenDaysAgo;
        });

        setItems(recentProducts);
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

  if (loading) {
    return (
      <div className="container py-10 text-center text-gray-600">
        불러오는 중...
      </div>
    );
  }

  if (err) {
    return (
      <div className="container py-10 text-center text-red-600">
        오류: {err}
      </div>
    );
  }

  return (
    <div className="container py-6">
      <h1 className="mb-6 text-2xl font-bold">최신 상품</h1>
      {items.length > 0 ? (
        <ProductSection title="최근 7일 이내 등록된 상품" products={items} />
      ) : (
        <div className="py-20 text-center text-gray-500">
          최근 7일 이내 등록된 상품이 없습니다.
        </div>
      )}
    </div>
  );
}

