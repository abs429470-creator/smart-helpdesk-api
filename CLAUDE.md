# CLAUDE.md — smart-helpdesk-api

## 1. תיאור הפרויקט ומבנה השכבות

שרת Node.js + Express לניהול קטגוריות ופניות תמיכה, בזיכרון, עם ארכיטקטורת שכבות,
ולידציית Zod, ניהול שגיאות מרכזי ו-Swagger.

זרימת השכבות:

```
routes ← controllers ← services ← repositories
```

לכל שכבה אחריות אחת בלבד. שני הישויות מנוהלות בזיכרון: המערכים ההתחלתיים מוגדרים
בתוך שכבת ה-repositories בלבד. אין מסד נתונים.

## 2. איסורים מוחלטים

- אין `try/catch` בקונטרולרים. כל שגיאה נזרקת כ-`AppError` או כשל Zod, ונתפסת
  ב-`errorHandler.js` בלבד.
- אין לוגיקה עסקית בקונטרולרים (בדיקת קיום קטגוריה, בדיקת פניות משויכות וכו').
- אין ולידציית מבנה בשכבת ה-Service — היא נעשית ב-Zod בלבד.
- ולידציה עסקית נעשית ב-Service בלבד, בזריקת `AppError`:
  1. ביצירת פנייה או בעדכון `categoryId` — `tickets.service` בודק מול
     `categories.repository` שהקטגוריה קיימת.
  2. מחיקת קטגוריה שיש לה פניות משויכות — נחסמת ב-`categories.service`.
- אין גישה ישירה למערכי הנתונים מחוץ ל-repositories.

## 3. שמות קבצים מדויקים

השמות הבאים קבועים ולאורך כל הפרויקט יהיו זהים:

```
src/app.js
src/server.js
src/errors/AppError.js
src/middlewares/errorHandler.js
src/middlewares/validate.js
src/schemas/categories.schema.js
src/schemas/tickets.schema.js
src/repositories/categories.repository.js
src/repositories/tickets.repository.js
src/services/categories.service.js
src/services/tickets.service.js
src/controllers/categories.controller.js
src/controllers/tickets.controller.js
src/routes/categories.routes.js
src/routes/tickets.routes.js
src/docs/openapi.json
```

הפרדה מלאה בין `app.js` ל-`server.js`: `app.js` מגדיר את האפליקציה, `server.js` מאזין ל-PORT.

## 4. ישויות ושדות מדויקים

- **category**: `id`, `name`, `description`
- **ticket**: `id`, `title`, `description`, `categoryId`, `priority` (`low` | `medium` | `high`),
  `status` (`open` | `in_progress` | `resolved`), `createdAt`

- `id` ו-`createdAt` נוצרים בשרת; אסור לקבל אותם מהלקוח.
- `status` נוצר תמיד כ-`open` בשרת ביצירת פנייה.
- שדות שלא הוגדרו כאן — אסור להוסיף בלי אישור מפורש.

חוקי השדות ב-Zod (שלב 5, מחייבים):

- `name` — חובה, 2 עד 50 תווים.
- `description` בקטגוריה — אופציונלי, עד 200 תווים.
- `title` — לפחות 3 תווים.
- `description` בפנייה — לפחות 10 תווים.
- `categoryId` — מחרוזת לא ריקה.
- `priority` — enum עם ברירת מחדל `medium`.
- ב-PUT כל השדות אופציונליים כולל `status`, ונשלח לפחות שדה אחד.

## 5. קודי סטטוס ומבנה תשובת שגיאה אחיד

כל קוד סטטוס נבחר לפי תקן HTTP (RFC 9110), לפי המשמעות הבסיסית של הקוד:

- שגיאת תחביר/מבנה בגוף הבקשה (הפרת סכמת Zod) → `400`.
- משאב שמצוין בנתיב (`:id`) אינו קיים → `404` (כולל 404 כללי לניתוב לא קיים).
- הגוף תקין תחבירית אך ערך בו מפנה למשאב שאינו קיים (`categoryId`) →
  `422 Unprocessable Content`.
- פעולה שסותרת את מצב המשאב (מחיקת קטגוריה שיש לה פניות) → `409 Conflict`.

כלל: אין לקבוע קוד סטטוס לפי נוחות, אלא לפי התקן והמשמעות של השגיאה.
בעת הוספת שגיאה חדשה — לאתר את הקוד המתאים בתקן ולתעד אותו ב-`openapi.json`.

כל תשובת שגיאה במבנה:

```json
{ "status": 400, "message": "...", "details": [...] }
```

`status` הוא המספר של קוד הסטטוס HTTP (תואם לשדה `statusCode` של `AppError`).
`details` מופיע רק בשגיאות ולידציה, ומבנה כל איבר: `{ "field": "...", "message": "..." }`;
`field` הוא נתיב השדה (`"name"`, `"priority"`), או `"body"` כאשר השגיאה היא ברמת
הגוף כולו.

## 6. חוק סנכרון Swagger (מחייב)

כל שינוי ב-schema או ב-route מחייב עדכון מיידי של `src/docs/openapi.json` באותו שלב,
בלי שתשלח בקשה נפרדת. `openapi.json` יכלול לכל route את השדות, ערכי ה-enum ותשובות השגיאה — כל קוד
סטטוס שהקוד מחזיר בפועל, בהתאם לכלל בסעיף 5.

כלל הסנכרון: כל שינוי ב-`src/routes/` או ב-`src/schemas/` מחייב עדכון מיידי של
`src/docs/openapi.json` באותו שינוי — נתיב חדש, שדה חדש, שינוי enum, שינוי `required`
או קוד סטטוס חדש. אין לסיים שינוי בקוד בלי לעדכן את הקובץ.

| שינוי בקוד | עדכון חובה ב-`openapi.json` |
|---|---|
| נתיב/מתודה חדשים ב-`routes` | איבר ב-`paths` עם `tags`, `summary`, `operationId` ותשובות |
| שדה חדש/שדה שהוסר בסכמת Zod | `properties` של הרכיב המתאים |
| שינוי `min`/`max`/`minLength`/`maxLength` | האילוץ התואם ב-JSON Schema |
| שינוי ערכי `enum` | מערך `enum` |
| שינוי שדות חובה (`.optional`) | רשימת `required` |
| `strictObject` / דחיית שדות | `additionalProperties: false` |
| קוד סטטוס חדש שה-Service/Controllers מחזירים | תגובה מתאימה ב-`responses` |

## 7. כלל עבודה

שלב אחד בכל פעם, בלי לכתוב קוד של שלבים עתידיים. בסוף כל שלב — רשימת הקבצים
שנוצרו או שונו, ומשפט אחד על מה נשאר לאימות.

### שאלות ביקורת בסיום הפרויקט

1. האם קיים חוסר התאמה בין חוקי ה-Zod בקוד לבין `openapi.json`?
2. האם נשארה לוגיקה עסקית בקונטרולרים או ולידציית מבנה ב-Services?

### תנאי הגשה

`node_modules` ו-`.env` ב-`.gitignore`, ותיעוד השלבים בתיקיית `ai-log/`.
