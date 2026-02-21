import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { createProductAction } from "@/app/admin/products/actions";
import { initialProductFormState } from "@/app/admin/products/types";

export default function NewAdminProductPage() {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-rose-700">إضافة منتج</h1>
        <Link href="/admin/products">
          <Button size="sm" variant="outline">
            رجوع
          </Button>
        </Link>
      </div>

      <ProductForm
        action={createProductAction}
        initialState={initialProductFormState}
        submitLabel="إنشاء المنتج"
      />
    </section>
  );
}
