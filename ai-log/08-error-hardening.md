# שלב 8 — חיזוק טיפול השגיאות

**תאריך:** 2026-12-09
**היקף:** סבב בדיקה על הפרויקט המלא ("תבדוק את הקוד") וממצאים נוספים שנמצאו.

---

## ממצאים ותיקונם

| # | ממצא | קוד | תיקון |
|---|---|---|---|
| 1 | גוף JSON פגום מ-`express.json()` נפל ל-`500` במקום `400` | `errorHandler.js` | זיהוי `err.type === 'entity.parse.failed'` → `400 Malformed JSON body` |
| 2 | בקשה ללא גוף/Content-Type החזירה הודעת Zod טכנית `"expected object, received undefined"` | `validate.js` | `req.body ?? {}` — Zod מחזיר שגיאה לכל שדה נדרש, ובגוף ריק ב-PUT מחזיר את הודעת `.refine` הידידותית |
| 3 | `ZodError` שייזרק ישירות (`parse` במקום `safeParse`) היה נופל ל-500 | `errorHandler.js` | `err instanceof ZodError` → `400` עם `details`; `toDetail` מיוצא מ-`validate.js` ומשותף לשני הקבצים (בלי כפילות) |
| 4 | גוף בקשה גדול מדי — הקוד טיפל ב-`413` והתיעוד ב-`openapi.json` הוזכר, אך זו בדיקה/rעיון שאינו רלוונטי לשרת זה | `errorHandler.js` | הוסר טיפול ה-`entity.too.large` וה-`413` |
| 5 | `next(...)` בלי `return` — הקוד ממשיך לרוץ | `validate.js` | הועבר `return` לפני `next(...)` |

### שינוי ב-`openapi.json`

תגובת `400` בכל ארבעת נתיבי ה-POST/PUT עודכנה לתיאור הכולל גם JSON פגום:
`"קלט לא תקין — שגיאת ולידציה או JSON פגום (Malformed JSON body)"`.

---

## קבצים ששונו

- `src/middlewares/errorHandler.js` — זיהוי `ZodError`, `entity.parse.failed`; ייבוא `toDetail` המשותף.
- `src/middlewares/validate.js` — `req.body ?? {}`; ייצוא `toDetail`.
- `src/docs/openapi.json` — תיאור תגובת `400`.

---

## אימות בהרצה (`PORT=4392`, `node src/server.js`)

| בקשה | תוצאה |
|---|---|
| POST /categories — תקין | 201 |
| POST /tickets — תקין | 201, `priority: medium`, `status: open` |
| POST /tickets — JSON פגום `{bad` | 400 `Malformed JSON body` |
| PUT /tickets/1 — `status: resolved` | 200 |
| POST /categories — שדה מיותר `foo` | 400, `field: "foo"` |
| PUT /categories/1 — ללא גוף | 400, הודעת `.refine` |
| נתיב לא קיים | 404 `Route not found` |
| `openapi.json` — פענוח JSON | תקין |

---

## מה נשאר לאימות

- שום דבר שלא טופל.
