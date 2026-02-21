import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { updateProductAction } from "@/app/admin/products/actions";
import { initialProductFormState } from "@/app/admin/products/types";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type EditAdminProductPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ saved?: string }>;
};

export default async function EditAdminProductPage({
  params,
  searchParams,
}: EditAdminProductPageProps) {
  const { id } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};

  const supabase = createSupabaseAdminClient();
  const { data: product, error } = await supabase
    .from("products")
    .select(
      "id, title_ar, description_ar, slug, price_yer, compare_at_yer, category, gender, age_group, is_published",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product.id);

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-rose-700">تعديل منتج</h1>
        <Link href="/admin/products">
          <Button size="sm" variant="outline">
            رجوع
          </Button>
        </Link>
      </div>

      <ProductForm
        action={boundUpdateAction}
        initialState={initialProductFormState}
        initialValues={{
          title_ar: product.title_ar,
          description_ar: product.description_ar ?? "",
          slug: product.slug,
          price_yer: String(product.price_yer),
          compare_at_yer: product.compare_at_yer
            ? String(product.compare_at_yer)
            : "",
          category: product.category,
          gender: product.gender,
          age_group: product.age_group,
          is_published: product.is_published,
        }}
        submitLabel="حفظ التعديلات"
        successMessage={resolvedSearchParams.saved ? "تم حفظ المنتج بنجاح" : ""}
      />
    </section>
  );
}
