import { z } from 'zod';

/**
 * סכמות ולידציה לקטגוריות — מבנה בלבד (טיפוסים, אורכים, חובה).
 * ולידציה עסקית (קיום קטגוריה, חסימת מחיקה) נשארת ב-service.
 */

export const createCategorySchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().max(200).optional(),
});

export const updateCategorySchema = z
  .object({
    name: z.string().min(2).max(50).optional(),
    description: z.string().max(200).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

/** @typedef {z.infer<typeof createCategorySchema>} CreateCategoryInput */
/** @typedef {z.infer<typeof updateCategorySchema>} UpdateCategoryInput */
