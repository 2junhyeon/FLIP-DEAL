// client/src/pages/ListingDetail.tsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ImageCarousel from "../components/ImageCarousel";
import DetailSidebar from "../components/DetailSidebar";
import ProductSection from "../components/ProductSection";
// ✅ mockProducts 대신 타입만 재사용
import type { Product } from "../data/mockProducts";

const API_BASE = (import.meta.env.VITE_API_BASE as string) || "/api";

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function run() {
      if (!id) return;
      setLoading(true);
      setErr(null);
      try {
        // 단건 조회
        const pRes = await fetch(`${API_BASE}/products/${id}`, {
          credentials: "include",
        });
        const pJson = await pRes.json();
        if (!pRes.ok || pJson.ok === false)
          throw new Error(pJson.error || "not_found");
        const item: Product = pJson.product;

        // 비슷한 상품 (간단히: 전체 목록에서 현재 id 제외 후 상위 6개)
        const lRes = await fetch(`${API_BASE}/products`, {
          credentials: "include",
        });
        const lJson = await lRes.json();
        const list: Product[] =
          lRes.ok && lJson.ok !== false ? lJson.products : [];

        if (!alive) return;
        setProduct(item);
        setSimilar(list.filter((p) => p._id !== item._id).slice(0, 6));
      } catch (e: any) {
        if (!alive) return;
        setErr(e.message || "에러가 발생했습니다.");
      } finally {
        if (alive) setLoading(false);
      }
    }

    run();
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container py-10 text-center text-gray-600">
        불러오는 중...
      </div>
    );
  }

  if (err || !product) {
    return (
      <div className="container py-10 text-center text-gray-600">
        {err ? `오류: ${err}` : "존재하지 않는 상품입니다."}
      </div>
    );
  }

  const images = product.images?.length ? product.images : ["/placeholder.png"];

  return (
    <div className="container py-6">
      <div
        className="grid gap-6 
      lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_320px]"
      >
        {/* 이미지 */}
        <ImageCarousel images={images} />

        {/* 본문 */}
        <section className="space-y-4">
          {/* 판매자(간단 표기) */}
          <div className="flex items-center gap-3">
            <div className="bg-gray-200 rounded-full size-10" />
            <div>
              <div className="text-sm font-semibold">
                사용자 {product.seller?.slice?.(0, 6) ?? "알수없음"}
              </div>
              <div className="text-xs text-gray-500">
                {product.location || "지역 정보 없음"}
              </div>
            </div>
          </div>

          {/* 제목/가격 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold">{product.title}</h1>
              {product.listingType && (
                <span
                  className="px-2.5 py-1 text-xs font-semibold text-white rounded"
                  style={{
                    backgroundColor:
                      product.listingType === "구매" ? "#2563EB" : "#16A34A",
                  }}
                >
                  {product.listingType}
                </span>
              )}
            </div>
            <div className="mt-1 text-xl font-extrabold">
              {Number(product.price).toLocaleString()}원
            </div>
            <div className="mt-1 text-sm text-gray-500">
              {product.location || "지역 정보 없음"} ·{" "}
              {product.createdAt
                ? new Date(product.createdAt).toLocaleDateString()
                : ""}
            </div>
          </div>

          {/* 설명 */}
          <div className="p-4 text-sm leading-6 text-gray-800 whitespace-pre-line card">
            {product.description?.trim()
              ? product.description
              : "판매자가 설명을 입력하지 않았습니다."}
          </div>

          {/* 거래 정보 */}
          {(product.availableLocation || product.availableDateTime) && (
            <div className="p-4 space-y-3 card">
              <h3 className="font-semibold text-gray-900">거래 정보</h3>
              {product.availableLocation && (
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">
                    거래 가능 지역
                  </div>
                  <div className="text-sm text-gray-800">
                    📍 {product.availableLocation}
                  </div>
                </div>
              )}
              {product.availableDateTime && (
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">
                    거래 가능 날짜, 시간대
                  </div>
                  <div className="text-sm text-gray-800">
                    🕐 {product.availableDateTime}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 액션 버튼 */}
          <div className="flex items-center gap-3">
            <button className="px-3 py-2 text-sm text-gray-600 border rounded-full hover:bg-gray-50">
              ♡
            </button>
            <button className="px-3 py-2 text-sm text-gray-600 border rounded-full hover:bg-gray-50">
              ↗ 공유
            </button>
            <button className="h-10 px-6 ml-auto text-sm font-semibold text-white bg-black rounded-lg hover:opacity-90">
              채팅하기
            </button>
          </div>
        </section>

        {/* 사이드바 */}
        <DetailSidebar />
      </div>

      {/* 비슷한 상품 */}
      <div className="mt-10">
        <ProductSection title="비슷한 상품" products={similar} />
      </div>
    </div>
  );
}
