/**
 * Repository — השכבה היחידה שנוגעת במערך הפניות שבזיכרון.
 * אחסון וגישה לנתונים בלבד: אין ולידציה, אין לוגיקה עסקית ואין זריקת שגיאות.
 */

// השדות המותרים לכתיבה בעדכון. id ו-createdAt נוצרים בשרת ואינם ניתנים לשינוי.
const UPDATABLE_FIELDS = ['title', 'description', 'categoryId', 'priority', 'status'];

let nextId = 3;

const tickets = [
  {
    id: '1',
    title: 'פנייה 1',
    description: 'טקסט לדוגמה',
    categoryId: '1',
    priority: 'medium',
    status: 'open',
    createdAt: '2026-12-09T08:00:00.000Z',
  },
  {
    id: '2',
    title: 'פנייה 2',
    description: 'טקסט לדוגמה',
    categoryId: '2',
    priority: 'low',
    status: 'in_progress',
    createdAt: '2026-12-09T09:00:00.000Z',
  },
];

/** מחזיר את כל הפניות. */
export function findAll() {
  return tickets;
}

/** מחזיר פנייה לפי id, או null אם אינה קיימת. */
export function findById(id) {
  return tickets.find((ticket) => ticket.id === id) ?? null;
}

/**
 * יוצר פנייה חדשה. ה-id נוצר כאן בלבד.
 * @param {object} data שדות הפנייה ללא id
 */
export function create(data) {
  const ticket = {
    id: String(nextId++),
    ...data,
  };
  tickets.push(ticket);
  return ticket;
}

/**
 * מעדכן שדות מותרים בפנייה קיימת ומחזיר אותה.
 * @returns {object|null} null אם הפנייה אינה קיימת
 */
export function update(id, changes) {
  const ticket = findById(id);
  if (!ticket) {
    return null;
  }

  for (const field of UPDATABLE_FIELDS) {
    if (changes[field] !== undefined) {
      ticket[field] = changes[field];
    }
  }

  return ticket;
}

/**
 * מוחק פנייה לפי id.
 * @returns {boolean} true אם נמחקה, false אם לא נמצאה
 */
export function remove(id) {
  const index = tickets.findIndex((ticket) => ticket.id === id);
  if (index === -1) {
    return false;
  }
  tickets.splice(index, 1);
  return true;
}

/** מחזיר את מספר הפניות המשויכות לקטגוריה. */
export function countByCategoryId(categoryId) {
  return tickets.filter((ticket) => ticket.categoryId === categoryId).length;
}
