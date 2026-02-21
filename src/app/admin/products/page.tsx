import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { toggleProductPublishAction } from "@/app/admin/products/actions";

export default async function AdminProductsPage() {
  const supabase = createSupabaseAdminClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id, title_ar, slug, price_yer, is_published, created_at")
    .order("created_at", { ascending: false });

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-rose-700">إدارة المنتجات</h1>
        <Link href="/admin/products/new">
          <Button size="sm">منتج جديد</Button>
        </Link>
      </div>

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error.message}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full text-right text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-3 py-2">العنوان</th>
              <th className="px-3 py-2">Slug</th>
              <th className="px-3 py-2">السعر</th>
              <th className="px-3 py-2">الحالة</th>
              <th className="px-3 py-2">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {(products ?? []).map((product) => (
              <tr key={product.id} className="border-t">
                <td className="px-3 py-2">{product.title_ar}</td>
                <td className="px-3 py-2 font-mono text-xs">{product.slug}</td>
                <td className="px-3 py-2">{product.price_yer} YER</td>
                <td className="px-3 py-2">
                  {product.is_published ? "منشور" : "غير منشور"}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Link href={`/admin/products/${product.id}`}>
                      <Button size="sm" variant="outline">
                        تعديل
                      </Button>
                    </Link>
                    <form action={toggleProductPublishAction}>
                      <input name="id" type="hidden" value={product.id} />
                      <input
                        name="next_value"
                        type="hidden"
                        value={product.is_published ? "false" : "true"}
                      />
                      <Button size="sm" type="submit" variant="outline">
                        {product.is_published ? "إخفاء" : "نشر"}
                      </Button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
