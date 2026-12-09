# שלב 4 — שכבות tickets וחיבור categories

**תאריך:** 2026-12-09

## מה נבנה בכל קובץ ואחריות כל שכבה

### קבצים חדשים

1. **`src/repositories/tickets.repository.js`**
   - אחסון בזיכרון: מערך `tickets` עם שתי פניות התחלתיות (id `1` ו-`2`), משויכות לקטגוריות
     `1` ו-`2` בהתאמה — כך אפשר לבדוק את חסימת המחיקה.
   - שדות: `id`, `title`, `description`, `categoryId`, `priority`, `status`, `createdAt`
     (ISO 8601). `id` נוצר ממספר רץ; `createdAt` ושאר השדות נקבעים במקום שהופכים אותם.
   - פונקציות: `findAll`, `findById` (אובייקט או `null`), `create`, `update` (אובייקט או `null`),
     `remove` (`true`/`false`), `countByCategoryId` (מספר).
   - `update` כותב רק שדות שב-`UPDATABLE_FIELDS` ומדלג על `undefined` — `id` ו-`createdAt` אינם ניתנים לשינוי.
   - אין ולידציה, אין לוגיקה עסקית ואין זריקת שגיאות.

2. **`src/services/tickets.service.js`**
   - קורא ל-`tickets.repository` ול-`categories.repository` בלבד. ללא `try/catch`.
   - `create` — בודק קיום קטגוריה; מתעלם מ-`status` שנשלח; קובע `status: 'open'`,
     `priority` ברירת מחדל `medium`, ו-`createdAt` בזמן היצירה.
   - `update` — 404 אם הפנייה לא קיימת; אם הועבר `categoryId` בודק קיום; אוכף ערכי
     `priority` ו-`status`; גוף ריק מחזיר את הפנייה ללא שינוי.
   - `getById` / `remove` — 404 אם הפנייה לא קיימת.
   - פונקציות עזר פרטיות: `assertCategoryExists`, `assertValidPriority`, `assertValidStatus`.

3. **`src/controllers/tickets.controller.js`** — חמישה handlers אסינכרוניים,
   ללא `try/catch` וללא בדיקות: 200, 200, 201, 200, 204.

4. **`src/routes/tickets.routes.js`** — `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`.

### קבצים ששונו

5. **`src/services/categories.service.js`**
   - נוסף ייבוא `tickets.repository`.
   - הערת ה-TODO הוחלפה בבדיקה אמיתית: `countByCategoryId(id) > 0` → `AppError(409)`.
   - הקטגוריה אינה נמחקת במקרה של התנגשות.

6. **`src/app.js`** — נוספו ייבוא ו-`app.use('/tickets', ticketsRoutes)` ליד ה-categories,
   לפני ה-404 הכללי. שאר הקובץ לא שונה.

## היכן מתבצעת הבדיקה העסקית, ולמה בשכבת ה-Service

- **קיום קטגוריה** — ב-`tickets.service` (`create` ו-`update` כשמועבר `categoryId`),
  מול `categories.repository.findById`.
- **חסימת מחיקת קטגוריה עם פניות** — ב-`categories.service.remove`, מול
  `tickets.repository.countByCategoryId`.

**הנימוק:** אלה החלטות התלויות במצב המצטבר של הנתונים (קיים/לא קיים; יש פניות/אין),
ולא פעולות אחסון. ה-repository יודע רק לקרוא ולכתוב; הוא לא יודע ש"קטגוריה בשימוש
אסור למחוק". אילו היה זורק, הוא היה יודע ערך HTTP — ידיעה של שכבת ה-HTTP. ה-service הוא
המקום שבו נתונים הופכים לחוק עסקי, והוא היחיד שמייצר `AppError`.

## החלטות ונימוקים

1. **404 ולא 400 על `categoryId` לא קיים** — הוראות השלב והגמרא המסונכרנת עם CLAUDE.md
   קובעות 404. ההיגיון: הקטגוריה שאליה מפנה הבקשה אינה קיימת במערכת — זו שגיאת משאב
   חסר. (הערה: בתעשייה יש הנוהגים להחזיר 400/422, כי ה-URI עצמו קיים; ההחלטה כאן נשענת
   על הדרישה המפורשת. ייתכן שינוי בעתיד רק באישור.)
2. **409 על מחיקה חסומה** — הסטטוס המקובל ל"הבקשה מתנגשת עם מצב קיים". 400 אינו מתאים
   (הבקשה תקינה), ו-404 אינו מתאים (הקטגוריה קיימת).
3. **`status` ו-`priority` נאכפים ב-Service בשלב זה** — Zod עדיין אינו קיים (שלב 5).
   אכיפת ה-enum היא החלטה עסקית (בחירת תחום ערכים), ולכן שייכת ל-service גם לאחר
   הוספת Zod — ה-Zod יאכוף אותה גם בקצה, בלי לפטור את ה-service. `status` ביצירה
   מגיע מהשרת בלבד: הערך שנשלח בגוף נזרק.

## מה לא נבדק (ומדוע)

- **ולידציית Zod (אורכים, שדות חובה, גוף לא-JSON, שדות חסרים)** — שלב 5.
- **Swagger / `openapi.json`** — שלב 6.
- **קלט מבני לא תקין** (גוף לא-JSON, שדות חסרים) — שלב 5; כרגע מגיע ישירות ל-service.

## הבדיקות — הרצה בפועל

**פקודת השרת:**
```
npm run dev   →   nodemon src/server.js
```

| # | בדיקה | תוצאה |
|---|---|---|
| 1 | `POST /tickets` עם `categoryId: "999"` | ✅ 404, `"Category with id '999' not found"` |
| 2 | `POST /tickets` עם `status: "resolved"` | ✅ 201, הפנייה נוצרה עם `status: "open"` |
| 3a | `POST /tickets` ללא `priority` | ✅ 201, `priority: "medium"` |
| 3b | `POST /tickets` עם `priority: "urgent"` | ✅ 400, `"Invalid priority 'urgent'. Allowed values: low, medium, high"` |
| 4a | `PUT /tickets/:id` עם `categoryId: "999"` | ✅ 404 |
| 4b | `PUT /tickets/:id` עם `status: "bogus"` | ✅ 400, `"Invalid status 'bogus'. Allowed values: open, in_progress, resolved"` |
| 5 | `PUT /tickets/:id` עם גוף `{}` | ✅ 200, הפנייה חזרה ללא שינוי |
| 6 | `DELETE /categories/1` (יש פניות) | ✅ 409; `GET /categories/1` עדיין מחזיר 200 |
| 7 | `DELETE /categories/3` (ללא פניות) | ✅ 204, ואחריו `GET` → 404 |
| + | `DELETE /tickets/1` ואחריו `GET` | ✅ 204 ואז 404 |

**כל בדיקות שלב 4 עברו.** בדיקות Zod ו-Swagger לא נבדקו — טרם מומשו (שלבים 5–6).

הערה: בפלט ה-curl בטרמינל שם הקטגוריה בעברית הוצג כ-`?????` — בעיית קידוד תצוגה של
הטרמינל בלבד; תשובות השרת עצמן בקידוד תקין.
