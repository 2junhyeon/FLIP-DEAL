import { useEffect, useMemo, useRef, useState } from "react";

const API_BASE = (import.meta.env.VITE_API_BASE as string) || "/api";

type SelFile = { file: File; preview: string; id: string };

const CATEGORIES = [
  "디지털/가전",
  "가구/인테리어",
  "생활/주방",
  "유아동",
  "패션/잡화",
  "도서/음반/문구",
  "스포츠/레저",
  "반려동물용품",
  "티켓/서비스",
  "기타",
];

export default function ProductNew() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceRaw, setPriceRaw] = useState<string>("");
  const price = useMemo(
    () => Number(priceRaw.replace(/[^\d]/g, "") || 0),
    [priceRaw]
  );

  const [category, setCategory] = useState("기타");
  const [location, setLocation] = useState("");
  const [listingType, setListingType] = useState<"판매" | "구매">("판매");
  const [availableLocation, setAvailableLocation] = useState("");
  const [availableDateTime, setAvailableDateTime] = useState("");
  const [selFiles, setSelFiles] = useState<SelFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [touched, setTouched] = useState<{ [k: string]: boolean }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => selFiles.forEach((s) => URL.revokeObjectURL(s.preview)),
    [selFiles]
  );

  const onPriceChange = (val: string) => {
    const digits = val.replace(/[^\d]/g, "");
    if (!digits) return setPriceRaw("");
    setPriceRaw(digits.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
  };

  const addFiles = (files: File[]) => {
    const remain = 5 - selFiles.length;
    if (remain <= 0) return;
    const valid = files
      .slice(0, remain)
      .filter((f) => /^image\/(png|jpe?g|gif|webp|bmp)$/i.test(f.type))
      .filter((f) => f.size <= 5 * 1024 * 1024);
    const mapped: SelFile[] = valid.map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
      id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    }));
    setSelFiles((prev) => [...prev, ...mapped]);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(e.target.files || []));
    e.currentTarget.value = "";
  };

  // 드래그&드롭 시각 피드백
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      el.classList.add("ring-2", "ring-neutral-900");
    };
    const onDragLeave = () => el.classList.remove("ring-2", "ring-neutral-900");
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      onDragLeave();
      addFiles(Array.from(e.dataTransfer?.files || []));
    };
    el.addEventListener("dragover", onDragOver);
    el.addEventListener("dragleave", onDragLeave);
    el.addEventListener("drop", onDrop);
    return () => {
      el.removeEventListener("dragover", onDragOver);
      el.removeEventListener("dragleave", onDragLeave);
      el.removeEventListener("drop", onDrop);
    };
  }, [selFiles.length]);

  async function uploadImages(files: File[]): Promise<string[]> {
    if (!files.length) return [];
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    const res = await fetch(`${API_BASE}/uploads/images`, {
      method: "POST",
      credentials: "include",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok || data.ok === false)
      throw new Error(data.error || "이미지 업로드 실패");
    return data.urls as string[];
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, price: true, availableLocation: true, availableDateTime: true });
    setOkMsg(null);
    setErrMsg(null);
    if (!title.trim() || price <= 0 || !availableLocation.trim() || !availableDateTime.trim()) {
      setErrMsg("필수 항목을 확인해 주세요.");
      return;
    }

    setBusy(true);
    try {
      const urls = await uploadImages(selFiles.map((s) => s.file));
      const res = await fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price,
          category,
          location: location.trim() || "미정",
          images: urls,
          listingType,
          availableLocation: availableLocation.trim(),
          availableDateTime: availableDateTime.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false)
        throw new Error(data.error || "등록 실패");

      setOkMsg("✅ 상품이 등록되었습니다!");
      setTitle("");
      setDescription("");
      setPriceRaw("");
      setCategory("기타");
      setLocation("");
      setListingType("판매");
      setAvailableLocation("");
      setAvailableDateTime("");
      setSelFiles([]);
      setTouched({});
    } catch (e: any) {
      setErrMsg(e.message || "문제가 발생했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const titleError = touched.title && !title.trim();
  const priceError = touched.price && price <= 0;
  const availableLocationError = touched.availableLocation && !availableLocation.trim();
  const availableDateTimeError = touched.availableDateTime && !availableDateTime.trim();

  return (
    <div className="container py-10">
      <div className="max-w-3xl mx-auto">
        <h1 className="mb-8 text-3xl font-extrabold">상품 등록</h1>

        {okMsg && <div className="alert-ok">{okMsg}</div>}
        {errMsg && <div className="alert-err">{errMsg}</div>}

        <form onSubmit={onSubmit} className="grid gap-6 p-6 card">
          {/* 등록 속성 변경 (판매/구매) */}
          <div>
            <label className="form-label form-required">등록 속성</label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setListingType("판매")}
                className={`px-6 py-3 rounded-lg font-medium transition ${
                  listingType === "판매"
                    ? "bg-neutral-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                판매
              </button>
              <button
                type="button"
                onClick={() => setListingType("구매")}
                className={`px-6 py-3 rounded-lg font-medium transition ${
                  listingType === "구매"
                    ? "bg-neutral-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                구매
              </button>
            </div>
            <p className="form-hint">
              현재 선택: <strong>{listingType}</strong>
            </p>
          </div>

          {/* 제목 */}
          <div>
            <label className="form-label form-required">제목</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouched((s) => ({ ...s, title: true }))}
              className={titleError ? "input-error" : "input"}
              placeholder="예) 중고 책 · 상급 · 포장만 뜯은 상태"
              maxLength={60}
            />
            <p className="form-hint">
              최대 60자. 상품 핵심이 드러나게 적어주세요.
            </p>
          </div>

          {/* 설명 */}
          <div>
            <label className="form-label">설명</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="textarea"
              rows={6}
              placeholder={`판매시\n상세 상태(사용감/하자), 구성품, 교환/환불 안내 등\n예) 거의 새것, 책갈피 사은품 포함\n\n구매시 \n희망 상태(사용감 허용 여부), 필요 구성품, 교환/환불 조건 등\n예) 사용감 거의 없는 제품, 구성품 전체 포함 희망 `}
            />
            <div className="form-counter">{description.length}/1000</div>
          </div>

          {/* 가격 + 카테고리 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label form-required">가격(원)</label>
              <input
                inputMode="numeric"
                value={priceRaw}
                onChange={(e) => onPriceChange(e.target.value)}
                onBlur={() => setTouched((s) => ({ ...s, price: true }))}
                className={priceError ? "input-error" : "input"}
                placeholder="예) 12,000"
              />
              <p className="form-hint">
                숫자만 입력하면 자동으로 3자리 콤마가 적용돼요.
              </p>
            </div>

            <div>
              <label className="form-label">카테고리</label>
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <p className="form-hint">
                적절한 분류를 선택하면 검색에 더 잘 노출돼요.
              </p>
            </div>
          </div>

          {/* 위치 */}
          <div>
            <label className="form-label">거래 지역</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input"
              placeholder="예) 대구 수성구"
            />
            <p className="form-hint">
              직거래를 원하시면 동/구 단위로 적어주세요. (선택)
            </p>
          </div>

          {/* 거래 가능 지역 */}
          <div>
            <label className="form-label form-required">거래 가능 지역</label>
            <input
              value={availableLocation}
              onChange={(e) => setAvailableLocation(e.target.value)}
              onBlur={() => setTouched((s) => ({ ...s, availableLocation: true }))}
              className={availableLocationError ? "input-error" : "input"}
              placeholder="예) 대구 수성구 범어동"
              required
            />
            <p className="form-hint">
              구체적인 거래 가능 지역을 입력해주세요.
            </p>
          </div>

          {/* 거래 가능 날짜, 시간대 */}
          <div>
            <label className="form-label form-required">거래 가능 날짜, 시간대</label>
            <input
              value={availableDateTime}
              onChange={(e) => setAvailableDateTime(e.target.value)}
              onBlur={() => setTouched((s) => ({ ...s, availableDateTime: true }))}
              className={availableDateTimeError ? "input-error" : "input"}
              placeholder="예) 평일 저녁 7시 이후, 주말 오후 2-6시"
              required
            />
            <p className="form-hint">
              거래 가능한 날짜와 시간대를 입력해주세요. (예: 평일 저녁 7시 이후, 주말 오후 2-6시)
            </p>
          </div>

          {/* 이미지 */}
          <div>
            <label className="form-label form-required">
              참고용 이미지{" "}
              <span className="text-gray-400">(최대 5장, 파일당 5MB)</span>
            </label>

            <div
              ref={dropRef}
              className="dropzone"
              onClick={() => fileInputRef.current?.click()}
              title="클릭 또는 파일을 드래그해 업로드"
            >
              <div className="text-sm text-gray-700">
                이미지를 드래그하거나 클릭해서 선택하세요
              </div>
              <div className="mt-1 text-xs text-gray-500">
                JPG, PNG, GIF, WEBP, BMP 지원 • 현재 {selFiles.length}/5
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={onFileChange}
              />
            </div>

            {selFiles.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mt-3 sm:grid-cols-4 md:grid-cols-5">
                {selFiles.map((s) => (
                  <div key={s.id} className="thumb">
                    <img src={s.preview} className="thumb-img" />
                    <button
                      type="button"
                      className="thumb-del"
                      onClick={() =>
                        setSelFiles((prev) => prev.filter((x) => x.id !== s.id))
                      }
                      aria-label="이미지 제거"
                    >
                      삭제
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 제출 */}
          <button
            className="btn-primary"
            disabled={busy || !title.trim() || price <= 0 || !availableLocation.trim() || !availableDateTime.trim()}
          >
            {busy ? "등록 중..." : "등록하기"}
          </button>
        </form>
      </div>
    </div>
  );
}
