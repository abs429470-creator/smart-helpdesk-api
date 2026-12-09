# שלב 6 — openapi.json ו-Swagger UI

**תאריך:** 2026-12-09

## התקנה

`npm install swagger-ui-express` → **swagger-ui-express@5.0.1**.
לא הותקנו גנרטורים. `src/docs/openapi.json` נכתב ידנית.

## איך נגזרו הרכיבים מקבצי ה-schemas

| רכיב ב-JSON | מקור | שדות |
|---|---|---|
| `Category` | `categories.repository` (צורת השדה) | `id`, `name` (2–50), `description` (≤200) |
| `CategoryInput` | `createCategorySchema` | `name` חובה 2–50, `description` אופציונלי ≤200, `additionalProperties: false` (`strictObject`) |
| `CategoryUpdate` | `updateCategorySchema` | אותם שדות, כולם אופציונליים, `additionalProperties: false` |
| `Ticket` | `tickets.repository` | כל השבעה: `id`, `title`, `description`, `categoryId`, `priority` enum, `status` enum, `createdAt` format date-time |
| `TicketInput` | `createTicketSchema` | `title` min 3, `description` min 10, `categoryId` min 1, `priority` enum + default `medium`; `additionalProperties: false` |
| `TicketUpdate` | `updateTicketSchema` | הגדרה מלאה, כולם אופציונליים, `additionalProperties: false` |
| `Error` | `errorHandler.js` | `status` (integer), `message`, `details?` — `details` בנוי `{ field, message }` |

### מדוע `status` אינו מופיע ב-TicketInput

ה-Service קובע `status: 'open'` ביצירה. שליחת `status` ב-POST נדחית ב-400 על ידי
ה-`strictObject` (שדה לא מוכר). ב-Swagger **השדה לא מוצג כלל** בטופס — כדי לא להציע
ללקוח שדה אסור. ה-`additionalProperties: false` מסמן שהסכמה קפדנית. ההסבר שדרישת השלב
ביקשה ברמת השדה לא ניתן להציג (השדה לא קיים), אך ההתנהגות עומדת בדרישה: "השרת קובע".

## מדוע `servers` יחסי

`servers: [{ url: "/" }]` — כך "Try it out" פונה לאותו origin שממנו נטען ה-Swagger,
בלי תלות ב-PORT. אומת בהרצה על `PORT=4000` — המפרט נטען, וה-URL מפנה לשרת הנוכחי.

## הנתיבים שנרשמו

מתוך `src/routes/categories.routes.js` ו-`src/routes/tickets.routes.js` (5 + 5):

| נתיב | מתודות |
|---|---|
| `/categories` | GET, POST |
| `/categories/{id}` | GET, PUT, DELETE |
| `/tickets` | GET, POST |
| `/tickets/{id}` | GET, PUT, DELETE |

`409` נרשם רק ב-`DELETE /categories/{id}` — כי רק שם ה-Service מחזיר אותו בפועל.

## מבנה תשובת השגיאה — Swagger מול הקוד

**זהים:** `errorHandler` מחזיר `{ status: <number>, message, details? }`.
ה-schema `Error` ב-JSON מגדיר בדיוק את המבנה הזה, כולל `status` כ-`integer`.
`details` מופיע רק בשגיאות ולידציה — מתאים ל-`validate.js`.

## שינויים מוקדמים שנדרשו בשלב זה (באישור)

במהלך הכנת שלב 6 התגלו שתי אי-התאמות, ותוקנו לפני כתיבת ה-JSON:

1. **`status` בשגיאה** — היה `"error"` (מחרוזת), שונה ל-**מספר** (קוד HTTP), ב-
   `errorHandler.js` וב-404 הכללי ב-`app.js`, ועדכון `CLAUDE.md`.
2. **קטגוריות לא דחו שדות מיותרים** — `z.object` (סטריפ) → `z.strictObject`,
   כדי שיתנהג כמו פניות.

```json
{ "status": 400, "message": "Validation failed", "details": [{ "field": "name", "message": "..." }] }
```

## כלל הסנכרון

> כל שינוי ב-`src/routes/` או ב-`src/schemas/` מחייב עדכון מיידי של
> `src/docs/openapi.json` באותו שינוי — נתיב חדש, שדה חדש, שינוי enum, שינוי `required`
> או קוד סטטוס חדש. אין לסיים שינוי בקוד בלי לעדכן את הקובץ.

**כיצד נאכף:** החוק רשום ב-`CLAUDE.md` סעיף 6 עם טבלת מיפוי:

| שינוי בקוד | עדכון חובה ב-`openapi.json` |
|---|---|
| נתיב/מתודה חדשים | איבר ב-`paths` עם tags/summary/operationId/תשובות |
| שדה חדש או שהוסר בסכמת Zod | `properties` של הרכיב |
| שינוי min/max/minLength/maxLength | האילוץ ב-JSON Schema |
| שינוי enum | מערך `enum` |
| שינוי .optional | רשימת `required` |
| strictObject | `additionalProperties: false` |
| קוד סטטוס חדש | תגובה ב-`responses` |

## בדיקות — הרצה בפועל

**פקודה:** `npm run dev` → פורט 3000 (ובנפרד `PORT=4000 node src/server.js`).

| # | בדיקה | תוצאה |
|---|---|---|
| 1 | `GET /api-docs/` | ✅ 200 |
| 2 | המפרט נטען (title "Smart Helpdesk API") | ✅ |
| 3 | 4 נתיבים, 10 פעולות, 7 סכמות | ✅ |
| 4 | POST /tickets ללא priority | ✅ 201, `medium` |
| 5 | POST /tickets priority `urgent` | ✅ 400 |
| 6 | POST /tickets עם status | ✅ 400 |
| 7 | GET /tickets/999 | ✅ 404 |
| 8 | DELETE /categories/1 (יש פניות) | ✅ 409 |
| 9 | POST /categories תקין | ✅ 201 |
| 10 | `PORT=4000` — `/api-docs/` 200, servers `/`, API תקין | ✅ |

## מה לא נבדק

- **תרגיל הסנכרון וביקורת הקוד** — שלב 7.
- **לחיצה פיזית ב"Try it out" בדפדפן** — אומתו אותו נתיב ודפוס הקריאה דרך curl
  ישירות על השרת; מנגנון השליחה של Swagger עובד מול אותו origin בגלל `servers` יחסי.
