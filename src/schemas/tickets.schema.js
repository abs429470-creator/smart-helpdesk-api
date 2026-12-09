import { z } from 'zod';

/**
 * סכמות ולידציה לפניות — מבנה בלבד.
 * קיום קטגוריה וקביעת status='open' ביצירה נשארים ב-service.
 */

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['open', 'in_progress', 'resolved'];

/**
 * status אינו מתקבל ביצירה — ה-Service קובע אותו תמיד ל-'open'.
 * שליחת status ב-POST נדחית ב-400 עם ההודעה למטה.
 */
const createTicketError = (issue) => {
  if (issue.code === 'unrecognized_keys' && issue.keys.includes('status')) {
    return {
      message:
        'status is not allowed on ticket creation; the server sets it to "open"',
    };
  }
  return undefined; // מפל לברירת המחדל של Zod
};

const updateTicketError = (issue) => {
  if (issue.code === 'unrecognized_keys') {
    return { message: `Unrecognized field(s): ${issue.keys.join(', ')}` };
  }
  return undefined;
};

export const createTicketSchema = z.strictObject(
  {
    title: z.string().min(3),
    description: z.string().min(10),
    categoryId: z.string().min(1),
    priority: z.enum(PRIORITIES).default('medium'),
  },
  { error: createTicketError },
);

export const updateTicketSchema = z
  .strictObject(
    {
      title: z.string().min(3).optional(),
      description: z.string().min(10).optional(),
      categoryId: z.string().min(1).optional(),
      priority: z.enum(PRIORITIES).optional(),
      status: z.enum(STATUSES).optional(),
    },
    { error: updateTicketError },
  )
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

/** @typedef {z.infer<typeof createTicketSchema>} CreateTicketInput */
/** @typedef {z.infer<typeof updateTicketSchema>} UpdateTicketInput */
