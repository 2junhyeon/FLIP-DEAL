// client/src/pages/SearchResults.tsx
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import ProductSection from "../components/ProductSection";
import type { Product } from "../data/mockProducts";

const API_BASE = (import.meta.env.VITE_API_BASE as string) || "/api";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";
  
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    
    if (!query.trim()) {
      // 검색어가 없으면 홈으로 리다이렉트
      navigate("/");
      return;
    }

    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(`${API_BASE}/products?q=${encodeURIComponent(query)}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok || data.ok === false)
          throw new Error(data.error || "검색 실패");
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
  }, [query]);

  if (loading) {
    return (
      <div className="container py-10 text-center text-gray-600">
        검색 중...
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
      <h1 className="mb-6 text-2xl font-bold">
        검색 결과: &quot;{query}&quot;
      </h1>
      {items.length > 0 ? (
        <ProductSection
          title={`"${query}"에 대한 검색 결과 (${items.length}개)`}
          products={items}
        />
      ) : (
        <div className="py-20 text-center text-gray-500">
          &quot;{query}&quot;에 대한 검색 결과가 없습니다.
        </div>
      )}
    </div>
  );
}

