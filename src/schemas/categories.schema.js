import { z } from 'zod';

/**
 * סכמות ולידציה לקטגוריות — מבנה בלבד (טיפוסים, אורכים, חובה).
 * ולידציה עסקית (קיום קטגוריה, חסימת מחיקה) נשארת ב-service.
 */

const categoryError = (issue) => {
  if (issue.code === 'unrecognized_keys') {
    return { message: `Unrecognized field(s): ${issue.keys.join(', ')}` };
  }
  return undefined; // מפל לברירת המחדל של Zod
};

export const createCategorySchema = z.strictObject(
  {
    name: z.string().min(2).max(50),
    description: z.string().max(200).optional(),
  },
  { error: categoryError },
);

export const updateCategorySchema = z
  .strictObject(
    {
      name: z.string().min(2).max(50).optional(),
      description: z.string().max(200).optional(),
    },
    { error: categoryError },
  )
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

/** @typedef {z.infer<typeof createCategorySchema>} CreateCategoryInput */
/** @typedef {z.infer<typeof updateCategorySchema>} UpdateCategoryInput */
