# منحة AI · Minha AI

**مساعد ذكاء اصطناعي عربي-أول (RAG) للمنح والبعثات والبرامج الجامعية** — يجيب بالعربية الفصحى أو اللهجة المصرية أو الإنجليزية، **من قاعدة معرفة موثّقة فقط**، مع استشهادات قابلة للنقر [1][2] وتاريخ «آخر تحقق» لكل مصدر. عند غياب المعلومة يقول صراحة: *«لم أجد في قاعدة المعرفة»* — ولا يخترع موعدًا أو شرطًا أبدًا.

> ⚠️ **بيانات البذرة توضيحية**: الـ ٣٢ فرصة في `data/seed/scholarships.json` أسماء حقيقية، لكن كل موعد ومبلغ موسوم `"placeholder": true` — **أعد التحقق من كل فرصة على رابطها الرسمي قبل الإطلاق أو التقديم لأي لجنة منح.**

## المعمارية

```mermaid
flowchart LR
    U[الطالب / مكتب المنح] --> W[Web — Next.js 14<br/>RTL عربي افتراضيًا + EN · Lenis · Framer Motion · GSAP]
    W -->|SSE /api/chat/stream| A[API — FastAPI]
    A --> N[تطبيع عربي + إعادة صياغة اللهجة→فصحى]
    N --> R[استرجاع هجين: BM25 + متجهات n-gram<br/>+ إعادة ترتيب + فلاتر دولة/درجة/تخصص]
    R --> Q[(Qdrant — اختياري بالإنتاج)]
    R --> L{ANTHROPIC_API_KEY؟}
    L -->|نعم| C[Claude — env ANTHROPIC_MODEL<br/>وثائق غير موثوقة، استشهادات إلزامية]
    L -->|لا| G[مولّد محلي موثّق<br/>يعمل دون أي مفتاح]
    C --> W
    G --> W
    A --> P[(Postgres إنتاج / SQLite محليًا<br/>مستخدمون · محفوظات · سجل أسئلة)]
    I[Ingest: JSON/CSV/MD/PDF] --> R
    E[Eval: 50 سؤالًا عربيًا] --> R
```

| الطبقة | التقنية | بديل الإنتاج الموثّق في الكود |
|---|---|---|
| الواجهة | Next.js 14 (App Router) + TS + Tailwind + Framer Motion + GSAP + Lenis | — |
| الباك إند | FastAPI (Python) | — |
| الاسترجاع | BM25 + متجهات n-gram (تعمل دون مفاتيح) | `EMBEDDING_API_URL` → BGE-M3 / multilingual-e5-large؛ `QDRANT_URL` → Qdrant |
| التوليد | مولّد محلي موثّق (افتراضي) | `ANTHROPIC_API_KEY` + `ANTHROPIC_MODEL` → Claude |
| البيانات | SQLite محليًا | `DATABASE_URL` → Postgres (schema في `api/app/db.py`) |
| المصادقة | إيميل/كلمة مرور عبر API (PBKDF2 + جلسات) | Supabase Auth / NextAuth |

## التشغيل السريع (Docker)

```bash
cp .env.example .env        # عدّل القيم عند الحاجة
docker compose up --build   # web:3000 · api:8000 · qdrant:6333 · postgres:5432
```
افتح http://localhost:3000 — دون أي مفتاح API تعمل المحادثة كاملة بالمولّد المحلي الموثّق.

## التشغيل دون Docker (تطوير)

```bash
# الباك إند
cd api && python -m venv .venv && .venv/Scripts/activate   # Windows
pip install -r requirements.txt
uvicorn app.main:app --port 8000

# الواجهة (نافذة أخرى)
cd web && npm install && npm run build && npm start        # أو npm run dev
```

## تغيير العلامة التجارية والاسم
مكان واحد: **`web/lib/brand.ts`** (`nameEn/nameAr/apiUrl`) + مرآة بيئة في `api/app/config.py` (`BRAND_NAME_EN/AR`). كل النصوص في `web/lib/dict.ts` (عربي/إنجليزي)، والألوان والخطوط في `web/tailwind.config.ts`.

## تغيير النموذج اللغوي (LLM)
ضع في `.env`: `ANTHROPIC_API_KEY=…` و`ANTHROPIC_MODEL=<model-id>`. دون مفتاح يبقى المولّد المحلي الموثّق فعّالًا (يسرد النتائج المسترجعة بحقولها الموثّقة — لا اختراع).

## إضافة وثائق إلى قاعدة المعرفة
1. **لوحة الإدارة** `/admin`: ارفع PDF/CSV/JSON/MD/TXT ثم «إعادة الفهرسة» (`POST /api/admin/upload`).
2. **سطر الأوامر**: `python ingest/ingest.py --file doc.md --title "…" --source https://…` أو `--csv extra.csv`.
3. **بذرة JSON**: أضف فرقًا إلى `data/seed/scholarships.json` بنفس الحقول (مع `last_verified` و`placeholder` حتى التحقق البشري)، ثم أعد الفهرسة.

كل وثيقة تُقسَّم إلى مقاطع مع بيانات وصفية: العنوان، الجهة، الدولة، الدرجة، التخصص، الموعد، التمويل، الرابط، تاريخ آخر تحقق.

## التقييم (Eval)
```bash
python eval/run_eval.py
```
٥٠ سؤالًا عربيًا/لهجة مع مصادر متوقعة (`data/eval/questions.json`). **النتيجة المقاسة عند هذا البناء**: `Hit@1=84% · Hit@3=94% · Hit@6=96% · citation_top1=84%` (سؤالان خارج أول ٦: سؤال دكتوراه عام وسؤال «قيادة شبابية للنساء» — راجع مخرجات السكربت).

## فحص الأهلية والصياغة والمواعيد
- `POST /api/eligibility` — ملف الطالب × متطلبات فرصة محددة → نسبة وفجوات.
- `POST /api/draft` — خطاب دافع / طلب توصية / نصائح سيرة ذاتية من الملف + المتطلبات الموثّقة.
- `GET /api/deadlines` — مواعيد قادمة مرتبة زمنيًا.
- حماية: الوثائق المسترجعة تُعامَل كبيانات غير موثوقة (حقن البرومبت لا يُنفَّذ)، تعقيم مدخلات، تحذير تلقائي للمعلومات الأقدم من ٩٠ يومًا (`STALE_DAYS`)، وتسجيل الأسئلة بلا إجابة في `/api/admin/unanswered`.

## قبل التقديم لأي لجنة منح — تحقق من:
- [ ] كل موعد ومبلغ وشرط في `data/seed/scholarships.json` على رابطه الرسمي (أزل `"placeholder": true` فرصةً فرصة).
- [ ] أرقام «الأثر» في `data/content.ts` والأقسام التسويقية (موسومة Placeholder عمدًا) واستبدلها بقياسات حقيقية من `/api/admin/analytics`.
- [ ] أسماء الفريق والشركاء والشهادات في الصفحة الرئيسية (توضيحية حاليًا) بأسماء وشعارات حقيقية.
- [ ] `POSTGRES_PASSWORD` و`ADMIN_TOKEN` في `.env`، و`ANTHROPIC_API_KEY` إن فعّلت Claude.
- [ ] أعد تشغيل `python eval/run_eval.py` بعد أي توسيع لقاعدة المعرفة وسجّل النتيجة.

## هيكل المشروع
```
web/        Next.js 14 (app: /, /chat, /opportunities, /profile, /admin)
api/        FastAPI — app/{config,normalize,store,rag,db,main}.py
ingest/     سكربت إدخال الوثائق إلى الفهرس
eval/       ٥٠ سؤالًا + run_eval.py (Hit@k)
data/       seed/scholarships.json (٣٢) · content.ts (أرقام placeholder) · eval/questions.json
docker-compose.yml · .env.example
```

## ملاحظات صدق هندسية
- المتجهات الافتراضية n-gram مُجزّأة (hashing) تعمل دون تنزيل نماذج؛ مسار BGE-M3/Qdrant جاهز عبر البيئة لكنه غير مُختبَر حيًّا دون خادم تضمين.
- Postgres في Compose جاهز للبنية، لكن طبقة التخزين الافتراضية محليًا SQLite (تبديلها موثّق أعلاه).
- لم يُختبَر `docker compose up` على هذا الجهاز (لا Docker مثبّتًا هنا)؛ تم التحقق بتشغيل FastAPI + Next.js مباشرة: البناء ناجح، وكل الشاشات 200، والمحادثة والبذرة والتقييم تعمل.
