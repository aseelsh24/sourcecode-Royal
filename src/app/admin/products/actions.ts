"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/slug";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { ProductFormState } from "@/app/admin/products/types";
import {
  productFormSchema,
} from "@/lib/validators/product";

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parseFormData(formData: FormData) {
  return productFormSchema.safeParse({
    title_ar: getText(formData, "title_ar"),
    description_ar: getText(formData, "description_ar"),
    slug: getText(formData, "slug"),
    price_yer: getText(formData, "price_yer"),
    compare_at_yer: getText(formData, "compare_at_yer"),
    category: getText(formData, "category"),
    gender: getText(formData, "gender"),
    age_group: getText(formData, "age_group"),
    is_published: formData.get("is_published") === "on",
  });
}

async function getUniqueSlug(
  supabase: SupabaseClient,
  slugCandidate: string,
  excludedProductId?: string,
) {
  const baseSlug = slugify(slugCandidate);
  let slug = baseSlug;
  let counter = 2;

  while (counter < 1000) {
    const { data, error } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data || data.id === excludedProductId) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  throw new Error("Could not generate unique slug");
}

function mapZodErrors(
  fieldErrors: Record<string, string[] | undefined>,
): ProductFormState["fieldErrors"] {
  return {
    title_ar: fieldErrors.title_ar?.[0],
    description_ar: fieldErrors.description_ar?.[0],
    slug: fieldErrors.slug?.[0],
    price_yer: fieldErrors.price_yer?.[0],
    compare_at_yer: fieldErrors.compare_at_yer?.[0],
    category: fieldErrors.category?.[0],
    gender: fieldErrors.gender?.[0],
    age_group: fieldErrors.age_group?.[0],
    is_published: fieldErrors.is_published?.[0],
  };
}

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return {
      message: "تحقق من الحقول المطلوبة",
      fieldErrors: mapZodErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const supabase = createSupabaseAdminClient();
  const values = parsed.data;

  try {
    const finalSlug = await getUniqueSlug(
      supabase,
      values.slug || values.title_ar,
    );

    const { data, error } = await supabase
      .from("products")
      .insert({
        title_ar: values.title_ar,
        description_ar: values.description_ar || null,
        slug: finalSlug,
        price_yer: values.price_yer,
        compare_at_yer: values.compare_at_yer,
        category: values.category,
        gender: values.gender,
        age_group: values.age_group,
        is_published: values.is_published,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { message: error?.message ?? "فشل إنشاء المنتج" };
    }

    revalidatePath("/admin/products");
    redirect(`/admin/products/${data.id}?saved=1`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "خطأ غير متوقع";
    return { message };
  }
}

export async function updateProductAction(
  productId: string,
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return {
      message: "تحقق من الحقول المطلوبة",
      fieldErrors: mapZodErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const supabase = createSupabaseAdminClient();
  const values = parsed.data;

  try {
    const finalSlug = await getUniqueSlug(
      supabase,
      values.slug || values.title_ar,
      productId,
    );

    const { error } = await supabase
      .from("products")
      .update({
        title_ar: values.title_ar,
        description_ar: values.description_ar || null,
        slug: finalSlug,
        price_yer: values.price_yer,
        compare_at_yer: values.compare_at_yer,
        category: values.category,
        gender: values.gender,
        age_group: values.age_group,
        is_published: values.is_published,
      })
      .eq("id", productId);

    if (error) {
      return { message: error.message };
    }

    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}`);
    redirect(`/admin/products/${productId}?saved=1`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "خطأ غير متوقع";
    return { message };
  }
}

export async function toggleProductPublishAction(formData: FormData) {
  const id = formData.get("id");
  const nextValue = formData.get("next_value");
  if (typeof id !== "string" || typeof nextValue !== "string") {
    return;
  }

  const isPublished = nextValue === "true";
  const supabase = createSupabaseAdminClient();
  await supabase.from("products").update({ is_published: isPublished }).eq("id", id);
  revalidatePath("/admin/products");
}
