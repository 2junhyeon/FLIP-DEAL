import { Link } from "react-router-dom";
import type { Product } from "../data/mockProducts";

interface Props {
  item: Product;
}

export default function ProductCard({ item }: Props) {
  const imageSrc = item.images?.[0] || "/placeholder.png";
  const dateText = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString()
    : "";
  const listingType = item.listingType || "판매";

  return (
    <Link
      to={`/listing/${item._id}`}
      className="block transition card hover:shadow-md"
    >
      <div className="relative bg-gray-100 aspect-square">
        <img
          src={imageSrc}
          alt={item.title}
          className="object-cover w-full h-full hover:scale-105"
          loading="lazy"
        />
        {/* 구매/판매 스티커 - 우측 상단, 작은 크기로 이미지를 10% 이상 가리지 않음 */}
        <div
          className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-semibold text-white rounded shadow-sm"
          style={{
            backgroundColor: listingType === "구매" ? "#2563EB" : "#16A34A",
          }}
        >
          {listingType}
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-sm line-clamp-1">{item.title}</h3>
        <p className="mt-1 font-semibold">
          {Number(item.price).toLocaleString()}원
        </p>
        <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
          <span>{item.location || "지역 정보 없음"}</span>
          <span>{dateText}</span>
        </div>
      </div>
    </Link>
  );
}
