"use client";

import { useActionState } from "react";
import { PRODUCT_AGE_GROUPS, PRODUCT_GENDERS } from "@/lib/products";
import { Button } from "@/components/ui/button";
import type { ProductFormState } from "@/app/admin/products/types";

type ProductFormAction = (
  state: ProductFormState,
  formData: FormData,
) => Promise<ProductFormState>;

type ProductFormValues = {
  title_ar: string;
  description_ar: string;
  slug: string;
  price_yer: string;
  compare_at_yer: string;
  category: string;
  gender: string;
  age_group: string;
  is_published: boolean;
};

const defaultValues: ProductFormValues = {
  title_ar: "",
  description_ar: "",
  slug: "",
  price_yer: "0",
  compare_at_yer: "",
  category: "",
  gender: "unisex",
  age_group: "0-3m",
  is_published: false,
};

type ProductFormProps = {
  action: ProductFormAction;
  initialState: ProductFormState;
  submitLabel: string;
  initialValues?: ProductFormValues;
  successMessage?: string;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return <p className="mt-1 text-xs text-red-700">{message}</p>;
}

export function ProductForm({
  action,
  initialState,
  submitLabel,
  initialValues,
  successMessage,
}: ProductFormProps) {
  const values = initialValues ?? defaultValues;
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-5 rounded-xl border bg-white p-5">
      {successMessage ? (
        <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {successMessage}
        </p>
      ) : null}
      {state.message ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <label className="block text-sm font-medium text-neutral-800">
        العنوان
        <input
          className="mt-1 w-full rounded-md border px-3 py-2"
          defaultValue={values.title_ar}
          name="title_ar"
          required
        />
        <FieldError message={state.fieldErrors?.title_ar} />
      </label>

      <label className="block text-sm font-medium text-neutral-800">
        الوصف
        <textarea
          className="mt-1 w-full rounded-md border px-3 py-2"
          defaultValue={values.description_ar}
          name="description_ar"
          rows={4}
        />
        <FieldError message={state.fieldErrors?.description_ar} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-800">
          Slug (اختياري)
          <input
            className="mt-1 w-full rounded-md border px-3 py-2"
            defaultValue={values.slug}
            name="slug"
            placeholder="auto-generated-if-empty"
          />
          <FieldError message={state.fieldErrors?.slug} />
        </label>

        <label className="block text-sm font-medium text-neutral-800">
          التصنيف
          <input
            className="mt-1 w-full rounded-md border px-3 py-2"
            defaultValue={values.category}
            name="category"
            required
          />
          <FieldError message={state.fieldErrors?.category} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-800">
          السعر (YER)
          <input
            className="mt-1 w-full rounded-md border px-3 py-2"
            defaultValue={values.price_yer}
            min={0}
            name="price_yer"
            required
            step="0.01"
            type="number"
          />
          <FieldError message={state.fieldErrors?.price_yer} />
        </label>

        <label className="block text-sm font-medium text-neutral-800">
          سعر المقارنة (YER)
          <input
            className="mt-1 w-full rounded-md border px-3 py-2"
            defaultValue={values.compare_at_yer}
            min={0}
            name="compare_at_yer"
            step="0.01"
            type="number"
          />
          <FieldError message={state.fieldErrors?.compare_at_yer} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-800">
          الجنس
          <select
            className="mt-1 w-full rounded-md border px-3 py-2"
            defaultValue={values.gender}
            name="gender"
          >
            {PRODUCT_GENDERS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.gender} />
        </label>

        <label className="block text-sm font-medium text-neutral-800">
          الفئة العمرية
          <select
            className="mt-1 w-full rounded-md border px-3 py-2"
            defaultValue={values.age_group}
            name="age_group"
          >
            {PRODUCT_AGE_GROUPS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.age_group} />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm text-neutral-800">
        <input defaultChecked={values.is_published} name="is_published" type="checkbox" />
        منشور
      </label>

      <Button disabled={isPending} type="submit">
        {isPending ? "جار الحفظ..." : submitLabel}
      </Button>
    </form>
  );
}
