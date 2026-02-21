import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-rose-700">لوحة الإدارة</h1>
      <p className="text-sm text-neutral-700">
        تم التحقق من صلاحياتك. يمكنك الآن إدارة منتجات المتجر.
      </p>
      <Link href="/admin/products">
        <Button>إدارة المنتجات</Button>
      </Link>
    </section>
  );
}