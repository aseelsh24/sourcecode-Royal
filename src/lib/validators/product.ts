import { z } from "zod";
import { PRODUCT_AGE_GROUPS, PRODUCT_GENDERS } from "@/lib/products";

const nonNegativeNumber = z.coerce.number().finite().min(0);

export const productFormSchema = z
  .object({
    title_ar: z.string().trim().min(3, "العنوان يجب أن يكون 3 أحرف على الأقل"),
    description_ar: z.string().trim().optional(),
    slug: z.string().trim().optional(),
    price_yer: nonNegativeNumber,
    compare_at_yer: z
      .union([z.literal(""), nonNegativeNumber])
      .optional()
      .transform((value) => {
        if (value === "" || value === undefined) {
          return null;
        }
        return value;
      }),
    category: z.string().trim().min(2, "التصنيف مطلوب"),
    gender: z.enum(PRODUCT_GENDERS),
    age_group: z.enum(PRODUCT_AGE_GROUPS),
    is_published: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (
      values.compare_at_yer !== null &&
      values.compare_at_yer < values.price_yer
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["compare_at_yer"],
        message: "سعر المقارنة يجب أن يكون أكبر أو يساوي السعر",
      });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;
