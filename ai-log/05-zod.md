# שלב 5 — ולידציית Zod ו-Middleware גנרי

**תאריך:** 2026-12-09

## גרסת Zod

`npm ls zod` → **`zod@4.6.7`** (מותקנת מלפני כן; לא נדרשה התקנה חדשה).

**מה זה מחייב בקוד:**
- שגיאות נמצאות ב-`error.issues` (לא `error.errors`).
- `z.strictObject({...})` לדחיית שדות לא מוכרים.
- error map מועבר כארגומנט השני: `z.strictObject(shape, { error: fn })`.
- `z.defaultErrorMap` **אינו קיים** ב-4.6.7 — מפל לברירת מחדל מתבצע ע"י החזרת `undefined` מה-callback.
  (אומת בהרצה ישירה מול zod 4.6.7 לפני כתיבת הסכמות.)

## מה נכתב בכל סכמה

### `src/schemas/categories.schema.js`
- `createCategorySchema` — `name` חובה 2–50, `description` אופציונלי עד 200.
- `updateCategorySchema` — אותם שדות אופציונליים + `.refine()` שדורש לפחות שדה אחד.
  `{}` נדחה; ערך `undefined` גם כן (`.refine` מתבסס על `Object.keys(data).length`).

### `src/schemas/tickets.schema.js`
- `createTicketSchema` — `strictObject`: `title` min 3, `description` min 10, `categoryId` min 1,
  `priority` enum עם `.default('medium')`. **`status` לא מופיע בשדה**; שליחתו נדחית ב-400
  עם ההודעה `status is not allowed on ticket creation; the server sets it to "open"` דרך error map.
- `updateTicketSchema` — `strictObject`: כל השדות אופציונליים כולל `status`,
  enum `open/in_progress/resolved`; שדות לא מוכרים נדחים בהודעה `Unrecognized field(s): …`;
  `.refine()` שדורש לפחות שדה אחד.

**למה `status` אסור ביצירה וקביל בעדכון:** ביצירה הסטטוס הוא החלטת שרת (סדר חיים של פנייה
פותחת); ב-PUT מסכים לעדכון סטטוס לפי מחזור החיים. Zod נועל את הראשון ופותח את השני.

## Middleware — `src/middlewares/validate.js`

- `validate(schema)` מחזיר `(req, res, next)`.
- `safeParse(req.body)`; בהצלחה — `req.body = result.data` (נקה + ברירות מחדל) ו-`next()`.
- בכישלון — `next(new AppError('Validation failed', 400, details))`, כאשר
  `details = issues.map(i => ({ field: i.path.join('.'), message: i.message }))`.

## תיקון ב-`AppError` ו-`errorHandler`

ה-statutory שלב 5 סימן את `details` — אך `AppError` לא קיבל אותו ו-`errorHandler` לא שמר אותו.
הוספתי:
- `AppError(message, statusCode, details)` — שדה `details` אופציונלי.
- `errorHandler` — מוסיף `details` לתשובת ה-JSON **רק כאשר הוא קיים**.
- מבנה התשובה של 404/500 לא שונה.

## הועבר מהשירות ל-Zod

ב-`tickets.service.js` הוסרו:
- `PRIORITIES`, `STATUSES`, `assertValidPriority`, `assertValidStatus`.
- ברירת המחדל `data.priority ?? 'medium'` — Zod מחזיר כבר `medium` ב-`req.body`.
נשארו: `assertCategoryExists` (404, ולידציה עסקית) וקביעת `status: 'open'` ביצירה.

**הגבול:** Zod בודק **מבנה** (טיפוסים, אורכים, enum, שדות מיותרים, שדות חובה);
ה-Service בודק **עסקי** (קיום קטגוריה, חסימת מחיקה). זו חלוקה נקייה בין השכבות.

## דוגמת תשובת 400 עם details

```json
{
  "status": "error",
  "message": "Validation failed",
  "details": [
    {
      "field": "priority",
      "message": "Invalid option: expected one of \"low\"|\"medium\"|\"high\""
    }
  ]
}
```

בדחיית `status` ביצירה:
```json
{
  "status": "error",
  "message": "Validation failed",
  "details": [
    {
      "field": "",
      "message": "status is not allowed on ticket creation; the server sets it to \"open\""
    }
  ]
}
```
(ה-`field` ריק כי השגיאה היא ברמת האובייקט, לא של שדה בודד.)

## בדיקות — הרצה בפועל

**פקודה:** `npm run dev` → פורט 3000.

| # | בדיקה | תוצאה |
|---|---|---|
| 1 | `POST /categories` name של 1 תו | ✅ 400, `details[0].field = "name"` |
| 2 | `PUT /categories/:id` גוף ריק | ✅ 400, "At least one field must be provided for update" |
| 3 | `POST /tickets` title 2 תווים | ✅ 400, `details[0].field = "title"` |
| 4 | `POST /tickets` priority `urgent` | ✅ 400, `details[0].field = "priority"` |
| 5 | `POST /tickets` status `resolved` | ✅ 400, הודעה מפורשת שהשדה אסור ביצירה |
| 6 | `POST /tickets` ללא priority | ✅ 201, `priority: "medium"`, `status: "open"` |
| 7 | `POST /tickets` categoryId לא קיים | ✅ 404 מה-Service (לא מ-Zod) |
| 8 | `PUT /tickets/:id` גוף ריק | ✅ 400 |
| 9 | `PUT /tickets/:id` status לא חוקי | ✅ 400, `details[0].field = "status"` |
| 10 | `PUT /tickets/:id` status `resolved` | ✅ 200, העדכון נשמר |
| 11 | `POST /categories` קלט תקין | ✅ 201 |
| 12 | `PUT /tickets/:id` שדה לא מוכר `foo` | ✅ 400, "Unrecognized field(s): foo" |

**תקלה במהלך הבדיקה הראשונה:** בדיקות 1–5 נכשלו בהרצה הראשונה כי שרת ישן (PID 21540,
`npm start` מהשלב הקודם) המשיך להאזין על פורט 3000 והוחזרו תשובות מהקוד הישן.
התהליך הופסק, השרת הופעל מחדש, וכל הבדיקות עברו.

## מה לא נבדק

- **Swagger / openapi.json** — שלב 6.
- **קלט שאינו JSON תקין** (למשל `Content-Type: application/json` עם גוף פגום) — Express 5
  מחזיר שגיאה משלו; לא נבדק, וטיפול ייעודי לא נדרש בשלב זה.
- **בדיקות אוטומטיות** — אין framework בדיקות בפרויקט; הבדיקות בוצעו ידנית ב-curl.
