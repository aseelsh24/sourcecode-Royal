import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-8">
      <div className="rounded-2xl border border-rose-100 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-rose-700">Royal Wear</h1>
        <p className="mt-3 text-lg text-neutral-700">
          متجر عربي لملابس الأطفال والمواليد.
        </p>
        <p className="mt-2 text-sm text-neutral-600">
          تسوق الآن مع توصيل مجاني ودفع عند الاستلام.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          className="rounded-xl border bg-white p-5 text-right shadow-sm transition hover:border-rose-300"
          href="/products"
        >
          <h2 className="text-lg font-semibold">المنتجات</h2>
          <p className="mt-1 text-sm text-neutral-600">تصفح التصنيفات المتاحة</p>
        </Link>
        <Link
          className="rounded-xl border bg-white p-5 text-right shadow-sm transition hover:border-rose-300"
          href="/cart"
        >
          <h2 className="text-lg font-semibold">السلة</h2>
          <p className="mt-1 text-sm text-neutral-600">راجع العناصر قبل الدفع</p>
        </Link>
        <Link
          className="rounded-xl border bg-white p-5 text-right shadow-sm transition hover:border-rose-300"
          href="/checkout"
        >
          <h2 className="text-lg font-semibold">إتمام الطلب</h2>
          <p className="mt-1 text-sm text-neutral-600">أدخل بيانات الاستلام بسهولة</p>
        </Link>
      </div>
    </section>
  );
}
