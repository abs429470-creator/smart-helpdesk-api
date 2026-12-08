# שלב 1 — אתחול הפרויקט ו-CLAUDE.md

**תאריך:** 2026-12-08

## מה בוצע בפועל

1. **אתחול NPM** — `npm init -y`.
2. **package.json** — הוגדר `"type": "module"`, `"main": "src/server.js"`, וסקריפטים:
   `"start": "node src/server.js"`, `"dev": "nodemon src/server.js"`.
3. **התקנת תלויות** — `express`, `dotenv`, `zod` (dependencies);
   `nodemon@3.1.11` (devDependencies — גרסה זו נבחרה משום שגרסאות חדשות יותר
   גוררות פגיעות `minimatch` ברמת moderate. `npm audit` מחזיר 0 פגיעויות).
4. **קבצי סביבה** — `.env` ו-`.env.example` עם `PORT=3000`.
5. **.gitignore** — הקובץ הקיים (תבנית GitHub) כבר כולל `node_modules/`, `.env`
   ו-`.env.example` (כחריגה). הוספה סעיף "OS temporary / metadata files"
   (`Thumbs.db`, `Desktop.ini`, `.DS_Store`, `*~`, `*.swp`, `*.swo`).
6. **תיקיות ריקות** — `src/errors`, `src/middlewares`, `src/schemas`, `src/repositories`,
   `src/services`, `src/controllers`, `src/routes`, `src/docs`, `ai-log` — כל אחת עם `.gitkeep` בלבד.
7. **CLAUDE.md** — נכתב במקורו, בעברית, לפי הדרישות: שכבות, איסורים, שמות קבצים
   מדויקים, ישויות ושדות, חוקי Zod, קודי סטטוס, מבנה שגיאה אחיד, חוק סנכרון Swagger
   וכלל העבודה שלב-אחרי-שלב.

## מה לא בוצע (במכוון)

אין קוד תחת `src/` — לפי המפרט של שלב 1, שלד `app.js`/`server.js` נכתב בשלב 2.

## מה נשאר לאימות

להרצה בפועל של `npm start`/`npm run dev` יש צורך בקובצי `src/app.js` ו-`src/server.js`
שעדיין לא נוצרו — ייווצרו בשלב 2.
