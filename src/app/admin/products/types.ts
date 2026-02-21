import type { ProductFormValues } from "@/lib/validators/product";

export type ProductFormState = {
  message?: string;
  fieldErrors?: Partial<Record<keyof ProductFormValues, string>>;
};

export const initialProductFormState: ProductFormState = {};
