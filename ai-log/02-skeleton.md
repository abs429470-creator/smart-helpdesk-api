# שלב 2 — שלד הפרויקט, AppError ו-errorHandler

**תאריך:** 2026-12-08

## מה בוצע בפועל

1. **`src/errors/AppError.js`** — מחלקה `AppError extends Error` עם `constructor(message, statusCode)`,
   שומרת `name = 'AppError'` ו-`statusCode`. ללא שדות נוספים, ללא תלות בשכבות אחרות.
2. **`src/middlewares/errorHandler.js`** — Global Error Middleware עם חתימה `(err, req, res, next)`:
   - אם `res.headersSent` — `next(err)` בלי לנסות לשלוח תשובה שנייה.
   - `err instanceof AppError` — מחזיר `err.statusCode` + `err.message` במבנה
     `{ status: 'error', message }`.
   - שגיאה אחרת — `500` עם `"Internal Server Error"`, בלי stack ובלי פרטים פנימיים;
     ה-stack מודפס ל-console רק במקרה זה.
3. **`src/app.js`** — יוצר Express ומפיק `export default app`.
   - `express.json()` לפני ה-routes.
   - 404 כללי (middleware ללא נתיב) מחזיר `404` במבנה השגיאה האחיד.
   - `errorHandler` נרשם אחרון.
   - אין routes של categories/tickets, אין `listen`, אין קריאות ל-service/repository.
4. **`src/server.js`** — `import 'dotenv/config'` לפני קריאת `process.env`,
   `PORT = process.env.PORT || 3000`, מייבא את `app` ומאזין.
   מדפיס `Server is running on http://localhost:${PORT}`. אין middlewares/routes/טיפול שגיאות.

## תוצאות שלוש הבדיקות

### בדיקה 1 — `npm start`
```
> smart-helpdesk-api@1.0.0 start
> node src/server.js

Server is running on http://localhost:3000
```
✅ השרת עלה ללא שגיאה והדפיס את הכתובת.

### בדיקה 2 — `GET /nope`
```
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"status":"error","message":"Route not found"}
```
✅ 404 במבנה השגיאה האחיד (JSON, לא HTML של Express).

### בדיקה 3 — זריקה זמנית של AppError
נכתב זמנית קובץ `verify-tmp.js` (לא באפליקציה) שהריץ `app` זהה-בהתנהגות עם ראוט שמזורק
`new AppError('Category not found', 404)`, וכן ראוט שמזורק `new Error(...)`:
```
=== GET /boom-app (AppError 404) ===
HTTP/1.1 404 Not Found
{"status":"error","message":"Category not found"}

=== GET /boom-500 (generic Error) ===
HTTP/1.1 500 Internal Server Error
{"status":"error","message":"Internal Server Error"}
```
✅ ה-errorHandler נקרא, מחזיר את סטטוס והודעת ה-AppError כפי שנזרקו, ומחזיר 500 לשגיאה כללית
(הפירוט הודפס רק ל-console). קובץ הביקורת נמחק לאחר הבדיקה; הפורט שוחרר.

## תיקונים לאחר הבדיקות

1. **`src/middlewares/errorHandler.js`** — נוספה הערה מעל ענף ה-AppError:
   "details יופיע רק בשגיאות ולידציה — שלב 5". אין שינוי התנהגות; השדה והענף יוספו בשלב 5.
2. **`src/app.js`** — נוספה הערה מעל רישום ה-404: "כל router חדש נרשם לפני השורה הזו".
   אין routes חדשים; ההערה מתעדת את סדר ה-middlewares הנדרש בשלבים 3–4.
3. **`src/server.js`** — הוצע להחליף `import 'dotenv/config'` ב-`dotenv.config()` מפורש.
   לאחר בחינת היתרונות והחסרונות **השינוי בוטל** והקובץ נשאר ללא שינוי (`import 'dotenv/config'`).

CLAUDE.md לא שונה.

## מה לא בוצע (במכוון)

- אין ענף Zod ב-errorHandler — יוסף בשלב 5 יחד עם `validate.js`.
- אין schemas, repositories, services, controllers, routes, openapi.json, swagger.

## סתירות ב-CLAUDE.md

לא נמצאה סתירה בין CLAUDE.md לבין דרישות שלב 2. CLAUDE.md לא שונה.

## מה נשאר לאימות

הגרסה האמיתית של `app.js` אינה מכילה routes, ולכן 404 הוא התשובה היחידה שהיא מחזירה.
התנהגות הטיפול בשגיאות תיבדק שוב בזמן אמת בשלבים 3–4 עם routes אמיתיים, ובשלב 5 עם שגיאות Zod.
