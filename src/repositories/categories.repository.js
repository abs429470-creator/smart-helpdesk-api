/**
 * Repository — השכבה היחידה שנוגעת במערך הקטגוריות שבזיכרון.
 * אין ולידציה עסקית, אין זריקת שגיאות ואין לוגיקה עסקית כאן.
 */

// השדות היחידים המותרים לכתיבה בעדכון. id נוצר בשרת ואינו ניתן לשינוי.
const UPDATABLE_FIELDS = ['name', 'description'];

let nextId = 3;

const categories = [
  {
    id: '1',
    name: 'קטגוריה 1',
    description: 'טקסט לדוגמה',
  },
  {
    id: '2',
    name: 'קטגוריה 2',
    description: 'טקסט לדוגמה',
  },
];

/** מחזיר את כל הקטגוריות. */
export function findAll() {
  return categories;
}

/** מחזיר קטגוריה לפי id, או null אם אינה קיימת. */
export function findById(id) {
  return categories.find((category) => category.id === id) ?? null;
}

/**
 * יוצר קטגוריה חדשה. ה-id נוצר כאן בלבד — לא מתקבל מהלקוח.
 * @param {{ name: string, description?: string }} data
 */
export function create({ name, description }) {
  const category = {
    id: String(nextId++),
    name,
    description,
  };
  categories.push(category);
  return category;
}

/**
 * מעדכן שדות מותרים בקטגוריה קיימת ומחזיר אותה.
 * שדות שאינם ב-UPDATABLE_FIELDS (כמו id) מתעלמים; ערכי undefined אינם נכתבים.
 * @param {string} id
 * @param {{ name?: string, description?: string }} changes
 * @returns {object|null} null אם הקטגוריה אינה קיימת
 */
export function update(id, changes) {
  const category = findById(id);
  if (!category) {
    return null;
  }

  for (const field of UPDATABLE_FIELDS) {
    if (changes[field] !== undefined) {
      category[field] = changes[field];
    }
  }

  return category;
}

/**
 * מוחק קטגוריה לפי id.
 * @returns {boolean} true אם נמחקה, false אם לא נמצאה
 */
export function remove(id) {
  const index = categories.findIndex((category) => category.id === id);
  if (index === -1) {
    return false;
  }
  categories.splice(index, 1);
  return true;
}
