/* build: v116 — صفحهٔ ویژهٔ /iran-war (همهٔ REPO_POSTS با یک لینک) + کارت اشتراک‌گذاری هر خبر (tools/make_cards.py) | v115 — خبرهای ثبت‌شده در مخزن (REPO_POSTS) کنار خبر دستی و تلگرام + ویدیوی تلگرام در صفحهٔ خبر | v114 — ویدیوی /assets/video با پشتیبانی Range (پخش در آیفون) + /january2027 در sitemap | v113 — ترجمهٔ خراب (حرف لاتین وسط کلمهٔ فارسی) رد و دوباره ترجمه می‌شود | v112 — ترجمهٔ بخش آلمان: مدلی که سهمیه‌اش تمام شده ۳ ساعت کنار می‌رود و مدل بعدی (تا Flash-Lite) امتحان می‌شود | v111 — ترجمهٔ بخش آلمان ماندگار شد: نقشهٔ ترجمه در KV (یک کلید، برای همهٔ سرورها) به‌جای کش جداگانهٔ هر سرور + دستهٔ ناموفق دیگر ترجمه را قفل نمی‌کند + پوشش زندهٔ آزمایشی پنهان شد | v110 — اخبار آلمان، هسن و هانائو: /almaan و /api/de-news (تیتر خودکار با ترجمهٔ Gemini در پس‌زمینه + پست دستی با #آلمان/#هسن/#هانائو)، بدون نوشتن در KV | v109 — پوشش زنده: ویدیو و عکس در هر بند (پست تلگرام، یوتیوب/شورتز، فایل mp4/webm، عکس) + اسکیمای VideoObject برای یوتیوب | v108 — سئو: /tgimg دوباره برای گوگل باز (عکس خبر در Discover/Top Stories/Images) + بدون noindex روی عکس سالم + خطای شبکه ۴۰۴ به‌جای 502 | v107 — رفع نمایش &rlm; خام در تیتر: decodeNamed بعد از &amp; اجرا می‌شود + اصلاح متن‌های قدیمی KV هنگام نمایش | v106 — سئو: robots.txt مسیرهای فنی را می‌بندد + noindex روی /tgimg و /tgvid + پاک‌سازی خودکار خبرهای حذف‌شده‌ی تلگرام از article_index (رفع ۴۰۴ در sitemap) | v105 — ADMIN_TOKEN/SCAN_KEY با trim مقایسه می‌شوند (خط‌جدید ناخواسته هنگام کپی از Terminal) + /api/ax/diag بدون افشای مقدار | v104 — میز هشدار AI: اسکن خودکار فیدها، سنجش پوشش چندمنبعی، پیش‌نویس فارسی و تأیید با دکمه در تلگرام (/api/ax/*، /ax-edit) | v103 — پوشش زنده: /live، /live/{id}، /live-admin، /api/live با اسکیمای LiveBlogPosting؛ هر بند ۱ نوشتن در KV، خواندن از Edge Cache | v102 — ترجمهٔ صفحهٔ خبر en/de با Gemini در پس‌زمینه (گوگل رایگان Cloudflare را با 429 رد می‌کند)، سقف روزانه، کش دائمی KV | v101 — صفحه خبر en/de: ترجمه‌ی ناموفق دیگر در KV نمی‌ماند + ترجمه‌ی جایگزین در مرورگر + /api/tr-test + /tgimg و /tgvid: فایل منقضی تلگرام 404 + noindex به‌جای 400 | v100 — لینک خبرها در /en و /de به نسخه ترجمه‌شده /en/news/{id} و /de/news/{id}؛ عنوان و توضیح صفحه اصلی /en و /de | v99 — اتاق خبر هوشمند: بازنویسی فارسی خبر رسانه‌های مجاز با Gemini (پنل /ai-newsroom) | v97 — فرم تماس: تلگرام + Resend به‌جای Web3Forms | v96 — هدرهای امنیتی سراسری + سخت‌سازی پروکسی تلگرام | v95 — فرم نظر موقتاً غیرفعال (تا انتشار Impressum/Datenschutz) | v94 — /api/worldcup: گل به خودی به تیم درست، نوار بالای کارت هیچ‌وقت خالی نمی‌ماند */
/* ============================================================
   Pulse Iran 24 — Cloudflare Pages Worker
   جایگزین کامل Netlify Functions:
   - /.netlify/functions/news  → خبرها از کانال تلگرام
   - /.netlify/functions/intl  → تیتر رسانه‌های بین‌المللی (RSS)
   - /.netlify/functions/stats → آمار (با KV اختیاری، وگرنه مخفی)
   - POST /                    → فرم تماس (Web3Forms)
   index.html بدون هیچ تغییری کار می‌کند.
   ============================================================ */

/* دامنه‌های پیش‌نمایش تلگرام — اگر اولی در دسترس نبود، بعدی امتحان می‌شود */
const TG_URLS = [
  "https://t.me/s/pulseiran24",
  "https://telegram.me/s/pulseiran24",
  "https://telegram.dog/s/pulseiran24"
];

/* v97: Web3Forms حذف شد. API آن انتظار فراخوانی از سمت مرورگر را دارد؛
   فراخوانی از ورکر (سمت سرور) نیاز به پلن پولی و ثبت IP ثابت دارد و
   ورکر کلادفلر IP ثابت ندارد — یعنی آن مسیر هیچ‌وقت کار نمی‌کرد.
   جایگزین: دو کانال موازی، تلگرام و Resend. تنظیم در
   Cloudflare Pages → Settings → Variables and Secrets:
     TELEGRAM_BOT_TOKEN   توکن ربات از @BotFather
     TELEGRAM_CHAT_ID     شناسه گفت‌وگو
     RESEND_API_KEY       کلید API از resend.com
     CONTACT_TO           آدرس ایمیل مقصد
     CONTACT_FROM         اختیاری، پیش‌فرض kontakt@pulseiran24.com
   هر کانالی که تنظیم نشده باشد بی‌صدا رد می‌شود. */

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*"
};

/* ============================================================
   v82 — ابزارهای صرفه‌جویی در KV
   سقف پلن رایگان: ۱۰۰۰ عملیات put در روز (خواندن ۱۰۰٬۰۰۰ است و مشکلی ندارد).
   راهکار: هرچه کش موقتی است به Cache API لبه‌ی کلادفلر منتقل می‌شود
   (رایگان و بدون سقف) و KV فقط برای داده‌های ماندگار می‌ماند.
   ============================================================ */

async function edgeGet(key) {
  try {
    const r = await caches.default.match(new Request("https://pi24.cache/" + key));
    if (r) return await r.text();
  } catch (e) {}
  return null;
}

async function edgePut(key, body, ttl, ctx) {
  try {
    const req = new Request("https://pi24.cache/" + key);
    const resp = new Response(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=" + (ttl || 300)
      }
    });
    if (ctx && ctx.waitUntil) ctx.waitUntil(caches.default.put(req, resp));
    else await caches.default.put(req, resp);
  } catch (e) {}
}

/* ============================================================
   v83 — فیلتر پست‌های بی‌محتوا
   پست‌هایی که فقط یک کلمه یا چند ایموجی‌اند (مثل «نتانیاهو» یا «ترامپ:»)
   از آرشیو، sitemap و rss کنار گذاشته می‌شوند؛ گوگل آن‌ها را
   «محتوای کم‌ارزش» می‌شمارد. صفحه‌ی /news/{id} همچنان کار می‌کند،
   فقط در فهرست‌ها نمایش داده نمی‌شود.
   برای سخت‌گیرتر یا آزادتر شدن، فقط همین عدد را تغییر بده.
   ============================================================ */
const MIN_POST_CHARS = 20;

/* طول متن واقعی، بدون لینک، ایموجی، نشانه‌گذاری و فاصله */
function meaningfulLength(text) {
  let s = String(text || "");
  s = s.replace(/https?:\/\/\S+/g, " ");                 /* لینک‌ها */
  s = s.replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, ""); /* نویسه‌های نامرئی */
  s = s.replace(/[\u2190-\u2BFF\uFE0F]/g, " ");           /* فلش و نمادها */
  try { s = s.replace(/[\u{1F000}-\u{1FAFF}]/gu, " "); } catch (e) {} /* ایموجی */
  s = s.replace(/[\s.,،؛:!?؟«»"'()\[\]{}\-–—_*#@|/\\]+/g, ""); /* نشانه‌گذاری */
  return s.length;
}

function isThinPost(text) {
  return meaningfulLength(text) < MIN_POST_CHARS;
}

/* v86: تشخیص «تیزر» بر اساس لینک تنها کافی نیست.
   از مردادماه ۱۴۰۵ لینک صفحه‌ی خبر ته همه‌ی پست‌های کانال گذاشته می‌شود،
   بنابراین v85 (که هر پستِ دارای pulseiran24.com/news/ را حذف می‌کرد)
   عملاً تمام خبرها را حذف می‌کرد و سایت خالی می‌ماند.
   حالا پست فقط وقتی تیزر حساب می‌شود که علاوه بر لینک،
   متن واقعی‌اش هم کوتاه باشد — یعنی چیزی جز خودِ لینک ندارد.
   meaningfulLength لینک‌ها را حذف می‌کند، پس این عدد فقط متن واقعی است. */
const SELF_PROMO_MAX_CHARS = 60;

function isSelfPromoPost(text) {
  const s = String(text || "");
  if (!/pulseiran24\.com\/news\//i.test(s)) return false;
  return meaningfulLength(s) < SELF_PROMO_MAX_CHARS;
}

/* نوشتن کم‌تکرار در KV: حداکثر یک‌بار در هر بازه (ثانیه) در هر isolate */
const KV_LAST_WRITE = new Map();
function kvThrottleOk(key, seconds) {
  const now = Date.now();
  const last = KV_LAST_WRITE.get(key) || 0;
  if (now - last < (seconds || 3600) * 1000) return false;
  KV_LAST_WRITE.set(key, now);
  return true;
}

/* شمارنده‌ی بازدید به‌صورت دسته‌ای نوشته می‌شود، نه در هر بازدید */
let VISIT_PENDING = 0;
const VISIT_FLUSH_AT = 25;

/* ── v96: لایه‌ی هدرهای امنیتی ──────────────────────────────────────────────
   هر پاسخی که از ورکر بیرون می‌رود از این تابع رد می‌شود.
   عمداً محافظه‌کارانه است: CSP فقط چهار دستوری را می‌گذارد که هیچ اسکریپت،
   استایل یا تصویر موجودی را نمی‌شکند، ولی جلوی iframe شدن سایت در دامنه‌ی
   دیگر (clickjacking)، تزریق <base>، پلاگین‌ها و ارسال فرم به مقصد بیرونی
   را می‌گیرد.
   Referrer-Policy عمداً no-referrer است: وقتی خواننده‌ای از داخل ایران روی
   لینک یک منبع خارجی کلیک می‌کند، آدرس این سایت نباید در لاگ مقصد بنشیند. */
const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Content-Security-Policy": "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
};

function withSecurityHeaders(res) {
  /* پاسخ‌های بدون بدنه (204/304) و ارتقای وب‌سوکت را دست نمی‌زنیم */
  if (!res || res.status === 101 || res.status === 204 || res.status === 304) return res;
  try {
    const out = new Response(res.body, res);
    for (const k in SECURITY_HEADERS) {
      if (!out.headers.has(k)) out.headers.set(k, SECURITY_HEADERS[k]);
    }
    return out;
  } catch (e) {
    /* اگر به هر دلیلی نشد، پاسخ اصلی برمی‌گردد — سایت نباید به خاطر هدر بشکند */
    return res;
  }
}

export default {
  async fetch(request, env, ctx) {
    let res;
    try {
      res = await route(request, env, ctx);
    } catch (e) {
      res = new Response("error", { status: 500 });
    }
    return withSecurityHeaders(res);
  }
};

async function route(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/worldcup") return handleWorldCup(url, env, ctx);

    /* v91: /news و /news/ (و نسخه‌های /en و /de) شناسه ندارند، پس مقاله‌ای هم ندارند.
       پیش از این handleArticle آن‌ها را می‌گرفت و صفحه‌ی «این خبر در دسترس نیست»
       نشان می‌داد — که برای لینک‌های ناقص در تلگرام یا شبکه‌های اجتماعی بد است.
       حالا به صفحه‌ی اصلیِ همان زبان هدایت می‌شوند. باید پیش از خط /news/ بیاید. */
    {
      const noIdNews = path.match(/^\/(?:(en|de)\/)?news\/?$/);
      if (noIdNews) {
        const dest = noIdNews[1] ? url.origin + "/" + noIdNews[1] : url.origin + "/";
        return Response.redirect(dest, 302);
      }
    }

    if (path.startsWith("/news/")) return handleArticle(url, env, ctx);
    if (path === "/.netlify/functions/news") return handleNews(env, ctx);
    if (path === "/.netlify/functions/live") return handleLive(url);
    if (path === "/tgimg") return handleTgImg(url);
    if (path === "/tgvid") return handleTgVid(url, request);
    if (path === "/.netlify/functions/intl") return handleIntl();
    if (path === "/.netlify/functions/stats") return handleStats(url, env);
    if (path === "/api/podcasts") return handlePodcasts(env, ctx);
    if (path === "/api/rates") return handleRates(env, ctx);
    if (path === "/api/tr-test") return handleTrTest();
    if (path === "/api/archive") return handleArchive(url, env);
    if (path === "/api/press-covers") return handlePressCovers(env, ctx);
    if (path === "/api/press-news") return handlePressNews();
    if (path === "/admin" || path === "/admin/") return handleAdminPage();
    if (path === "/admin/api") return handleAdminApi(request, env, ctx);
    if (path === "/sitemap.xml") return handleSitemap(url, env);
    if (path === "/news-sitemap.xml") return handleNewsSitemap(env);
    if (path === "/iran-war" || path === "/iran-war/") return handleWarPage(); /* v116 */
    if (path === "/rss.xml" || path === "/feed.xml") return handleRss(url, env);
    if (path === "/robots.txt") return handleRobots(request, env);
    if (request.method === "POST" && path === "/") return handleContact(request, env);
    if (request.method === "GET" && (path === "/" || path === "/index.html")) {
      return handleHome(request, env, ctx, "fa");
    }
    if (request.method === "GET" && (path === "/en" || path === "/en/")) {
      return handleHome(request, env, ctx, "en");
    }
    if (request.method === "GET" && /^\/(en|de)\/news\/\d+$/.test(path)) {
      return handleArticle(url, env, ctx, path.slice(1, 3));
    }
    if (request.method === "GET" && (path === "/de" || path === "/de/")) {
      return handleHome(request, env, ctx, "de");
    }

   
    if (path === "/tahlil" || path === "/tahlil/") return handleTahlilListI18n(url, env, "fa");
    if (path === "/tahlil.xml") return handleTahlilFeed(env);
    if (path === "/tahlil-admin" || path === "/tahlil-admin/") return handleTahlilAdminPage();
    if (path === "/tahlil-admin/api") return handleTahlilAdminApi(request, env);
    if (/^\/(en|de)\/tahlil\/?$/.test(path)) return handleTahlilListI18n(url, env, path.slice(1, 3));
    if (/^\/(en|de)\/tahlil\/[A-Za-z0-9_-]{1,60}\/?$/.test(path)) return handleTahlilPageI18n(url, env, path.split("/")[3], path.slice(1, 3));
    if (/^\/tahlil\/[A-Za-z0-9_-]{1,60}\/?$/.test(path)) return handleTahlilPageI18n(url, env, path.split("/")[2], "fa");

    if (path === "/api/tahlil-comment") return handleTahlilCommentPost(request, env);
    if (path === "/tahlil-comments-admin" || path === "/tahlil-comments-admin/") return handleTahlilCommentsAdminPage();
    if (path === "/tahlil-comments-admin/api") return handleTahlilCommentsAdminApi(request, env);

    /* v99 — اتاق خبر هوشمند (پشت ADMIN_TOKEN) */
    if (path === "/ai-newsroom" || path === "/ai-newsroom/") return aiPanelPage();
    if (path === "/api/ai/feeds")  return aiHandleFeeds(request, env);
    if (path === "/api/ai/models") return aiHandleModels(request, env);
    if (path === "/api/ai/probe")  return aiHandleProbe(request, env);
    if (path === "/api/ai/draft")  return aiHandleDraft(request, env);

    /* v103 — پوشش زنده (لایو بلاگ). ترتیب مهم است: /live-admin پیش از /live */
    if (path === "/live-admin" || path === "/live-admin/") return lbAdminPage();
    if (path === "/api/live") return lbApi(request, env);
    if (path === "/live" || path.startsWith("/live/")) return lbPage(request, env, url);

    /* v104 — میز هشدار AI: اسکن زمان‌بندی‌شده + تأیید در تلگرام */
    if (path === "/api/ax/scan")   return axHandleScan(request, env);
    if (path === "/api/ax/tg")     return axHandleTg(request, env);
    if (path === "/api/ax/setup")  return axHandleSetup(request, env);
    if (path === "/api/ax/status") return axHandleStatus(request, env);
    if (path === "/api/ax/diag")   return axHandleDiag(env);
    if (path === "/api/ax/draft")  return axHandleDraft(request, env);
    if (path === "/ax-edit" || path === "/ax-edit/") return axEditPage();

    /* v110 — اخبار آلمان، هسن و هانائو */
    if (path === "/api/de-news") return handleDeNews(url, env, ctx);
    if (path === "/almaan" || path === "/almaan/") return handleAlmaanPage(url, env, ctx);

    /* v114 — ویدیوی میزبانی‌شده: سافاری آیفون بدون پاسخ 206 پخش نمی‌کند */
    if (path.startsWith("/assets/video/") && path.endsWith(".mp4")) return serveVideo(request, env);

    return env.ASSETS.fetch(request);
}

/* v114 — اگر ASSETS خودش Range را پاسخ ندهد (200 کامل)، برش 206 این‌جا ساخته می‌شود */
async function serveVideo(request, env) {
  const res = await env.ASSETS.fetch(request);
  if (request.method !== "GET" || res.status !== 200) return res;
  const headers = new Headers(res.headers);
  headers.set("Accept-Ranges", "bytes");
  const m = (request.headers.get("Range") || "").match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers });
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : Math.max(0, size - parseInt(m[2], 10));
  let end = m[1] && m[2] ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}

/* ---------- جام جهانی ۲۰۲۶: نتایج زنده (ESPN) ----------
   منبع: API عمومی ESPN – رایگان، بدون کلید، به‌روزرسانی لحظه‌ای
   شامل گل‌ها، کارت‌ها و تعویض‌ها.
   کش: ۶۰ ثانیه هنگام بازی زنده، ۱۲۰ ثانیه در بقیه اوقات */

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer";
/* لیگ‌های پشتیبانی‌شده → کد ESPN */
const ESPN_LEAGUES = {
  wc: "fifa.world",          // جام جهانی
  ucl: "uefa.champions",     // لیگ قهرمانان اروپا
  epl: "eng.1",              // لیگ برتر انگلیس
  bundesliga: "ger.1",       // بوندسلیگا
  laliga: "esp.1",           // لالیگا
  seriea: "ita.1",           // سری آ
  ligue1: "fra.1"            // لوشامپیونه
};

function espnRound(ev) {
  const map = {
    "Semifinals": "Semi-finals", "Semifinal": "Semi-finals",
    "Quarterfinals": "Quarter-finals", "Quarterfinal": "Quarter-finals",
    "Round of 16": "Round of 16", "Round of 32": "Round of 32",
    "Third-place match": "3rd Place Final", "Third Place": "3rd Place Final",
    "Final": "Final"
  };
  const comp = (ev.competitions && ev.competitions[0]) || {};
  /* ۱) عنوان مرحله (فقط جام‌ها این را دارند) */
  try {
    const n = comp.notes;
    if (n && n.length && n[0].headline) {
      const h = n[0].headline;
      for (const k in map) if (h.indexOf(k) !== -1) return map[k];
      return h;
    }
  } catch (e) {}
  /* v94: ۲) altGameNote — مثل «FIFA World Cup, Group A» */
  if (comp.altGameNote) {
    for (const k in map) if (comp.altGameNote.indexOf(k) !== -1) return map[k];
    return comp.altGameNote;
  }
  /* v94: ۳) نام ورزشگاه — برای لیگ‌ها که هیچ‌کدام از بالا را ندارند،
     تا نوار بالای کارت بازی خالی نماند. */
  if (comp.venue && comp.venue.fullName) return comp.venue.fullName;
  return "";
}

function espnClock(status) {
  /* "67'" یا "45'+3'" → دقیقه و وقت اضافه */
  const disp = (status && status.displayClock) || "";
  const m = disp.match(/(\d+)'(?:\s*\+\s*(\d+))?/);
  if (!m) return { elapsed: null, extra: null };
  return { elapsed: parseInt(m[1], 10), extra: m[2] ? parseInt(m[2], 10) : null };
}

function espnStatus(ev) {
  const st = (ev.status && ev.status.type) || {};
  const name = st.name || "";
  const state = st.state || "";
  if (name === "STATUS_HALFTIME") return "HT";
  if (name.indexOf("PEN") !== -1 && state === "in") return "P";
  if (state === "pre") return "NS";
  if (state === "post") {
    if (name === "STATUS_FINAL_PEN" || /pen/i.test(st.shortDetail || "")) return "PEN";
    if (/aet|extra/i.test(st.shortDetail || "") || name === "STATUS_FINAL_AET") return "AET";
    if (name === "STATUS_POSTPONED") return "PST";
    if (name === "STATUS_CANCELED" || name === "STATUS_CANCELLED") return "CANC";
    if (name === "STATUS_SUSPENDED") return "SUSP";
    return "FT";
  }
  /* state === "in" */
  const period = ev.status && ev.status.period;
  if (period === 1) return "1H";
  if (period === 2) return "2H";
  if (period >= 3) return "ET";
  return "LIVE";
}

/* v94: در گل به خودی، ESPN تیمِ سودبرنده را ثبت می‌کند نه تیم بازیکن.
   نتیجه: «گل به خودی! لیندلوف — برایتون» که برای یک سایت خبری غلط است.
   اگر تیمِ خودِ بازیکن در داده باشد از آن استفاده می‌کنیم، وگرنه تیم مقابل. */
function ownGoalTeamName(playerTeamId, creditedId, teams) {
  if (playerTeamId && teams[playerTeamId]) return teams[playerTeamId];
  for (const id in teams) if (id !== String(creditedId)) return teams[id];
  return teams[creditedId] || "";
}

function espnEventsFromKeyEvents(keyEvents, teams) {
  const out = [];
  for (const ke of (keyEvents || [])) {
    const t = ((ke.type && ke.type.text) || "").toLowerCase();
    const clock = (ke.clock && ke.clock.displayValue) || "";
    const cm = clock.match(/(\d+)'(?:\s*\+\s*(\d+))?/);
    const elapsed = cm ? parseInt(cm[1], 10) : null;
    const extra = cm && cm[2] ? parseInt(cm[2], 10) : null;
    const teamName = (ke.team && (ke.team.displayName || ke.team.name)) || "";
    const players = ke.athletesInvolved || ke.participants || [];
    const p0 = players[0] && (players[0].displayName || (players[0].athlete && players[0].athlete.displayName)) || "?";
    const p1 = players[1] && (players[1].displayName || (players[1].athlete && players[1].athlete.displayName)) || null;

    if (t.indexOf("goal") !== -1) {
      let detail = "Normal Goal";
      if (t.indexOf("own") !== -1) detail = "Own Goal";
      else if (t.indexOf("penalty") !== -1 && t.indexOf("missed") !== -1) detail = "Missed Penalty";
      else if (t.indexOf("penalty") !== -1) detail = "Penalty";
      let gTeam = teamName;
      if (detail === "Own Goal" && teams) {
        const pt = players[0] && (players[0].team && players[0].team.id ||
                   (players[0].athlete && players[0].athlete.team && players[0].athlete.team.id));
        gTeam = ownGoalTeamName(pt, (ke.team && ke.team.id), teams) || teamName;
      }
      out.push({ time: { elapsed, extra }, type: "Goal", detail,
        player: { name: p0 }, assist: { name: p1 }, team: { name: gTeam } });
    } else if (t.indexOf("yellow") !== -1 || t.indexOf("red") !== -1) {
      out.push({ time: { elapsed, extra }, type: "Card",
        detail: t.indexOf("red") !== -1 ? "Red Card" : "Yellow Card",
        player: { name: p0 }, assist: { name: null }, team: { name: teamName } });
    } else if (t.indexOf("substitution") !== -1 || t.indexOf("sub") === 0) {
      /* در ESPN بازیکن ورودی اول است */
      out.push({ time: { elapsed, extra }, type: "subst", detail: "Substitution",
        player: { name: p1 || "?" }, assist: { name: p0 }, team: { name: teamName } });
    }
  }
  out.sort((a, b) => (a.time.elapsed || 0) - (b.time.elapsed || 0));
  return out;
}

function espnDetailsEvents(comp) {
  /* پشتیبان: رویدادها از details در scoreboard (گل و کارت) */
  const out = [];
  const teams = {};
  for (const c of (comp.competitors || [])) teams[c.id] = (c.team && c.team.displayName) || "";
  for (const d of (comp.details || [])) {
    const clock = (d.clock && d.clock.displayValue) || "";
    const cm = clock.match(/(\d+)'(?:\s*\+\s*(\d+))?/);
    const elapsed = cm ? parseInt(cm[1], 10) : null;
    const extra = cm && cm[2] ? parseInt(cm[2], 10) : null;
    const teamName = teams[d.team && d.team.id] || "";
    const players = d.athletesInvolved || [];
    const p0 = (players[0] && players[0].displayName) || "?";
    const p1 = (players[1] && players[1].displayName) || null;
    if (d.scoringPlay) {
      let detail = "Normal Goal";
      if (d.ownGoal) detail = "Own Goal";
      else if (d.penaltyKick) detail = "Penalty";
      let gTeam = teamName;
      if (d.ownGoal) {
        const pt = players[0] && players[0].team && players[0].team.id;
        gTeam = ownGoalTeamName(pt, (d.team && d.team.id), teams) || teamName;
      }
      out.push({ time: { elapsed, extra }, type: "Goal", detail,
        player: { name: p0 }, assist: { name: p1 }, team: { name: gTeam } });
    } else if (d.yellowCard || d.redCard) {
      out.push({ time: { elapsed, extra }, type: "Card",
        detail: d.redCard ? "Red Card" : "Yellow Card",
        player: { name: p0 }, assist: { name: null }, team: { name: teamName } });
    }
  }
  out.sort((a, b) => (a.time.elapsed || 0) - (b.time.elapsed || 0));
  return out;
}

function espnToFixture(ev, events) {
  const comp = (ev.competitions && ev.competitions[0]) || {};
  const comps = comp.competitors || [];
  const home = comps.find(c => c.homeAway === "home") || comps[0] || {};
  const away = comps.find(c => c.homeAway === "away") || comps[1] || {};
  const short = espnStatus(ev);
  const clk = espnClock(ev.status);
  const teamInfo = c => ({
    name: (c.team && (c.team.displayName || c.team.name)) || "?",
    logo: (c.team && (c.team.logo || (c.team.logos && c.team.logos[0] && c.team.logos[0].href))) || ""
  });
  const num = v => (v === undefined || v === null || v === "" ? null : parseInt(v, 10));
  const pensH = num(home.shootoutScore), pensA = num(away.shootoutScore);
  return {
    fixture: {
      id: ev.id,
      date: ev.date,
      status: { short, elapsed: clk.elapsed, extra: clk.extra }
    },
    league: { round: espnRound(ev) },
    teams: { home: teamInfo(home), away: teamInfo(away) },
    goals: { home: num(home.score), away: num(away.score) },
    score: { penalty: { home: pensH, away: pensA } },
    events: events || []
  };
}

/* v93: اسپی‌ان درخواست‌های بدون هدرِ مرورگری را با 403 رد می‌کند.
   هدرهای زیر همان چیزی است که یک مرورگر واقعی می‌فرستد. */
const ESPN_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept": "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9",
  "Referer": "https://www.espn.com/soccer/scoreboard",
  "Origin": "https://www.espn.com"
};

/* v93: سه مسیر مختلف اسپی‌ان. اگر اولی 403 داد، بعدی امتحان می‌شود.
   شکل خروجی دومی مثل اولی است؛ سومی رویدادها را زیر content.sbData می‌گذارد. */
const ESPN_SCOREBOARDS = [
  (lg, d) => ESPN_BASE + "/" + lg + "/scoreboard?limit=60&dates=" + d,
  (lg, d) => "https://site.web.api.espn.com/apis/site/v2/sports/soccer/" + lg +
             "/scoreboard?region=us&lang=en&contentorigin=espn&limit=60&dates=" + d,
  (lg, d) => "https://cdn.espn.com/core/soccer/scoreboard?xhr=1&league=" + lg + "&dates=" + d
];

function espnEventsOf(json) {
  if (json && json.events) return json.events;
  if (json && json.content && json.content.sbData && json.content.sbData.events) {
    return json.content.sbData.events;
  }
  return [];
}

async function espnGet(target, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms || 6000);
  try {
    return await fetch(target, {
      signal: ctl.signal,
      headers: ESPN_HEADERS,
      cf: { cacheTtl: 60, cacheEverything: true }
    });
  } finally { clearTimeout(timer); }
}

async function handleWorldCup(url, env, ctx) {
  const lg = url.searchParams.get("league") || "wc";
  const espnLg = ESPN_LEAGUES[lg] || ESPN_LEAGUES.epl;
  const day = url.searchParams.get("day") || "today";
  const off = day === "yesterday" ? -1 : day === "tomorrow" ? 1 : 0;
  const target = new Date(Date.now() + off * 86400000);
  const dateStr = target.toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
  const compact = dateStr.replace(/-/g, "");

  const cache = caches.default;
  const cacheKey = new Request("https://cache.pulseiran24.internal/worldcup-espn?lg=" + espnLg + "&date=" + dateStr);

  /* v92: cache.match بیرون از try بود. اگر خطا می‌داد، ورکر بدون هیچ پاسخی
     می‌مرد و کلادفلر صفحه‌ی «Bad gateway» خودش را نشان می‌داد. */
  try {
    const hit = await cache.match(cacheKey);
    if (hit) {
      const r = new Response(hit.body, hit);
      r.headers.set("Access-Control-Allow-Origin", "*");
      return r;
    }
  } catch (e) {}

  /* v92: پاسخ خطا با کد 200 برمی‌گردد، نه 502.
     کلادفلر کدهای 502 و 504 را با صفحه‌ی خطای خودش جایگزین می‌کند و
     متن خطای واقعی هرگز به مرورگر نمی‌رسد. حالا پیام داخل همان JSON است. */
  const fail = (msg) => new Response(
    JSON.stringify({ date: dateStr, response: [], error: String(msg) }),
    { status: 200, headers: { ...JSON_HEADERS, "Cache-Control": "no-store" } }
  );

  try {
    /* v92: قبلاً یک بازه‌ی سه‌روزه گرفته می‌شد و برای هر بازی یک درخواست
       summary جداگانه هم می‌رفت. JSON اسکوربورد اسپی‌ان برای سه روز حدود یک
       مگابایت است و در پلن رایگان (۱۰ms CPU) صرفِ پارس‌کردنش ورکر را می‌کشد.
       حالا: یک روز، سقف ۶۰ نتیجه، و حداکثر دو summary فقط برای بازی‌های زنده. */
    let all = null;
    const tried = [];
    for (let i = 0; i < ESPN_SCOREBOARDS.length; i++) {
      let res;
      try {
        res = await espnGet(ESPN_SCOREBOARDS[i](espnLg, compact), 6000);
      } catch (e) {
        tried.push("#" + (i + 1) + " " + ((e && e.message) || "fetch failed"));
        continue;
      }
      if (!res.ok) { tried.push("#" + (i + 1) + " http " + res.status); continue; }
      try {
        all = espnEventsOf(await res.json());
      } catch (e) {
        tried.push("#" + (i + 1) + " bad json");
        continue;
      }
      break;
    }
    if (all === null) return fail("upstream refused — " + tried.join(" | "));

    const LIVE = ["1H", "2H", "ET", "BT", "P", "HT", "LIVE", "INT"];

    /* فیلتر بر اساس تاریخ برلین (اسپی‌ان تاریخ را به وقت آمریکا می‌دهد) */
    const sameDay = [];
    for (const ev of all) {
      const local = new Date(ev.date).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
      if (local === dateStr) sameDay.push(ev);
    }

    let summaryBudget = 2;
    const fixtures = [];
    for (const ev of sameDay) {
      const short = espnStatus(ev);
      const comp = (ev.competitions && ev.competitions[0]) || {};
      /* گل و کارت از خودِ اسکوربورد می‌آید و هزینه‌ی اضافه ندارد */
      let events = espnDetailsEvents(comp);
      /* تعویض‌ها فقط در summary هستند — گران است، پس فقط برای بازی زنده */
      if (LIVE.includes(short) && summaryBudget > 0) {
        summaryBudget--;
        try {
          const smRes = await espnGet(
            ESPN_BASE + "/" + espnLg + "/summary?event=" + ev.id, 4000);
          if (smRes && smRes.ok) {
            const sm = await smRes.json();
            if (sm.keyEvents && sm.keyEvents.length) {
              const tmap = {};
              for (const c of (comp.competitors || [])) {
                tmap[c.id] = (c.team && c.team.displayName) || "";
              }
              const full = espnEventsFromKeyEvents(sm.keyEvents, tmap);
              if (full.length) events = full;
            }
          }
        } catch (e) {}
      }
      fixtures.push(espnToFixture(ev, events));
    }

    const anyLive = fixtures.some(fx => LIVE.includes(fx.fixture.status.short));
    const ttl = anyLive ? 60 : 300;

    const resp = new Response(JSON.stringify({ date: dateStr, response: fixtures }), {
      headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=" + ttl }
    });
    try {
      if (ctx && ctx.waitUntil) ctx.waitUntil(cache.put(cacheKey, resp.clone()));
      else await cache.put(cacheKey, resp.clone());
    } catch (e) {}
    return resp;
  } catch (e) {
    return fail((e && e.message) || e);
  }
}

/* ---------- خبرها از تلگرام ---------- */

/* v89: موجودیت‌های HTML نام‌دار که تلگرام و فیدها می‌فرستند.
   قبلاً فقط موجودیت‌های عددی (&#33;) و چند مورد پایه رمزگشایی می‌شد،
   بنابراین &rlm; خام روی سایت چاپ می‌شد. &zwnj; (نیم‌فاصله) از آن هم
   مهم‌تر است، چون اگر رمزگشایی نشود متن فارسی به‌هم می‌ریزد. */
const NAMED_ENTITIES = {
  rlm: "\u200F", lrm: "\u200E", zwnj: "\u200C", zwj: "\u200D",
  shy: "\u00AD", thinsp: "\u2009", ensp: "\u2002", emsp: "\u2003",
  hellip: "…", mdash: "—", ndash: "–", minus: "−",
  laquo: "«", raquo: "»", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  bull: "•", middot: "·", deg: "°", times: "×", divide: "÷",
  euro: "€", pound: "£", yen: "¥", copy: "©", reg: "®", trade: "™",
  hearts: "♥", star: "★", check: "✓", dagger: "†", permil: "‰"
};

function decodeNamed(s) {
  return String(s).replace(/&([a-zA-Z]+);/g, (m, name) => {
    const key = name.toLowerCase();
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key) ? NAMED_ENTITIES[key] : m;
  });
}

/* v89: لینکِ خودِ سایت و امضای کانال از متن خبر برداشته می‌شود.
   روی سایت این لینک به خودِ همان صفحه اشاره می‌کند و دکمه‌ی
   «ادامه مطلب» همان کار را انجام می‌دهد، پس فقط نویز است و
   چون طولانی است از کادر کارت هم بیرون می‌زند.
   توجه: این تابع باید بعد از isSelfPromoPost اجرا شود، وگرنه
   فیلتر تیزر دیگر لینکی برای تشخیص پیدا نمی‌کند. */
function stripSelfSignature(text) {
  let s = String(text || "");
  s = s.replace(/(?:https?:\/\/)?(?:www\.)?pulseiran24\.com\/news\/\d+/gi, "");
  s = s.replace(/^[ \t]*#pulseiran24[ \t]*$/gim, "");
  s = s.replace(/^[ \t]*@pulseiran24[ \t]*(?:\|[ \t]*(?:https?:\/\/)?(?:www\.)?pulseiran24\.com[ \t]*)?$/gim, "");
  s = s.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
  return s.trim();
}

function cleanText(raw) {
  return decodeNamed(raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " "))
    /* v107: decodeNamed بعد از &amp; اجرا می‌شود — وگرنه &amp;rlm; به &rlm; خام تبدیل می‌شد */
    /* هر موجودیت عددی HTML دیگر (مثل &#33; برای «!») که تلگرام گاهی به‌جای کاراکتر خام می‌فرستد */
    .replace(/&#x([0-9a-fA-F]+);/g, (m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parsePosts(html) {
  const posts = [];
  const blocks = html.split("tgme_widget_message_wrap").slice(1);
  for (const block of blocks) {
    const linkM = block.match(/class="tgme_widget_message_date"[^>]*href="([^"]+)"/);
    const timeM = block.match(/<time[^>]*datetime="([^"]+)"/);
    const textM = block.match(/js-message_text[^>]*>([\s\S]*?)<\/div>/);
    const photoM = block.match(/tgme_widget_message_photo_wrap[^>]*background-image:url\('([^']+)'\)/);
    const videoM = block.match(/<video[^>]*src="([^"]+)"/);
    const vthumbM = block.match(/tgme_widget_message_video_thumb[^>]*background-image:url\('([^']+)'\)/);
    if (!textM) continue;
    const text = cleanText(textM[1]);
    if (!text) continue;
    /* v86: فیلتر تیزر از اینجا برداشته شد و به fetchLivePosts منتقل شد.
       دلیل: اگر فیلتر همه‌ی پست‌ها را حذف کند، parsePosts آرایه‌ی خالی
       برمی‌گرداند و fetchLivePosts آن را «تلگرام در دسترس نیست» می‌فهمد
       و به دامنه‌ی بعدی می‌رود. نتیجه‌اش خاموشی کل بخش خبر بود. */
    let link = linkM ? linkM[1] : "https://t.me/pulseiran24";
    if (!/^https:\/\/t\.me\//.test(link)) link = "https://t.me/pulseiran24";
    /* دامنه پشتیبان — لینک‌ها حتی هنگام اختلال t.me هم کار کنند */
    link = link.replace("https://t.me/", "https://telegram.me/");
    const photo = photoM && /^https:\/\//.test(photoM[1])
      ? "/tgimg?u=" + encodeURIComponent(photoM[1])
      : null;
    const video = videoM && /^https:\/\//.test(videoM[1])
      ? "/tgvid?u=" + encodeURIComponent(videoM[1])
      : null;
    const vthumb = vthumbM && /^https:\/\//.test(vthumbM[1])
      ? "/tgimg?u=" + encodeURIComponent(vthumbM[1])
      : null;
    posts.push({ text, link, published: timeM ? timeM[1] : null, photo, video, vthumb });
  }
  return posts.slice(-20).reverse();
}

/* ---------- تشخیص پخش زنده یوتیوب ----------
   ch=me   → کانال یوتیوب پالس ایران ۲۴ (لایو اضطراری خودتان)
   ch=intl → ایران اینترنشنال (پلیر رسمی یوتیوب خودشان) */

const LIVE_CHANNELS = {
  me:        "https://www.youtube.com/@pulseiran24/live",
  intl:      "https://www.youtube.com/@IRANINTL/live",
  voa:       "https://www.youtube.com/channel/UCttfDeGMwUxPjnlsKagcwKw/live",
  aljazeera: "https://www.youtube.com/channel/UCNye-wNBqNL5ZzHSJj3l8Bg/live",
  france24:  "https://www.youtube.com/@France24_en/live",
  dw:        "https://www.youtube.com/@dwnews/live",
  ard:       "https://www.youtube.com/@tagesschau/live"
};

async function handleLive(url) {
  const ch = url.searchParams.get("ch") || "me";
  const target = LIVE_CHANNELS[ch];
  if (!target) return new Response(JSON.stringify({ ok: false }), { status: 400, headers: JSON_HEADERS });
  try {
    const r = await fetch(target, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        "Accept-Language": "en",
        "Cookie": "CONSENT=YES+cb.20240101-00-p0.en+FX+000; SOCS=CAI"
      },
      cf: { cacheTtl: 60, cacheEverything: true },
      redirect: "follow"
    });
    if (!r.ok) throw new Error("yt " + r.status);
    const html = await r.text();

    /* سه شرط سخت‌گیرانه — همه باید برقرار باشند:
       ۱) صفحه واقعاً متعلق به همین کانال باشد (نه صفحه عمومی یوتیوب)
          — فقط وقتی آدرس شامل @handle است این بررسی انجام می‌شود */
    const handleM = target.match(/@[\w.-]+/);
    if (handleM && !html.toLowerCase().includes(handleM[0].toLowerCase())) throw new Error("wrong page");

    /* ۲) لینک canonical باید به یک صفحه watch اشاره کند (فقط وقتی لایو فعال است) */
    const canonM = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})"/);

    /* ۳) نشانگر لایو بودن */
    const isLive = html.includes('"isLive":true') || html.includes('"isLiveNow":true');

    const live = !!(canonM && isLive);
    return new Response(JSON.stringify({ ok: true, live, id: live ? canonM[1] : null }), {
      headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=60" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, live: false, error: String(e && e.message || e) }), {
      status: 200, headers: JSON_HEADERS
    });
  }
}

/* پروکسی ویدیوهای تلگرام — با پشتیبانی Range برای پخش روان */
async function handleTgVid(url, request) {
  const u = url.searchParams.get("u") || "";
  let target;
  try { target = new URL(u); } catch (e) { return new Response("bad url", { status: 400 }); }
  const host = target.hostname;
  const allowed = host.endsWith(".telesco.pe") || host === "telesco.pe" ||
                  host.endsWith(".cdn-telegram.org") || host === "cdn-telegram.org";
  if (target.protocol !== "https:" || !allowed) return new Response("forbidden", { status: 403 });
  try {
    const fwd = { "User-Agent": "Mozilla/5.0" };
    const range = request.headers.get("Range");
    if (range) fwd["Range"] = range;
    const r = await fetch(target.toString(), { headers: fwd });
    if (!r.ok && r.status !== 206) return tgMediaGone();
    /* v96: مثل tgimg — فقط انواع ویدئو مجازند */
    const vct = String(r.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    const safeVct = /^video\/(mp4|webm|ogg|quicktime)$/.test(vct) ? vct : "video/mp4";
    const headers = {
      "Content-Type": safeVct,
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",   /* v106: این آدرس فایل است، نه صفحه */
      "Content-Disposition": "inline",
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400"
    };
    const cr = r.headers.get("Content-Range");
    if (cr) headers["Content-Range"] = cr;
    const cl = r.headers.get("Content-Length");
    if (cl) headers["Content-Length"] = cl;
    return new Response(r.body, { status: r.status, headers });
  } catch (e) {
    return new Response("fetch failed", { status: 502 });
  }
}

/* v101: لینک فایل‌های CDN تلگرام بعد از مدتی منقضی می‌شود. قبلاً پاسخ 400 بود و
   Search Console آن‌ها را «Blocked due to other 4xx issue» گزارش می‌کرد (121 آدرس).
   404 برای گوگل وضعیت عادیِ «فایل دیگر نیست» است؛ noindex هم جلوی ثبت خطا را می‌گیرد.
   5xx عمداً استفاده نمی‌شود: گوگل با خطای سرور سرعت خزیدن کل سایت را کم می‌کند. */
function tgMediaGone() {
  return new Response("gone", {
    status: 404,
    headers: { "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=3600" }
  });
}

/* پروکسی امن عکس‌های تلگرام — فقط دامنه‌های CDN تلگرام مجازند */
async function handleTgImg(url) {
  const u = url.searchParams.get("u") || "";
  let target;
  try { target = new URL(u); } catch (e) { return new Response("bad url", { status: 400 }); }
  const host = target.hostname;
  const allowed = host.endsWith(".telesco.pe") || host === "telesco.pe" ||
                  host.endsWith(".cdn-telegram.org") || host === "cdn-telegram.org";
  if (target.protocol !== "https:" || !allowed) return new Response("forbidden", { status: 403 });
  try {
    const r = await fetch(target.toString(), {
      headers: { "User-Agent": "Mozilla/5.0" },
      cf: { cacheTtl: 86400, cacheEverything: true }
    });
    if (!r.ok) return tgMediaGone();
    /* v96: نوع محتوا از upstream عیناً پاس داده می‌شد. اگر روزی به‌جای عکس
       text/html برمی‌گشت، آن HTML روی دامنه‌ی خودِ ما اجرا می‌شد (XSS).
       حالا فقط انواع تصویر مجازند و بقیه به jpeg نگاشت می‌شوند. */
    const ct = String(r.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    const safeCt = /^image\/(jpeg|jpg|png|gif|webp|avif|svg\+xml)$/.test(ct) && ct !== "image/svg+xml"
      ? ct : "image/jpeg";
    return new Response(r.body, {
      headers: {
        "Content-Type": safeCt,
        "X-Content-Type-Options": "nosniff",
        /* v108: noindex برداشته شد — گوگل برای Discover و Google Images باید عکس خبر را ببیند */
        "Content-Disposition": "inline",
        "Cache-Control": "public, max-age=86400"
      }
    });
  } catch (e) {
    return tgMediaGone();   /* v108: 5xx سرعت خزیدن کل سایت را کم می‌کند */
  }
}

async function fetchLivePosts() {
  const errors = [];
  for (const tgUrl of TG_URLS) {
    try {
      const r = await fetch(tgUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
          "Accept-Language": "fa,en;q=0.8"
        },
        cf: { cacheTtl: 120, cacheEverything: true }
      });
      if (!r.ok) throw new Error(new URL(tgUrl).hostname + " " + r.status);
      const posts = parsePosts(await r.text());
      if (!posts.length) throw new Error(new URL(tgUrl).hostname + " no posts");
      /* v86: تیزرها اینجا کنار گذاشته می‌شوند، نه داخل parsePosts.
         شبکه‌ی ایمنی: اگر فیلتر همه را حذف کرد، فهرست فیلترنشده
         برگردانده می‌شود. هیچ فیلتری نباید بخش خبر را خاموش کند. */
      const kept = posts.filter(p => !isSelfPromoPost(p.text));
      const out = kept.length ? kept : posts;
      /* v89: بعد از فیلتر، لینک خودارجاع و امضا از متن پاک می‌شود */
      return out.map(p => ({ ...p, text: stripSelfSignature(p.text) }));
    } catch (e) {
      errors.push(String(e && e.message || e));
    }
  }
  throw new Error(errors.join(" | ") || "no source available");
}

function extractId(link) {
  const m = String(link || "").match(/\/(\d+)$/);
  return m ? m[1] : null;
}

/* ذخیره‌ی سبک خبرهای جدید در KV تا لینک صفحه‌ی اختصاصی هر خبر
   حتی بعد از خارج شدن از فهرست ۲۰تایی اخیر تلگرام هم کار کند.
   فقط ۳ خبر جدیدتر هر بار بررسی می‌شود تا فشار کمی به KV وارد شود. */
function scheduleArticleCache(env, ctx, posts) {
  if (!env || !env.PULSE_STATS || !ctx || !ctx.waitUntil) return;
  const kv = env.PULSE_STATS;
  const candidates = (posts || []).slice(0, 10);
  ctx.waitUntil((async () => {
    let index = [];
    try { index = JSON.parse(await kv.get("article_index") || "[]"); } catch (e) { index = []; }
    if (!Array.isArray(index)) index = [];
    const seen = new Set(index.map(x => x.id));
    let changed = false;
    for (const p of candidates) {
      const id = extractId(p.link);
      if (!id) continue;
      try {
        const existing = await kv.get("article:" + id);
        if (!existing) await kv.put("article:" + id, JSON.stringify(p));
      } catch (e) {}
      if (!seen.has(id) && !isThinPost(p.text)) {
        seen.add(id);
        index.push({ id: id, text: (p.text || "").slice(0, 220), published: p.published || null, photo: p.photo || null });
        changed = true;
      }
    }
    if (changed) {
      index.sort((a, b) => (parseInt(b.id) || 0) - (parseInt(a.id) || 0));
      if (index.length > 1000) index = index.slice(0, 1000);
      try { await kv.put("article_index", JSON.stringify(index)); } catch (e) {}
    }
  })());
}

/* ---------- آرشیو و جستجو ---------- */
async function handleArchive(url, env) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return new Response(JSON.stringify({ ok: true, items: [], total: 0, page: 1 }), { headers: JSON_HEADERS });
  let index = [];
  try { index = JSON.parse(await kv.get("article_index") || "[]"); } catch (e) { index = []; }
  if (!Array.isArray(index)) index = [];
  index = withRepoIndex(index); /* v115 */
  /* v83: پست‌های بی‌محتوا در آرشیو نمایش داده نمی‌شوند */
  index = index.filter(x => x && !isThinPost(x.text) && !isSelfPromoPost(x.text)); /* v85 */
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const pageSize = 20;
  let filtered = index;
  if (q) filtered = index.filter(x => (x.text || "").toLowerCase().includes(q));
  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  const body = JSON.stringify({ ok: true, items: items, total: total, page: page, pageSize: pageSize });
  return new Response(body, { headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=60" } });
}

/* ---------- صفحه اصلی با اخبار رندرشده در سمت سرور ----------
   گوگل و سایر خزنده‌ها در HTML اولیه خبری نمی‌دیدند (واکشی با جاوااسکریپت).
   اینجا آخرین خبرها را سمت سرور داخل news-grid تزریق می‌کنیم؛
   جاوااسکریپت سمت کاربر بعداً همان بخش را با نسخه‌ی تعاملی جایگزین می‌کند.
   خروجی ۲ دقیقه در کش می‌ماند تا سرعت صفحه حفظ شود. */

/* ---------- ترجمه در سمت سرور با کش دائمی در KV ----------
   هدف: نسخه‌های انگلیسی و آلمانی هم برای گوگل قابل ایندکس شوند.
   هر متن فقط یک بار ترجمه می‌شود و بعد از KV خوانده می‌شود. */

function trHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36) + "-" + s.length;
}

/* ترجمه‌ی خام بدون هیچ تماسی با KV */
async function translateRaw(text, target) {
  const src = String(text || "").trim();
  if (!src) return "";
  let out = "";
  try {
    const r = await fetch(
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=fa&tl=" +
      target + "&dt=t&q=" + encodeURIComponent(src.slice(0, 1800))
    );
    if (r.ok) {
      const d = await r.json();
      if (d && d[0]) out = d[0].map(seg => seg[0]).join("");
    }
  } catch (e) {}

  if (!out) {
    try {
      const r = await fetch(
        "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(src.slice(0, 480)) + "&langpair=fa|" + target
      );
      if (r.ok) {
        const d = await r.json();
        out = (d && d.responseData && d.responseData.translatedText) || "";
        /* v101: MyMemory پیام خطا (سقف روزانه/طول متن) را به‌جای ترجمه برمی‌گرداند */
        if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR/i.test(out)) out = "";
      }
    } catch (e) {}
  }

  return out || src; /* در بدترین حالت متن فارسی می‌ماند */
}

/* ترجمه‌ی تک‌رشته‌ای با کش KV (یک کلید برای هر رشته) */
async function translateOne(text, target, env) {
  const src = String(text || "").trim();
  if (!src) return "";
  const kv = env && env.PULSE_STATS;
  const key = "tr:" + target + ":" + trHash(src);

  if (kv) {
    try {
      const hit = await kv.get(key);
      if (hit) return hit;
    } catch (e) {}
  }

  const out = await translateRaw(src, target);
  /* اگر ترجمه شکست خورد (خروجی = ورودی) در KV ذخیره نمی‌شود تا put هدر نرود */
  if (kv && out && out !== src) {
    try { await kv.put(key, out, { expirationTtl: 60 * 60 * 24 * 90 }); } catch (e) {}
  }
  return out;
}

/* v82: ترجمه‌ی گروهی — کل بندهای یک صفحه در «یک» کلید KV.
   به‌جای ۲۶ put برای هر مقاله، فقط ۱ put نوشته می‌شود. */
async function translateGroup(texts, target, env, groupKey) {
  const list = Array.from(new Set((texts || []).map(t => String(t || "").trim()).filter(Boolean)));
  if (!list.length) return {};
  const kv = env && env.PULSE_STATS;
  const key = "trg:" + target + ":" + groupKey;

  let map = {};
  if (kv) {
    try {
      const raw = await kv.get(key);
      if (raw) { const j = JSON.parse(raw); if (j && typeof j === "object") map = j; }
    } catch (e) { map = {}; }
  }

  /* v101: مقدارِ برابر با متن اصلی یعنی ترجمه‌ی ناموفقِ قبلی — دوباره تلاش می‌شود */
  const missing = list.filter(t => !map[t] || map[t] === t);
  if (!missing.length) return map;

  let changed = false;
  try {
    const done = await Promise.all(missing.map(t => translateRaw(t, target)));
    missing.forEach((t, i) => {
      const v = done[i];
      if (v && v !== t) { map[t] = v; changed = true; }
      else delete map[t]; /* v101: شکست در کش نمی‌ماند */
    });
  } catch (e) {}

  if (kv && changed) {
    try { await kv.put(key, JSON.stringify(map), { expirationTtl: 60 * 60 * 24 * 90 }); } catch (e) {}
  }
  return map;
}

function serverPostId(p) {
  const m = String((p && p.link) || "").match(/\/(\d+)$/);
  return m ? m[1] : null;
}

const SSR_LABELS = {
  fa: { brand: "پالس ایران ۲۴", more: "ادامه مطلب ←" },
  en: { brand: "Pulse Iran 24", more: "Read more →" },
  de: { brand: "Pulse Iran 24", more: "Weiterlesen →" }
};

function ssrCardsHtml(posts, lang, tr) {
  const L = SSR_LABELS[lang] || SSR_LABELS.fa;
  const cards = [];
  for (const p of posts.slice(0, 12)) {
    const id = serverPostId(p);
    const parts = splitTitleBody(p.text);
    let title = parts.title;
    let summary = parts.paragraphs.join(" ").replace(/\s+/g, " ").trim();
    if (summary.length > 220) summary = summary.slice(0, 217) + "…";
    if (tr) {
      title = tr[title] || title;
      summary = tr[summary] || summary;
    }
    const href = id ? (lang === "fa" ? "" : "/" + lang) + "/news/" + id : (p.link || "#");
    const dateAttr = p.published ? escHtml(p.published) : "";
    let shown = "";
    if (p.published) {
      shown = lang === "fa"
        ? formatFaDate(p.published)
        : new Date(p.published).toISOString().slice(0, 10);
    }
    const img = p.photo
      ? `<img class="news-photo" src="${escHtml(p.photo)}" alt="${escHtml(title)}" loading="lazy">`
      : "";
    cards.push(
      `<article class="news-card"><div class="news-meta"><span class="tag blue">${escHtml(L.brand)}</span>` +
      `<time class="news-time" datetime="${dateAttr}">${escHtml(shown)}</time></div>` +
      img +
      `<h3><a href="${escHtml(href)}" style="color:inherit;text-decoration:none">${escHtml(title)}</a></h3>` +
      (summary ? `<p>${escHtml(summary)}</p>` : "") +
      `<div class="card-actions"><a class="news-readmore" href="${escHtml(href)}">${escHtml(L.more)}</a></div></article>`
    );
  }
  return cards.join("\n");
}

async function handleHome(request, env, ctx, lang) {
  lang = lang || "fa";
  try {
    const cache = caches.default;
    const cacheKey = new Request(new URL("/__home_ssr_" + lang, request.url).toString());
    const hit = await cache.match(cacheKey);
    if (hit) return hit;

    const rootReq = new Request(new URL("/index.html", request.url).toString(), { method: "GET" });
    const assetResp = await env.ASSETS.fetch(rootReq);
    const ct = assetResp.headers.get("Content-Type") || "";
    if (!assetResp.ok || ct.indexOf("text/html") === -1) return assetResp;
    let html = await assetResp.text();

    let posts = [];
    try {
      const manual = await getManualPosts(env);
      let tg = [];
      try { tg = await fetchLivePosts(); scheduleArticleCache(env, ctx, tg); } catch (e) {}
      posts = mergePosts(manual, tg);
    } catch (e) {}

    /* برای زبان‌های غیرفارسی، تیتر و خلاصه را یک‌بار ترجمه و کش کن */
    let tr = null;
    if (lang !== "fa" && posts.length) {
      const texts = new Set();
      for (const p of posts.slice(0, 12)) {
        const parts = splitTitleBody(p.text);
        if (parts.title) texts.add(parts.title);
        let s = parts.paragraphs.join(" ").replace(/\s+/g, " ").trim();
        if (s.length > 220) s = s.slice(0, 217) + "…";
        if (s) texts.add(s);
      }
      const list = Array.from(texts);
      try {
        const done = await Promise.all(list.map(t => translateOne(t, lang, env)));
        tr = {};
        list.forEach((t, i) => { tr[t] = done[i]; });
      } catch (e) { tr = null; }
    }

    const marker = '<div class="news-grid" id="newsGrid"></div>';
    if (posts.length && html.indexOf(marker) !== -1) {
      html = html.replace(marker, '<div class="news-grid" id="newsGrid">' + ssrCardsHtml(posts, lang, tr) + "</div>");
    }

    if (lang !== "fa") {
      const dir = "ltr";
      html = html.replace('<html lang="fa" dir="rtl">', '<html lang="' + lang + '" dir="' + dir + '">');
      html = html.replace(
        '<link rel="canonical" href="https://pulseiran24.com/">',
        '<link rel="canonical" href="https://pulseiran24.com/' + lang + '">'
      );
      html = html.replace(
        '<meta property="og:locale" content="fa_IR">',
        '<meta property="og:locale" content="' + (lang === "de" ? "de_DE" : "en_US") + '">'
      );
      /* v100: عنوان و توضیح صفحه برای /en و /de (همان متن‌های I18N در index.html) */
      const HOME_META = {
        en: { t: "Pulse Iran 24 | Iran & World News", d: "Pulse Iran 24 — independent Persian-language news on Iran and the world, updated around the clock." },
        de: { t: "Pulse Iran 24 | Nachrichten aus Iran und der Welt", d: "Pulse Iran 24 — unabhängige persischsprachige Nachrichten über den Iran und die Welt, rund um die Uhr aktualisiert." }
      }[lang];
      if (HOME_META) {
        html = html.replace(/<title>[^<]*<\/title>/, "<title>" + escHtml(HOME_META.t) + "</title>");
        html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + escHtml(HOME_META.d) + '">');
        html = html.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + escHtml(HOME_META.t) + '">');
        html = html.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + escHtml(HOME_META.d) + '">');
      }
      html = html.replace("</head>", '<script>window.__PI24_LANG="' + lang + '";</script>\n</head>');
    }

    const resp = new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=UTF-8",
        "Cache-Control": "public, max-age=120"
      }
    });
    try { ctx.waitUntil(cache.put(cacheKey, resp.clone())); } catch (e) {}
    return resp;
  } catch (e) {
    return env.ASSETS.fetch(request);
  }
}

/* ---------- سایت‌مپ ویژه Google News (فقط خبرهای ۴۸ ساعت اخیر) ---------- */
async function handleNewsSitemap(env) {
  let posts = [];
  try {
    const manual = await getManualPosts(env);
    let tg = [];
    try { tg = await fetchLivePosts(); } catch (e) {}
    posts = mergePosts(manual, tg);
  } catch (e) {}

  const cutoff = Date.now() - 48 * 3600 * 1000;
  const items = [];
  for (const p of posts) {
    const id = serverPostId(p);
    if (!id) continue;
    const t = Date.parse(p.published || "");
    if (isNaN(t) || t < cutoff) continue;
    if (isThinPost(p.text)) continue; /* v83 */
    const { title } = splitTitleBody(p.text);
    items.push(
      `  <url>\n` +
      `    <loc>${SITE_ORIGIN}/news/${id}</loc>\n` +
      `    <news:news>\n` +
      `      <news:publication>\n` +
      `        <news:name>Pulse Iran 24</news:name>\n` +
      `        <news:language>fa</news:language>\n` +
      `      </news:publication>\n` +
      `      <news:publication_date>${new Date(t).toISOString()}</news:publication_date>\n` +
      `      <news:title>${escHtml(title)}</news:title>\n` +
      `    </news:news>\n` +
      `  </url>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n` +
    items.join("\n") + `\n</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=UTF-8", "Cache-Control": "public, max-age=600" }
  });
}

async function handleNews(env, ctx) {
  /* خبرهای دستی (مستقل از تلگرام) همیشه از KV خوانده می‌شوند */
  const manual = await getManualPosts(env);

  /* خبرهای تلگرام — اگر در دسترس نبود، فقط خبرهای دستی نشان داده می‌شوند */
  let tg = [];
  let tgError = null;
  try {
    tg = await fetchLivePosts();
    scheduleArticleCache(env, ctx, tg);
  } catch (e) {
    tgError = String(e && e.message || e);
  }

  const posts = mergePosts(manual, tg);

  if (!posts.length) {
    /* هیچ خبری از هیچ منبعی نبود */
    return new Response(JSON.stringify({ ok: false, error: tgError || "no posts" }), {
      status: 502, headers: JSON_HEADERS
    });
  }

  return new Response(JSON.stringify({ ok: true, posts, telegram: !tgError }), {
    headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=120" }
  });
}

/* ادغام خبر دستی و تلگرام و مرتب‌سازی بر اساس زمان انتشار (جدیدترین اول) */
function mergePosts(manual, tg) {
  const all = [].concat(REPO_POSTS, manual || [], tg || []);
  const key = p => {
    const t = Date.parse(p && p.published);
    if (!isNaN(t)) return t;
    const m = String((p && p.link) || "").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  };
  all.sort((a, b) => key(b) - key(a));
  return all.slice(0, 25);
}

/* ---------- تیتر رسانه‌های بین‌المللی ---------- */

const INTL_FEEDS = [
  { s: "بی‌بی‌سی فارسی",  url: "https://feeds.bbci.co.uk/persian/rss.xml" },
  { s: "دویچه وله فارسی", url: "https://rss.dw.com/rdf/rss-per-all" },
  { s: "BBC",        url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { s: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { s: "DW",         url: "https://rss.dw.com/rdf/rss-en-world" }
];

function decodeEntities(t) {
  return t
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .trim();
}

function parseFeed(xml, source, max) {
  const items = [];
  const re = /<item[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>[\s\S]*?<\/item>/g;
  let m;
  while ((m = re.exec(xml)) && items.length < max) {
    const t = decodeEntities(m[1]).replace(/<[^>]+>/g, "").trim();
    const l = m[2].trim();
    if (t && /^https?:\/\//.test(l)) items.push({ s: source, t, l });
  }
  return items;
}

async function handleIntl() {
  const results = await Promise.allSettled(
    INTL_FEEDS.map(async f => {
      const r = await fetch(f.url, {
        headers: { "User-Agent": "Mozilla/5.0 (PulseIran24 NewsBar)" },
        cf: { cacheTtl: 600, cacheEverything: true }
      });
      if (!r.ok) throw new Error(f.s + " " + r.status);
      return parseFeed(await r.text(), f.s, 2);
    })
  );
  const items = [];
  for (const res of results) if (res.status === "fulfilled") items.push(...res.value);
  if (!items.length) {
    return new Response(JSON.stringify({ ok: false }), { status: 502, headers: JSON_HEADERS });
  }
  return new Response(JSON.stringify({ ok: true, items }), {
    headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=600" }
  });
}

/* ---------- صفحه‌ی اختصاصی هر خبر (/news/{id}) ----------
   برای دیده‌شدن در گوگل و پیش‌نمایش زیبا هنگام اشتراک‌گذاری.
   اول از کش KV می‌خواند (اگر موجود بود)، وگرنه از فهرست زنده‌ی
   تلگرام جستجو می‌کند. اگر جایی پیدا نشد، صفحه‌ی «یافت نشد». */

function escHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const FA_MONTHS = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"];
function toFaDigits(s) {
  return String(s).replace(/[0-9]/g, d => FA_DIGITS[+d]);
}
function formatFaDate(iso) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    const day = toFaDigits(d.getUTCDate());
    const month = FA_MONTHS[d.getUTCMonth()] || "";
    const year = toFaDigits(d.getUTCFullYear());
    return `${day} ${month} ${year}`;
  } catch (e) {
    return String(iso || "").slice(0, 10);
  }
}

function textToParagraphs(text) {
  const lines = String(text || "").split("\n").map(l => l.trim());
  const paras = [];
  let buf = [];
  for (const l of lines) {
    if (!l) {
      if (buf.length) { paras.push(buf.join(" ")); buf = []; }
    } else {
      buf.push(l);
    }
  }
  if (buf.length) paras.push(buf.join(" "));
  return paras.filter(p => !/^(#\S+\s*)+$/.test(p));
}

/* v87: تیتر را از پایان اولین جمله جدا می‌کند.
   قبلاً متن فقط از اولین «خط جدید» به تیتر و بدنه تقسیم می‌شد. اگر پست تلگرام
   یک پاراگراف بلند بود و خط جدید فقط قبل از امضای کانال می‌آمد، کل پاراگراف
   «تیتر» می‌شد، در ۱۴۰ نویسه بریده می‌شد و بدنه فقط امضا را نشان می‌داد. */
function firstSentenceCut(t) {
  for (let i = 30; i < Math.min(t.length, 220); i++) {
    const ch = t.charAt(i);
    if (ch === "." || ch === "؟" || ch === "!" || ch === "؛") return i + 1;
  }
  return -1;
}

function splitTitleBody(rawText) {
  const text = String(rawText || "");
  const idx = text.indexOf("\n");
  let head, rest;
  if (idx === -1) { head = text.trim(); rest = ""; }
  else { head = text.slice(0, idx).trim(); rest = text.slice(idx + 1); }

  let title;
  if (head.length > 140) {
    const cut = firstSentenceCut(head);
    if (cut > 0) {
      title = head.slice(0, cut).trim();
      /* باقی‌مانده‌ی خط اول باید به ابتدای بدنه برود تا چیزی از دست نرود */
      const tail = head.slice(cut).trim();
      if (tail) rest = tail + (rest ? "\n\n" + rest : "");
    } else {
      title = head;
      /* جای مناسبی برای برش نبود: متن کامل خط اول را در بدنه نگه دار */
      rest = head + (rest ? "\n\n" + rest : "");
    }
  } else {
    title = head;
  }

  if (!title) title = "خبر پالس ایران ۲۴";
  if (title.length > 140) title = title.slice(0, 140) + "…";
  return { title, paragraphs: textToParagraphs(rest) };
}

/* v106 — پاک‌سازی خودکار خبرهای حذف‌شده‌ی تلگرام از فهرست.
   مسئله: وقتی پستی در کانال تلگرام حذف یا ویرایش می‌شود، fetchSingleTelegramPost
   دیگر آن را برنمی‌گرداند و /news/{id} پاسخ ۴۰۴ می‌دهد — ولی همان شناسه تا ابد
   در article_index می‌ماند و در نتیجه در sitemap.xml، rss.xml و آرشیو هم هست.
   Search Console آن را «Not found (404)» در سایت‌مپ گزارش می‌کند.

   همین برای خبر دستی /admin هم پیش می‌آید: اگر کلید article:{id} از KV رفته
   باشد (مثل /news/1784573973211) صفحه ۴۰۴ می‌دهد ولی شناسه در فهرست می‌ماند.

   قواعد محافظه‌کارانه، عمداً:
   • خبر دستی (شناسه‌ی ۱۳رقمیِ Date.now) فقط وقتی پاک می‌شود که یک خواندن
     تازه‌ی article:{id} صریحاً null برگرداند. خواندن ناموفق (خطا) پاک‌سازی
     نمی‌کند؛ یعنی قطعی موقت KV نمی‌تواند خبر دستی را برای همیشه ببرد.
     پست تلگرامی این بررسی را لازم ندارد، چون مرجعش خود تلگرام است.
   • فقط وقتی KV واقعاً پاسخ داده و شناسه در فهرست هست (وگرنه هیچ نوشتنی نمی‌شود).
   • خبر دستی از manual_posts هم بیرون می‌رود، وگرنه کارتِ بدونِ مقصد روی
     صفحه‌ی اصلی می‌ماند. این تنها حالتی است که دو put مصرف می‌شود.
   • یک قفل ۶ ساعته در کش لبه، تا خزنده‌ای که یک آدرس مرده را پشت سر هم می‌زند
     هر بار یک put در KV مصرف نکند (سقف رایگان ۱۰۰۰ در روز).
   کلید article:{id} دست‌نخورده می‌ماند؛ فقط از فهرست‌ها بیرون می‌رود. */
async function pruneMissingArticle(env, ctx, id) {
  try {
    const kv = env && env.PULSE_STATS;
    if (!kv || !ctx || !ctx.waitUntil) return;
    if (!/^\d+$/.test(id)) return;
    const manual = id.length >= 13;   /* شناسه‌ی Date.now = خبر دستی /admin */
    const lock = "prune:" + id;
    if (await edgeGet(lock)) return;
    await edgePut(lock, "1", 21600, ctx);
    ctx.waitUntil((async () => {
      try {
        if (manual) {
          /* تفاوت «واقعاً نیست» با «الان نتوانستم بخوانم»: خطا پاک‌سازی نمی‌کند */
          let gone = false;
          try { gone = (await kv.get("article:" + id)) === null; } catch (e) { return; }
          if (!gone) return;
        }
        const raw = await kv.get("article_index");
        if (!raw) return;
        let index = JSON.parse(raw);
        if (!Array.isArray(index)) return;
        const next = index.filter(x => !(x && String(x.id) === String(id)));
        if (next.length === index.length) return;   /* نبود، پس چیزی ننویس */
        await kv.put("article_index", JSON.stringify(next));

        if (manual) {
          /* کارت خبر دستی از صفحه‌ی اصلی هم برداشته شود */
          try {
            const mraw = await kv.get(MANUAL_KEY);
            if (!mraw) return;
            const list = JSON.parse(mraw);
            if (!Array.isArray(list)) return;
            const keep = list.filter(x => String((x && x.link) || "").indexOf("/news/" + id) === -1);
            if (keep.length !== list.length) await kv.put(MANUAL_KEY, JSON.stringify(keep));
          } catch (e) {}
        }
      } catch (e) { /* پاک‌سازی بهترین‌کوشش است و نباید صفحه را بشکند */ }
    })());
  } catch (e) {}
}

async function handleArticle(url, env, ctx, lang) {
  lang = lang || "fa";
  const parts = url.pathname.split("/").filter(Boolean);
  /* مسیر می‌تواند /news/{id} یا /en/news/{id} باشد */
  const id = String(parts[parts.length - 1] || "").replace(/[^0-9]/g, "").slice(0, 20);
  if (!id) return notFoundArticlePage();

  const kv = env && env.PULSE_STATS;
  let post = repoPostById(id); /* v115 */

  if (!post && kv) {
    try {
      const cached = await kv.get("article:" + id);
      if (cached) post = JSON.parse(cached);
    } catch (e) { /* نادیده گرفته می‌شود */ }
  }

  /* توجه: دیگر در همین درخواست به‌صورت زنده از تلگرام نمی‌خوانیم.
     خبرها با هر بازدید از صفحه اصلی (handleNews) به‌طور خودکار در KV
     ذخیره می‌شوند، پس معمولاً در کمتر از یک دقیقه پس از انتشار در KV موجودند. */

  /* اگر در KV نبود (خبر قدیمی یا کش‌نشده)، همان پست را زنده از تلگرام بگیر
     و برای دفعه‌ی بعد در KV ذخیره کن — تا صفحه‌ی خبر همیشه کار کند. */
  if (!post) {
    post = await fetchSingleTelegramPost(id);
    if (post && kv) {
      try { ctx.waitUntil(kv.put("article:" + id, JSON.stringify(post))); } catch (e) {}
    }
  }

  /* متن‌های بلند در فهرست پیش‌نمایش تلگرام کوتاه می‌شوند («…»).
     در آن صورت، نسخه‌ی کامل را از صفحه‌ی تک‌پست تلگرام بگیر و کش را به‌روز کن. */
  if (post && post.source !== "manual" && /(…|\.\.\.)\s*$/.test(String(post.text || "").trim())) {
    const full = await fetchSingleTelegramPost(id);
    if (full && full.text && full.text.length > String(post.text || "").length) {
      post = { ...post, text: full.text, photo: post.photo || full.photo, video: post.video || full.video };
      if (kv) {
        try { ctx.waitUntil(kv.put("article:" + id, JSON.stringify(post))); } catch (e) {}
      }
    }
  }

  if (!post) {
    /* v106: پست نه در KV بود و نه از تلگرام برگشت — یعنی در کانال حذف شده.
       شناسه از فهرست بیرون می‌رود تا از sitemap و rss هم پاک شود. */
    await pruneMissingArticle(env, ctx, id);
    return notFoundArticlePage();
  }

  /* v107: متن‌های قدیمیِ KV که &rlm; خام دارند، هنگام نمایش درست می‌شوند */
  post = { ...post, text: decodeNamed(String(post.text || "")) };

  /* ترجمه‌ی تیتر و بندهای متن برای نسخه‌های انگلیسی و آلمانی (با کش KV) */
  let tr = null;
  if (lang !== "fa") {
    try {
      const parsed = splitTitleBody(post.text);
      const texts = [];
      if (parsed.title) texts.push(parsed.title);
      for (const p of parsed.paragraphs.slice(0, 25)) if (p && p.trim()) texts.push(p);
      /* v102: ترجمهٔ رایگان گوگل از سرورهای Cloudflare با 429 رد می‌شود (تأیید با /api/tr-test).
         حالا فقط ترجمهٔ ذخیره‌شده خوانده می‌شود و بخش‌های ترجمه‌نشده در پس‌زمینه
         با Gemini ترجمه و در همان کلید KV ذخیره می‌شوند. همین بازدید با ترجمهٔ مرورگر
         نمایش داده می‌شود؛ بازدید بعدی (و خزندهٔ گوگل) ترجمهٔ سروری را می‌بیند. */
      tr = await artTrCached(env, lang, id);
      const missing = texts.some(t => !(tr && tr[t] && tr[t] !== t));
      if (missing && ctx && ctx.waitUntil) ctx.waitUntil(artTrGemini(env, lang, id, texts, tr || {}));
    } catch (e) { tr = null; }
  }

  return renderArticlePage(post, id, url, lang, tr);
}

/* ---------- v102: ترجمهٔ صفحهٔ خبر با Gemini ----------
   یک درخواست برای کل خبر (تیتر + بندها)، نتیجه در trg:<lang>:art<id> (همان کلید قبلی).
   سقف روزانه تا سهمیهٔ رایگان Gemini برای پنل /ai-newsroom بماند؛
   شمارنده و قفل در کش لبه‌اند، نه KV، تا put اضافه مصرف نشود. */
const ART_TR_DAILY_CAP = 100;

async function artTrCached(env, lang, id) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return null;
  try {
    const raw = await kv.get("trg:" + lang + ":art" + id);
    if (raw) { const j = JSON.parse(raw); if (j && typeof j === "object") return j; }
  } catch (e) {}
  return null;
}

async function artTrModels(env) {
  const hit = await edgeGet("artTrModels");
  if (hit) { try { const a = JSON.parse(hit); if (Array.isArray(a) && a.length) return a; } catch (e) {} }
  const listed = await aiListModels(env);
  if (!listed.ok || !listed.models.length) return [];
  /* فهرست از قبل مرتب است: Flash کامل اول، Lite بعد */
  const ids = listed.models.map(m => m.id).slice(0, 3);
  await edgePut("artTrModels", JSON.stringify(ids), 21600);
  return ids;
}

async function artTrCall(env, model, texts, lang) {
  const target = lang === "de" ? "German" : "English";
  const sys = "You translate Persian news copy published by Pulse Iran 24 into " + target + ". " +
    "Translate every item faithfully in a neutral news-agency style. Keep names, numbers, dates, quotes and attributions exactly; " +
    "do not add, omit, summarise or comment. Use the usual press spelling for Persian names. Keep emoji and bullet symbols. " +
    "Return ONLY a JSON array of strings with exactly the same number of items, in the same order, as the input array.";
  const cats = ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "HARM_CATEGORY_DANGEROUS_CONTENT", "HARM_CATEGORY_CIVIC_INTEGRITY"];
  const bodyFor = list => JSON.stringify({
    systemInstruction: { parts: [{ text: sys }] },
    contents: [{ role: "user", parts: [{ text: JSON.stringify(texts) }] }],
    safetySettings: list.map(c => ({ category: c, threshold: "BLOCK_NONE" })),
    generationConfig: { temperature: 0.2, maxOutputTokens: 8192, responseMimeType: "application/json" }
  });
  async function send(bodyStr) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 25000);
    try {
      const r = await fetch(AI_GEMINI_BASE + "/models/" + encodeURIComponent(model) + ":generateContent", {
        method: "POST", signal: ctl.signal,
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: bodyStr
      });
      let d = null;
      try { d = await r.json(); } catch (e) {}
      return { status: r.status, ok: r.ok, data: d };
    } catch (e) {
      return { status: 0, ok: false, data: null };
    } finally { clearTimeout(t); }
  }
  let res = await send(bodyFor(cats));
  const emsg = res.data && res.data.error && res.data.error.message ? String(res.data.error.message) : "";
  /* مثل aiDraft: اگر مدل دستهٔ CIVIC_INTEGRITY را نشناسد، بدون آن دوباره */
  if (!res.ok && res.status === 400 && /HARM_CATEGORY|safety/i.test(emsg)) {
    res = await send(bodyFor(cats.slice(0, 4)));
  }
  if (!res.ok) return { ok: false, retry: [0, 404, 429, 500, 503].indexOf(res.status) >= 0 };
  const cand = res.data && res.data.candidates && res.data.candidates[0];
  if (!cand || cand.finishReason === "SAFETY") return { ok: false, retry: false };
  let text = "";
  for (const p of (cand.content && cand.content.parts) || []) {
    if (p && !p.thought && typeof p.text === "string") text += p.text;
  }
  text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  let arr = null;
  try { arr = JSON.parse(text); } catch (e) {
    const s = text.indexOf("["), q = text.lastIndexOf("]");
    if (s >= 0 && q > s) { try { arr = JSON.parse(text.slice(s, q + 1)); } catch (e2) {} }
  }
  /* تعداد باید دقیقاً برابر باشد، وگرنه ترجمه‌ها جابه‌جا کنار بندها می‌نشینند */
  if (!Array.isArray(arr) || arr.length !== texts.length || arr.some(x => typeof x !== "string" || !x.trim())) {
    return { ok: false, retry: cand.finishReason === "MAX_TOKENS" };
  }
  return { ok: true, out: arr.map(x => x.trim()) };
}

async function artTrGemini(env, lang, id, texts, map) {
  try {
    if (!env || !env.GEMINI_API_KEY || !env.PULSE_STATS) return;
    const todo = texts.filter(t => !(map[t] && map[t] !== t));
    if (!todo.length) return;
    /* قفل ۲ دقیقه‌ای: دو بازدید هم‌زمان یک خبر را دو بار ترجمه نکنند */
    const lockKey = "artTrLock:" + lang + ":" + id;
    if (await edgeGet(lockKey)) return;
    await edgePut(lockKey, "1", 120);
    const capKey = "artTrCount:" + new Date().toISOString().slice(0, 10);
    const used = parseInt(await edgeGet(capKey) || "0", 10) || 0;
    if (used >= ART_TR_DAILY_CAP) return;
    await edgePut(capKey, String(used + 1), 90000);

    const models = await artTrModels(env);
    for (const model of models.slice(0, 2)) {
      const res = await artTrCall(env, model, todo, lang);
      if (res.ok) {
        todo.forEach((t, i) => { map[t] = res.out[i]; });
        await env.PULSE_STATS.put("trg:" + lang + ":art" + id, JSON.stringify(map), { expirationTtl: 60 * 60 * 24 * 90 });
        return;
      }
      if (!res.retry) return;
    }
  } catch (e) { /* ترجمه نشد؛ مرورگر خواننده ترجمه می‌کند */ }
}

/* v101: ترجمه‌ی جایگزین در مرورگر خواننده — وقتی ترجمه از سمت ورکر نشد
   (سرویس رایگان گوگل درخواست‌های سرورهای Cloudflare را گاهی رد می‌کند).
   بندها یکی‌یکی ترجمه می‌شوند تا به سقف درخواست نخورد. */
function articleTrScript(lang) {
  const tl = lang === "de" ? "de" : "en";
  return `<script>
(function(){
  var TL = "${tl}";
  var els = [].slice.call(document.querySelectorAll("[data-tr]"));
  if (!els.length) return;
  function viaMyMemory(text){
    return fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text.slice(0, 480)) + "&langpair=fa|" + TL)
      .then(function(r){ return r.json(); })
      .then(function(d){
        var o = (d && d.responseData && d.responseData.translatedText) || "";
        return /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR/i.test(o) ? "" : o;
      })
      .catch(function(){ return ""; });
  }
  function translate(text){
    return fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=fa&tl=" + TL + "&dt=t&q=" + encodeURIComponent(text.slice(0, 1800)))
      .then(function(r){ if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function(d){ return (d && d[0]) ? d[0].map(function(s){ return s[0]; }).join("") : ""; })
      .catch(function(){ return ""; })
      .then(function(o){ return o || viaMyMemory(text); });
  }
  var i = 0;
  (function next(){
    if (i >= els.length) return;
    var el = els[i++];
    var src = el.textContent;
    translate(src).then(function(out){
      if (out && out !== src) {
        el.textContent = out;
        el.removeAttribute("dir");
        el.removeAttribute("data-tr");
        if (el.tagName === "H1") document.title = out + " | Pulse Iran 24";
      }
      next();
    });
  })();
})();
</script>`;
}

/* v101: عیب‌یابی ترجمه‌ی سمت ورکر — با یک جمله‌ی ثابت، پس هزینه یا سوءاستفاده‌ای ندارد */
async function handleTrTest() {
  const q = encodeURIComponent("سلام، این یک آزمایش است");
  const out = {};
  try {
    const r = await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=fa&tl=de&dt=t&q=" + q);
    out.google = { status: r.status, body: (await r.text()).slice(0, 200) };
  } catch (e) { out.google = { error: String(e) }; }
  try {
    const r = await fetch("https://api.mymemory.translated.net/get?q=" + q + "&langpair=fa|de");
    out.mymemory = { status: r.status, body: (await r.text()).slice(0, 200) };
  } catch (e) { out.mymemory = { error: String(e) }; }
  return new Response(JSON.stringify(out, null, 2), {
    headers: { "Content-Type": "application/json; charset=UTF-8", "Cache-Control": "no-store" }
  });
}

/* دریافت یک پست خاص تلگرام بر اساس شماره‌اش (برای صفحه‌ی خبری که در KV نیست) */
async function fetchSingleTelegramPost(id) {
  const urls = [
    "https://t.me/pulseiran24/" + id + "?embed=1&mode=tme",
    "https://telegram.me/pulseiran24/" + id + "?embed=1&mode=tme"
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
          "Accept-Language": "fa,en;q=0.8"
        },
        cf: { cacheTtl: 300, cacheEverything: true },
        redirect: "follow"
      });
      if (!r.ok) continue;
      const posts = parsePosts(await r.text());
      if (posts && posts.length) {
        /* v89: همان پاک‌سازی مسیر اصلی، تا صفحه‌ی /news/{id} هم لینک خودارجاع نداشته باشد */
        const p = posts[0];
        return { ...p, text: stripSelfSignature(p.text) };
      }
    } catch (e) { /* دامنه‌ی بعدی */ }
  }
  return null;
}

const ART_LABELS = {
  fa: { logo: 'پالس <b>ایران ۲۴</b>', brand: "پالس ایران ۲۴", back: "← بازگشت به صفحه اصلی",
        tgview: "مشاهده در تلگرام", wa: "واتساپ", tg: "تلگرام",
        foot: "پالس ایران ۲۴ — نبض خبر ایران و جهان", tgchan: "کانال تلگرام",
        locale: "fa_IR", inLang: "fa-IR", dir: "rtl" },
  en: { logo: 'Pulse <b>Iran 24</b>', brand: "Pulse Iran 24", back: "← Back to homepage",
        tgview: "View on Telegram", wa: "WhatsApp", tg: "Telegram",
        foot: "Pulse Iran 24 — the pulse of news from Iran and the world", tgchan: "Telegram channel",
        locale: "en_US", inLang: "en", dir: "ltr" },
  de: { logo: 'Pulse <b>Iran 24</b>', brand: "Pulse Iran 24", back: "← Zur Startseite",
        tgview: "Auf Telegram ansehen", wa: "WhatsApp", tg: "Telegram",
        foot: "Pulse Iran 24 — der Nachrichtenpuls aus Iran und der Welt", tgchan: "Telegram-Kanal",
        locale: "de_DE", inLang: "de", dir: "ltr" }
};

function renderArticlePage(post, id, url, lang, tr) {
  lang = lang || "fa";
  const L = ART_LABELS[lang] || ART_LABELS.fa;
  const origin = url.origin;
  const canonical = origin + (lang === "fa" ? "" : "/" + lang) + "/news/" + id;
  const parsed = splitTitleBody(post.text);
  let title = parsed.title;
  let paragraphs = parsed.paragraphs;
  /* v101: بخشی که ترجمه‌ی سروری ندارد علامت می‌خورد تا مرورگر ترجمه‌اش کند */
  const needTr = t => lang !== "fa" && !!t && !(tr && tr[t] && tr[t] !== t);
  const titleNeeds = needTr(parsed.title);
  const paraNeeds = parsed.paragraphs.map(needTr);
  if (tr) {
    title = tr[title] || title;
    paragraphs = paragraphs.map(p => tr[p] || p);
  }

  const descSource = paragraphs.length ? paragraphs.join(" ") : title;
  let description = descSource.replace(/\s+/g, " ").trim();
  if (description.length > 160) description = description.slice(0, 157) + "…";

  const imagePath = post.photo || post.vthumb || post.card || "/assets/og-image.jpg"; /* v116: card */
  const absImage = /^https?:\/\//.test(imagePath) ? imagePath : origin + imagePath;

  const published = post.published || new Date().toISOString();
  const dateDisplay = lang === "fa" ? formatFaDate(published) : new Date(published).toISOString().slice(0, 10);

  const isManual = post.source === "manual";
  const telegramLink = post.link || "https://telegram.me/pulseiran24";
  const tgBtn = isManual ? "" :
    `<a class="tgview" href="${escHtml(telegramLink)}" target="_blank" rel="noopener">${escHtml(L.tgview)}</a>`;
  const waShare = "https://wa.me/?text=" + encodeURIComponent(title + "\n" + canonical + "\n\n📡 Pulse Iran 24 | https://pulseiran24.com");
  const tgShare = "https://t.me/share/url?url=" + encodeURIComponent(canonical) + "&text=" + encodeURIComponent(title);
  const xShare  = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(canonical);

  let mediaHtml = "";
  if (post.video) {
    const vsrc = /^https?:\/\//.test(post.video) ? post.video : origin + post.video;
    mediaHtml = `<video class="art-media" controls playsinline preload="metadata" src="${escHtml(vsrc)}"></video>`;
  } else if (post.photo) {
    mediaHtml = `<img class="art-media" src="${escHtml(absImage)}" alt="${escHtml(title)}" loading="eager">`;
  }

  if (!mediaHtml && post.embed) mediaHtml = lbMediaHtml(lbMedia(post.embed)); /* v115 */

  const bodyHtml = paragraphs.map((p, i) =>
    paraNeeds[i] ? `<p dir="auto" data-tr="1">${escHtml(p)}</p>` : `<p>${escHtml(p)}</p>`
  ).join("\n");
  const trScript = (titleNeeds || paraNeeds.some(Boolean)) ? articleTrScript(lang) : "";

  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": title.length > 110 ? title.slice(0, 107) + "…" : title,
    "description": description,
    "image": [absImage],
    "datePublished": published,
    "dateModified": published,
    "inLanguage": L.inLang,
    "mainEntityOfPage": { "@type": "WebPage", "@id": canonical },
    "author": { "@type": "Organization", "name": "Pulse Iran 24", "url": origin },
    "publisher": {
      "@type": "Organization",
      "name": "Pulse Iran 24",
      "logo": { "@type": "ImageObject", "url": origin + "/assets/icon-512.png" }
    }
  }).replace(/</g, "\\u003c");

  const artAlt = `<link rel="alternate" hreflang="fa" href="${origin}/news/${id}">
<link rel="alternate" hreflang="en" href="${origin}/en/news/${id}">
<link rel="alternate" hreflang="de" href="${origin}/de/news/${id}">
<link rel="alternate" hreflang="x-default" href="${origin}/news/${id}">`;

  const html = `<!DOCTYPE html>
<html lang="${L.inLang}" dir="${L.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(title)} | Pulse Iran 24</title>
<meta name="description" content="${escHtml(description)}">
<link rel="canonical" href="${escHtml(canonical)}">
${artAlt}
<meta name="theme-color" content="#0D1117">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">

<meta property="og:type" content="article">
<meta property="og:site_name" content="Pulse Iran 24">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(description)}">
<meta property="og:url" content="${escHtml(canonical)}">
<meta property="og:image" content="${escHtml(absImage)}">
<meta property="og:locale" content="${L.locale}">
<meta property="article:published_time" content="${escHtml(published)}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(title)}">
<meta name="twitter:description" content="${escHtml(description)}">
<meta name="twitter:image" content="${escHtml(absImage)}">

<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<script type="application/ld+json">${ld}</script>
<style>
  :root{--bg:#0D1117;--surface:#161C26;--line:#2A3442;--text:#E9EDF2;--dim:#8B96A5;--pulse:#FF2D4A;--tg:#2AABEE}
  *{box-sizing:border-box}
  body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:var(--bg);color:var(--text);line-height:1.85}
  a{color:inherit}
  .wrap{max-width:760px;margin:0 auto;padding:0 20px}
  header{border-bottom:1px solid var(--line);padding:16px 0;margin-bottom:26px}
  header .wrap{display:flex;align-items:center;gap:10px}
  header a.logo{font-weight:900;font-size:1.2rem;text-decoration:none;display:flex;align-items:center;gap:8px}
  header a.logo img{width:34px;height:34px;border-radius:8px;object-fit:cover;display:block}
  header a.logo b{color:var(--pulse)}
  .art-meta{color:var(--dim);font-size:.88rem;margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .art-meta .badge{background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:3px 11px;color:var(--tg);font-weight:700}
  h1{font-size:1.55rem;font-weight:900;line-height:1.5;margin:0 0 14px}
  .art-media{width:100%;border-radius:14px;margin-bottom:20px;display:block;background:var(--surface)}
  .lb-media{margin-bottom:20px}
  .lb-media iframe{width:100%;height:520px;border:0;border-radius:14px;display:block;background:var(--surface)}
  .lb-tg-a{display:inline-block;margin-top:8px;color:var(--tg);font-size:.9rem}
  .art-body p{margin:0 0 14px;font-size:1.03rem;color:#dbe1e8}
  .actions{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0;padding-top:20px;border-top:1px solid var(--line)}
  .actions a{
    background:var(--surface);border:1px solid var(--line);color:var(--text);border-radius:10px;
    padding:9px 16px;font-family:inherit;font-size:.9rem;font-weight:600;text-decoration:none;
  }
  .actions a.tgview{background:var(--tg);border-color:var(--tg);color:#fff}
  .actions a.wa:hover{background:#25D366;border-color:#25D366;color:#fff}
  .actions a.tg:hover{background:var(--tg);border-color:var(--tg);color:#fff}
  .actions a.x:hover{background:#000;border-color:#000;color:#fff}
  footer{border-top:1px solid var(--line);margin-top:40px;padding:22px 0;color:var(--dim);font-size:.85rem;text-align:center}
  footer a{color:var(--tg);text-decoration:none}
  .home-link{display:block;margin:22px 0 40px;color:var(--pulse);font-weight:700;text-decoration:none}
  main.wrap{padding-bottom:10px}
</style>
</head>
<body>
<header>
  <div class="wrap">
    <a class="logo" href="${lang === "fa" ? "/" : "/" + lang}"><img src="/assets/icon-192.png" alt="" onerror="this.style.display='none'">${L.logo}</a>
  </div>
</header>
<main class="wrap">
  <div class="art-meta">
    <span class="badge">${escHtml(L.brand)}</span>
    <span>${escHtml(dateDisplay)}</span>
  </div>
  <h1${titleNeeds ? ' dir="auto" data-tr="1"' : ""}>${escHtml(title)}</h1>
  ${mediaHtml}
  <div class="art-body">${bodyHtml}</div>
  <div class="actions">
    ${tgBtn}
    <a class="wa" href="${escHtml(waShare)}" target="_blank" rel="noopener">${escHtml(L.wa)}</a>
    <a class="tg" href="${escHtml(tgShare)}" target="_blank" rel="noopener">${escHtml(L.tg)}</a>
    <a class="x" href="${escHtml(xShare)}" target="_blank" rel="noopener">X</a>
  </div>
  <a class="home-link" href="${lang === "fa" ? "/" : "/" + lang}">${escHtml(L.back)}</a>
</main>
<footer>
  ${escHtml(L.foot)} · <a href="https://telegram.me/pulseiran24" target="_blank" rel="noopener">${escHtml(L.tgchan)}</a>
</footer>
${trScript}
</body>
</html>`;

  return new Response(html, { headers: { "Content-Type": "text/html; charset=UTF-8" } });
}

function notFoundArticlePage() {
  const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>خبر یافت نشد | Pulse Iran 24</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<style>
  body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:#0D1117;color:#E9EDF2;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:20px}
  h1{font-size:1.3rem;margin-bottom:10px}
  p{color:#8B96A5;margin-bottom:22px}
  a{color:#FF2D4A;font-weight:700;text-decoration:none}
</style>
</head>
<body>
  <div>
    <h1>این خبر دیگر در دسترس نیست</h1>
    <p>ممکن است حذف شده یا آدرس اشتباه باشد.</p>
    <a href="/">بازگشت به صفحه اصلی پالس ایران ۲۴</a>
  </div>
</body>
</html>`;
  /* v106: هدر noindex کنار متاتگ — بعضی خزنده‌ها هدر را زودتر می‌بینند */
  return new Response(html, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=UTF-8", "X-Robots-Tag": "noindex" }
  });
}


/* شمارنده بازدید و لایک (اختیاری).
   بدون تنظیمات اضافه: پاسخ خالی → شمارنده در سایت مخفی می‌شود (بدون خطا).
   اختیاری: در تنظیمات Pages یک KV binding با نام PULSE_STATS اضافه کنید
   تا شمارنده بازدید و لایک دوباره فعال شود. */

async function handleStats(url, env) {
  const kv = env.PULSE_STATS;
  const action = url.searchParams.get("action") || "get";
  if (!kv) return new Response("{}", { headers: JSON_HEADERS });

  try {
    if (action === "visit" || action === "get") {
      let visits = parseInt(await kv.get("visits") || "0", 10);
      if (action === "visit") {
        /* v82: به‌جای یک put در هر بازدید، هر ۲۵ بازدید یک‌بار نوشته می‌شود.
           عدد نمایش‌داده‌شده همیشه درست است؛ فقط ذخیره‌ی نهایی دسته‌ای است. */
        VISIT_PENDING += 1;
        if (VISIT_PENDING >= VISIT_FLUSH_AT) {
          const add = VISIT_PENDING;
          VISIT_PENDING = 0;
          visits += add;
          try { await kv.put("visits", String(visits)); } catch (e) {}
        } else {
          visits += VISIT_PENDING;
        }
      }
      return new Response(JSON.stringify({ visits }), { headers: JSON_HEADERS });
    }
    if (action === "likes") {
      const ids = (url.searchParams.get("ids") || "").split(",").filter(Boolean).slice(0, 30);
      const likes = {};
      for (const id of ids) likes[id] = parseInt(await kv.get("like:" + id) || "0", 10);
      return new Response(JSON.stringify({ likes }), { headers: JSON_HEADERS });
    }
    if (action === "like") {
      const id = (url.searchParams.get("id") || "").slice(0, 80);
      if (!id) return new Response("{}", { headers: JSON_HEADERS });
      const n = parseInt(await kv.get("like:" + id) || "0", 10) + 1;
      await kv.put("like:" + id, String(n));
      return new Response(JSON.stringify({ likes: n }), { headers: JSON_HEADERS });
    }
  } catch (e) { /* پایین می‌رود */ }
  return new Response("{}", { headers: JSON_HEADERS });
}

/* ---------- فرم تماس (Web3Forms) ---------- */

async function handleContact(request, env) {
  let fields = {};
  try {
    const body = await request.text();
    fields = Object.fromEntries(new URLSearchParams(body));
  } catch (e) {
    return new Response("bad request", { status: 400 });
  }

  /* تله ضد ربات: اگر پر شده بود، وانمود به موفقیت */
  if (fields["bot-field"]) return new Response("ok", { status: 200 });

  const message = (fields.message || "").trim();
  if (!message) return new Response("empty", { status: 400 });

  const name  = (fields.name  || "").trim().slice(0, 120) || "ناشناس";
  const email = (fields.email || "").trim().slice(0, 160);
  const text  = message.slice(0, 3000);

  /* پیام‌ها هیچ‌جا ذخیره نمی‌شوند — فقط عبور می‌کنند.
     تا انتشار Datenschutzerklärung این عمدی است. */
  const stamp = new Date().toISOString().replace("T", " ").slice(0, 16);
  const plain =
    "📩 پیام تازه از فرم تماس\n\n" +
    "نام: " + name + "\n" +
    (email ? "ایمیل: " + email + "\n" : "") +
    "زمان: " + stamp + " UTC\n\n" +
    text;

  const jobs = [];

  /* کانال ۱ — تلگرام */
  const tgToken = env && env.TELEGRAM_BOT_TOKEN;
  const tgChat  = env && env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChat) {
    jobs.push(
      fetch("https://api.telegram.org/bot" + tgToken + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChat,
          text: plain.slice(0, 4000),
          disable_web_page_preview: true
        })
      }).then(r => r.ok)
    );
  }

  /* کانال ۲ — Resend */
  const rsKey = env && env.RESEND_API_KEY;
  const rsTo  = env && env.CONTACT_TO;
  if (rsKey && rsTo) {
    const rsFrom = (env && env.CONTACT_FROM) || "Pulse Iran 24 <kontakt@pulseiran24.com>";
    const payload = {
      from: rsFrom,
      to: [rsTo],
      subject: "پیام تازه از سایت پالس ایران ۲۴ — " + name,
      text: plain
    };
    /* اگر فرستنده ایمیل داده بود، پاسخ‌دادن مستقیم ممکن شود */
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) payload.reply_to = email;

    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + rsKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }).then(r => r.ok)
    );
  }

  if (!jobs.length) return new Response("contact not configured", { status: 503 });

  /* هر دو موازی می‌روند. اگر دست‌کم یکی رساند، برای کاربر موفق است. */
  const results = await Promise.allSettled(jobs);
  const delivered = results.some(r => r.status === "fulfilled" && r.value === true);

  return new Response(delivered ? "ok" : "send failed", { status: delivered ? 200 : 502 });
}


/* ---------- پادکست خبرگزاری‌های معتبر ----------
   فهرست فیدهای عمومی RSS. هر فیدی که کار کند نشان داده می‌شود؛
   فیدهای خراب/در دسترس‌نبودن نادیده گرفته می‌شوند (بدون لینک شکسته).
   کش ۳۰ دقیقه‌ای در KV تا فشار کمی به سرورها وارد شود. */
const PODCAST_FEEDS = [
  { name: "رادیو فردا", lang: "fa", url: "https://feeds.soundcloud.com/users/soundcloud:users:8262006/sounds.rss" },
  { name: "Tagesschau in 100 Sekunden", lang: "de", url: "https://www.tagesschau.de/tagesschau_in_100_sekunden/podcast-ts100-audio-100~podcast.xml" },
  { name: "BBC Global News", lang: "en", url: "https://podcasts.files.bbci.co.uk/p02nq0gn.rss" },
  { name: "The Guardian — Today in Focus", lang: "en", url: "https://www.theguardian.com/news/series/todayinfocus/podcast.xml" }
]

function parseLatestEpisode(xml) {
  const itemMatch = xml.match(/<item[\s\S]*?<\/item>/i);
  const block = itemMatch ? itemMatch[0] : "";
  if (!block) return null;
  const enc = block.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*>/i);
  const audio = enc ? enc[1] : "";
  if (!audio) return null;
  let title = "";
  const t = block.match(/<title>([\s\S]*?)<\/title>/i);
  if (t) title = t[1].replace(/<!\[CDATA\[/g, "").replace(/\]\]>/g, "").trim();
  let date = "";
  const d = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
  if (d) date = d[1].trim();
  return { audio: audio, title: title, date: date };
}

async function handlePodcasts(env, ctx) {
  const CACHE_KEY = "podcasts:latest:v4";
  const kv = env && env.PULSE_STATS;
  /* v82: اول کش لبه (رایگان)، بعد کش KV — نوشتن در KV حداکثر ساعتی یک‌بار */
  const edge = await edgeGet(CACHE_KEY);
  if (edge) return new Response(edge, { headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=900" } });
  if (kv) {
    try {
      const cached = await kv.get(CACHE_KEY);
      if (cached) {
        await edgePut(CACHE_KEY, cached, 900, ctx);
        return new Response(cached, { headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=900" } });
      }
    } catch (e) {}
  }
  const items = [];
  await Promise.all(PODCAST_FEEDS.map(async (f) => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      const r = await fetch(f.url, {
        headers: { "user-agent": "Mozilla/5.0 (compatible; PulseIran24/1.0)" },
        signal: ctrl.signal,
        cf: { cacheTtl: 900, cacheEverything: true }
      });
      clearTimeout(timer);
      if (!r.ok) return;
      const xml = await r.text();
      const ep = parseLatestEpisode(xml);
      if (ep) items.push({ name: f.name, lang: f.lang, title: ep.title, audio: ep.audio, date: ep.date });
    } catch (e) {}
  }));
  const body = JSON.stringify({ ok: true, items: items });
  if (items.length) {
    await edgePut(CACHE_KEY, body, 900, ctx);
    if (kv && ctx && ctx.waitUntil && kvThrottleOk("podcasts", 3600)) {
      try { ctx.waitUntil(kv.put(CACHE_KEY, body, { expirationTtl: 7200 })); } catch (e) {}
    }
  }
  return new Response(body, { headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=900" } });
}


/* ---------- قیمت لحظه‌ای بازار (رمزارز + طلای جهانی) ----------
   منبع: CoinGecko (رایگان، بدون کلید). کش ۳ دقیقه در KV.
   جای نرخ ارز آزاد ایران خالی است تا با کلید ایرانی اضافه شود. */
const RATE_COINS = [
  { cc: "BTC",  name: "بیت‌کوین", sym: "₿" },
  { cc: "ETH",  name: "اتریوم",   sym: "Ξ" },
  { cc: "USDT", name: "تتر",      sym: "₮" },
  { cc: "PAXG", name: "طلا (اونس)", sym: "🥇" }
];

async function handleRates(env, ctx) {
  const CACHE_KEY = "rates:latest:v2";
  /* v82: قیمت‌ها فقط روی لبه کش می‌شوند — هیچ نوشتنی در KV.
     (تا ۲۸۸ put در روز صرفه‌جویی) */
  const edge = await edgeGet(CACHE_KEY);
  if (edge) return new Response(edge, { headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=180" } });
  let items = [];

  // منبع اول: CryptoCompare (قیمت + درصد تغییر، بدون کلید)
  try {
    const syms = RATE_COINS.map(c => c.cc).join(",");
    const url = "https://min-api.cryptocompare.com/data/pricemultifull?fsyms=" + syms + "&tsyms=USD";
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(url, { headers: { "accept": "application/json", "user-agent": "Mozilla/5.0 (compatible; PulseIran24/1.0)" }, signal: ctrl.signal, cf: { cacheTtl: 180 } });
    clearTimeout(timer);
    if (r.ok) {
      const data = await r.json();
      const raw = data && data.RAW;
      if (raw) {
        for (const c of RATE_COINS) {
          const d = raw[c.cc] && raw[c.cc].USD;
          if (d && typeof d.PRICE === "number") {
            items.push({ name: c.name, sym: c.sym, price: d.PRICE, change: (typeof d.CHANGEPCT24HOUR === "number") ? d.CHANGEPCT24HOUR : null, unit: "USD" });
          }
        }
      }
    }
  } catch (e) {}

  // منبع پشتیبان: Coinbase (فقط قیمت) اگر اولی خالی بود
  if (!items.length) {
    for (const c of RATE_COINS) {
      try {
        const r = await fetch("https://api.coinbase.com/v2/prices/" + c.cc + "-USD/spot", { headers: { "accept": "application/json" }, cf: { cacheTtl: 180 } });
        if (r.ok) {
          const d = await r.json();
          const p = d && d.data && parseFloat(d.data.amount);
          if (p) items.push({ name: c.name, sym: c.sym, price: p, change: null, unit: "USD" });
        }
      } catch (e) {}
    }
  }

  const body = JSON.stringify({ ok: true, items: items });
  if (items.length) await edgePut(CACHE_KEY, body, 180, ctx);
  return new Response(body, { headers: { ...JSON_HEADERS, "Cache-Control": items.length ? "public, max-age=180" : "no-store" } });
}


/* ============================================================
   خبر دستی — مستقل از تلگرام  (build v65)
   ذخیره در KV: PULSE_STATS
     manual_posts        → آرایه‌ی کامل خبرهای دستی (جدیدترین اول)
     article:{id}        → همان خبر برای صفحه‌ی اختصاصی /news/{id}
     article_index       → فهرست کل خبرها (آرشیو + sitemap + rss)
   احراز هویت: Environment variable با نام ADMIN_TOKEN در تنظیمات Pages.
   اگر ADMIN_TOKEN تنظیم نشده باشد، پنل غیرفعال است (۵۰۳).
   ============================================================ */

const SITE_ORIGIN = "https://pulseiran24.com";
/* v115: خبرهایی که با گیت‌هاب منتشر می‌شوند (بدون KV و ADMIN_TOKEN).
   در صفحهٔ اصلی، صفحهٔ خبر، آرشیو، sitemap و rss می‌آیند؛ در فهرست /admin نیستند
   و ویرایش یا حذفشان فقط از همین آرایه است. embed = پست ویدیویی کانال تلگرام خودمان. */
const REPO_POSTS = [
  {
    "text": "ترامپ: حملات تازه به ایران بسیار بزرگ‌تر از عملیات‌های پیشین بود\n\nدونالد ترامپ، رئیس‌جمهور آمریکا، گفت ابعاد حملات تازهٔ آمریکا و اسرائیل به ایران عملیات‌های پیشین را «کوچک» جلوه می‌دهد.\n\nبه گزارش سی‌ان‌ان، ترامپ هم‌زمان پاسخ گستردهٔ ایران در منطقه را کم‌اهمیت خواند. مقایسهٔ ابعاد حملات، گفتهٔ خود ترامپ است و پالس ایران ۲۴ تأیید مستقلی برای آن ندارد.\n\nگادی آیزنکوت، نخست‌وزیر اسرائیل، نیز به گزارش ای‌بی‌سی نیوز استرالیا گفته است این عملیات ممکن است «طولانی» شود.\n\n🔹 زمینه\nارتش اسرائیل پیش‌تر از مشارکت بیش از ۲۰۰ هواپیما در موج گستردهٔ حملات خبر داده بود. پاسخ موشکی و پهپادی ایران نیز به کشته شدن افرادی در ریاض، کویت و دبی انجامیده است. سرنوشت مجتبی خامنه‌ای همچنان تأیید نشده است.\n\n📌 منابع: سی‌ان‌ان، ای‌بی‌سی نیوز استرالیا، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798901411000",
    "published": "2027-01-02T14:50:11Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798901411000.jpg"
  },
  {
    "text": "اتحادیهٔ اروپا حملات تازه به ایران را تهدیدی برای صلح خواند و خواستار بازگشت به دیپلماسی شد\n\nرئیس کمیسیون اروپا، اورزولا فن‌در‌لاین، ازسرگیری حملات به ایران را تهدیدی برای صلح و ثبات خواند و هم‌زمان تأکید کرد که ایران هرگز نباید به سلاح هسته‌ای دست یابد.\n\nبه گزارش سی‌بی‌اس نیوز، فن‌در‌لاین و آنتونیو کاستا، رئیس شورای اروپا، از همهٔ طرف‌ها خواستند «حداکثر خویشتن‌داری» را نشان دهند و به دیپلماسی بازگردند.\n\nآن‌ها دربارهٔ امارات و عربستان سعودی نیز گفتند این دو کشور درگیر جنگی شده‌اند که جنگ آن‌ها نیست.\n\n🔹 زمینه\nبقایای موشک‌ها و پهپادهای رهگیری‌شدهٔ ایران در دبی، ریاض و کویت کشته بر جا گذاشته است. تهران پیش‌تر خواستار نشست اضطراری شورای امنیت سازمان ملل شده بود.\n\n📌 منابع: سی‌بی‌اس نیوز، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798897843000",
    "published": "2027-01-02T13:50:43Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798897843000.jpg"
  },
  {
    "text": "ایران بسته ماندن آسمان خود را تا ظهر یکشنبه تمدید کرد؛ ایرفرانس پروازهای دبی و بیروت را لغو کرد\n\nایران بسته ماندن حریم هوایی خود را تا ظهر یکشنبه ۳ ژانویه تمدید کرد و شرکت‌های هواپیمایی بیشتری پروازهای خاورمیانه را لغو کردند.\n\nاین خبر را سی‌بی‌اس نیوز گزارش کرده است. بر اساس همین گزارش:\n\n▪️ ایرفرانس پروازهای دبی، تل‌آویو و بیروت را دست‌کم برای دو روز لغو کرده است.\n▪️ مصرایر پروازهای خود به شش مقصد را تعلیق کرده است.\n▪️ سوریه پروازهای ورودی و خروجی دمشق را ۲۴ ساعت متوقف کرده است.\n\nپیش‌تر عراق نیز آسمان خود را برای ۲۴ ساعت بسته بود و قطر ایرویز و سعودیه بخشی از پروازهای منطقه را لغو کرده بودند.\n\nمسافران پیش از رفتن به فرودگاه باید وضعیت پرواز را از شرکت هواپیمایی بپرسند، چون برنامه‌ها ممکن است تغییر کند.\n\n📌 منابع: سی‌بی‌اس نیوز، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798897813000",
    "published": "2027-01-02T13:50:13Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798897813000.jpg"
  },
  {
    "text": "عربستان: سقوط بقایای دو موشک بالستیک ایران در ریاض ۱۲ کشته و ۱۳ زخمی بر جا گذاشت\n\nسازمان دفاع مدنی عربستان سعودی اعلام کرد سقوط بقایای دو موشک بالستیک شلیک‌شده از ایران در جنوب ریاض، ۱۲ کشته و ۱۳ زخمی بر جا گذاشته است.\n\nبه گفتهٔ این سازمان، موشک‌ها رهگیری شده بودند و تلفات را بقایای آن‌ها ایجاد کرده است. آسوشیتدپرس گزارش داد بقایا روی کارگاه‌های مبلمان و لوازم خانگی افتاده و خسارت مادی هم به بار آورده است.\n\nملیت قربانیان در گزارش‌هایی که بررسی کردیم اعلام نشده است.\n\n🔹 ادعای سپاه\nسپاه پاسداران مدعی شد رادار و پدافند هوایی آمریکا را در پایگاه الخرج عربستان و پایگاه عریفجان کویت هدف گرفته است. آسوشیتدپرس می‌گوید نتوانسته این ادعا را تأیید کند.\n\n🔹 زمینه\nسفارت آمریکا در ریاض نیز ساعاتی پیش‌تر هدف حمله قرار گرفته بود.\n\n📌 منابع: دفاع مدنی عربستان به نقل از آسوشیتدپرس و خبرگزاری فرانسه، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798894494000",
    "published": "2027-01-02T12:54:54Z",
    "photo": "/assets/archive/riyadh.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798894494000.jpg"
  },
  {
    "text": "صدای منتسب به وحیدی در تلویزیون ایران کشته شدن او و خامنه‌ای را رد کرد؛ تأیید مستقل نیست\n\nتلویزیون حکومتی ایران روز شنبه گفت‌وگویی تلفنی پخش کرد که آن را زنده و با احمد وحیدی، فرماندهٔ سپاه پاسداران، معرفی کرد؛ گوینده در این تماس گزارش‌های کشته شدن خود و مجتبی خامنه‌ای را رد کرد.\n\nبه گزارش وب‌سایت کلش‌ریپورت، هنگام پخش صدا تنها عکسی ثابت از وحیدی روی صفحه بود و تصویر زنده‌ای از او نشان داده نشد. او گفت همین گفت‌وگو نشان می‌دهد دشمن تا چه اندازه دروغ می‌گوید. ام‌تی‌وی لبنان نیز سخنان او را بازتاب داده است.\n\n🔹 ادعای منابع اسرائیلی\nکانال ۱۲ اسرائیل پیش‌تر به نقل از منابع اسرائیلی گزارش داده بود خامنه‌ای و وحیدی در حمله به پناهگاهی در مشهد کشته شده‌اند. اسرائیل این خبر را رسماً تأیید نکرده و ارتش این کشور می‌گوید نتیجهٔ حمله هنوز در حال بررسی است.\n\n🔹 موضع تهران دربارهٔ خامنه‌ای\nبه گزارش تایمز اسرائیل، گفته می‌شود عباس عراقچی، وزیر امور خارجه، به رهبران منطقه گفته است خامنه‌ای زنده است.\n\n⚠️ چه چیزی روشن نیست؟\nدر گزارش‌هایی که بررسی کردیم، تأیید مستقلی برای هویت صدای پخش‌شده نیامده است. تصویر یا صدای تازه‌ای از خامنه‌ای نیز گزارش نشده و سرنوشت او همچنان نامعلوم است.\n\n📌 منابع: کلش‌ریپورت، ام‌تی‌وی لبنان، تایمز اسرائیل به نقل از کانال ۱۲، آسوشیتدپرس، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798894464000",
    "published": "2027-01-02T12:54:24Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798894464000.jpg"
  },
  {
    "text": "وزارت بهداشت ایران: دست‌کم ۹۷ نفر در حملات تازه کشته شدند؛ ۲۵ کودک در میان قربانیان\n\nوزارت بهداشت ایران اعلام کرد دست‌کم ۹۷ نفر در حملات تازهٔ آمریکا و اسرائیل کشته و ۳۸۹ نفر زخمی شده‌اند.\n\nآسوشیتدپرس این آمار را گزارش کرده و نوشته است ۲۵ کودک نیز در این آمار هستند. رقمی که سی‌ان‌ان ساعاتی پیش بر پایهٔ رسانه‌های حکومتی ایران اعلام کرده بود، دست‌کم ۳۷ کشته بود.\n\n🔹 تلفات در عراق\nبر اساس همین گزارش، دست‌کم ۲۸ نفر نیز در حملات به نقاط مختلف عراق کشته و ۱۲۰ نفر زخمی شده‌اند.\n\n⚠️ آمار ایران را یک نهاد رسمی این کشور اعلام کرده و تأیید مستقل آن در گزارش‌هایی که بررسی کردیم نیامده است. این ارقام ممکن است تغییر کند.\n\n📌 منبع: وزارت بهداشت ایران به نقل از آسوشیتدپرس، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798894434000",
    "published": "2027-01-02T12:53:54Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798894434000.jpg"
  },
  {
    "text": "اسرائیل تأسیسات غنی‌سازی نطنز را هدف گرفت؛ ایران از حمله به اصفهان هم خبر داد\n\nارتش اسرائیل روز شنبه اعلام کرد حملاتی گسترده به تأسیسات نطنز، بزرگ‌ترین مرکز غنی‌سازی اورانیوم ایران، انجام می‌دهد.\n\nسازمان انرژی اتمی ایران نیز حمله به نطنز را اعلام کرد. ارتش اسرائیل مدعی است ایران این مرکز را پنهانی بازسازی می‌کرد، اما در گزارش‌هایی که بررسی کردیم مدرکی برای این ادعا ارائه نشده است.\n\n🔹 اصفهان و فردو\nآژانس بین‌المللی انرژی اتمی اعلام کرد ایران به این نهاد خبر داده که مجتمع هسته‌ای اصفهان نیز بامداد شنبه هدف حمله قرار گرفته است. به گفتهٔ ایران، سطح تشعشع در بیرون از مجتمع بالا نرفته است. تهران پیش‌تر گزارش مشابهی دربارهٔ فردو به آژانس داده بود.\n\n❓ وضعیت تشعشع در نطنز\nدر گزارش‌هایی که بررسی کردیم، هنوز اطلاعاتی از ایران یا آژانس دربارهٔ سطح تشعشع در اطراف نطنز نیامده است. میزان خسارت نیز روشن نیست.\n\n📌 منابع: آسوشیتدپرس، ایران اینترنشنال، وب‌سایت israel.com، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798894404000",
    "published": "2027-01-02T12:53:24Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798894404000.jpg"
  },
  {
    "text": "ارتش کویت: سه نفر بر اثر سقوط بقایای رهگیری حملات ایران کشته شدند\n\nارتش کویت اعلام کرد سه نفر بر اثر سقوط بقایای ناشی از رهگیری حملات ایران در این کشور کشته و سه نفر زخمی شدند.\n\nبه گزارش شبکهٔ ABC استرالیا، هر سه قربانی شهروند مصر بودند. مقام‌های کویتی می‌گویند ایران تأسیسات غیرنظامی و مناطق مسکونی را هدف گرفته است.\n\nخلیج تایمز در گزارشی دیرتر نوشت بیمارستان‌های کویت ۹ مجروح این حملات را درمان کرده‌اند.\n\n🔹 سفارت آمریکا در دوحه\nوزارت کشور قطر نیز اعلام کرد یک پهپاد سفارت آمریکا در دوحه را هدف گرفته و کسی آسیب ندیده است.\n\n📌 منابع: ایران اینترنشنال، ABC استرالیا، خلیج تایمز، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798894374000",
    "published": "2027-01-02T12:52:54Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798894374000.jpg"
  },
  {
    "text": "اسرائیل به آمریکا گفته مجتبی خامنه‌ای احتمالاً کشته شده است؛ مرگ او تأیید نشده\n\nآکسیوس گزارش داد اسرائیل به آمریکا گفته است که به باور این کشور مجتبی خامنه‌ای، رهبر جمهوری اسلامی، در حملهٔ هوایی اسرائیل کشته شده است.\n\nیک مقام اسرائیلی که نامش اعلام نشده نیز به شبکهٔ کان گفت به باور اسرائیل او در حملهٔ مشهد کشته شده است. یک مقام آمریکایی به آکسیوس گفت ساختمان هدف کاملاً ویران شده و اگر خامنه‌ای در آن بوده باشد، زنده نمانده است.\n\n🔹 موضع رسمی ارتش اسرائیل\nافی دفرین، سخنگوی ارتش اسرائیل، هدف قرار گرفتن خامنه‌ای در مشهد را تأیید کرد، اما نگفت او کشته یا زخمی شده است. ارتش اسرائیل می‌گوید نتیجهٔ حمله را بررسی می‌کند.\n\n🔹 کانال منتسب به خامنه‌ای\nبه گزارش ایران اینترنشنال، کانال تلگرام رسمی خامنه‌ای پس از اعلام اسرائیل آیاتی از قرآن منتشر کرد، بی‌آنکه به حملات یا وضعیت او اشاره کند.\n\n⚠️ این گزارش‌ها برداشت مقام‌های اسرائیلی را بازتاب می‌دهد و تأیید مرگ خامنه‌ای نیست. در گزارش‌هایی که بررسی کردیم، بیانیهٔ رسمی ایران دربارهٔ وضعیت او نیامده است.\n\n📌 منابع: آکسیوس به نقل از گلف نیوز، شبکهٔ کان به نقل از ترکیه تودی، ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798887562000",
    "published": "2027-01-02T10:59:22Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798887562000.jpg"
  },
  {
    "text": "قطر فعالیت بندرهای راس لفان و مسیعید را متوقف کرد؛ همهٔ کشتی‌ها باید خارج شوند\n\nشرکت دولتی قطر انرژی روز شنبه فعالیت بندرهای راس لفان و مسیعید را تا اطلاع بعدی متوقف کرد و به همهٔ کشتی‌ها، از جمله نفتکش‌ها و کشتی‌های حمل گاز، دستور داد فوراً بندر را ترک کنند.\n\nبه گزارش خبرگزاری آلمان، این شرکت دلیل تصمیم خود را «تهدید مستقیم» علیه بندرهای منطقه اعلام کرده و گفته است وضعیت را از نزدیک دنبال می‌کند.\n\nراس لفان از مهم‌ترین مراکز صادرات گاز طبیعی مایع در جهان است و قطر یکی از بزرگ‌ترین صادرکنندگان این محصول به شمار می‌رود.\n\n🔹 بندر صحار عمان\nدو منبع به رویترز گفتند بندر صحار در عمان نیز از کشتی‌ها خواسته است به آب‌های بین‌المللی بروند.\n\n🔹 زمینه\nسپاه پاسداران پیش‌تر تهدید کرده بود پایانه‌هایی را که پس از ساعت ۱۷ شنبه به وقت تهران به نفتکش‌ها اجازهٔ پهلوگیری بدهند، هدف قرار می‌دهد.\n\n📌 منابع: خبرگزاری آلمان، رویترز به نقل از ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798887532000",
    "published": "2027-01-02T10:58:52Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798887532000.jpg"
  },
  {
    "text": "پیام منتسب به احمد وحیدی پس از حملات: مردم ایران پایان جنگ را تعیین می‌کنند\n\nحسابی در ایکس که به احمد وحیدی، فرماندهٔ سپاه پاسداران، نسبت داده می‌شود، پس از حملات تازه پیامی منتشر کرد که می‌گوید زمان پایان جنگ را تنها مردم ایران تعیین می‌کنند.\n\nایران اینترنشنال این پیام را گزارش کرده است. رسانه‌های اسرائیلی وای‌نت و کانال ۱۲ نیز آن را بازتاب داده‌اند.\n\nاین پیام پس از آن منتشر شد که ترامپ به نیویورک تایمز گفت احتمال کشته شدن وحیدی و مجتبی خامنه‌ای «۵۰-۵۰، شاید ۷۰-۳۰» است.\n\n❓ آیا این پیام زنده بودن او را ثابت می‌کند؟\nخیر. معلوم نیست چه کسی پیام را نوشته و چه زمانی تهیه شده است. در گزارش‌هایی که بررسی کردیم، تصویر یا صدای تازه‌ای از وحیدی نیامده است.\n\n⚠️ کشته شدن یا زنده بودن وحیدی تأیید مستقل ندارد.\n\n📌 منابع: ایران اینترنشنال، وای‌نت و کانال ۱۲ اسرائیل به نقل از israel.com، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798887502000",
    "published": "2027-01-02T10:58:22Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798887502000.jpg"
  },
  {
    "text": "سی‌ان‌ان: دست‌کم ۳۷ نفر در حملات تازه به ایران کشته شدند؛ آمار مستقل نیست\n\nسی‌ان‌ان بر پایهٔ گزارش رسانه‌های وابسته به حکومت ایران اعلام کرد دست‌کم ۳۷ نفر در حملات تازهٔ آمریکا و اسرائیل به ایران کشته و ده‌ها نفر دیگر زخمی شده‌اند.\n\nخبرگزاری فرانسه نیز به نقل از رسانه‌های حکومتی ایران از این ارقام خبر داده است:\n▪️ استان فارس: ۱۳ کشته\n▪️ مشهد: دست‌کم ۸ کشته\n▪️ بندرعباس: دست‌کم ۴ کشته\n\n⚠️ این ارقام از رسانه‌های حکومتی ایران می‌آید و تأیید مستقل ندارد. آمار نهایی منتشر نشده و ممکن است این اعداد تغییر کند. قطع گستردهٔ اینترنت نیز بررسی مستقل را دشوار کرده است.\n\n📌 منابع: سی‌ان‌ان به نقل از ABC استرالیا، خبرگزاری فرانسه به نقل از مالی میل، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798887472000",
    "published": "2027-01-02T10:57:52Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798887472000.jpg"
  },
  {
    "text": "عراق آسمان خود را ۲۴ ساعت بست؛ قطر ایرویز و سعودیه پروازهای منطقه را لغو کردند\n\nعراق پس از آغاز حملات تازه به ایران و پاسخ موشکی تهران، حریم هوایی خود را برای ۲۴ ساعت بست.\n\nخبرگزاری فرانسه این خبر را به نقل از رسانهٔ دولتی عراق گزارش کرده است.\n\n🔹 قطر ایرویز\nبه گزارش ایران اینترنشنال، این شرکت پروازهای خود به عراق، کویت، بحرین، دمشق، امان و بیروت را لغو کرد. شماری از پروازهای دوحه به لندن، منچستر، پاریس، سائوپائولو و دالاس نیز از شنبه تا دوشنبه لغو شده است.\n\n🔹 سعودیه\nبر اساس گزارش نیوزکورد، هواپیمایی سعودیه پروازهای خود به کویت، ابوظبی، دبی، دوحه و بحرین را تا ساعت ۸ صبح یکشنبه به وقت گرینویچ لغو کرده است.\n\nمسافران پیش از رفتن به فرودگاه باید وضعیت پرواز را از شرکت هواپیمایی بپرسند، چون برنامه‌ها ممکن است تغییر کند.\n\n📌 منابع: خبرگزاری فرانسه به نقل از مالی میل، ایران اینترنشنال، نیوزکورد، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798887442000",
    "published": "2027-01-02T10:57:22Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798887442000.jpg"
  },
  {
    "text": "ارتش اسرائیل: بیش از ۲۰۰ هواپیما در موج گستردهٔ حملات به ایران شرکت کردند\n\nارتش اسرائیل اعلام کرد بیش از ۲۰۰ هواپیمای نیروی هوایی این کشور در موجی گسترده از حملات، اهدافی را در غرب و مرکز ایران هدف گرفته‌اند.\n\nبه گزارش جروزالم پست، ارتش اسرائیل می‌گوید صدها مهمات روی اهدافی از جمله پرتابگرهای موشک، سامانه‌های پدافند هوایی و مراکز فرماندهی موشک‌های بالستیک ریخته شده است. این ارتش همچنین مدعی است فرماندهان ارشد یگان‌های موشکی و پدافند هوایی ایران هدف قرار گرفته‌اند. نام آن‌ها در گزارش‌هایی که بررسی کردیم نیامده است.\n\n❓ رقم ۵۰۰ هدف\nدر شبکه‌های اجتماعی از حمله به حدود ۵۰۰ هدف سخن گفته می‌شود. ما این رقم را در گزارش‌های مربوط به حملات امروز پیدا نکردیم. جروزالم پست همین عدد را در گزارش حملات ۲۸ فوریهٔ ۲۰۲۶ آورده بود.\n\n⚠️ این آمار را یکی از طرف‌های جنگ اعلام کرده و تأیید مستقل ندارد.\n\n📌 منابع: ارتش اسرائیل به نقل از جروزالم پست و خبرگزاری IANS، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798884681000",
    "published": "2027-01-02T10:11:21Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798884681000.jpg"
  },
  {
    "text": "بلومبرگ: ارتش آمریکا حمایت امنیتی از عبور کشتی‌ها در تنگهٔ هرمز را تعلیق کرد\n\nارتش آمریکا روز شنبه به شرکت‌های کشتیرانی خبر داد که حمایت امنیتی از شناورهای عبوری از تنگهٔ هرمز را پس از حملات تازه به ایران تعلیق کرده است.\n\nرویترز این خبر را به نقل از بلومبرگ گزارش کرده است. منبع بلومبرگ، افرادی در بخش حمل‌ونقل نفت و گاز هستند که نامشان اعلام نشده است.\n\nبر اساس این گزارش، ارتش آمریکا گفته نمی‌تواند ایمنی شناورها و خدمهٔ آن‌ها را تضمین کند و توصیه کرده است هیچ کشتی‌ای از این مسیر عبور نکند. زمانی برای ازسرگیری این حمایت اعلام نشده است.\n\n🔹 موضع سپاه\nسپاه پاسداران نیز تهدید کرده است که هر کشتی عبوری از تنگهٔ هرمز را «هدف مشروع» می‌داند.\n\n📌 منابع: بلومبرگ به نقل از رویترز، لوریان لوژور، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880978000",
    "published": "2027-01-02T09:09:38Z",
    "photo": "/assets/archive/hormuz-satellite.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880978000.jpg"
  },
  {
    "text": "ارتش عراق: سفارت آمریکا در بغداد هدف پنج حملهٔ پهپادی قرار گرفت\n\nارتش عراق اعلام کرد سفارت آمریکا در بغداد صبح شنبه هدف پنج حملهٔ پهپادی قرار گرفته است.\n\nرویترز این خبر را به نقل از ارتش عراق گزارش کرده است. در گزارش‌هایی که بررسی کردیم، از خسارت یا تلفات احتمالی در سفارت و از عامل حمله خبری نیامده است.\n\n🔹 حمله در کربلا\nمرکز اطلاع‌رسانی امنیتی عراق نیز گفت در دومین حمله به استان کربلا چند نفر کشته و زخمی شده‌اند. شمار دقیق قربانیان و عامل این حمله اعلام نشده است.\n\nپیش‌تر سفارت آمریکا در ریاض، پایتخت عربستان، نیز هدف حمله قرار گرفته بود.\n\n📌 منابع: رویترز و مرکز اطلاع‌رسانی امنیتی عراق به نقل از لوریان لوژور، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880948000",
    "published": "2027-01-02T09:09:08Z",
    "photo": "/assets/archive/baghdad-us-embassy.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880948000.jpg"
  },
  {
    "text": "حشد الشعبی: دست‌کم ۱۰ نفر در حملات به مواضع این نیرو در عراق کشته شدند\n\nحشد الشعبی عراق اعلام کرد در حملات بامداد شنبه به مواضع این نیرو دست‌کم ۱۰ نفر کشته و ۱۰ نفر دیگر زخمی شده‌اند.\n\nبه گزارش رویترز، یکی از حملات مقر رئیس ستاد حشد الشعبی را در منطقهٔ سبز بغداد هدف گرفت. این حملات پس از آغاز دور تازهٔ حملات آمریکا و اسرائیل به ایران رخ داد.\n\nحشد الشعبی نگفته است چه کسی مسئول این حملات بوده و عامل آن‌ها به‌طور مستقل مشخص نشده است.\n\n🔹 زمینه\nحشد الشعبی مجموعه‌ای از گروه‌های مسلح است که بخشی از ساختار رسمی امنیتی عراق به شمار می‌رود.\n\n⚠️ آمار کشته‌ها و زخمی‌ها را خود حشد الشعبی اعلام کرده است.\n\n📌 منبع: رویترز به نقل از المانیتور، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880918000",
    "published": "2027-01-02T09:08:38Z",
    "photo": "/assets/archive/baghdad-green-zone.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880918000.jpg"
  },
  {
    "text": "حملهٔ موشکی ایران به اسرائیل؛ مردی ۶۴ ساله در شرق اورشلیم به‌شدت زخمی شد\n\nامدادگران اسرائیلی گفتند مردی ۶۴ ساله بر اثر سقوط قطعات پس از حملهٔ موشکی ایران در محلهٔ سلوان در شرق اورشلیم به‌شدت زخمی شده است.\n\nبه گزارش تایمز اسرائیل، او دچار سوختگی و دودگرفتگی شده و با وضعیت وخیم به بیمارستان منتقل شده است.\n\nخبرگزاری فرانسه نیز به نقل از امدادگران اسرائیلی از زخمی شدن دو نفر در اورشلیم خبر داد.\n\nپلیس اسرائیل گفت نیروهایش به چند محل سقوط مهمات در منطقهٔ اورشلیم اعزام شده‌اند و در پی رهگیری موشک‌ها به دنبال بقایای آن‌ها می‌گردند.\n\n📌 منابع: تایمز اسرائیل، خبرگزاری فرانسه به نقل از لوریان لوژور، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880888000",
    "published": "2027-01-02T09:08:08Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880888000.jpg"
  },
  {
    "text": "سفارت آمریکا در ریاض هدف حمله قرار گرفت؛ گزارش‌ها از آتش‌سوزی در ساختمان\n\nدو مقام آگاه به آسوشیتدپرس گفتند سفارت آمریکا در ریاض، پایتخت عربستان، روز شنبه دست‌کم دو بار هدف قرار گرفته و یکی از آن‌ها از آتش‌سوزی در ساختمان خبر داد.\n\nدیپلمات‌های غربی به خبرگزاری فرانسه گفتند پهپادها سه بار به سفارت اصابت کرده‌اند. خبرگزاری آناتولی اما به نقل از شاهدان از اصابت دو موشک نوشته است.\n\nبه گزارش آناتولی، سفارت پیش‌تر به دلایل امنیتی تخلیه شده بود. هنوز معلوم نیست این حمله تلفاتی داشته است یا نه.\n\n❓ تعداد اصابت‌ها و نوع سلاح در گزارش‌ها متفاوت است.\n\n📌 منابع: آسوشیتدپرس، خبرگزاری فرانسه به نقل از فرانس ۲۴، دیلی صباح، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880193000",
    "published": "2027-01-02T08:56:33Z",
    "photo": "/assets/archive/riyadh.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880193000.jpg"
  },
  {
    "text": "مقام استانی: مجتمع پتروشیمی شازند در استان مرکزی هدف حمله قرار گرفت\n\nیک مقام استانداری مرکزی گفت مجتمع پتروشیمی شازند روز شنبه هدف حملهٔ آمریکا و اسرائیل قرار گرفته است.\n\nایران اینترنشنال این خبر را به نقل از این مقام گزارش کرده است. این رسانه همچنین به نقل از یک مقام استان کرمان از حمله به مجتمع مس خاتون‌آباد و کارخانهٔ تیتانیوم کهنوج خبر داد.\n\n⚠️ این گزارش‌ها به گفتهٔ مقام‌های محلی ایران متکی است. میزان خسارت و تلفات اعلام نشده است. برای گزارش حمله به نیروگاه شازند نیز تأیید مستقلی پیدا نکردیم.\n\n📌 منبع: ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880163000",
    "published": "2027-01-02T08:56:03Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880163000.jpg"
  },
  {
    "text": "آمریکا ایران را به توسعهٔ کلاهک شیمیایی متهم کرد؛ آسوشیتدپرس: مدرکی ارائه نشده است\n\nجی کلیتون، مدیر اطلاعات ملی آمریکا، و جان رتکلیف، رئیس سیا، در بیانیه‌ای مشترک گفتند ایران توسعهٔ کلاهک‌های شیمیایی را سرعت داده است.\n\nآسوشیتدپرس نوشته این دو مقام مدرکی برای ادعای خود ارائه نکرده‌اند. ترامپ نیز ادعای مشابهی را بدون ارائهٔ مدرک مطرح کرده است.\n\n🔹 زمینه\nایران عضو پیمان منع سلاح‌های شیمیایی است و تلاش برای دستیابی به این سلاح‌ها را رد می‌کند. به نوشتهٔ آسوشیتدپرس، موردی از استفادهٔ ایران از سلاح شیمیایی شناخته نشده است.\n\n📌 منابع: آسوشیتدپرس، سی‌بی‌اس، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880133000",
    "published": "2027-01-02T08:55:33Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880133000.jpg"
  },
  {
    "text": "سپاه مدعی حمله به ناوگان پنجم آمریکا در بحرین شد؛ هیچ طرف دیگری تأیید نکرده است\n\nسپاه پاسداران مدعی شد زیرساخت‌های ناوگان پنجم آمریکا در بحرین و سایت‌های راداری و ماهواره‌ای در عمان را هدف قرار داده است.\n\nبه گزارش سی‌بی‌اس، بحرین، عمان و آمریکا این ادعا را تأیید نکرده‌اند. بحرین پیش‌تر حملات ایران را محکوم کرده بود.\n\n⚠️ این خبر ادعای یکی از طرف‌های جنگ است و تأیید مستقلی برای میزان خسارت یا تلفات آن وجود ندارد.\n\n📌 منبع: سی‌بی‌اس، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880103000",
    "published": "2027-01-02T08:55:03Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880103000.jpg"
  },
  {
    "text": "حمله به پایگاه ارتش عراق در الانبار؛ دو نظامی کشته و شش نفر زخمی شدند\n\nارتش عراق اعلام کرد در حملهٔ هوایی به یک پایگاه نظامی در استان الانبار، یک ستوان و یک سرباز کشته و شش نفر زخمی شدند.\n\nارتش عراق نگفته چه کسی مسئول این حمله است و تاکنون عامل آن به‌طور مستقل مشخص نشده است.\n\n📌 منبع: ارتش عراق به نقل از آسوشیتدپرس، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880073000",
    "published": "2027-01-02T08:54:33Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880073000.jpg"
  },
  {
    "text": "ولیعهد عربستان پیش از حملات کوشید ترامپ را از اقدام نظامی منصرف کند\n\nمحمد بن سلمان، ولیعهد عربستان، روز جمعه و پیش از آغاز حملات در گفت‌وگویی تلفنی از دونالد ترامپ خواست به‌جای تشدید تنش، گفت‌وگو با ایران را دنبال کند.\n\nآسوشیتدپرس این خبر را از فردی آگاه نقل کرده و سی‌بی‌اس نیز به نقل از دو منبع از تلاش ولیعهد عربستان برای منصرف کردن ترامپ خبر داده است. نام منابع اعلام نشده است.\n\nکشورهای خلیج فارس هم از واشینگتن خواسته بودند خویشتن‌داری کند.\n\n📌 منابع: آسوشیتدپرس، سی‌بی‌اس، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798880043000",
    "published": "2027-01-02T08:54:03Z",
    "photo": "/assets/archive/riyadh.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798880043000.jpg"
  },
  {
    "text": "امروز چه چیزی تأیید شد و چه چیزی نشد | حملات آمریکا و اسرائیل به ایران\n\nحملات تازهٔ آمریکا و اسرائیل به ایران و پاسخ موشکی تهران تأیید شده است، اما سرنوشت مجتبی خامنه‌ای و شمار نهایی قربانیان همچنان نامعلوم است.\n\n✅ تأییدشده\n▪️ آغاز حملات مشترک آمریکا و اسرائیل به ایران — آسوشیتدپرس، الجزیره\n▪️ استفادهٔ آمریکا از بمب GBU-43 علیه جزیره‌ای ایرانی — سنتکام، آسوشیتدپرس\n▪️ شلیک موشک از ایران به اسرائیل و کشورهای منطقه — آسوشیتدپرس، الجزیره\n▪️ یک کشته و دو زخمی بر اثر سقوط بقایای رهگیری در دبی — دفتر رسانه‌ای دبی\n▪️ قطع تقریباً کامل اینترنت ایران — نت‌بلاکس\n\n🔹 اعلام مقام‌ها یا رسانه‌های رسمی ایران\n▪️ کشته شدن سعید جلیلی — به گزارش آسوشیتدپرس\n▪️ حمله به فردو، بدون افزایش تشعشع در بیرون از تأسیسات — به گزارش آسوشیتدپرس و آژانس\n\n❓ تأییدنشده\n▪️ کشته شدن مجتبی خامنه‌ای و احمد وحیدی — ترامپ آن را محتمل دانسته، تأیید نشده\n▪️ کشته شدن علی باقری کنی — گزارش رسانه‌های ایران، بدون تأیید مستقل\n▪️ کشته شدن غلامحسین محسنی اژه‌ای — بدون تأیید\n▪️ حمله به کوه کلنگ در نزدیکی نطنز — کانال ۱۲ اسرائیل، از منبعی ناشناس\n▪️ حمله به پتروشیمی و نیروگاه شازند اراک — در منابع بررسی‌شده تأیید مستقلی پیدا نشد\n▪️ انهدام وزارت جنگ اسرائیل و اصابت به پایگاه‌های آمریکا — ادعای سپاه، بدون تأیید مستقل\n▪️ آمار دقیق کشته‌ها و زخمی‌ها در ایران — ارقام متفاوت و بدون تأیید مستقل\n\nاین وضعیت تا ساعت ۹:۴۵ صبح شنبه به وقت آلمان است و ممکن است تغییر کند.\n\n📌 تاریخ: ۱۲ دی ۱۴۰۵",
    "link": "/news/1798879607000",
    "published": "2027-01-02T08:46:47Z",
    "photo": "/assets/archive/tehran.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879607000.jpg"
  },
  {
    "text": "آمریکا و اسرائیل دور تازهٔ حملات مشترک به ایران را آغاز کردند\n\nآمریکا و اسرائیل بامداد شنبه ۱۲ دی حملات مشترک تازه‌ای را به ایران آغاز کردند و ایران با شلیک موشک به اسرائیل و اهدافی در منطقه پاسخ داد.\n\nدونالد ترامپ در شبکه‌های اجتماعی از حملهٔ «موشکی، هوایی و پهپادی» به ایران خبر داد. به گزارش الجزیره، انفجارها نخست در مشهد و تهران گزارش شد و خبرنگار این شبکه از انفجار در ۱۱ شهر، از جمله کرج، قم و همدان، خبر داد.\n\nارتش اسرائیل گفت فرماندهان نظامی، محل‌های پرتاب موشک و سامانه‌های پدافند هوایی در مرکز و غرب ایران را هدف گرفته است.\n\n🔹 این عملیات چقدر طول می‌کشد؟\nترامپ به فاکس نیوز گفت حملات به این زودی تمام نمی‌شود. دو فرد آگاه به آسوشیتدپرس گفتند آمریکا برای چند روز هدف در اختیار دارد. یک مقام نظامی اسرائیل نیز گفت تغییر حکومت هدف این عملیات نیست.\n\n🔹 پاسخ تهران\nمسعود پزشکیان، رئیس‌جمهور ایران، حملات را محکوم کرد و وعدهٔ پاسخی کوبنده داد.\n\n📌 منابع: آسوشیتدپرس، الجزیره، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879562000",
    "published": "2027-01-02T08:46:02Z",
    "photo": "/assets/archive/tehran.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879562000.jpg"
  },
  {
    "text": "مجتبی خامنه‌ای هدف حمله بود؛ سرنوشت او هنوز معلوم نیست\n\nچهار منبع به آسوشیتدپرس گفتند مجتبی خامنه‌ای، رهبر جمهوری اسلامی، و چند مقام ارشد دیگر از اهداف موج نخست حملات اسرائیل بوده‌اند، اما سرنوشت او هنوز معلوم نیست.\n\nآکسیوس به نقل از سه منبع گزارش داد حمله در مشهد انجام شده است. تایمز اسرائیل نیز نوشت ارتش اسرائیل هدف قرار گرفتن او را تأیید کرده، بی‌آنکه از نتیجه خبر دهد.\n\nترامپ به نیویورک تایمز گفت احتمال کشته شدن خامنه‌ای و فرماندهٔ سپاه «۵۰-۵۰، شاید ۷۰-۳۰» است. او گفته انتظار دارد ظرف ۲۴ تا ۴۸ ساعت نتیجه روشن شود.\n\n⚠️ کشته شدن مجتبی خامنه‌ای یا احمد وحیدی، فرماندهٔ سپاه، تأیید نشده است. هر خبری که مرگ آن‌ها را قطعی اعلام کند، فعلاً پشتوانهٔ مستقل ندارد.\n\n📌 منابع: آسوشیتدپرس، آکسیوس، تایمز اسرائیل، نیویورک تایمز به نقل از الجزیره، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879517000",
    "published": "2027-01-02T08:45:17Z",
    "photo": "/assets/archive/mashhad.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879517000.jpg"
  },
  {
    "text": "تلویزیون حکومتی ایران کشته شدن سعید جلیلی را تأیید کرد\n\nتلویزیون حکومتی ایران کشته شدن سعید جلیلی، نمایندهٔ رهبر جمهوری اسلامی در شورای عالی امنیت ملی، را در حملات بامداد شنبه تأیید کرد.\n\nآسوشیتدپرس و الجزیره این خبر را گزارش کرده‌اند. جلیلی پیش‌تر مذاکره‌کنندهٔ ارشد هسته‌ای و نامزد انتخابات ریاست‌جمهوری بود. بر اساس گزارش‌های رسانه‌های ایران که الجزیره نقل کرده، همسر و پسر او نیز کشته شده‌اند.\n\n🔹 علی باقری کنی\nخبرگزاری فرانسه به نقل از رسانه‌های ایران از کشته شدن علی باقری کنی، معاون دبیر شورای عالی امنیت ملی، خبر داده است. ما تأیید مستقلی برای این گزارش پیدا نکردیم.\n\n❓ غلامحسین محسنی اژه‌ای\nخبر کشته شدن رئیس قوهٔ قضائیه تأیید نشده است.\n\n📌 منابع: آسوشیتدپرس، الجزیره، خبرگزاری فرانسه، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879472000",
    "published": "2027-01-02T08:44:32Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879472000.jpg"
  },
  {
    "text": "پاسخ موشکی ایران به اسرائیل و کشورهای خلیج فارس؛ یک کشته در دبی\n\nایران در پاسخ به حملات آمریکا و اسرائیل، اهدافی را در اسرائیل و چند کشور منطقه با موشک و پهپاد هدف گرفت.\n\n🔹 امارات\nدفتر رسانه‌ای دبی اعلام کرد سقوط بقایای یک رهگیری پدافندی در ند الشبا یک شهروند هندی را کشت و دو نفر را زخمی کرد. در ابوظبی نیز یک نفر جراحت جزئی دید.\n\n🔹 عربستان و اردن\nبه گزارش عرب نیوز، عربستان ۹ موشک بالستیک را در مسیر الخرج و ریاض رهگیری کرد. همین رسانه از سرنگونی هفت موشک به دست ارتش اردن خبر داد.\n\n🔹 قطر و کویت\nقطر از رهگیری حملات هوایی و خسارت مادی در یک منطقهٔ لجستیکی، بدون تلفات، خبر داد. کویت هم فعال شدن پدافند هوایی را تأیید کرد.\n\n🔹 اسرائیل\nامدادگران اسرائیلی گفتند در ساعات نخست به ۴۰ نفر رسیدگی کردند که ۱۷ نفرشان با جراحات جزئی به بیمارستان رفتند.\n\n❓ ادعاهای تأییدنشده\nسپاه مدعی انهدام وزارت جنگ اسرائیل و اصابت به پایگاه‌های آمریکا در منطقه شده است. تأیید مستقلی برای این ادعاها وجود ندارد. ارتش اسرائیل به CNN گفت از اصابتی در حیفا خبر ندارد.\n\n📌 منابع: الجزیره، عرب نیوز، آسوشیتدپرس، ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879427000",
    "published": "2027-01-02T08:43:47Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879427000.jpg"
  },
  {
    "text": "آمریکا استفاده از «مادر همهٔ بمب‌ها» علیه جزیره‌ای ایرانی را تأیید کرد\n\nسنتکام تأیید کرد نیروهای آمریکایی یک بمب GBU-43، معروف به «مادر همهٔ بمب‌ها»، را روی جزیره‌ای ایرانی در محدودهٔ تنگهٔ هرمز انداخته‌اند.\n\nبه گفتهٔ سنتکام، سپاه پاسداران از این جزیره برای تهدید کشتیرانی و کشورهای همسایه استفاده می‌کرد. آسوشیتدپرس این بمب را قوی‌ترین بمب غیرهسته‌ای زرادخانهٔ آمریکا توصیف کرده است.\n\nوای‌نت نوشته این نخستین استفادهٔ تأییدشده از این سلاح علیه ایران و دومین کاربرد رزمی ثبت‌شدهٔ آن است.\n\n❓ نام جزیره در گزارش الجزیره نیامده، اما فاکس نیوز آن را جزیرهٔ فارسی معرفی کرده است. از خسارت و تلفات احتمالی گزارش مستقلی در دست نیست.\n\n📌 منابع: سنتکام، آسوشیتدپرس، الجزیره، وای‌نت، فاکس نیوز، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879382000",
    "published": "2027-01-02T08:43:02Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "embed": "https://t.me/pulseiran24/15758",
    "card": "/assets/cards/1798879382000.jpg"
  },
  {
    "text": "سنتکام ویدیوی حمله به اهداف نظامی در ایران را منتشر کرد\n\nفرماندهی مرکزی آمریکا، سنتکام، تصاویری از حملات تازهٔ خود به اهداف نظامی در ایران منتشر کرد.\n\nبه گزارش گلف نیوز، واشینگتن این حملات را ادامهٔ عملیات «خشم حماسی» می‌داند. ارتش آمریکا می‌گوید عملیات علیه سپاه پاسداران ادامه دارد.\n\nارتش اسرائیل نیز اعلام کرد موج تازه‌ای از حملات به سامانه‌های موشکی و پدافند هوایی ایران را آغاز کرده است. اسرائیل نام عملیات خود را «اتحاد راستین» گذاشته است.\n\n⚠️ ویدیو را یکی از طرف‌های جنگ منتشر کرده است. محل دقیق و نتیجهٔ حملاتی که در آن دیده می‌شود، تأیید مستقل ندارد.\n\n📌 منابع: سنتکام، گلف نیوز، ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879337000",
    "published": "2027-01-02T08:42:17Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "embed": "https://t.me/pulseiran24/15762",
    "card": "/assets/cards/1798879337000.jpg"
  },
  {
    "text": "ایران از حمله به فردو خبر داد؛ گزارش تهران به آژانس: سطح تشعشع بالا نرفته است\n\nسازمان انرژی اتمی ایران اعلام کرد تأسیسات هسته‌ای فردو بامداد شنبه هدف حملهٔ آمریکا و اسرائیل قرار گرفته است.\n\nآژانس بین‌المللی انرژی اتمی نیز گفت نهاد نظارت هسته‌ای ایران این حمله را رسماً به آژانس اطلاع داده است. بر اساس گزارش ایران، سطح تشعشع در بیرون از تأسیسات افزایش نیافته است.\n\nاین ارزیابی را طرف ایرانی ارائه کرده و گزارشی از بازرسی مستقل در محل منتشر نشده است. میزان آسیب به فردو هم روشن نیست.\n\n❓ کانال ۱۲ اسرائیل به نقل از یک منبع ناشناس از حمله به «کوه کلنگ» در نزدیکی نطنز خبر داده است. SBS نوشته که نتوانسته این گزارش را تأیید کند.\n\n📌 منابع: آسوشیتدپرس، آژانس بین‌المللی انرژی اتمی به نقل از ایران اینترنشنال، SBS، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879292000",
    "published": "2027-01-02T08:41:32Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879292000.jpg"
  },
  {
    "text": "هشدار ارتش اسرائیل به افراد نزدیک کارخانه‌های نظامی و تأسیسات هسته‌ای ایران\n\nارتش اسرائیل از افراد حاضر در کارخانه‌های صنایع نظامی و تأسیسات هسته‌ای سراسر ایران و اطراف آن‌ها خواست فوراً این مناطق را ترک کنند.\n\nرویترز نیز صدور این هشدار تخلیه را گزارش کرده است. در متن هشدار آمده که حضور در نزدیکی این مراکز جان افراد را به خطر می‌اندازد و تا اطلاع بعدی نباید به آنجا بازگشت.\n\nویدیوی این هشدار در همین صفحه آمده است.\n\n📌 منابع: رویترز به نقل از SBS، ارتش اسرائیل، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879247000",
    "published": "2027-01-02T08:40:47Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "embed": "https://t.me/pulseiran24/15756",
    "card": "/assets/cards/1798879247000.jpg"
  },
  {
    "text": "تلفات حملات در ایران؛ گزارش‌ها از ده‌ها کشته، بدون آمار نهایی و مستقل\n\nبه گزارش خبرگزاری فرانسه، در دور تازهٔ حملات آمریکا و اسرائیل به ایران ده‌ها نفر کشته و شمار زیادی زخمی شده‌اند.\n\nپیرحسین کولیوند، رئیس جمعیت هلال‌احمر ایران، گفت مناطق مسکونی نیز هدف قرار گرفته‌اند. هلال‌احمر ابتدا از حمله به بیش از ۲۷ استان و سپس دست‌کم ۲۸ استان خبر داد.\n\nرسانه‌های بین‌المللی به نقل از مقام‌ها و رسانه‌های حکومتی ایران از دست‌کم ۱۳ کشته در استان فارس خبر داده‌اند. الجزیره نیز گزارش داده که کودکان در میان کشته‌شدگان‌اند.\n\n⚠️ این آمارها از منابع داخل ایران می‌آید و تأیید مستقل ندارد. ارقام منتشرشده با هم تفاوت دارند و ممکن است تغییر کنند.\n\n📌 منابع: خبرگزاری فرانسه، الجزیره، دیلی استار، ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879202000",
    "published": "2027-01-02T08:40:02Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879202000.jpg"
  },
  {
    "text": "نت‌بلاکس: اینترنت ایران تقریباً به‌طور کامل قطع شده است\n\nنت‌بلاکس، نهاد مستقل پایش اینترنت، اعلام کرد هم‌زمان با آغاز حملات آمریکا و اسرائیل، ایران با قطع تقریباً کامل اینترنت روبه‌رو شده است.\n\nبه گفتهٔ این نهاد، بخش بزرگی از مردم ارتباط خود را با بیرون از کشور از دست داده‌اند و شبکه‌های باقی‌مانده نیز در حال قطع شدن‌اند.\n\nبه گزارش SBS، قوهٔ قضائیه هم دربارهٔ فیلم‌برداری از محل حملات و استفاده از استارلینک هشدار داده است.\n\nقطع اینترنت راستی‌آزمایی خبرهای داخل ایران را دشوارتر کرده است. به همین دلیل بسیاری از گزارش‌ها دربارهٔ محل اصابت‌ها و شمار قربانیان هنوز تأیید مستقل ندارند.\n\n📌 منابع: نت‌بلاکس، جروزالم پست، SBS، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879157000",
    "published": "2027-01-02T08:39:17Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879157000.jpg"
  },
  {
    "text": "سپاه پهلوگیری نفتکش‌ها در پایانه‌های خلیج فارس را ممنوع اعلام کرد؛ هشدار متقابل ترامپ\n\nسپاه پاسداران اعلام کرد نفتکش‌ها از ساعت ۱۷ شنبه به وقت تهران اجازهٔ پهلوگیری در پایانه‌های نفتی خلیج فارس و دریای عمان را ندارند و پایانه‌های متخلف را هدف مشروع خواند.\n\nاین تهدید یک‌طرفه است. الجزیره نوشته است تاکنون حمله‌ای به تأسیسات نفتی منطقه تأیید نشده است.\n\nترامپ هشدار داد اگر ایران به تأسیسات انرژی منطقه حمله کند، زیرساخت‌های انرژی و اقتصاد ایران هدف قرار خواهد گرفت.\n\n🔹 بازار نفت\nبه گزارش الجزیره، نفت برنت روز پنجشنبه، پیش از آغاز حملات، با ۷٫۱ درصد افزایش به 90.33 دلار رسید. بازار به دلیل تعطیلات بسته است و معاملات یکشنبه‌شب از سر گرفته می‌شود؛ بنابراین واکنش قیمت به حملات تازه هنوز معلوم نیست.\n\n📌 منابع: الجزیره، ایران اینترنشنال، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879112000",
    "published": "2027-01-02T08:38:32Z",
    "photo": "/assets/archive/hormuz-satellite.jpg",
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879112000.jpg"
  },
  {
    "text": "واکنش‌ها به حملات تازه به ایران؛ درخواست تهران برای نشست اضطراری شورای امنیت\n\nنمایندگی ایران در سازمان ملل اعلام کرد خواستار نشست اضطراری شورای امنیت دربارهٔ حملات تازهٔ آمریکا و اسرائیل شده است.\n\n🔹 بریتانیا\nبه گزارش SBS، اندی برنهام، نخست‌وزیر بریتانیا، پیش از آغاز حملات در گفت‌وگو با دونالد ترامپ خواستار بررسی همهٔ گزینه‌های جایگزین اقدام نظامی شده بود. لندن روز جمعه کارکنان دیپلماتیک خود را از ایران خارج کرد.\n\n🔹 عربستان و ایتالیا\nبه گزارش الجزیره، ریاض نگرانی شدید خود را اعلام کرد و خواستار ازسرگیری میانجی‌گری قطر و پاکستان شد. آنتونیو تایانی، وزیر خارجهٔ ایتالیا، نیز از همهٔ طرف‌ها خواست از تشدید تنش پرهیز کنند.\n\n🔹 آمریکا\nحکیم جفریز، رهبر دموکرات‌های مجلس نمایندگان، وعده داد برای پایان جنگ قانون الزام‌آور ارائه کند. آسوشیتدپرس نیز گزارش داد رو خانا، نمایندهٔ دموکرات، می‌خواهد طرح استیضاح ترامپ را مطرح کند.\n\n📌 منابع: آسوشیتدپرس، الجزیره، SBS، ۲ ژانویه ۲۰۲۷",
    "link": "/news/1798879067000",
    "published": "2027-01-02T08:37:47Z",
    "photo": null,
    "video": null,
    "vthumb": null,
    "source": "manual",
    "card": "/assets/cards/1798879067000.jpg"
  }
];

function repoPostById(id) {
  return REPO_POSTS.find(p => p.link === "/news/" + id) || null;
}

/* v116: صفحهٔ ویژهٔ جنگ — فهرست REPO_POSTS، بدون KV. خبر تازه خودکار می‌آید. */
function handleWarPage() {
  const PAGE = SITE_ORIGIN + "/iran-war";
  const TITLE = "حملات آمریکا و اسرائیل به ایران؛ آخرین خبرهای راستی‌آزمایی‌شده";
  const DESC = "همهٔ خبرهای دور تازهٔ حملات آمریکا و اسرائیل به ایران در یک صفحه، با منبع و تفکیک تأییدشده از تأییدنشده.";
  const time = iso => new Intl.DateTimeFormat("fa-IR-u-ca-gregory", { timeZone: "Europe/Berlin", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const check = REPO_POSTS.find(p => p.text.startsWith("امروز چه چیزی"));
  const item = (p, cls) => {
    const parts = splitTitleBody(p.text);
    let s = parts.paragraphs[0] || "";
    if (s.length > 230) s = s.slice(0, 227) + "…";
    return `<article class="${cls}"><div class="meta"><time datetime="${escHtml(p.published)}">${escHtml(time(p.published))}</time>${p.embed ? "<b>▶ ویدیو</b>" : ""}</div>` +
      `<h2><a href="${escHtml(p.link)}">${escHtml(parts.title)}</a></h2><p>${escHtml(s)}</p></article>`;
  };
  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": "CollectionPage", "name": TITLE, "description": DESC, "url": PAGE, "inLanguage": "fa-IR",
    "dateModified": REPO_POSTS[0].published,
    "mainEntity": { "@type": "ItemList", "itemListElement": REPO_POSTS.map((p, i) => ({ "@type": "ListItem", "position": i + 1, "url": SITE_ORIGIN + p.link })) }
  }).replace(/</g, "\\u003c");
  const share = encodeURIComponent(TITLE + "\n" + PAGE);
  const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE} | پالس ایران ۲۴</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="${PAGE}">
<meta name="theme-color" content="#0D1117">
<meta property="og:type" content="website">
<meta property="og:site_name" content="پالس ایران ۲۴">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="${PAGE}">
<meta property="og:image" content="${SITE_ORIGIN}/assets/cards/iran-war.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fa_IR">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<script type="application/ld+json">${ld}</script>
<style>
  :root{--bg:#0D1117;--surface:#161C26;--line:#2A3442;--text:#E9EDF2;--dim:#9AA5B4;--pulse:#FF2D4A;--hot:#FF6B80}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--bg);color:var(--text);font-family:'Vazirmatn',Tahoma,sans-serif;line-height:1.85}
  a{color:inherit;text-decoration:none}
  a:hover{text-decoration:underline}
  a:focus-visible,button:focus-visible{outline:3px solid var(--pulse);outline-offset:3px}
  .wrap{max-width:760px;margin:0 auto;padding:0 20px}
  header{border-bottom:1px solid var(--line);padding:14px 0}
  header a{display:inline-flex;align-items:center;gap:9px;font-weight:900;font-size:1.15rem}
  header img{width:34px;height:34px;border-radius:8px}
  h1{font-size:clamp(1.45rem,5.4vw,2.1rem);font-weight:900;line-height:1.55;margin:26px 0 8px}
  .upd{color:var(--dim);font-size:.92rem;margin-bottom:18px}
  .share{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:26px}
  .share a,.share button{font:700 .92rem 'Vazirmatn',Tahoma,sans-serif;color:var(--text);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 16px;cursor:pointer}
  .check{background:var(--surface);border:1px solid var(--pulse);border-radius:14px;padding:18px 20px;margin-bottom:14px}
  .row{border-bottom:1px solid var(--line);padding:20px 0}
  .meta{display:flex;gap:12px;color:var(--dim);font-size:.86rem}
  .meta b{color:var(--hot)}
  h2{font-size:1.16rem;font-weight:900;line-height:1.65;margin:4px 0}
  article p{color:#C9D1DB;font-size:.98rem}
  footer{color:var(--dim);font-size:.88rem;text-align:center;padding:28px 0 40px}
  footer a{text-decoration:underline}
</style>
</head>
<body>
<header><div class="wrap"><a href="/"><img src="/assets/icon-192.png" alt="">پالس ایران ۲۴</a></div></header>
<main class="wrap">
  <h1>${TITLE}</h1>
  <p class="upd">آخرین خبر: ${escHtml(time(REPO_POSTS[0].published))} به وقت آلمان</p>
  <div class="share">
    <a href="https://wa.me/?text=${share}" target="_blank" rel="noopener">ارسال در واتساپ</a>
    <a href="https://t.me/share/url?url=${encodeURIComponent(PAGE)}&text=${encodeURIComponent(TITLE)}" target="_blank" rel="noopener">ارسال در تلگرام</a>
    <button type="button" id="cp">کپی لینک</button>
  </div>
  ${check ? item(check, "check") : ""}
  ${REPO_POSTS.filter(p => p !== check).map(p => item(p, "row")).join("\n  ")}
</main>
<footer class="wrap"><a href="/">صفحهٔ اصلی</a> · <a href="/khatte-mashy.html">خط‌مشی تحریریه</a> · <a href="/tashih">تصحیح‌ها</a></footer>
<script>
document.getElementById("cp").onclick=function(){var b=this;navigator.clipboard.writeText("${PAGE}").then(function(){b.textContent="لینک کپی شد"},function(){b.textContent="${PAGE}"})};
</script>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=60" } });
}

/* فهرست article_index به‌علاوهٔ خبرهای مخزن (بدون نوشتن در KV) */
function withRepoIndex(index) {
  const extra = REPO_POSTS.map(p => ({ id: serverPostId(p), text: p.text.slice(0, 220), published: p.published, photo: p.photo }));
  return extra.concat(index).sort((a, b) => (Date.parse(b && b.published) || 0) - (Date.parse(a && a.published) || 0));
}

const MANUAL_KEY = "manual_posts";
const MANUAL_CAP = 60;

async function getManualPosts(env) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return [];
  try {
    const raw = await kv.get(MANUAL_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

/* مقایسه‌ی زمان‌ثابت برای جلوگیری از timing attack روی رمز */
function timingSafeEqual(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

function getAdminToken(request, body) {
  const h = request.headers.get("Authorization") || "";
  const m = h.match(/^Bearer\s+(.+)$/i);
  if (m) return m[1].trim();
  if (body && typeof body.token === "string") return body.token.trim();
  return "";
}

function checkAdmin(request, env, body) {
  const secret = env && env.ADMIN_TOKEN ? String(env.ADMIN_TOKEN).trim() : ""; /* v105: فاصله/خط‌جدیدِ ناخواسته در Secret */
  if (!secret) return { ok: false, code: 503, msg: "admin_disabled" };
  const token = getAdminToken(request, body);
  if (!token || !timingSafeEqual(token, secret)) return { ok: false, code: 401, msg: "unauthorized" };
  return { ok: true };
}

function adminJson(obj, code) {
  return new Response(JSON.stringify(obj), {
    status: code || 200,
    headers: { ...JSON_HEADERS, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" }
  });
}

function validHttps(u) {
  return typeof u === "string" && /^https:\/\/\S{3,500}$/.test(u.trim());
}

/* ارسال اعلان وب‌پوش از طریق OneSignal (کلید در secret به نام ONESIGNAL_API_KEY) */
const ONESIGNAL_APP_ID = "50d787e3-6475-43bc-9082-fc3af19da7ee";
async function sendPush(env, title, url, image) {
  const key = env.ONESIGNAL_API_KEY;
  if (!key) return { ok: false, error: "no_api_key" };
  const auth = key.indexOf("os_v2_") === 0 ? "Key " + key : "Basic " + key;
  const payload = {
    app_id: ONESIGNAL_APP_ID,
    included_segments: ["Total Subscriptions"],
    headings: { en: "پالس ایران ۲۴ 🔔" },
    contents: { en: String(title || "").slice(0, 180) },
    url: url,
    chrome_web_icon: "https://pulseiran24.com/logo.png"
  };
  if (image) payload.chrome_web_image = image;
  try {
    let r = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": auth },
      body: JSON.stringify(payload)
    });
    let j = await r.json().catch(() => ({}));
    /* اگر سگمنت پیدا نشد، با نام قدیمی دوباره امتحان کن */
    if (!r.ok && JSON.stringify(j).indexOf("egment") > -1) {
      payload.included_segments = ["Subscribed Users"];
      r = await fetch("https://api.onesignal.com/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": auth },
        body: JSON.stringify(payload)
      });
      j = await r.json().catch(() => ({}));
    }
    if (r.ok && (j.id || j.notification_id)) return { ok: true, id: j.id || j.notification_id };
    return { ok: false, error: (j.errors && j.errors[0]) || ("http_" + r.status) };
  } catch (e) {
    return { ok: false, error: "network" };
  }
}

async function handleAdminApi(request, env, ctx) {
  if (request.method !== "POST") return adminJson({ ok: false, error: "method" }, 405);

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }

  const auth = checkAdmin(request, env, body);
  if (!auth.ok) return adminJson({ ok: false, error: auth.msg }, auth.code);

  const action = String(body.action || "");
  const kv = env.PULSE_STATS;
  if (!kv) return adminJson({ ok: false, error: "kv_missing" }, 503);

  if (action === "login") {
    return adminJson({ ok: true });
  }

  if (action === "list") {
    const items = await getManualPosts(env);
    return adminJson({ ok: true, items });
  }

  if (action === "create") {
    const title = String(body.title || "").trim().slice(0, 200);
    if (!title) return adminJson({ ok: false, error: "title_required" }, 400);
    const text = title + (body.body ? "\n\n" + String(body.body).slice(0, 8000).trim() : "");
    const photo = validHttps(body.image) ? body.image.trim() : null;
    const video = validHttps(body.video) ? body.video.trim() : null;

    const id = String(Date.now());
    const published = new Date().toISOString();
    const post = { text, link: "/news/" + id, published, photo, video, vthumb: null, source: "manual" };

    /* ۱) خبر دستی به فهرست manual_posts */
    let manual = await getManualPosts(env);
    manual.unshift(post);
    if (manual.length > MANUAL_CAP) manual = manual.slice(0, MANUAL_CAP);
    await kv.put(MANUAL_KEY, JSON.stringify(manual));

    /* ۲) نسخه‌ی مستقل برای صفحه‌ی /news/{id} */
    await kv.put("article:" + id, JSON.stringify(post));

    /* ۳) افزودن به فهرست کل (آرشیو + sitemap + rss) */
    try {
      let index = JSON.parse(await kv.get("article_index") || "[]");
      if (!Array.isArray(index)) index = [];
      if (!index.some(x => x.id === id)) {
        index.push({ id, text: text.slice(0, 220), published, photo });
        index.sort((a, b) => (parseInt(b.id) || 0) - (parseInt(a.id) || 0));
        if (index.length > 1000) index = index.slice(0, 1000);
        await kv.put("article_index", JSON.stringify(index));
      }
    } catch (e) {}

    /* ۴) اعلان وب‌پوش (اختیاری) */
    let pushed = false, pushError = null;
    if (body.push === true) {
      const pr = await sendPush(env, title, "https://pulseiran24.com/news/" + id, photo);
      pushed = pr.ok;
      if (!pr.ok) pushError = pr.error;
    }

    return adminJson({ ok: true, id, url: "/news/" + id, pushed, pushError });
  }

  if (action === "delete") {
    const id = String(body.id || "").replace(/[^0-9]/g, "").slice(0, 20);
    if (!id) return adminJson({ ok: false, error: "id_required" }, 400);

    let manual = await getManualPosts(env);
    manual = manual.filter(p => String(p.link || "").indexOf("/news/" + id) === -1);
    await kv.put(MANUAL_KEY, JSON.stringify(manual));

    try { await kv.delete("article:" + id); } catch (e) {}
    try {
      let index = JSON.parse(await kv.get("article_index") || "[]");
      if (Array.isArray(index)) {
        const next = index.filter(x => x.id !== id);
        if (next.length !== index.length) await kv.put("article_index", JSON.stringify(next));
      }
    } catch (e) {}

    return adminJson({ ok: true });
  }

  return adminJson({ ok: false, error: "unknown_action" }, 400);
}

function handleAdminPage() {
  return new Response(ADMIN_HTML, {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>پنل خبر — پالس ایران ۲۴</title>
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<style>
 :root{--bg:#0D1117;--surface:#161C26;--line:#2A3442;--text:#E9EDF2;--dim:#8B96A5;--pulse:#FF2D4A}
 *{box-sizing:border-box}
 body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:var(--bg);color:var(--text);line-height:1.7}
 .wrap{max-width:720px;margin:0 auto;padding:22px 16px}
 h1{font-size:1.3rem;font-weight:900} h1 b{color:var(--pulse)}
 .card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:18px}
 label{display:block;font-size:.9rem;color:var(--dim);margin:12px 0 6px}
 input,textarea{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;color:var(--text);font-family:inherit;font-size:1rem;padding:11px 12px}
 textarea{min-height:150px;resize:vertical;line-height:1.9}
 button{background:var(--pulse);color:#fff;border:0;border-radius:10px;font-family:inherit;font-weight:700;font-size:1rem;padding:12px 20px;cursor:pointer;margin-top:14px}
 button.sec{background:var(--surface);border:1px solid var(--line);color:var(--text);padding:7px 14px;font-size:.85rem;margin:0}
 button:disabled{opacity:.5}
 .msg{margin-top:12px;font-size:.9rem;min-height:1.2em}
 .ok{color:#39d98a}.err{color:var(--pulse)}
 .hidden{display:none}
 .item{border-top:1px solid var(--line);padding:12px 0;display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
 .item:first-child{border-top:0;margin-top:10px}
 .item p{margin:0 0 4px;font-size:.92rem}
 .item small{color:var(--dim);font-size:.8rem}
 .hint{color:var(--dim);font-size:.82rem;margin-top:8px}
</style>
</head>
<body>
<div class="wrap">
 <h1>پنل خبر <b>پالس ایران ۲۴</b></h1>

 <div id="login" class="card">
   <label>رمز ورود</label>
   <input id="pw" type="password" autocomplete="current-password" placeholder="ADMIN_TOKEN">
   <button id="loginBtn">ورود</button>
   <div id="loginMsg" class="msg"></div>
 </div>

 <div id="editor" class="card hidden">
   <label>عنوان خبر *</label>
   <input id="title" maxlength="200" placeholder="عنوان خبر...">
   <label>متن خبر</label>
   <textarea id="body" maxlength="8000" placeholder="متن کامل خبر..."></textarea>
   <label>لینک تصویر (اختیاری، https)</label>
   <input id="image" placeholder="https://...">
   <label>لینک ویدیو (اختیاری، https mp4)</label>
   <input id="video" placeholder="https://...">
   <label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;font-size:.92rem">
     <input type="checkbox" id="pushChk" checked style="width:auto;margin:0"> 🔔 ارسال اعلان وب‌پوش به مشترک‌ها
   </label>
   <button id="pubBtn">انتشار خبر</button>
   <div id="pubMsg" class="msg"></div>
   <div class="hint">خبر بلافاصله در صفحه‌ی اصلی و در آدرس اختصاصی خودش (برای گوگل) منتشر می‌شود — بدون هیچ وابستگی به تلگرام.</div>
 </div>

 <div id="listCard" class="card hidden">
   <b>خبرهای منتشرشده‌ی دستی</b>
   <div id="list"></div>
 </div>
</div>
<script>
(function(){
  var token = sessionStorage.getItem('pi24_admin') || '';
  function el(id){ return document.getElementById(id); }

  function api(action, extra){
    var payload = Object.assign({action:action}, extra||{});
    return fetch('/admin/api', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body: JSON.stringify(payload)
    }).then(function(r){ return r.json().then(function(j){ j._status=r.status; return j; }); });
  }

  function showApp(){
    el('login').classList.add('hidden');
    el('editor').classList.remove('hidden');
    el('listCard').classList.remove('hidden');
    loadList();
  }

  function doLogin(){
    token = el('pw').value.trim();
    if(!token){ return; }
    el('loginMsg').textContent = 'در حال بررسی...'; el('loginMsg').className='msg';
    api('login').then(function(j){
      if(j.ok){ sessionStorage.setItem('pi24_admin', token); el('loginMsg').textContent=''; showApp(); }
      else { el('loginMsg').textContent = j._status===503 ? 'ADMIN_TOKEN در تنظیمات Pages ساخته نشده' : 'رمز اشتباه است'; el('loginMsg').className='msg err'; }
    }).catch(function(){ el('loginMsg').textContent='خطای شبکه'; el('loginMsg').className='msg err'; });
  }

  function doPublish(){
    var title = el('title').value.trim();
    if(!title){ el('pubMsg').textContent='عنوان لازم است'; el('pubMsg').className='msg err'; return; }
    el('pubBtn').disabled = true;
    el('pubMsg').textContent='در حال انتشار...'; el('pubMsg').className='msg';
    api('create', { title:title, body: el('body').value, image: el('image').value.trim(), video: el('video').value.trim(), push: el('pushChk').checked }).then(function(j){
      el('pubBtn').disabled = false;
      if(j.ok){
        var pushNote = j.pushed ? ' &nbsp;·&nbsp; اعلان ارسال شد 🔔' : (j.pushError ? ' &nbsp;·&nbsp; اعلان نرفت ('+j.pushError+')' : '');
        el('pubMsg').innerHTML = 'منتشر شد ✓' + pushNote + ' &nbsp; <a style="color:#2AABEE" target="_blank" href="'+j.url+'">مشاهده صفحه خبر</a>';
        el('pubMsg').className='msg ok';
        el('title').value=''; el('body').value=''; el('image').value=''; el('video').value='';
        loadList();
      } else {
        el('pubMsg').textContent = j.error==='unauthorized' ? 'نشست منقضی شد، دوباره وارد شوید' : ('خطا: '+(j.error||'?'));
        el('pubMsg').className='msg err';
      }
    }).catch(function(){ el('pubBtn').disabled=false; el('pubMsg').textContent='خطای شبکه'; el('pubMsg').className='msg err'; });
  }

  function loadList(){
    api('list').then(function(j){
      if(!j.ok){ return; }
      var box = el('list'); box.innerHTML='';
      if(!j.items || !j.items.length){ box.innerHTML='<p class="hint">هنوز خبری منتشر نشده.</p>'; return; }
      j.items.forEach(function(it){
        var idm = String(it.link||'').match(/(\\d+)/); var id = idm ? idm[1] : '';
        var div = document.createElement('div'); div.className='item';
        var left = document.createElement('div');
        var firstLine = (it.text||'').split('\\n')[0].slice(0,90);
        var p = document.createElement('p'); p.textContent = firstLine;
        var s = document.createElement('small'); s.textContent = (it.published||'').slice(0,10) + '  ·  /news/' + id;
        left.appendChild(p); left.appendChild(s);
        var btn = document.createElement('button'); btn.className='sec'; btn.textContent='حذف';
        btn.onclick = function(){
          if(!confirm('این خبر حذف شود؟')){ return; }
          api('delete', {id:id}).then(function(r){ if(r.ok){ loadList(); } });
        };
        div.appendChild(left); div.appendChild(btn);
        box.appendChild(div);
      });
    });
  }

  el('loginBtn').onclick = doLogin;
  el('pw').addEventListener('keydown', function(e){ if(e.key==='Enter'){ doLogin(); } });
  el('pubBtn').onclick = doPublish;
  if(token){ api('login').then(function(j){ if(j.ok){ showApp(); } else { sessionStorage.removeItem('pi24_admin'); } }); }
})();
</script>
</body>
</html>`;


/* ---------- SEO: sitemap.xml پویا ---------- */
function xmlEsc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

async function handleSitemap(url, env) {
  const kv = env && env.PULSE_STATS;
  let index = [];
  if (kv) { try { index = JSON.parse(await kv.get("article_index") || "[]"); } catch (e) { index = []; } }
  if (!Array.isArray(index)) index = [];
  index = withRepoIndex(index); /* v115 */

  const urls = [];
  urls.push(`  <url><loc>${SITE_ORIGIN}/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`);
  /* صفحات ثابت شفافیت و حقوقی */
  urls.push(`  <url><loc>${SITE_ORIGIN}/en</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>`);
  urls.push(`  <url><loc>${SITE_ORIGIN}/de</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>`);
  for (const p of ["darbare.html", "khatte-mashy.html", "tashih.html", "jarayed.html", "rooydad.html", "podcast.html"]) {
    urls.push(`  <url><loc>${SITE_ORIGIN}/${p}</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>`);
  }
  urls.push(`  <url><loc>${SITE_ORIGIN}/almaan</loc><changefreq>hourly</changefreq><priority>0.7</priority></url>`); /* v110 */
  urls.push(`  <url><loc>${SITE_ORIGIN}/january2027</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`); /* v114 */
  urls.push(`  <url><loc>${SITE_ORIGIN}/iran-war</loc><changefreq>hourly</changefreq><priority>0.9</priority></url>`); /* v116 */
  for (const u of await tahlilSitemapUrlsI18n(env)) urls.push(u);
  try { for (const u of await lbSitemapUrls(env)) urls.push("  " + u); } catch (e) {} /* v103 */
  for (const it of index.slice(0, 2000)) {
    const id = String(it.id || "").replace(/[^0-9]/g, "");
    if (!id) continue;
    if (isThinPost(it.text)) continue; /* v83 */
    const lm = (it.published && !isNaN(Date.parse(it.published))) ? new Date(it.published).toISOString() : null;
    urls.push(
      `  <url><loc>${SITE_ORIGIN}/news/${id}</loc>` +
      (lm ? `<lastmod>${lm}</lastmod>` : "") +
      `<changefreq>daily</changefreq><priority>0.8</priority></url>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=UTF-8", "Cache-Control": "public, max-age=600" }
  });
}


/* ---------- SEO: rss.xml پویا (سیندیکیشن مستقل از تلگرام) ---------- */
async function handleRss(url, env) {
  const kv = env && env.PULSE_STATS;
  let index = [];
  if (kv) { try { index = JSON.parse(await kv.get("article_index") || "[]"); } catch (e) { index = []; } }
  if (!Array.isArray(index)) index = [];
  index = withRepoIndex(index); /* v115 */

  const items = index.slice(0, 40).map(it => {
    const id = String(it.id || "").replace(/[^0-9]/g, "");
    if (!id) return "";
    if (isThinPost(it.text)) return ""; /* v83 */
    const raw = String(it.text || "").trim();
    const nl = raw.indexOf("\n");
    const title = (nl === -1 ? raw : raw.slice(0, nl)).slice(0, 140) || "خبر پالس ایران ۲۴";
    const desc = raw.replace(/\s+/g, " ").slice(0, 300);
    const link = SITE_ORIGIN + "/news/" + id;
    const pub = (it.published && !isNaN(Date.parse(it.published))) ? new Date(it.published).toUTCString() : new Date().toUTCString();
    return `    <item>
      <title>${xmlEsc(title)}</title>
      <link>${xmlEsc(link)}</link>
      <guid isPermaLink="true">${xmlEsc(link)}</guid>
      <pubDate>${pub}</pubDate>
      <description>${xmlEsc(desc)}</description>
    </item>`;
  }).filter(Boolean).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>پالس ایران ۲۴</title>
    <link>${SITE_ORIGIN}/</link>
    <description>نبض خبر ایران و جهان</description>
    <language>fa-IR</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=UTF-8", "Cache-Control": "public, max-age=600" }
  });
}


/* ---------- SEO: robots.txt (با ارجاع به sitemap) ---------- */
function handleRobots(request, env) {
  /* v106: تا پیش از این فقط /admin بسته بود. گوگل مسیرهای فنی را می‌خزید و
     Search Console آن‌ها را به‌عنوان خطای سایت ثبت می‌کرد:
       ۱۷۷ خطای Server error (5xx) و بخش بزرگی از 4xx ← همه از /tgimg
       (لینک فایل CDN تلگرام توکن موقت دارد و بعد از چند روز منقضی می‌شود)
       /api/worldcup و /api/rates ← «Crawled - currently not indexed»
     این مسیرها اصلاً صفحه نیستند و نباید خزیده شوند. */
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /tgvid
Disallow: /api/
Disallow: /ai-newsroom
Disallow: /live-admin
Disallow: /tahlil-admin
Disallow: /tahlil-comments-admin
Disallow: /ax-edit

Sitemap: ${SITE_ORIGIN}/sitemap.xml\nSitemap: ${SITE_ORIGIN}/news-sitemap.xml`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=UTF-8", "Cache-Control": "public, max-age=3600" }
  });
}


/* ============================================================
   جراید بین‌المللی  (build v66)
   ۱) صفحه اول روزنامه‌ها: از kiosko.net (اسکرپ سمت سرور + کش KV)
   ۲) تیتر روزنامه‌ها: RSS روزنامه‌های بین‌المللی (parseFeed موجود)
   ============================================================ */

/* --- صفحه اول روزنامه‌ها --- */
const COVER_PAGES = [
  { cc: "us", label: "آمریکا",  url: "https://en.kiosko.net/us/" },
  { cc: "uk", label: "بریتانیا", url: "https://en.kiosko.net/uk/" },
  { cc: "fr", label: "فرانسه",  url: "https://en.kiosko.net/fr/" },
  { cc: "de", label: "آلمان",   url: "https://en.kiosko.net/de/" },
  { cc: "es", label: "اسپانیا", url: "https://en.kiosko.net/es/" },
  { cc: "it", label: "ایتالیا", url: "https://en.kiosko.net/it/" },
  { cc: "il", label: "اسرائیل", url: "https://en.kiosko.net/il/" },
  { cc: "tr", label: "ترکیه",   url: "https://en.kiosko.net/tr/" }
];
const COVERS_PER_COUNTRY = 5;
const COVERS_TTL_MS = 4 * 60 * 60 * 1000; /* ۴ ساعت */

function titleFromSlug(slug) {
  return slug.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function parseCovers(html, cc, label) {
  const out = [];
  const seen = new Set();
  const re = /img\.kiosko\.net\/(\d{4}\/\d{2}\/\d{2})\/([a-z]{2,4})\/([a-z0-9_\-]+)\.(?:200|300)\.jpg/gi;
  let m;
  while ((m = re.exec(html)) && out.length < COVERS_PER_COUNTRY) {
    const date = m[1], country = m[2].toLowerCase(), slug = m[3].toLowerCase();
    if (seen.has(slug)) continue;
    seen.add(slug);
    out.push({
      name: titleFromSlug(slug),
      country: label,
      img: "https://img.kiosko.net/" + date + "/" + country + "/" + slug + ".750.jpg",
      link: "https://en.kiosko.net/" + country + "/np/" + slug + ".html"
    });
  }
  return out;
}

async function fetchCovers() {
  const results = await Promise.allSettled(
    COVER_PAGES.map(async p => {
      const r = await fetch(p.url, {
        headers: { "User-Agent": "Mozilla/5.0 (PulseIran24 PressBoard)" },
        cf: { cacheTtl: 3600, cacheEverything: true }
      });
      if (!r.ok) throw new Error(p.cc + " " + r.status);
      return parseCovers(await r.text(), p.cc, p.label);
    })
  );
  const covers = [];
  for (const res of results) if (res.status === "fulfilled") covers.push(...res.value);
  return covers;
}

async function handlePressCovers(env, ctx) {
  const kv = env && env.PULSE_STATS;
  /* کش KV: اگر تازه بود همان را بده */
  if (kv) {
    try {
      const raw = await kv.get("press_covers");
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && (Date.now() - (cached.ts || 0)) < COVERS_TTL_MS && cached.covers && cached.covers.length) {
          return new Response(JSON.stringify({ ok: true, covers: cached.covers }), {
            headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=3600" }
          });
        }
      }
    } catch (e) {}
  }

  let covers = [];
  try { covers = await fetchCovers(); } catch (e) { covers = []; }

  if (!covers.length) {
    /* اگر اسکرپ شکست خورد ولی کش قدیمی داریم، همان را بده */
    if (kv) {
      try {
        const raw = await kv.get("press_covers");
        if (raw) {
          const cached = JSON.parse(raw);
          if (cached && cached.covers && cached.covers.length) {
            return new Response(JSON.stringify({ ok: true, covers: cached.covers, stale: true }), {
              headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=600" }
            });
          }
        }
      } catch (e) {}
    }
    return new Response(JSON.stringify({ ok: false }), { status: 502, headers: JSON_HEADERS });
  }

  if (kv && ctx && ctx.waitUntil && kvThrottleOk("press_covers", 3600)) {
    try { ctx.waitUntil(kv.put("press_covers", JSON.stringify({ ts: Date.now(), covers }))); } catch (e) {}
  }
  return new Response(JSON.stringify({ ok: true, covers }), {
    headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=3600" }
  });
}


/* --- تیتر روزنامه‌های بین‌المللی (RSS) --- */
const PRESS_FEEDS = [
  { s: "The Guardian",   url: "https://www.theguardian.com/world/rss" },
  { s: "New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml" },
  { s: "Le Monde",       url: "https://www.lemonde.fr/en/rss/une.xml" },
  { s: "France 24",      url: "https://www.france24.com/en/rss" },
  { s: "El País",        url: "https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada" },
  { s: "Deutsche Welle", url: "https://rss.dw.com/rdf/rss-en-world" }
];

async function handlePressNews() {
  const results = await Promise.allSettled(
    PRESS_FEEDS.map(async f => {
      const r = await fetch(f.url, {
        headers: { "User-Agent": "Mozilla/5.0 (PulseIran24 PressBoard)" },
        cf: { cacheTtl: 600, cacheEverything: true }
      });
      if (!r.ok) throw new Error(f.s + " " + r.status);
      return parseFeed(await r.text(), f.s, 3);
    })
  );
  const items = [];
  for (const res of results) if (res.status === "fulfilled") items.push(...res.value);
  if (!items.length) {
    return new Response(JSON.stringify({ ok: false }), { status: 502, headers: JSON_HEADERS });
  }
  return new Response(JSON.stringify({ ok: true, items }), {
    headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=600" }
  });
}


/* ============================================================================
   پالس ایران ۲۴ — بخش «تحلیل صوتی»  (v78)
   ----------------------------------------------------------------------------
   این کد برای همان _worker.js فعلی (v77) نوشته شده و از توابع خودِ آن استفاده
   می‌کند (escHtml, xmlEsc, formatFaDate, textToParagraphs, notFoundArticlePage,
   checkAdmin, adminJson, sendPush, SITE_ORIGIN). هیچ متغیر تکراری تعریف نمی‌کند.

   ── گام ۱: کل این فایل را عیناً به انتهای _worker.js اضافه کن (append).

   ── گام ۲: در تابع fetch، درست *بالای* این خط:

        return env.ASSETS.fetch(request);

      این پنج خط را اضافه کن:

        if (path === "/tahlil" || path === "/tahlil/") return handleTahlilList(url, env);
        if (path === "/tahlil.xml") return handleTahlilFeed(env);
        if (path === "/tahlil-admin" || path === "/tahlil-admin/") return handleTahlilAdminPage();
        if (path === "/tahlil-admin/api") return handleTahlilAdminApi(request, env);
        if (/^\/tahlil\/[A-Za-z0-9_-]{1,60}\/?$/.test(path)) return handleTahlilPage(url, env, path.split("/")[2]);

   ── گام ۳ (اختیاری، برای سئو): در تابع handleSitemap، بلافاصله بعد از حلقه‌ی
      darbare/khatte-mashy/tashih این دو خط را بگذار:

        for (const u of await tahlilSitemapUrls(env)) urls.push(u);

   ── گام ۴ (اختیاری): در خط اول _worker.js عدد v77 را به v78 تغییر بده تا
      بدانی کدام نسخه بالاست. فقط همان عدد را عوض کن، به بقیه‌ی خط دست نزن.

   ── استفاده:
      ۱) فایل mp3 را در assets/audio/ داخل ریپو گیت‌هاب بگذار
         (مونو، ۶۴ تا ۹۶ کیلوبیت؛ ۱۰ دقیقه ≈ ۶ مگابایت، سقف Pages ۲۵ مگابایت
          یعنی تا حدود ۴۰ دقیقه صدا هم جا می‌شود).
         مدت را می‌توانی «۶۰۰» یا «10:00» بنویسی — هر دو قبول است.
         برای قطعه‌های بلند: دکمه‌های ۱۵ ثانیه جلو/عقب و «ادامه از …» فعال است
         و متن کامل تا ۶۰ هزار کاراکتر (حدود ۷۰ دقیقه گفتار) پشتیبانی می‌شود.
      ۲) به /tahlil-admin برو، با همان ADMIN_TOKEN وارد شو، عنوان و آدرس فایل و
         متن کامل را بگذار و منتشر کن. اعلان وب‌پوش هم مثل پنل خبر کار می‌کند.
      ۳) فید پادکست روی /tahlil.xml آماده است (برای اسپاتیفای/اپل در آینده).

   ── سه چیز جدا که خودت تعیین می‌کنی:
      • عنوان        → تیتری که بالای صفحه دیده می‌شود
      • شناسه        → آدرس صفحه، مثل /tahlil/1405-05-05
      • نام نمایشی   → نامی که زیر پلیر نشان داده می‌شود و فایل با همان
                       نام دانلود می‌شود (فارسی هم مجاز است). خالی بگذاری،
                       خودش از روی عنوان ساخته می‌شود.
      نام واقعی فایل روی سرور (assets/audio/…) می‌تواند کاملاً متفاوت باشد.

   نکته: برای دیده‌شدن بخش در صفحه‌ی اصلی، یک لینک به /tahlil در منوی
   index.html اضافه کن — این فایل به index.html دست نمی‌زند.
   ============================================================================ */

/* ============================================================
   تحلیل صوتی — build v78
   ------------------------------------------------------------
   مسیرها:
     /tahlil              فهرست تحلیل‌های صوتی
     /tahlil/{id}         صفحه‌ی هر تحلیل (پلیر + متن کامل + AudioObject)
     /tahlil.xml          فید پادکست (برای اسپاتیفای/اپل در آینده)
     /tahlil-admin        پنل انتشار (همان ADMIN_TOKEN فعلی)
   ذخیره در KV (همان PULSE_STATS):
     tahlil:{id}          خود تحلیل
     tahlil_index         فهرست برای صفحه‌ی /tahlil و sitemap
   فایل صوتی: assets/audio/*.mp3 در ریپو گیت‌هاب
   از توابع موجود همین ورکر استفاده می‌کند:
     escHtml, xmlEsc, formatFaDate, textToParagraphs,
     notFoundArticlePage, checkAdmin, adminJson, sendPush,
     JSON_HEADERS, SITE_ORIGIN
   ============================================================ */

const TAHLIL_CAP = 300;

async function getTahlilIndex(env) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return [];
  try {
    const raw = await kv.get("tahlil_index");
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

/* مدت را هم به ثانیه («۶۰۰») و هم به شکل «۱۰:۰۰» یا «۱:۰۲:۳۰» می‌پذیرد */
function parseTahlilDuration(v) {
  const raw = String(v == null ? "" : v)
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .trim();
  if (!raw) return 0;
  if (raw.indexOf(":") !== -1) {
    const parts = raw.split(":").map(x => parseInt(x, 10) || 0);
    while (parts.length < 3) parts.unshift(0);
    return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  return Math.max(0, parseInt(raw, 10) || 0);
}

function tahlilIsoDuration(sec) {
  const s = Math.max(0, parseInt(sec, 10) || 0);
  const h = Math.floor(s / 3600);
  return "PT" + (h ? h + "H" : "") + Math.floor((s % 3600) / 60) + "M" + (s % 60) + "S";
}

function tahlilClock(sec) {
  const s = Math.max(0, parseInt(sec, 10) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? (h + ":" + String(m).padStart(2, "0") + ":" + ss) : (m + ":" + ss);
}

/* ---------- استایل مشترک (هماهنگ با صفحه‌ی خبر) ---------- */

const TAHLIL_CSS = `
  :root{--bg:#0D1117;--surface:#161C26;--line:#2A3442;--text:#E9EDF2;--dim:#8B96A5;--pulse:#FF2D4A;--tg:#2AABEE}
  *{box-sizing:border-box}
  body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:var(--bg);color:var(--text);line-height:1.85}
  a{color:inherit}
  .wrap{max-width:760px;margin:0 auto;padding:0 20px}
  header{border-bottom:1px solid var(--line);padding:16px 0;margin-bottom:26px}
  header .wrap{display:flex;align-items:center;gap:10px}
  header a.logo{font-weight:900;font-size:1.2rem;text-decoration:none;display:flex;align-items:center;gap:8px}
  header a.logo img{width:34px;height:34px;border-radius:8px;object-fit:cover;display:block}
  header a.logo b{color:var(--pulse)}
  .art-meta{color:var(--dim);font-size:.88rem;margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .art-meta .badge{background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:3px 11px;color:var(--pulse);font-weight:700}
  h1{font-size:1.55rem;font-weight:900;line-height:1.5;margin:0 0 14px}
  .lede{color:var(--dim);font-size:1.02rem;margin:0 0 22px}
  /* پلیر: خط ضربان برند به‌جای نوار پیشرفت */
  .player{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 16px 12px;margin-bottom:26px}
  .prow{display:flex;align-items:center;gap:14px}
  .playbtn{flex:0 0 auto;width:52px;height:52px;border-radius:50%;border:0;background:var(--pulse);
    color:#fff;font-size:1.05rem;cursor:pointer;display:grid;place-items:center;transition:transform .15s}
  .playbtn:hover{transform:scale(1.06)}
  .playbtn:focus-visible{outline:3px solid var(--text);outline-offset:3px}
  .track{position:relative;flex:1;height:36px;cursor:pointer}
  .track svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform:scaleX(-1)}
  .base{stroke:var(--line);stroke-width:2;fill:none;stroke-linecap:round}
  .prog{stroke:var(--pulse);stroke-width:2.6;fill:none;stroke-linecap:round;
    stroke-dasharray:1000;stroke-dashoffset:1000}
  .tm{font-variant-numeric:tabular-nums;color:var(--dim);font-size:.85rem;flex:0 0 auto;
    min-width:88px;text-align:left;direction:ltr}
  .tools{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
  .chip{background:transparent;border:1px solid var(--line);color:var(--dim);border-radius:999px;
    padding:5px 13px;font-size:.82rem;cursor:pointer;font-family:inherit}
  .chip[aria-pressed="true"]{background:rgba(255,45,74,.12);color:var(--pulse);border-color:var(--pulse)}
  .fname{color:var(--dim);font-size:.78rem;margin-top:10px;unicode-bidi:plaintext}
  h2{font-size:1.05rem;margin:34px 0 4px;font-weight:800}
  .hint{color:var(--dim);font-size:.82rem;margin:0 0 14px}
  .art-body p{margin:0 0 14px;font-size:1.03rem;color:#dbe1e8}
  .srcs{margin-top:30px;padding:14px 16px;background:var(--surface);border:1px solid var(--line);
    border-radius:12px;color:var(--dim);font-size:.86rem}
  .actions{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0;padding-top:20px;border-top:1px solid var(--line)}
  .actions a{background:var(--surface);border:1px solid var(--line);color:var(--text);border-radius:10px;
    padding:9px 16px;font-size:.9rem;font-weight:600;text-decoration:none}
  .actions a.wa:hover{background:#25D366;border-color:#25D366;color:#fff}
  .actions a.tg:hover{background:var(--tg);border-color:var(--tg);color:#fff}
  .actions a.x:hover{background:#000;border-color:#000;color:#fff}
  .tlist{list-style:none;padding:0;margin:22px 0 0}
  .tlist li{border-top:1px solid var(--line)}
  .tlist li:first-child{border-top:0}
  .tlist a{display:flex;justify-content:space-between;gap:16px;padding:16px 2px;text-decoration:none}
  .tlist a:hover strong{color:var(--pulse)}
  .tlist strong{font-weight:600;font-size:1rem}
  .tlist span{color:var(--dim);font-size:.8rem;white-space:nowrap;font-variant-numeric:tabular-nums}
  .empty{color:var(--dim)}
  .home-link{display:block;margin:22px 0 40px;color:var(--pulse);font-weight:700;text-decoration:none}
  footer{border-top:1px solid var(--line);margin-top:40px;padding:22px 0;color:var(--dim);font-size:.85rem;text-align:center}
  footer a{color:var(--tg);text-decoration:none}
  @media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const TAHLIL_HEADER = `<header><div class="wrap">
  <a class="logo" href="/"><img src="/assets/icon-192.png" alt="" onerror="this.style.display='none'">پالس <b>ایران ۲۴</b></a>
</div></header>`;

const TAHLIL_FOOTER = `<footer>پالس ایران ۲۴ — نبض خبر ایران و جهان · <a href="https://telegram.me/pulseiran24" target="_blank" rel="noopener">کانال تلگرام</a></footer>`;

const TAHLIL_FONT = `<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">`;

/* ---------- صفحه‌ی یک تحلیل ---------- */

async function handleTahlilPage(url, env, id) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return notFoundArticlePage();

  let t = null;
  try {
    const raw = await kv.get("tahlil:" + id);
    if (raw) t = JSON.parse(raw);
  } catch (e) {}
  if (!t) return notFoundArticlePage();

  const origin = url.origin;
  const canonical = origin + "/tahlil/" + id;
  const audioAbs = /^https?:\/\//.test(t.audio) ? t.audio : origin + t.audio;
  const cover = t.image || "/assets/og-image.jpg";
  const coverAbs = /^https?:\/\//.test(cover) ? cover : origin + cover;

  let description = String(t.summary || t.title || "").replace(/\s+/g, " ").trim();
  if (description.length > 160) description = description.slice(0, 157) + "…";

  /* نام فایل هنگام دانلود و نمایش زیر پلیر — اگر خالی باشد از عنوان ساخته می‌شود */
  const dlName = (t.filename && t.filename.trim())
    ? t.filename.trim()
    : (String(t.title).replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 80) + ".mp3");

  const paragraphs = textToParagraphs(t.transcript || "");
  const bodyHtml = paragraphs.map(p => "<p>" + escHtml(p) + "</p>").join("\n");

  const waShare = "https://wa.me/?text=" + encodeURIComponent(t.title + "\n" + canonical + "\n\n📡 Pulse Iran 24 | https://pulseiran24.com");
  const tgShare = "https://t.me/share/url?url=" + encodeURIComponent(canonical) + "&text=" + encodeURIComponent(t.title);
  const xShare = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(t.title) + "&url=" + encodeURIComponent(canonical);

  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "AudioObject",
    "name": t.title,
    "description": description,
    "contentUrl": audioAbs,
    "encodingFormat": "audio/mpeg",
    "duration": tahlilIsoDuration(t.duration),
    "uploadDate": t.date,
    "datePublished": t.date,
    "inLanguage": "fa-IR",
    "url": canonical,
    "thumbnailUrl": coverAbs,
    "transcript": t.transcript || undefined,
    "publisher": {
      "@type": "NewsMediaOrganization",
      "name": "Pulse Iran 24",
      "url": SITE_ORIGIN,
      "logo": { "@type": "ImageObject", "url": SITE_ORIGIN + "/assets/icon-512.png" }
    }
  }).replace(/</g, "\\u003c");

  const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(t.title)} | تحلیل صوتی پالس ایران ۲۴</title>
<meta name="description" content="${escHtml(description)}">
<link rel="canonical" href="${escHtml(canonical)}">
<meta name="theme-color" content="#0D1117">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Pulse Iran 24">
<meta property="og:title" content="${escHtml(t.title)}">
<meta property="og:description" content="${escHtml(description)}">
<meta property="og:url" content="${escHtml(canonical)}">
<meta property="og:image" content="${escHtml(coverAbs)}">
<meta property="og:audio" content="${escHtml(audioAbs)}">
<meta property="og:locale" content="fa_IR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(t.title)}">
<meta name="twitter:description" content="${escHtml(description)}">
<meta name="twitter:image" content="${escHtml(coverAbs)}">
${TAHLIL_FONT}
<script type="application/ld+json">${ld}</script>
<style>${TAHLIL_CSS}</style>
</head>
<body>
${TAHLIL_HEADER}
<main class="wrap">
  <div class="art-meta">
    <span class="badge">تحلیل صوتی</span>
    <span>${escHtml(formatFaDate(t.date))}</span>
    <span>زمان شنیدن: ${escHtml(tahlilClock(t.duration))}</span>
  </div>
  <h1>${escHtml(t.title)}</h1>
  ${t.summary ? `<p class="lede">${escHtml(t.summary)}</p>` : ""}

  <div class="player">
    <audio id="au" src="${escHtml(t.audio)}" preload="metadata"></audio>
    <div class="prow">
      <button class="playbtn" id="pb" aria-label="پخش">▶</button>
      <div class="track" id="tk" role="slider" tabindex="0" aria-label="جای‌یابی در فایل صوتی"
           aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <svg viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
          <path class="base" d="M0 18H112l8-12 11 24 9-12H300"/>
          <path class="prog" id="pg" d="M0 18H112l8-12 11 24 9-12H300"/>
        </svg>
      </div>
      <span class="tm" id="tm">0:00 / ${escHtml(tahlilClock(t.duration))}</span>
    </div>
    <div class="tools">
      <button class="chip" id="rs" style="display:none"></button>
      <button class="chip" id="bk">↺ ۱۵ ثانیه</button>
      <button class="chip" id="fw">۱۵ ثانیه ↻</button>
      <button class="chip" data-rate="1" aria-pressed="true">۱×</button>
      <button class="chip" data-rate="1.25" aria-pressed="false">۱.۲۵×</button>
      <button class="chip" data-rate="1.5" aria-pressed="false">۱.۵×</button>
      <a class="chip" style="text-decoration:none" href="${escHtml(t.audio)}" download="${escHtml(dlName)}">دانلود صوت</a>
    </div>
    <div class="fname">🎧 ${escHtml(dlName)}</div>
  </div>

  ${bodyHtml ? `<h2>متن کامل</h2>
  <p class="hint">همان متنی که در فایل صوتی خوانده شده است.</p>
  <div class="art-body">${bodyHtml}</div>` : ""}

  ${t.sources ? `<div class="srcs"><b>منابع:</b> ${escHtml(t.sources)}</div>` : ""}

  <div class="actions">
    <a class="wa" href="${escHtml(waShare)}" target="_blank" rel="noopener">واتساپ</a>
    <a class="tg" href="${escHtml(tgShare)}" target="_blank" rel="noopener">تلگرام</a>
    <a class="x" href="${escHtml(xShare)}" target="_blank" rel="noopener">X</a>
  </div>
  <a class="home-link" href="/tahlil">← همه‌ی تحلیل‌های صوتی</a>
</main>
${TAHLIL_FOOTER}
<script>
(function(){
  var a=document.getElementById('au'),pb=document.getElementById('pb'),
      pg=document.getElementById('pg'),tm=document.getElementById('tm'),
      tk=document.getElementById('tk'),L=1000,total=${parseInt(t.duration, 10) || 0};
  var ID=${JSON.stringify(String(id))},KEY='pi24_tahlil_'+ID;
  function fmt(s){s=Math.max(0,Math.floor(s||0));
    var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),ss=String(s%60).padStart(2,'0');
    return h?(h+':'+String(m).padStart(2,'0')+':'+ss):(m+':'+ss);}
  function dur(){return (isFinite(a.duration)&&a.duration)||total||0;}
  function draw(){var d=dur(),r=d?a.currentTime/d:0;
    pg.style.strokeDashoffset=String(L-L*r);
    tm.textContent=fmt(a.currentTime)+' / '+fmt(d);
    tk.setAttribute('aria-valuenow',String(Math.round(r*100)));}
  pb.onclick=function(){if(a.paused){a.play();}else{a.pause();}};
  a.onplay=function(){pb.textContent='❚❚';pb.setAttribute('aria-label','توقف');};
  a.onpause=function(){pb.textContent='▶';pb.setAttribute('aria-label','پخش');};
  a.ontimeupdate=draw;a.onloadedmetadata=draw;
  a.onended=function(){a.currentTime=0;};
  tk.onclick=function(e){var b=tk.getBoundingClientRect();
    var r=1-((e.clientX-b.left)/b.width);
    a.currentTime=Math.min(Math.max(r,0),1)*dur();};
  tk.onkeydown=function(e){
    if(e.key==='ArrowLeft'){a.currentTime=a.currentTime+5;e.preventDefault();}
    if(e.key==='ArrowRight'){a.currentTime=a.currentTime-5;e.preventDefault();}
    if(e.key===' '){pb.click();e.preventDefault();}};
  document.getElementById('bk').onclick=function(){a.currentTime=Math.max(0,a.currentTime-15);};
  document.getElementById('fw').onclick=function(){a.currentTime=Math.min(dur(),a.currentTime+15);};
  /* یادآوری جای پخش — برای قطعه‌های بلند */
  function savePos(){try{
    if(a.currentTime>20&&a.currentTime<dur()-20){localStorage.setItem(KEY,String(Math.floor(a.currentTime)));}
    else{localStorage.removeItem(KEY);}
  }catch(e){}}
  setInterval(function(){if(!a.paused){savePos();}},5000);
  a.addEventListener('pause',savePos);
  a.addEventListener('ended',function(){try{localStorage.removeItem(KEY);}catch(e){}});
  var saved=0;try{saved=parseInt(localStorage.getItem(KEY)||'0',10)||0;}catch(e){}
  if(saved>20){
    var rs=document.getElementById('rs');
    rs.textContent='▶ ادامه از '+fmt(saved);
    rs.style.display='';
    rs.onclick=function(){a.currentTime=saved;a.play();rs.style.display='none';};
  }
  var chips=document.querySelectorAll('[data-rate]');
  for(var i=0;i<chips.length;i++){(function(c){
    c.onclick=function(){a.playbackRate=parseFloat(c.getAttribute('data-rate'));
      for(var j=0;j<chips.length;j++){chips[j].setAttribute('aria-pressed',String(chips[j]===c));}};
  })(chips[i]);}
  draw();
})();
</script>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=300" }
  });
}

/* ---------- فهرست تحلیل‌ها ---------- */

async function handleTahlilList(url, env) {
  const index = await getTahlilIndex(env);
  const items = index.map(i =>
    `<li><a href="/tahlil/${escHtml(i.id)}"><strong>${escHtml(i.title)}</strong>` +
    `<span>${escHtml(tahlilClock(i.duration))} · ${escHtml(formatFaDate(i.date))}</span></a></li>`
  ).join("\n");

  const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>تحلیل صوتی | پالس ایران ۲۴</title>
<meta name="description" content="تحلیل‌های صوتی روزانه پالس ایران ۲۴ بر پایه منابع خبری بین‌المللی — همراه با متن کامل.">
<link rel="canonical" href="${SITE_ORIGIN}/tahlil">
<link rel="alternate" type="application/rss+xml" title="پادکست تحلیل صوتی" href="${SITE_ORIGIN}/tahlil.xml">
<meta name="theme-color" content="#0D1117">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
${TAHLIL_FONT}
<style>${TAHLIL_CSS}</style>
</head>
<body>
${TAHLIL_HEADER}
<main class="wrap">
  <div class="art-meta"><span class="badge">تحلیل صوتی</span></div>
  <h1>شنیدن خبر، پشتِ خبر</h1>
  <p class="lede">تحلیل‌های کوتاه روزانه بر پایه منابع خبری بین‌المللی. هر قطعه متن کامل هم دارد.</p>
  ${items ? `<ul class="tlist">${items}</ul>` : `<p class="empty">اولین تحلیل صوتی به‌زودی منتشر می‌شود.</p>`}
  <a class="home-link" href="/">← بازگشت به صفحه اصلی</a>
</main>
${TAHLIL_FOOTER}
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=180" }
  });
}

/* ---------- فید پادکست /tahlil.xml ---------- */

async function handleTahlilFeed(env) {
  const kv = env && env.PULSE_STATS;
  const index = await getTahlilIndex(env);
  const parts = [];

  for (const i of index.slice(0, 50)) {
    let t = null;
    try {
      const raw = kv ? await kv.get("tahlil:" + i.id) : null;
      if (raw) t = JSON.parse(raw);
    } catch (e) {}
    if (!t) continue;
    const link = SITE_ORIGIN + "/tahlil/" + t.id;
    const audioAbs = /^https?:\/\//.test(t.audio) ? t.audio : SITE_ORIGIN + t.audio;
    const pub = (t.date && !isNaN(Date.parse(t.date))) ? new Date(t.date).toUTCString() : new Date().toUTCString();
    parts.push(`    <item>
      <title>${xmlEsc(t.title)}</title>
      <link>${xmlEsc(link)}</link>
      <guid isPermaLink="true">${xmlEsc(link)}</guid>
      <pubDate>${pub}</pubDate>
      <description>${xmlEsc(t.summary || t.title)}</description>
      <enclosure url="${xmlEsc(audioAbs)}" type="audio/mpeg" length="0"/>
      <itunes:duration>${xmlEsc(tahlilClock(t.duration))}</itunes:duration>
      <itunes:explicit>false</itunes:explicit>
    </item>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
  <channel>
    <title>تحلیل صوتی پالس ایران ۲۴</title>
    <link>${SITE_ORIGIN}/tahlil</link>
    <description>تحلیل‌های کوتاه روزانه بر پایه منابع خبری بین‌المللی</description>
    <language>fa-IR</language>
    <itunes:author>Pulse Iran 24</itunes:author>
    <itunes:category text="News"/>
    <itunes:image href="${SITE_ORIGIN}/logo.png"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${parts.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=UTF-8", "Cache-Control": "public, max-age=600" }
  });
}

/* ---------- ورودی‌های sitemap ---------- */

async function tahlilSitemapUrls(env) {
  const index = await getTahlilIndex(env);
  const out = [`  <url><loc>${SITE_ORIGIN}/tahlil</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`];
  for (const i of index.slice(0, 300)) {
    const lm = (i.date && !isNaN(Date.parse(i.date))) ? new Date(i.date).toISOString() : null;
    out.push(
      `  <url><loc>${SITE_ORIGIN}/tahlil/${i.id}</loc>` +
      (lm ? `<lastmod>${lm}</lastmod>` : "") +
      `<changefreq>monthly</changefreq><priority>0.7</priority></url>`
    );
  }
  return out;
}

/* ---------- API پنل تحلیل صوتی ---------- */

async function handleTahlilAdminApi(request, env) {
  if (request.method !== "POST") return adminJson({ ok: false, error: "method" }, 405);

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }

  const auth = checkAdmin(request, env, body);
  if (!auth.ok) return adminJson({ ok: false, error: auth.msg }, auth.code);

  const kv = env.PULSE_STATS;
  if (!kv) return adminJson({ ok: false, error: "kv_missing" }, 503);

  const action = String(body.action || "");

  if (action === "login") return adminJson({ ok: true });

  if (action === "list") return adminJson({ ok: true, items: await getTahlilIndex(env) });

  if (action === "create") {
    const title = String(body.title || "").trim().slice(0, 200);
    const audio = String(body.audio || "").trim().slice(0, 500);
    if (!title) return adminJson({ ok: false, error: "title_required" }, 400);
    if (!audio) return adminJson({ ok: false, error: "audio_required" }, 400);
    if (!/^(\/|https:\/\/)/.test(audio)) return adminJson({ ok: false, error: "audio_bad_url" }, 400);

    let id = String(body.id || "").trim().replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 60);
    if (!id) id = String(Date.now());

    const item = {
      id,
      title,
      summary: String(body.summary || "").trim().slice(0, 400),
      audio,
      transcript: String(body.transcript || "").trim().slice(0, 60000),
      sources: String(body.sources || "").trim().slice(0, 300),
      filename: String(body.filename || "").trim().slice(0, 120),
      image: String(body.image || "").trim().slice(0, 500) || null,
      duration: parseTahlilDuration(body.duration),
      date: new Date().toISOString()
    };

    await kv.put("tahlil:" + id, JSON.stringify(item));

    let index = (await getTahlilIndex(env)).filter(x => x.id !== id);
    index.unshift({ id, title, date: item.date, duration: item.duration });
    if (index.length > TAHLIL_CAP) index = index.slice(0, TAHLIL_CAP);
    await kv.put("tahlil_index", JSON.stringify(index));

    let pushed = false, pushError = null;
    if (body.push === true) {
      const pr = await sendPush(env, "🎧 " + title, SITE_ORIGIN + "/tahlil/" + id, item.image);
      pushed = pr.ok;
      if (!pr.ok) pushError = pr.error;
    }

    return adminJson({ ok: true, id, url: "/tahlil/" + id, pushed, pushError });
  }

  if (action === "delete") {
    const id = String(body.id || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
    if (!id) return adminJson({ ok: false, error: "id_required" }, 400);
    try { await kv.delete("tahlil:" + id); } catch (e) {}
    const index = (await getTahlilIndex(env)).filter(x => x.id !== id);
    await kv.put("tahlil_index", JSON.stringify(index));
    return adminJson({ ok: true });
  }

  return adminJson({ ok: false, error: "unknown_action" }, 400);
}

function handleTahlilAdminPage() {
  return new Response(TAHLIL_ADMIN_HTML, {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

const TAHLIL_ADMIN_HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>پنل تحلیل صوتی — پالس ایران ۲۴</title>
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<style>
 :root{--bg:#0D1117;--surface:#161C26;--line:#2A3442;--text:#E9EDF2;--dim:#8B96A5;--pulse:#FF2D4A}
 *{box-sizing:border-box}
 body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:var(--bg);color:var(--text);line-height:1.7}
 .wrap{max-width:720px;margin:0 auto;padding:22px 16px}
 h1{font-size:1.3rem;font-weight:900} h1 b{color:var(--pulse)}
 .card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:18px}
 label{display:block;font-size:.9rem;color:var(--dim);margin:12px 0 6px}
 input,textarea{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;color:var(--text);font-family:inherit;font-size:1rem;padding:11px 12px}
 textarea{min-height:170px;resize:vertical;line-height:1.9}
 button{background:var(--pulse);color:#fff;border:0;border-radius:10px;font-family:inherit;font-weight:700;font-size:1rem;padding:12px 20px;cursor:pointer;margin-top:14px}
 button.sec{background:var(--surface);border:1px solid var(--line);color:var(--text);padding:7px 14px;font-size:.85rem;margin:0}
 button:disabled{opacity:.5}
 .msg{margin-top:12px;font-size:.9rem;min-height:1.2em}
 .ok{color:#39d98a}.err{color:var(--pulse)}
 .hidden{display:none}
 .item{border-top:1px solid var(--line);padding:12px 0;display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
 .item:first-child{border-top:0;margin-top:10px}
 .item p{margin:0 0 4px;font-size:.92rem}
 .item small{color:var(--dim);font-size:.8rem}
 .hint{color:var(--dim);font-size:.82rem;margin-top:8px}
 a.nav{color:#2AABEE;text-decoration:none;font-size:.9rem}
</style>
</head>
<body>
<div class="wrap">
 <h1>تحلیل صوتی <b>پالس ایران ۲۴</b></h1>
 <p><a class="nav" href="/admin">← پنل خبر</a> &nbsp;·&nbsp; <a class="nav" href="/tahlil" target="_blank">صفحه‌ی تحلیل‌ها</a></p>

 <div id="login" class="card">
   <label>رمز ورود</label>
   <input id="pw" type="password" autocomplete="current-password" placeholder="ADMIN_TOKEN">
   <button id="loginBtn">ورود</button>
   <div id="loginMsg" class="msg"></div>
 </div>

 <div id="editor" class="card hidden">
   <label>عنوان *</label>
   <input id="title" maxlength="200" placeholder="وقفه‌ای که هنوز صلح نیست">
   <label>آدرس فایل صوتی * (mp3 در پوشه assets/audio)</label>
   <input id="audio" placeholder="/assets/audio/1405-05-05.mp3">
   <label>مدت — هم ثانیه قبول است هم دقیقه:ثانیه (۶۰۰ یا 10:00)</label>
   <input id="duration" placeholder="10:00">
   <label>خلاصه (یکی دو خط، در گوگل و اشتراک‌گذاری دیده می‌شود)</label>
   <textarea id="summary" style="min-height:80px"></textarea>
   <label>متن کامل (بین پاراگراف‌ها یک خط خالی بگذارید)</label>
   <textarea id="transcript"></textarea>
   <label>منابع</label>
   <input id="sources" placeholder="الجزیره، رویترز، ایران اینترنشنال">
   <label>نام نمایشی فایل صوتی (اختیاری — همین نام در صفحه و هنگام دانلود دیده می‌شود)</label>
   <input id="fname" placeholder="تحلیل ۵ مرداد — وقفه‌ای که هنوز صلح نیست.mp3">
   <label>تصویر کاور (اختیاری)</label>
   <input id="image" placeholder="/logo.png">
   <label>شناسه دلخواه در آدرس (اختیاری)</label>
   <input id="cid" placeholder="1405-05-05">
   <label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;font-size:.92rem">
     <input type="checkbox" id="pushChk" checked style="width:auto;margin:0"> 🔔 ارسال اعلان وب‌پوش
   </label>
   <button id="pubBtn">انتشار تحلیل</button>
   <div id="pubMsg" class="msg"></div>
   <div class="hint">فایل mp3 را از قبل در پوشه assets/audio در گیت‌هاب بگذارید تا آدرس بالا کار کند.</div>
 </div>

 <div id="listCard" class="card hidden">
   <b>تحلیل‌های منتشرشده</b>
   <div id="list"></div>
 </div>
</div>
<script>
(function(){
  var token = sessionStorage.getItem('pi24_admin') || '';
  function el(id){ return document.getElementById(id); }

  function api(action, extra){
    var payload = Object.assign({action:action}, extra||{});
    return fetch('/tahlil-admin/api', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body: JSON.stringify(payload)
    }).then(function(r){ return r.json().then(function(j){ j._status=r.status; return j; }); });
  }

  function showApp(){
    el('login').classList.add('hidden');
    el('editor').classList.remove('hidden');
    el('listCard').classList.remove('hidden');
    loadList();
  }

  function doLogin(){
    token = el('pw').value.trim();
    if(!token){ return; }
    el('loginMsg').textContent = 'در حال بررسی...'; el('loginMsg').className='msg';
    api('login').then(function(j){
      if(j.ok){ sessionStorage.setItem('pi24_admin', token); el('loginMsg').textContent=''; showApp(); }
      else { el('loginMsg').textContent = j._status===503 ? 'ADMIN_TOKEN تنظیم نشده' : 'رمز اشتباه است'; el('loginMsg').className='msg err'; }
    }).catch(function(){ el('loginMsg').textContent='خطای شبکه'; el('loginMsg').className='msg err'; });
  }

  function doPublish(){
    var title = el('title').value.trim();
    var audio = el('audio').value.trim();
    if(!title || !audio){ el('pubMsg').textContent='عنوان و آدرس فایل صوتی لازم است'; el('pubMsg').className='msg err'; return; }
    el('pubBtn').disabled = true;
    el('pubMsg').textContent='در حال انتشار...'; el('pubMsg').className='msg';
    api('create', {
      title:title, audio:audio,
      duration: el('duration').value.trim(),
      summary: el('summary').value,
      transcript: el('transcript').value,
      sources: el('sources').value.trim(),
      filename: el('fname').value.trim(),
      image: el('image').value.trim(),
      id: el('cid').value.trim(),
      push: el('pushChk').checked
    }).then(function(j){
      el('pubBtn').disabled = false;
      if(j.ok){
        var note = j.pushed ? ' · اعلان ارسال شد 🔔' : (j.pushError ? ' · اعلان نرفت ('+j.pushError+')' : '');
        el('pubMsg').innerHTML = 'منتشر شد ✓' + note + ' &nbsp; <a style="color:#2AABEE" target="_blank" href="'+j.url+'">مشاهده صفحه</a>';
        el('pubMsg').className='msg ok';
        el('title').value=''; el('audio').value=''; el('duration').value='';
        el('summary').value=''; el('transcript').value=''; el('cid').value=''; el('fname').value='';
        loadList();
      } else {
        el('pubMsg').textContent = j.error==='unauthorized' ? 'نشست منقضی شد، دوباره وارد شوید' : ('خطا: '+(j.error||'?'));
        el('pubMsg').className='msg err';
      }
    }).catch(function(){ el('pubBtn').disabled=false; el('pubMsg').textContent='خطای شبکه'; el('pubMsg').className='msg err'; });
  }

  function loadList(){
    api('list').then(function(j){
      if(!j.ok){ return; }
      var box = el('list'); box.innerHTML='';
      if(!j.items || !j.items.length){ box.innerHTML='<p class="hint">هنوز تحلیلی منتشر نشده.</p>'; return; }
      j.items.forEach(function(it){
        var div = document.createElement('div'); div.className='item';
        var left = document.createElement('div');
        var p = document.createElement('p'); p.textContent = it.title || '';
        var s = document.createElement('small');
        s.textContent = String(it.date||'').slice(0,10) + '  ·  /tahlil/' + it.id;
        left.appendChild(p); left.appendChild(s);
        var btn = document.createElement('button'); btn.className='sec'; btn.textContent='حذف';
        btn.onclick = function(){
          if(!confirm('این تحلیل حذف شود؟')){ return; }
          api('delete', {id:it.id}).then(function(r){ if(r.ok){ loadList(); } });
        };
        div.appendChild(left); div.appendChild(btn);
        box.appendChild(div);
      });
    });
  }

  el('loginBtn').onclick = doLogin;
  el('pw').addEventListener('keydown', function(e){ if(e.key==='Enter'){ doLogin(); } });
  el('pubBtn').onclick = doPublish;
  if(token){ api('login').then(function(j){ if(j.ok){ showApp(); } else { sessionStorage.removeItem('pi24_admin'); } }); }
})();
</script>
</body>
</html>`;


/* ============================================================================
   پالس ایران ۲۴ — تحلیل صوتی سه‌زبانه  (v79)
   ----------------------------------------------------------------------------
   این فایل به انتهای _worker.js فعلی (v78) اضافه می‌شود — append-only.
   هیچ تابع یا ثابتی را بازتعریف نمی‌کند و از توابع موجود استفاده می‌کند:
     escHtml, formatFaDate, textToParagraphs, translateOne, trHash,
     getTahlilIndex, tahlilClock, tahlilIsoDuration,
     TAHLIL_CSS, TAHLIL_FONT, SITE_ORIGIN

   ── گام ۱: کل این فایل را عیناً به انتهای _worker.js بچسبان.

   ── گام ۲: در تابع fetch، این بلوک فعلی:

        if (path === "/tahlil" || path === "/tahlil/") return handleTahlilList(url, env);
        if (path === "/tahlil.xml") return handleTahlilFeed(env);
        if (path === "/tahlil-admin" || path === "/tahlil-admin/") return handleTahlilAdminPage();
        if (path === "/tahlil-admin/api") return handleTahlilAdminApi(request, env);
        if (/^\/tahlil\/[A-Za-z0-9_-]{1,60}\/?$/.test(path)) return handleTahlilPage(url, env, path.split("/")[2]); return env.ASSETS.fetch(request);

      را با این بلوک جایگزین کن:

        if (path === "/tahlil" || path === "/tahlil/") return handleTahlilListI18n(url, env, "fa");
        if (path === "/tahlil.xml") return handleTahlilFeed(env);
        if (path === "/tahlil-admin" || path === "/tahlil-admin/") return handleTahlilAdminPage();
        if (path === "/tahlil-admin/api") return handleTahlilAdminApi(request, env);
        if (/^\/(en|de)\/tahlil\/?$/.test(path)) return handleTahlilListI18n(url, env, path.slice(1, 3));
        if (/^\/(en|de)\/tahlil\/[A-Za-z0-9_-]{1,60}\/?$/.test(path)) return handleTahlilPageI18n(url, env, path.split("/")[3], path.slice(1, 3));
        if (/^\/tahlil\/[A-Za-z0-9_-]{1,60}\/?$/.test(path)) return handleTahlilPageI18n(url, env, path.split("/")[2], "fa");

        return env.ASSETS.fetch(request);

   ── گام ۳: در تابع handleSitemap این خط:

        for (const u of await tahlilSitemapUrls(env)) urls.push(u);

      را به این تغییر بده:

        for (const u of await tahlilSitemapUrlsI18n(env)) urls.push(u);

   ── گام ۴: در خط اول فایل، v78 را به v79 تغییر بده.

   ── نکته‌ی مهم درباره‌ی برگشت‌پذیری:
      توابع قدیمی handleTahlilPage و handleTahlilList و tahlilSitemapUrls دست‌نخورده
      باقی می‌مانند. اگر چیزی خراب شد، فقط سه خط روتر را به حالت قبل برگردان —
      همه‌چیز مثل v78 کار می‌کند. هیچ داده‌ای در KV تغییر نمی‌کند.

   ── طراحی:
      • صدا فقط فارسی است و ترجمه نمی‌شود (تصمیم آگاهانه: مخاطب صوتی فارسی‌زبان
        است، ارزش نسخه‌های خارجی در خوانده‌شدن و ایندکس‌شدن است).
      • عنوان، خلاصه، متن کامل و منابع با translateOne ترجمه و در KV کش می‌شوند.
      • زیر پلیر یک نوار: «Audio in Persian · Full text in English».
      • زیر متن، سلب مسئولیت ترجمه‌ی ماشینی با لینک به نسخه‌ی فارسی.
      • hreflang کامل fa/en/de/x-default روی هر سه نسخه.
      • فید /tahlil.xml فارسی می‌ماند (فید پادکست باید به زبان خود صوت باشد).
   ============================================================================ */

/* حداکثر طول هر تکه برای ارسال به مترجم (سقف امن سرویس گوگل ۱۸۰۰ است) */
const TAHLIL_TR_MAX = 1500;

/* سقف تعداد تکه‌های ترجمه‌نشده در هر درخواست.
   دلیل: Cloudflare Workers در پلن رایگان حداکثر ۵۰ subrequest دارد.
   تکه‌هایی که در این نوبت جا نشوند، فارسی نمایش داده می‌شوند و در
   بازدید بعدی ترجمه می‌شوند (گرم‌شدن تدریجی کش). بعد از یکی دو بازدید
   همه‌چیز از KV می‌آید و دیگر هیچ ترجمه‌ای انجام نمی‌شود. */
const TAHLIL_TR_BUDGET = 20;
const TAHLIL_TR_BUDGET_LIST = 18;

/* ---------- برچسب‌های سه‌زبانه ---------- */

const TAHLIL_I18N = {
  fa: {
    htmlLang: "fa", dir: "rtl", locale: "fa_IR", rtl: true,
    logo: 'پالس <b>ایران ۲۴</b>',
    home: "/", list: "/tahlil",
    badge: "تحلیل صوتی",
    listH1: "شنیدن خبر، پشتِ خبر",
    listLede: "تحلیل‌های کوتاه روزانه بر پایه منابع خبری بین‌المللی. هر قطعه متن کامل هم دارد.",
    listTitle: "تحلیل صوتی | پالس ایران ۲۴",
    listDesc: "تحلیل‌های صوتی روزانه پالس ایران ۲۴ بر پایه منابع خبری بین‌المللی — همراه با متن کامل.",
    empty: "اولین تحلیل صوتی به‌زودی منتشر می‌شود.",
    backHome: "← بازگشت به صفحه اصلی",
    allTahlil: "← همه‌ی تحلیل‌های صوتی",
    listen: "زمان شنیدن:",
    play: "پخش", pause: "توقف", seek: "جای‌یابی در فایل صوتی",
    back15: "↺ ۱۵ ثانیه", fwd15: "۱۵ ثانیه ↻", resume: "▶ ادامه از ",
    download: "دانلود صوت",
    fullText: "متن کامل",
    fullTextHint: "همان متنی که در فایل صوتی خوانده شده است.",
    sources: "منابع:",
    audioNote: "",
    mtNote: "",
    pageSuffix: " | تحلیل صوتی پالس ایران ۲۴",
    foot: "پالس ایران ۲۴ — نبض خبر ایران و جهان",
    tgchan: "کانال تلگرام",
    notFoundH: "این تحلیل در دسترس نیست",
    notFoundP: "ممکن است حذف شده یا آدرس اشتباه باشد."
  },
  en: {
    htmlLang: "en", dir: "ltr", locale: "en_US", rtl: false,
    logo: 'Pulse <b>Iran 24</b>',
    home: "/en", list: "/en/tahlil",
    badge: "Audio analysis",
    listH1: "The story behind the story",
    listLede: "Short daily analysis based on international news sources. Every episode comes with a full text.",
    listTitle: "Audio analysis | Pulse Iran 24",
    listDesc: "Daily audio analysis from Pulse Iran 24, based on international news sources — with full transcripts.",
    empty: "The first audio analysis will be published soon.",
    backHome: "← Back to homepage",
    allTahlil: "← All audio analysis",
    listen: "Listening time:",
    play: "Play", pause: "Pause", seek: "Seek in audio",
    back15: "↺ 15s", fwd15: "15s ↻", resume: "▶ Resume from ",
    download: "Download audio",
    fullText: "Full text",
    fullTextHint: "The text as it is read in the audio file.",
    sources: "Sources:",
    audioNote: "Audio in Persian · Full text in English",
    mtNote: "Machine translation. The Persian original is the authoritative version:",
    pageSuffix: " | Audio analysis — Pulse Iran 24",
    foot: "Pulse Iran 24 — the pulse of news from Iran and the world",
    tgchan: "Telegram channel",
    notFoundH: "This analysis is not available",
    notFoundP: "It may have been removed, or the address is wrong."
  },
  de: {
    htmlLang: "de", dir: "ltr", locale: "de_DE", rtl: false,
    logo: 'Pulse <b>Iran 24</b>',
    home: "/de", list: "/de/tahlil",
    badge: "Audio-Analyse",
    listH1: "Die Geschichte hinter der Nachricht",
    listLede: "Kurze tägliche Analysen auf Basis internationaler Nachrichtenquellen. Jede Folge hat einen Volltext.",
    listTitle: "Audio-Analyse | Pulse Iran 24",
    listDesc: "Tägliche Audio-Analysen von Pulse Iran 24 auf Basis internationaler Nachrichtenquellen — mit Volltext.",
    empty: "Die erste Audio-Analyse erscheint in Kürze.",
    backHome: "← Zur Startseite",
    allTahlil: "← Alle Audio-Analysen",
    listen: "Hördauer:",
    play: "Abspielen", pause: "Pause", seek: "Im Audio navigieren",
    back15: "↺ 15 Sek.", fwd15: "15 Sek. ↻", resume: "▶ Weiter ab ",
    download: "Audio herunterladen",
    fullText: "Volltext",
    fullTextHint: "Der Text, wie er in der Audiodatei gelesen wird.",
    sources: "Quellen:",
    audioNote: "Audio auf Persisch · Volltext auf Deutsch",
    mtNote: "Maschinelle Übersetzung. Maßgeblich ist die persische Originalfassung:",
    pageSuffix: " | Audio-Analyse — Pulse Iran 24",
    foot: "Pulse Iran 24 — der Nachrichtenpuls aus Iran und der Welt",
    tgchan: "Telegram-Kanal",
    notFoundH: "Diese Analyse ist nicht verfügbar",
    notFoundP: "Sie wurde möglicherweise entfernt, oder die Adresse ist falsch."
  }
};

function tahlilLang(l) {
  return TAHLIL_I18N[l] ? l : "fa";
}

/* ---------- تاریخ به زبان صفحه ---------- */

function tahlilDateLabel(iso, lang) {
  if (lang === "fa") return formatFaDate(iso);
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || "").slice(0, 10);
    return d.toLocaleDateString(lang === "de" ? "de-DE" : "en-GB",
      { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  } catch (e) {
    return String(iso || "").slice(0, 10);
  }
}

/* ---------- تکه‌کردن متن بلند برای مترجم ---------- */

function tahlilChunk(text, max) {
  const t = String(text || "").trim();
  if (!t) return [];
  if (t.length <= max) return [t];

  const out = [];
  let rest = t;
  while (rest.length > max) {
    const win = rest.slice(0, max);
    let cut = -1;
    for (const mark of [". ", "؟ ", "! ", "؛ ", "… ", "، "]) {
      const i = win.lastIndexOf(mark);
      if (i >= 0 && i + mark.length > cut) cut = i + mark.length;
    }
    if (cut < max * 0.4) {
      const sp = win.lastIndexOf(" ");
      cut = sp > max * 0.4 ? sp + 1 : max;
    }
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}

/* ---------- ترجمه با کش KV و سقف مصرف ----------
   ابتدا همه‌ی تکه‌ها از KV خوانده می‌شوند (خواندن KV subrequest حساب نمی‌شود).
   فقط تکه‌هایی که در کش نیستند — و آن هم تا سقف budget — واقعاً ترجمه می‌شوند.
   بقیه فارسی می‌مانند و در بازدید بعدی ترجمه می‌شوند. */

async function tahlilTranslateMany(chunks, lang, env, budget) {
  const kv = env && env.PULSE_STATS;
  const out = chunks.slice();
  if (lang === "fa" || !chunks.length) return { texts: out, pending: 0 };

  let hits = new Array(chunks.length).fill(null);
  if (kv) {
    try {
      hits = await Promise.all(chunks.map(c =>
        c ? kv.get("tr:" + lang + ":" + trHash(String(c).trim())).catch(() => null)
          : Promise.resolve(null)
      ));
    } catch (e) { hits = new Array(chunks.length).fill(null); }
  }

  const misses = [];
  for (let i = 0; i < chunks.length; i++) {
    if (!chunks[i]) { out[i] = ""; continue; }
    if (hits[i]) out[i] = hits[i];
    else misses.push(i);
  }

  const take = misses.slice(0, Math.max(0, budget));
  if (take.length) {
    try {
      const done = await Promise.all(take.map(i => translateOne(chunks[i], lang, env)));
      take.forEach((i, k) => { out[i] = done[k] || chunks[i]; });
    } catch (e) { /* هرچه ترجمه نشد، فارسی می‌ماند */ }
  }

  return { texts: out, pending: Math.max(0, misses.length - take.length) };
}

/* ---------- قطعات مشترک صفحه ---------- */

function tahlilHeaderHtml(L) {
  return `<header><div class="wrap">
  <a class="logo" href="${L.home}"><img src="/assets/icon-192.png" alt="" onerror="this.style.display='none'">${L.logo}</a>
</div></header>`;
}

function tahlilFooterHtml(L) {
  return `<footer>${escHtml(L.foot)} · <a href="https://telegram.me/pulseiran24" target="_blank" rel="noopener">${escHtml(L.tgchan)}</a></footer>`;
}

/* کلید تعویض زبان — زبان فعلی بدون لینک نمایش داده می‌شود */
function tahlilLangSwitch(lang, suffix) {
  const s = suffix || "";
  const rows = [
    { c: "fa", label: "فارسی", href: "/tahlil" + s },
    { c: "en", label: "English", href: "/en/tahlil" + s },
    { c: "de", label: "Deutsch", href: "/de/tahlil" + s }
  ];
  const inner = rows.map(r => r.c === lang
    ? `<span class="lsw-on">${escHtml(r.label)}</span>`
    : `<a href="${escHtml(r.href)}">${escHtml(r.label)}</a>`
  ).join('<i class="lsw-sep">·</i>');
  return `<div class="lsw" dir="ltr">${inner}</div>`;
}

function tahlilAltLinks(suffix) {
  const s = suffix || "";
  return `<link rel="alternate" hreflang="fa" href="${SITE_ORIGIN}/tahlil${s}">
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en/tahlil${s}">
<link rel="alternate" hreflang="de" href="${SITE_ORIGIN}/de/tahlil${s}">
<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/tahlil${s}">`;
}

/* استایل‌های افزوده — بقیه از TAHLIL_CSS موجود می‌آید */
const TAHLIL_I18N_CSS = `
  .lsw{margin:0 0 18px;font-size:.82rem;color:var(--dim);display:flex;gap:8px;align-items:center}
  .lsw a{color:var(--tg);text-decoration:none}
  .lsw a:hover{text-decoration:underline}
  .lsw-on{color:var(--text);font-weight:700}
  .lsw-sep{font-style:normal;opacity:.4}
  .aunote{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);
    color:var(--dim);font-size:.8rem}
  .mtnote{margin-top:26px;padding:12px 14px;border:1px dashed var(--line);border-radius:10px;
    color:var(--dim);font-size:.82rem;line-height:1.7}
  .mtnote a{color:var(--tg);text-decoration:none}
  .ltr .track svg{transform:none}
  .ltr .tm{text-align:right}
`;

/* ---------- صفحه‌ی یک تحلیل، سه‌زبانه ---------- */

async function handleTahlilPageI18n(url, env, id, lang) {
  lang = tahlilLang(lang);
  const L = TAHLIL_I18N[lang];
  const kv = env && env.PULSE_STATS;
  if (!kv) return tahlilNotFoundPage(lang);

  let t = null;
  try {
    const raw = await kv.get("tahlil:" + id);
    if (raw) t = JSON.parse(raw);
  } catch (e) {}
  if (!t) return tahlilNotFoundPage(lang);

  const origin = url.origin;
  const canonical = origin + (lang === "fa" ? "" : "/" + lang) + "/tahlil/" + id;
  const audioAbs = /^https?:\/\//.test(t.audio) ? t.audio : origin + t.audio;
  const cover = t.image || "/assets/og-image.jpg";
  const coverAbs = /^https?:\/\//.test(cover) ? cover : origin + cover;

  /* ---- ترجمه ---- */
  const rawParas = textToParagraphs(t.transcript || "");
  const flat = [];
  const map = { title: -1, summary: -1, sources: -1, paras: [] };

  map.title = flat.push(String(t.title || "")) - 1;
  if (t.summary) map.summary = flat.push(String(t.summary)) - 1;
  if (t.sources) map.sources = flat.push(String(t.sources)) - 1;
  for (const p of rawParas) {
    const cs = tahlilChunk(p, TAHLIL_TR_MAX);
    const start = flat.length;
    for (const c of cs) flat.push(c);
    map.paras.push([start, flat.length]);
  }

  const tr = await tahlilTranslateMany(flat, lang, env, TAHLIL_TR_BUDGET);
  const title = tr.texts[map.title] || String(t.title || "");
  const summary = map.summary >= 0 ? (tr.texts[map.summary] || "") : "";
  const sources = map.sources >= 0 ? (tr.texts[map.sources] || "") : "";
  const paragraphs = map.paras.map(r => tr.texts.slice(r[0], r[1]).join(" ").trim()).filter(Boolean);

  let description = String(summary || title).replace(/\s+/g, " ").trim();
  if (description.length > 160) description = description.slice(0, 157) + "…";

  const dlName = (t.filename && t.filename.trim())
    ? t.filename.trim()
    : (String(t.title || "").replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 80) + ".mp3");

  const bodyHtml = paragraphs.map(p => "<p>" + escHtml(p) + "</p>").join("\n");

  const waShare = "https://wa.me/?text=" + encodeURIComponent(title + "\n" + canonical + "\n\n📡 Pulse Iran 24 | https://pulseiran24.com");
  const tgShare = "https://t.me/share/url?url=" + encodeURIComponent(canonical) + "&text=" + encodeURIComponent(title);
  const xShare = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(canonical);

  /* JSON-LD — زبان صوت همیشه فارسی است. متن کامل فقط در نسخه‌ی فارسی
     به‌عنوان transcript اعلام می‌شود، چون در en/de یک ترجمه است نه رونوشت. */
  const ldObj = {
    "@context": "https://schema.org",
    "@type": "AudioObject",
    "name": title,
    "description": description,
    "contentUrl": audioAbs,
    "encodingFormat": "audio/mpeg",
    "duration": tahlilIsoDuration(t.duration),
    "uploadDate": t.date,
    "datePublished": t.date,
    "inLanguage": "fa-IR",
    "url": canonical,
    "thumbnailUrl": coverAbs,
    "publisher": {
      "@type": "NewsMediaOrganization",
      "name": "Pulse Iran 24",
      "url": SITE_ORIGIN,
      "logo": { "@type": "ImageObject", "url": SITE_ORIGIN + "/assets/icon-512.png" }
    }
  };
  if (lang === "fa" && t.transcript) ldObj.transcript = t.transcript;
  const ld = JSON.stringify(ldObj).replace(/</g, "\\u003c");

  const faUrl = SITE_ORIGIN + "/tahlil/" + id;
  const mtBlock = (lang === "fa" || !L.mtNote) ? "" :
    `<div class="mtnote">${escHtml(L.mtNote)} <a href="${escHtml(faUrl)}" hreflang="fa">${escHtml(faUrl)}</a></div>`;
  const auNote = (lang === "fa" || !L.audioNote) ? "" :
    `<div class="aunote">${escHtml(L.audioNote)}</div>`;

  const html = `<!DOCTYPE html>
<html lang="${L.htmlLang}" dir="${L.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(title)}${escHtml(L.pageSuffix)}</title>
<meta name="description" content="${escHtml(description)}">
<link rel="canonical" href="${escHtml(canonical)}">
${tahlilAltLinks("/" + id)}
<meta name="theme-color" content="#0D1117">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Pulse Iran 24">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(description)}">
<meta property="og:url" content="${escHtml(canonical)}">
<meta property="og:image" content="${escHtml(coverAbs)}">
<meta property="og:audio" content="${escHtml(audioAbs)}">
<meta property="og:locale" content="${L.locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(title)}">
<meta name="twitter:description" content="${escHtml(description)}">
<meta name="twitter:image" content="${escHtml(coverAbs)}">
${TAHLIL_FONT}
<script type="application/ld+json">${ld}</script>
<style>${TAHLIL_CSS}${TAHLIL_I18N_CSS}</style>
</head>
<body class="${L.rtl ? "rtl" : "ltr"}">
${tahlilHeaderHtml(L)}
<main class="wrap">
  ${tahlilLangSwitch(lang, "/" + id)}
  <div class="art-meta">
    <span class="badge">${escHtml(L.badge)}</span>
    <span>${escHtml(tahlilDateLabel(t.date, lang))}</span>
    <span>${escHtml(L.listen)} ${escHtml(tahlilClock(t.duration))}</span>
  </div>
  <h1>${escHtml(title)}</h1>
  ${summary ? `<p class="lede">${escHtml(summary)}</p>` : ""}

  <div class="player">
    <audio id="au" src="${escHtml(t.audio)}" preload="metadata"></audio>
    <div class="prow">
      <button class="playbtn" id="pb" aria-label="${escHtml(L.play)}">▶</button>
      <div class="track" id="tk" role="slider" tabindex="0" aria-label="${escHtml(L.seek)}"
           aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <svg viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
          <path class="base" d="M0 18H112l8-12 11 24 9-12H300"/>
          <path class="prog" id="pg" d="M0 18H112l8-12 11 24 9-12H300"/>
        </svg>
      </div>
      <span class="tm" id="tm">0:00 / ${escHtml(tahlilClock(t.duration))}</span>
    </div>
    <div class="tools">
      <button class="chip" id="rs" style="display:none"></button>
      <button class="chip" id="bk">${escHtml(L.back15)}</button>
      <button class="chip" id="fw">${escHtml(L.fwd15)}</button>
      <button class="chip" data-rate="1" aria-pressed="true">1×</button>
      <button class="chip" data-rate="1.25" aria-pressed="false">1.25×</button>
      <button class="chip" data-rate="1.5" aria-pressed="false">1.5×</button>
      <a class="chip" style="text-decoration:none" href="${escHtml(t.audio)}" download="${escHtml(dlName)}">${escHtml(L.download)}</a>
    </div>
    <div class="fname">🎧 ${escHtml(dlName)}</div>
    ${auNote}
  </div>

  ${bodyHtml ? `<h2>${escHtml(L.fullText)}</h2>
  <p class="hint">${escHtml(L.fullTextHint)}</p>
  <div class="art-body">${bodyHtml}</div>` : ""}

  ${sources ? `<div class="srcs"><b>${escHtml(L.sources)}</b> ${escHtml(sources)}</div>` : ""}
  ${mtBlock}

  <div class="actions">
    <a class="wa" href="${escHtml(waShare)}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="tg" href="${escHtml(tgShare)}" target="_blank" rel="noopener">Telegram</a>
    <a class="x" href="${escHtml(xShare)}" target="_blank" rel="noopener">X</a>
  </div>
  ${await tahlilEngagementHtml(env, id, lang)}
  <a class="home-link" href="${L.list}">${escHtml(L.allTahlil)}</a>
</main>
${tahlilFooterHtml(L)}
<script>
(function(){
  var a=document.getElementById('au'),pb=document.getElementById('pb'),
      pg=document.getElementById('pg'),tm=document.getElementById('tm'),
      tk=document.getElementById('tk'),L=1000,total=${parseInt(t.duration, 10) || 0};
  var RTL=${L.rtl ? "true" : "false"};
  var LB=${JSON.stringify(L.play)},LP=${JSON.stringify(L.pause)},LR=${JSON.stringify(L.resume)};
  var ID=${JSON.stringify(String(id))},KEY='pi24_tahlil_'+ID;
  function fmt(s){s=Math.max(0,Math.floor(s||0));
    var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),ss=String(s%60).padStart(2,'0');
    return h?(h+':'+String(m).padStart(2,'0')+':'+ss):(m+':'+ss);}
  function dur(){return (isFinite(a.duration)&&a.duration)||total||0;}
  function draw(){var d=dur(),r=d?a.currentTime/d:0;
    pg.style.strokeDashoffset=String(L-L*r);
    tm.textContent=fmt(a.currentTime)+' / '+fmt(d);
    tk.setAttribute('aria-valuenow',String(Math.round(r*100)));}
  pb.onclick=function(){if(a.paused){a.play();}else{a.pause();}};
  a.onplay=function(){pb.textContent='❚❚';pb.setAttribute('aria-label',LP);};
  a.onpause=function(){pb.textContent='▶';pb.setAttribute('aria-label',LB);};
  a.ontimeupdate=draw;a.onloadedmetadata=draw;
  a.onended=function(){a.currentTime=0;};
  tk.onclick=function(e){var b=tk.getBoundingClientRect();
    var r=(e.clientX-b.left)/b.width; if(RTL){r=1-r;}
    a.currentTime=Math.min(Math.max(r,0),1)*dur();};
  tk.onkeydown=function(e){
    var back=RTL?'ArrowRight':'ArrowLeft', fwd=RTL?'ArrowLeft':'ArrowRight';
    if(e.key===fwd){a.currentTime=a.currentTime+5;e.preventDefault();}
    if(e.key===back){a.currentTime=Math.max(0,a.currentTime-5);e.preventDefault();}
    if(e.key===' '){pb.click();e.preventDefault();}};
  document.getElementById('bk').onclick=function(){a.currentTime=Math.max(0,a.currentTime-15);};
  document.getElementById('fw').onclick=function(){a.currentTime=Math.min(dur(),a.currentTime+15);};
  function savePos(){try{
    if(a.currentTime>20&&a.currentTime<dur()-20){localStorage.setItem(KEY,String(Math.floor(a.currentTime)));}
    else{localStorage.removeItem(KEY);}
  }catch(e){}}
  setInterval(function(){if(!a.paused){savePos();}},5000);
  a.addEventListener('pause',savePos);
  a.addEventListener('ended',function(){try{localStorage.removeItem(KEY);}catch(e){}});
  var saved=0;try{saved=parseInt(localStorage.getItem(KEY)||'0',10)||0;}catch(e){}
  if(saved>20){
    var rs=document.getElementById('rs');
    rs.textContent=LR+fmt(saved);
    rs.style.display='';
    rs.onclick=function(){a.currentTime=saved;a.play();rs.style.display='none';};
  }
  var chips=document.querySelectorAll('[data-rate]');
  for(var i=0;i<chips.length;i++){(function(c){
    c.onclick=function(){a.playbackRate=parseFloat(c.getAttribute('data-rate'));
      for(var j=0;j<chips.length;j++){chips[j].setAttribute('aria-pressed',String(chips[j]===c));}};
  })(chips[i]);}
  draw();
})();
</script>
</body>
</html>`;

  /* اگر هنوز بخشی ترجمه نشده، کش کوتاه بگذار تا بازدید بعدی کامل شود */
  const maxAge = tr.pending > 0 ? 30 : 300;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=" + maxAge }
  });
}

/* ---------- فهرست تحلیل‌ها، سه‌زبانه ---------- */

async function handleTahlilListI18n(url, env, lang) {
  lang = tahlilLang(lang);
  const L = TAHLIL_I18N[lang];
  const index = await getTahlilIndex(env);

  const rows = index.slice(0, 60);
  let titles = rows.map(i => String(i.title || ""));
  if (lang !== "fa" && titles.length) {
    const tr = await tahlilTranslateMany(titles, lang, env, TAHLIL_TR_BUDGET_LIST);
    titles = tr.texts;
  }

  const items = rows.map((i, k) =>
    `<li><a href="${L.list}/${escHtml(i.id)}"><strong>${escHtml(titles[k] || i.title)}</strong>` +
    `<span>${escHtml(tahlilClock(i.duration))} · ${escHtml(tahlilDateLabel(i.date, lang))}</span></a></li>`
  ).join("\n");

  const canonical = SITE_ORIGIN + L.list;
  const mtBlock = (lang === "fa" || !L.mtNote) ? "" :
    `<div class="mtnote">${escHtml(L.mtNote)} <a href="${SITE_ORIGIN}/tahlil" hreflang="fa">${SITE_ORIGIN}/tahlil</a></div>`;

  const html = `<!DOCTYPE html>
<html lang="${L.htmlLang}" dir="${L.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(L.listTitle)}</title>
<meta name="description" content="${escHtml(L.listDesc)}">
<link rel="canonical" href="${escHtml(canonical)}">
${tahlilAltLinks("")}
<link rel="alternate" type="application/rss+xml" title="Pulse Iran 24 — Audio" href="${SITE_ORIGIN}/tahlil.xml">
<meta name="theme-color" content="#0D1117">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pulse Iran 24">
<meta property="og:title" content="${escHtml(L.listTitle)}">
<meta property="og:description" content="${escHtml(L.listDesc)}">
<meta property="og:url" content="${escHtml(canonical)}">
<meta property="og:locale" content="${L.locale}">
${TAHLIL_FONT}
<style>${TAHLIL_CSS}${TAHLIL_I18N_CSS}</style>
</head>
<body class="${L.rtl ? "rtl" : "ltr"}">
${tahlilHeaderHtml(L)}
<main class="wrap">
  ${tahlilLangSwitch(lang, "")}
  <div class="art-meta"><span class="badge">${escHtml(L.badge)}</span></div>
  <h1>${escHtml(L.listH1)}</h1>
  <p class="lede">${escHtml(L.listLede)}</p>
  ${items ? `<ul class="tlist">${items}</ul>` : `<p class="empty">${escHtml(L.empty)}</p>`}
  ${mtBlock}
  <a class="home-link" href="${L.home}">${escHtml(L.backHome)}</a>
</main>
${tahlilFooterHtml(L)}
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=180" }
  });
}

/* ---------- صفحه‌ی «یافت نشد» به زبان صفحه ---------- */

function tahlilNotFoundPage(lang) {
  const L = TAHLIL_I18N[tahlilLang(lang)];
  const html = `<!DOCTYPE html>
<html lang="${L.htmlLang}" dir="${L.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>404 | Pulse Iran 24</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<style>
  body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:#0D1117;color:#E9EDF2;
    display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:20px}
  h1{font-size:1.3rem;margin-bottom:10px}
  p{color:#8B96A5;margin-bottom:22px}
  a{color:#FF2D4A;font-weight:700;text-decoration:none}
</style>
</head>
<body>
  <div>
    <h1>${escHtml(L.notFoundH)}</h1>
    <p>${escHtml(L.notFoundP)}</p>
    <a href="${L.list}">${escHtml(L.allTahlil)}</a>
  </div>
</body>
</html>`;
  return new Response(html, { status: 404, headers: { "Content-Type": "text/html; charset=UTF-8" } });
}

/* ---------- ورودی‌های sitemap برای هر سه زبان ---------- */

async function tahlilSitemapUrlsI18n(env) {
  const index = await getTahlilIndex(env);
  const out = [];
  for (const p of ["/tahlil", "/en/tahlil", "/de/tahlil"]) {
    out.push(`  <url><loc>${SITE_ORIGIN}${p}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`);
  }
  for (const i of index.slice(0, 300)) {
    const lm = (i.date && !isNaN(Date.parse(i.date))) ? new Date(i.date).toISOString() : null;
    for (const p of ["/tahlil/", "/en/tahlil/", "/de/tahlil/"]) {
      out.push(
        `  <url><loc>${SITE_ORIGIN}${p}${i.id}</loc>` +
        (lm ? `<lastmod>${lm}</lastmod>` : "") +
        `<changefreq>monthly</changefreq><priority>${p === "/tahlil/" ? "0.7" : "0.6"}</priority></url>`
      );
    }
  }
  return out;
}


/* ============================================================================
   پالس ایران ۲۴ — لایک و نظر برای تحلیل صوتی  (v80)
   ----------------------------------------------------------------------------
   پیش‌نیاز: v79 نصب شده باشد.
   این فایل append-only است و هیچ تابع موجودی را بازتعریف نمی‌کند.
   از توابع موجود استفاده می‌کند: escHtml, checkAdmin, adminJson,
   getTahlilIndex, JSON_HEADERS, SITE_ORIGIN

   نصب در چهار گام — شرح کامل در انتهای همین فایل.

   ── طراحی:
      • لایک: از همان سیستم آمار فعلی سایت استفاده می‌کند
        (/.netlify/functions/stats با شناسه t-{id}). هیچ کد سروری جدیدی ندارد.
      • نظر: با تأیید قبل از انتشار. هیچ نظری بدون دیدن تو روی سایت نمی‌رود.
      • IP ذخیره نمی‌شود. فقط یک هش کوتاه‌مدت (۵ دقیقه) برای جلوگیری از اسپم
        نگه داشته می‌شود و خودکار پاک می‌شود — داده شخصی ذخیره‌شده نداریم.
      • نظرهای تأییدشده سمت سرور در صفحه رندر می‌شوند (برای گوگل).
      • پنل مدیریت نظرها جداست: /tahlil-comments-admin
        هم صف تأیید دارد، هم امکان حذف نظرهایی که قبلاً تأیید شده‌اند.

   ── کلیدهای KV (همان PULSE_STATS):
      tcm:{tid}      آرایه‌ی نظرهای یک تحلیل  [{cid,name,text,ts,ok}]
      tcm_queue      صف تأیید (نظرهای در انتظار، از همه‌ی تحلیل‌ها)
      rlc:{hash}     محدودیت نرخ، TTL پنج دقیقه، خودکار پاک می‌شود
      like:t-{tid}   شمارنده‌ی لایک (همان سیستم فعلی سایت)
   ============================================================================ */

const TCM_CAP = 300;          /* حداکثر نظر ذخیره‌شده برای هر تحلیل */
const TCM_QUEUE_CAP = 300;    /* حداکثر طول صف تأیید */
const TCM_TEXT_MAX = 1200;
const TCM_NAME_MAX = 40;
const TCM_RATE_TTL = 300;     /* ثانیه — فاصله‌ی لازم بین دو نظر از یک نفر */

/* ---------- برچسب‌ها ---------- */

const TCM_I18N = {
  fa: {
    heading: "نظرها",
    likeLabel: "پسندیدم",
    liked: "پسندیدید",
    formTitle: "نظر خود را بنویسید",
    name: "نام (اختیاری)",
    namePh: "بی‌نام",
    text: "متن نظر",
    textPh: "نظرتان درباره‌ی این تحلیل...",
    send: "ارسال نظر",
    sending: "در حال ارسال...",
    thanks: "نظر شما ثبت شد و پس از بررسی منتشر می‌شود.",
    errEmpty: "متن نظر را بنویسید.",
    errRate: "کمی صبر کنید و دوباره تلاش کنید.",
    errNet: "خطای شبکه. دوباره تلاش کنید.",
    none: "هنوز نظری منتشر نشده است.",
    anon: "بی‌نام",
    policy: "نظرها پیش از انتشار بررسی می‌شوند. توهین، تهدید و تبلیغ منتشر نمی‌شود."
  },
  en: {
    heading: "Comments",
    likeLabel: "Like",
    liked: "Liked",
    formTitle: "Leave a comment",
    name: "Name (optional)",
    namePh: "Anonymous",
    text: "Your comment",
    textPh: "What did you think of this analysis?",
    send: "Post comment",
    sending: "Sending...",
    thanks: "Your comment was received and will appear after review.",
    errEmpty: "Please write a comment.",
    errRate: "Please wait a moment and try again.",
    errNet: "Network error. Please try again.",
    none: "No comments published yet.",
    anon: "Anonymous",
    policy: "Comments are reviewed before publication. Abuse, threats and advertising are not published."
  },
  de: {
    heading: "Kommentare",
    likeLabel: "Gefällt mir",
    liked: "Gefällt dir",
    formTitle: "Kommentar schreiben",
    name: "Name (optional)",
    namePh: "Anonym",
    text: "Ihr Kommentar",
    textPh: "Was halten Sie von dieser Analyse?",
    send: "Kommentar senden",
    sending: "Wird gesendet...",
    thanks: "Ihr Kommentar ist eingegangen und erscheint nach der Prüfung.",
    errEmpty: "Bitte schreiben Sie einen Kommentar.",
    errRate: "Bitte warten Sie einen Moment und versuchen Sie es erneut.",
    errNet: "Netzwerkfehler. Bitte erneut versuchen.",
    none: "Noch keine Kommentare veröffentlicht.",
    anon: "Anonym",
    policy: "Kommentare werden vor der Veröffentlichung geprüft. Beleidigungen, Drohungen und Werbung werden nicht veröffentlicht."
  }
};

/* ---------- ابزارها ---------- */

function tcmSafeId(v) {
  return String(v || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
}

/* پاک‌سازی متن ورودی: حذف تگ‌ها، کاراکترهای کنترلی و خط‌های خالی اضافه */
function tcmClean(v, max) {
  return String(v == null ? "" : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\r\t]/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

/* هش کوتاه برای محدودیت نرخ — IP خام هرگز ذخیره نمی‌شود */
function tcmRateHash(ip, tid) {
  const s = String(ip || "0") + "|" + String(tid || "");
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

async function tcmGetComments(env, tid) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return [];
  try {
    const raw = await kv.get("tcm:" + tid);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

async function tcmGetQueue(env) {
  const kv = env && env.PULSE_STATS;
  if (!kv) return [];
  try {
    const raw = await kv.get("tcm_queue");
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function tcmDate(ts, lang) {
  try {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    if (lang === "fa") return formatFaDate(d.toISOString());
    return d.toLocaleDateString(lang === "de" ? "de-DE" : "en-GB",
      { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  } catch (e) { return ""; }
}

/* ---------- دریافت نظر تازه (عمومی) ---------- */

/* ── v95: کلید قطع/وصل نظرها ──────────────────────────────────────────────
   تا زمانی که Impressum و Datenschutzerklärung روی سایت منتشر نشده‌اند،
   جمع‌آوری داده‌ی کاربر (نام دلخواه + متن نظر) پایه‌ی حقوقی ندارد.
   با false شدن این ثابت: فرم روی صفحه نمایش داده نمی‌شود و اندپوینت هم
   درخواست را رد می‌کند. نظرهای منتشرشده‌ی قبلی سر جایشان می‌مانند.
   بعد از انتشار صفحات حقوقی فقط همین را true کن. */
const TCM_ENABLED = false;

const TCM_CLOSED = {
  fa: "بخش نظرها موقتاً بسته است.",
  en: "Comments are temporarily closed.",
  de: "Die Kommentarfunktion ist vorübergehend geschlossen."
};

async function handleTahlilCommentPost(request, env) {
  if (!TCM_ENABLED) {
    return new Response(JSON.stringify({ ok: false, error: "comments_closed" }), { status: 403, headers: JSON_HEADERS });
  }

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "method" }), { status: 405, headers: JSON_HEADERS });
  }

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }

  /* تله‌ی ضد ربات — اگر پر شده بود، وانمود به موفقیت */
  if (body.hp) return new Response(JSON.stringify({ ok: true }), { headers: JSON_HEADERS });

  const kv = env && env.PULSE_STATS;
  if (!kv) return new Response(JSON.stringify({ ok: false, error: "kv_missing" }), { status: 503, headers: JSON_HEADERS });

  const tid = tcmSafeId(body.id);
  const text = tcmClean(body.text, TCM_TEXT_MAX);
  const name = tcmClean(body.name, TCM_NAME_MAX);

  if (!tid) return new Response(JSON.stringify({ ok: false, error: "id_required" }), { status: 400, headers: JSON_HEADERS });
  if (text.length < 2) return new Response(JSON.stringify({ ok: false, error: "empty" }), { status: 400, headers: JSON_HEADERS });

  /* تحلیل باید واقعاً وجود داشته باشد */
  try {
    const exists = await kv.get("tahlil:" + tid);
    if (!exists) return new Response(JSON.stringify({ ok: false, error: "not_found" }), { status: 404, headers: JSON_HEADERS });
  } catch (e) {}

  /* محدودیت نرخ — کلید خودش بعد از پنج دقیقه پاک می‌شود */
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const rlKey = "rlc:" + tcmRateHash(ip, tid);
  try {
    const busy = await kv.get(rlKey);
    if (busy) return new Response(JSON.stringify({ ok: false, error: "rate" }), { status: 429, headers: JSON_HEADERS });
  } catch (e) {}

  const cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const item = { cid, name, text, ts: new Date().toISOString(), ok: false };

  let items = await tcmGetComments(env, tid);
  items.unshift(item);
  if (items.length > TCM_CAP) items = items.slice(0, TCM_CAP);
  await kv.put("tcm:" + tid, JSON.stringify(items));

  let queue = await tcmGetQueue(env);
  queue.unshift({ tid, cid, name, text: text.slice(0, 400), ts: item.ts });
  if (queue.length > TCM_QUEUE_CAP) queue = queue.slice(0, TCM_QUEUE_CAP);
  await kv.put("tcm_queue", JSON.stringify(queue));

  try { await kv.put(rlKey, "1", { expirationTtl: TCM_RATE_TTL }); } catch (e) {}

  return new Response(JSON.stringify({ ok: true }), {
    headers: { ...JSON_HEADERS, "Cache-Control": "no-store" }
  });
}

/* ---------- بلوک لایک و نظر برای صفحه‌ی تحلیل ---------- */

async function tahlilEngagementHtml(env, id, lang) {
  const l = TCM_I18N[lang] ? lang : "fa";
  const C = TCM_I18N[l];
  const tid = tcmSafeId(id);

  const items = (await tcmGetComments(env, tid)).filter(x => x && x.ok);

  const list = items.length
    ? items.map(c =>
        `<li class="cm">
          <div class="cm-h"><b>${escHtml(c.name || C.anon)}</b><span>${escHtml(tcmDate(c.ts, l))}</span></div>
          <div class="cm-b">${escHtml(c.text).replace(/\n/g, "<br>")}</div>
        </li>`).join("\n")
    : `<li class="cm-none">${escHtml(C.none)}</li>`;

  return `
<style>
  .engage{margin-top:34px;padding-top:22px;border-top:1px solid var(--line)}
  .likebar{display:flex;align-items:center;gap:12px;margin-bottom:26px}
  .likebtn{background:var(--surface);border:1px solid var(--line);color:var(--text);
    border-radius:999px;padding:9px 18px;font-family:inherit;font-size:.92rem;font-weight:600;
    cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:.15s}
  .likebtn:hover{border-color:var(--pulse)}
  .likebtn[data-on="1"]{background:rgba(255,45,74,.12);border-color:var(--pulse);color:var(--pulse)}
  .likebtn .n{font-variant-numeric:tabular-nums;opacity:.85}
  .engage h2{margin:0 0 6px}
  .cmpolicy{color:var(--dim);font-size:.8rem;margin:0 0 18px}
  .cmlist{list-style:none;padding:0;margin:0 0 26px}
  .cm{background:var(--surface);border:1px solid var(--line);border-radius:12px;
    padding:13px 15px;margin-bottom:10px}
  .cm-h{display:flex;justify-content:space-between;gap:12px;align-items:baseline;margin-bottom:6px}
  .cm-h b{font-size:.92rem}
  .cm-h span{color:var(--dim);font-size:.76rem;white-space:nowrap}
  .cm-b{font-size:.96rem;color:#dbe1e8;line-height:1.8;word-break:break-word}
  .cm-none{color:var(--dim);font-size:.9rem}
  .cmform label{display:block;font-size:.85rem;color:var(--dim);margin:12px 0 6px}
  .cmform input,.cmform textarea{width:100%;background:var(--bg);border:1px solid var(--line);
    border-radius:10px;color:var(--text);font-family:inherit;font-size:1rem;padding:11px 12px}
  .cmform textarea{min-height:110px;resize:vertical;line-height:1.8}
  .cmform button{background:var(--pulse);color:#fff;border:0;border-radius:10px;font-family:inherit;
    font-weight:700;font-size:.95rem;padding:11px 22px;cursor:pointer;margin-top:14px}
  .cmform button:disabled{opacity:.5}
  .cmmsg{margin-top:10px;font-size:.88rem;min-height:1.2em}
  .cmmsg.ok{color:#39d98a}.cmmsg.err{color:var(--pulse)}
  .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
</style>
<section class="engage">
  <div class="likebar">
    <button class="likebtn" id="lkb" data-on="0" aria-pressed="false">
      <span>♥</span><span>${escHtml(C.likeLabel)}</span><span class="n" id="lkn">—</span>
    </button>
  </div>

  <h2>${escHtml(C.heading)}</h2>
  <p class="cmpolicy">${escHtml(C.policy)}</p>
  <ul class="cmlist">${list}</ul>

  ${TCM_ENABLED ? `<div class="cmform">
    <b>${escHtml(C.formTitle)}</b>
    <label for="cmn">${escHtml(C.name)}</label>
    <input id="cmn" maxlength="40" placeholder="${escHtml(C.namePh)}">
    <label for="cmt">${escHtml(C.text)}</label>
    <textarea id="cmt" maxlength="1200" placeholder="${escHtml(C.textPh)}"></textarea>
    <input class="hp" id="cmhp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button id="cmb">${escHtml(C.send)}</button>
    <div class="cmmsg" id="cmm"></div>
  </div>` : `<p class="cmpolicy">${escHtml(TCM_CLOSED[l] || TCM_CLOSED.fa)}</p>`}
</section>
<script>
(function(){
  var TID=${JSON.stringify(tid)};
  var T=${JSON.stringify({ sending: C.sending, send: C.send, thanks: C.thanks, errEmpty: C.errEmpty, errRate: C.errRate, errNet: C.errNet, liked: C.liked, likeLabel: C.likeLabel })};
  var SID='t-'+TID, LK='pi24_like_'+SID;
  var b=document.getElementById('lkb'), n=document.getElementById('lkn');

  function mark(on){
    b.setAttribute('data-on', on?'1':'0');
    b.setAttribute('aria-pressed', on?'true':'false');
    b.children[1].textContent = on ? T.liked : T.likeLabel;
  }
  var already=false;
  try{ already = localStorage.getItem(LK)==='1'; }catch(e){}
  mark(already);

  fetch('/.netlify/functions/stats?action=likes&ids='+encodeURIComponent(SID))
    .then(function(r){return r.json();})
    .then(function(j){ var v=(j&&j.likes&&j.likes[SID])||0; n.textContent=v; })
    .catch(function(){ n.textContent='0'; });

  b.onclick=function(){
    if(already){ return; }
    already=true; mark(true);
    n.textContent = String((parseInt(n.textContent,10)||0)+1);
    try{ localStorage.setItem(LK,'1'); }catch(e){}
    fetch('/.netlify/functions/stats?action=like&id='+encodeURIComponent(SID))
      .then(function(r){return r.json();})
      .then(function(j){ if(j&&typeof j.likes==='number'){ n.textContent=j.likes; } })
      .catch(function(){});
  };

  var tb=document.getElementById('cmb'), tt=document.getElementById('cmt'),
      tn=document.getElementById('cmn'), th=document.getElementById('cmhp'),
      tm=document.getElementById('cmm');
  if(tb) tb.onclick=function(){
    var txt=(tt.value||'').trim();
    if(txt.length<2){ tm.textContent=T.errEmpty; tm.className='cmmsg err'; return; }
    tb.disabled=true; tm.textContent=T.sending; tm.className='cmmsg';
    fetch('/api/tahlil-comment',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ id:TID, name:(tn.value||''), text:txt, hp:(th.value||'') })
    }).then(function(r){ return r.json().then(function(j){ j._s=r.status; return j; }); })
      .then(function(j){
        tb.disabled=false;
        if(j.ok){ tm.textContent=T.thanks; tm.className='cmmsg ok'; tt.value=''; tn.value=''; }
        else if(j._s===429){ tm.textContent=T.errRate; tm.className='cmmsg err'; }
        else { tm.textContent=T.errNet; tm.className='cmmsg err'; }
      })
      .catch(function(){ tb.disabled=false; tm.textContent=T.errNet; tm.className='cmmsg err'; });
  };
})();
</script>`;
}

/* ---------- API پنل مدیریت نظرها ---------- */

async function handleTahlilCommentsAdminApi(request, env) {
  if (request.method !== "POST") return adminJson({ ok: false, error: "method" }, 405);

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }

  const auth = checkAdmin(request, env, body);
  if (!auth.ok) return adminJson({ ok: false, error: auth.msg }, auth.code);

  const kv = env.PULSE_STATS;
  if (!kv) return adminJson({ ok: false, error: "kv_missing" }, 503);

  const action = String(body.action || "");

  if (action === "login") return adminJson({ ok: true });

  /* صف تأیید — نظرهای منتشرنشده از همه‌ی تحلیل‌ها */
  if (action === "queue") {
    return adminJson({ ok: true, items: await tcmGetQueue(env) });
  }

  /* فهرست تحلیل‌ها برای انتخاب */
  if (action === "tahlils") {
    const idx = await getTahlilIndex(env);
    return adminJson({ ok: true, items: idx.map(i => ({ id: i.id, title: i.title })) });
  }

  /* همه‌ی نظرهای یک تحلیل — تأییدشده و در انتظار، برای حذف */
  if (action === "list") {
    const tid = tcmSafeId(body.tid);
    if (!tid) return adminJson({ ok: false, error: "tid_required" }, 400);
    return adminJson({ ok: true, items: await tcmGetComments(env, tid) });
  }

  if (action === "approve" || action === "delete") {
    const tid = tcmSafeId(body.tid);
    const cid = tcmSafeId(body.cid);
    if (!tid || !cid) return adminJson({ ok: false, error: "id_required" }, 400);

    let items = await tcmGetComments(env, tid);
    if (action === "approve") {
      items = items.map(x => (x && x.cid === cid) ? { ...x, ok: true } : x);
    } else {
      items = items.filter(x => !(x && x.cid === cid));
    }
    await kv.put("tcm:" + tid, JSON.stringify(items));

    /* در هر دو حالت از صف تأیید خارج می‌شود */
    const queue = (await tcmGetQueue(env)).filter(q => !(q && q.tid === tid && q.cid === cid));
    await kv.put("tcm_queue", JSON.stringify(queue));

    return adminJson({ ok: true });
  }

  /* برگرداندن یک نظر تأییدشده به حالت پنهان (بدون حذف کامل) */
  if (action === "hide") {
    const tid = tcmSafeId(body.tid);
    const cid = tcmSafeId(body.cid);
    if (!tid || !cid) return adminJson({ ok: false, error: "id_required" }, 400);
    const items = (await tcmGetComments(env, tid)).map(x => (x && x.cid === cid) ? { ...x, ok: false } : x);
    await kv.put("tcm:" + tid, JSON.stringify(items));
    return adminJson({ ok: true });
  }

  return adminJson({ ok: false, error: "unknown_action" }, 400);
}

function handleTahlilCommentsAdminPage() {
  return new Response(TCM_ADMIN_HTML, {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

const TCM_ADMIN_HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>مدیریت نظرها — پالس ایران ۲۴</title>
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<style>
 :root{--bg:#0D1117;--surface:#161C26;--line:#2A3442;--text:#E9EDF2;--dim:#8B96A5;--pulse:#FF2D4A}
 *{box-sizing:border-box}
 body{margin:0;font-family:'Vazirmatn',Tahoma,sans-serif;background:var(--bg);color:var(--text);line-height:1.7}
 .wrap{max-width:780px;margin:0 auto;padding:22px 16px}
 h1{font-size:1.3rem;font-weight:900} h1 b{color:var(--pulse)}
 h3{font-size:1rem;margin:0 0 6px}
 .card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:18px}
 label{display:block;font-size:.9rem;color:var(--dim);margin:12px 0 6px}
 input,select{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;color:var(--text);font-family:inherit;font-size:1rem;padding:11px 12px}
 button{background:var(--pulse);color:#fff;border:0;border-radius:10px;font-family:inherit;font-weight:700;font-size:1rem;padding:12px 20px;cursor:pointer;margin-top:14px}
 button.sec{background:var(--surface);border:1px solid var(--line);color:var(--text);padding:6px 13px;font-size:.82rem;margin:0}
 button.go{background:transparent;border:1px solid #39d98a;color:#39d98a;padding:6px 13px;font-size:.82rem;margin:0}
 button.no{background:transparent;border:1px solid var(--pulse);color:var(--pulse);padding:6px 13px;font-size:.82rem;margin:0}
 .msg{margin-top:12px;font-size:.9rem;min-height:1.2em}
 .ok{color:#39d98a}.err{color:var(--pulse)}
 .hidden{display:none}
 .row{border-top:1px solid var(--line);padding:13px 0}
 .row:first-child{border-top:0}
 .row .top{display:flex;justify-content:space-between;gap:10px;align-items:baseline;margin-bottom:5px}
 .row b{font-size:.92rem}
 .row small{color:var(--dim);font-size:.76rem}
 .row p{margin:0 0 8px;font-size:.94rem;color:#dbe1e8;word-break:break-word;white-space:pre-wrap}
 .btns{display:flex;gap:8px;flex-wrap:wrap}
 .hint{color:var(--dim);font-size:.82rem;margin-top:8px}
 .pill{display:inline-block;border-radius:999px;padding:1px 9px;font-size:.72rem;border:1px solid var(--line);color:var(--dim)}
 .pill.on{color:#39d98a;border-color:#39d98a}
 a.nav{color:#2AABEE;text-decoration:none;font-size:.9rem}
</style>
</head>
<body>
<div class="wrap">
 <h1>مدیریت نظرها <b>پالس ایران ۲۴</b></h1>
 <p><a class="nav" href="/tahlil-admin">← پنل تحلیل صوتی</a> &nbsp;·&nbsp; <a class="nav" href="/admin">پنل خبر</a></p>

 <div id="login" class="card">
   <label>رمز ورود</label>
   <input id="pw" type="password" autocomplete="current-password" placeholder="ADMIN_TOKEN">
   <button id="loginBtn">ورود</button>
   <div id="loginMsg" class="msg"></div>
 </div>

 <div id="qcard" class="card hidden">
   <h3>صف تأیید</h3>
   <div class="hint">تا وقتی تأیید نکنی، هیچ‌کدام روی سایت دیده نمی‌شوند.</div>
   <div id="queue"></div>
 </div>

 <div id="mcard" class="card hidden">
   <h3>نظرهای منتشرشده — حذف</h3>
   <div class="hint">برای حذف نظری که قبلاً تأیید شده، تحلیل را انتخاب کن.</div>
   <label>تحلیل</label>
   <select id="tsel"></select>
   <button id="loadBtn">نمایش نظرها</button>
   <div id="mlist"></div>
 </div>
</div>
<script>
(function(){
  var token = sessionStorage.getItem('pi24_admin') || '';
  function el(id){ return document.getElementById(id); }

  function api(action, extra){
    var payload = Object.assign({action:action}, extra||{});
    return fetch('/tahlil-comments-admin/api', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body: JSON.stringify(payload)
    }).then(function(r){ return r.json().then(function(j){ j._status=r.status; return j; }); });
  }

  function showApp(){
    el('login').classList.add('hidden');
    el('qcard').classList.remove('hidden');
    el('mcard').classList.remove('hidden');
    loadQueue(); loadTahlils();
  }

  function doLogin(){
    token = el('pw').value.trim();
    if(!token){ return; }
    el('loginMsg').textContent='در حال بررسی...'; el('loginMsg').className='msg';
    api('login').then(function(j){
      if(j.ok){ sessionStorage.setItem('pi24_admin', token); el('loginMsg').textContent=''; showApp(); }
      else { el('loginMsg').textContent = j._status===503 ? 'ADMIN_TOKEN تنظیم نشده' : 'رمز اشتباه است'; el('loginMsg').className='msg err'; }
    }).catch(function(){ el('loginMsg').textContent='خطای شبکه'; el('loginMsg').className='msg err'; });
  }

  function rowEl(c, tid, approved){
    var d=document.createElement('div'); d.className='row';
    var top=document.createElement('div'); top.className='top';
    var b=document.createElement('b'); b.textContent=c.name||'بی‌نام';
    var s=document.createElement('small');
    s.textContent=String(c.ts||'').slice(0,10)+'  ·  /tahlil/'+tid;
    top.appendChild(b); top.appendChild(s);
    var p=document.createElement('p'); p.textContent=c.text||'';
    var btns=document.createElement('div'); btns.className='btns';
    if(!approved){
      var okb=document.createElement('button'); okb.className='go'; okb.textContent='تأیید و انتشار';
      okb.onclick=function(){ api('approve',{tid:tid,cid:c.cid}).then(function(r){ if(r.ok){ loadQueue(); } }); };
      btns.appendChild(okb);
    } else {
      var hb=document.createElement('button'); hb.className='sec'; hb.textContent='پنهان کردن';
      hb.onclick=function(){ api('hide',{tid:tid,cid:c.cid}).then(function(r){ if(r.ok){ el('loadBtn').click(); loadQueue(); } }); };
      btns.appendChild(hb);
    }
    var db=document.createElement('button'); db.className='no'; db.textContent='حذف کامل';
    db.onclick=function(){
      if(!confirm('این نظر برای همیشه حذف شود؟')){ return; }
      api('delete',{tid:tid,cid:c.cid}).then(function(r){ if(r.ok){ loadQueue(); if(approved){ el('loadBtn').click(); } }});
    };
    btns.appendChild(db);
    d.appendChild(top); d.appendChild(p); d.appendChild(btns);
    return d;
  }

  function loadQueue(){
    api('queue').then(function(j){
      var box=el('queue'); box.innerHTML='';
      if(!j.ok || !j.items || !j.items.length){ box.innerHTML='<p class="hint">نظر تأییدنشده‌ای وجود ندارد.</p>'; return; }
      j.items.forEach(function(q){ box.appendChild(rowEl(q, q.tid, false)); });
    });
  }

  function loadTahlils(){
    api('tahlils').then(function(j){
      var sel=el('tsel'); sel.innerHTML='';
      if(!j.ok || !j.items){ return; }
      j.items.forEach(function(t){
        var o=document.createElement('option'); o.value=t.id; o.textContent=(t.title||t.id);
        sel.appendChild(o);
      });
    });
  }

  el('loadBtn').onclick=function(){
    var tid=el('tsel').value;
    if(!tid){ return; }
    api('list',{tid:tid}).then(function(j){
      var box=el('mlist'); box.innerHTML='';
      if(!j.ok || !j.items || !j.items.length){ box.innerHTML='<p class="hint">این تحلیل هنوز نظری ندارد.</p>'; return; }
      j.items.forEach(function(c){
        var d=rowEl(c, tid, !!c.ok);
        var pill=document.createElement('span');
        pill.className='pill'+(c.ok?' on':'');
        pill.textContent=c.ok?'منتشرشده':'در انتظار';
        d.querySelector('.top').appendChild(pill);
        box.appendChild(d);
      });
    });
  };

  el('loginBtn').onclick = doLogin;
  el('pw').addEventListener('keydown', function(e){ if(e.key==='Enter'){ doLogin(); } });
  if(token){ api('login').then(function(j){ if(j.ok){ showApp(); } else { sessionStorage.removeItem('pi24_admin'); } }); }
})();
</script>
</body>
</html>`;

/* ============================================================================
   نصب v80 — چهار گام
   ----------------------------------------------------------------------------
   گام ۱ — کل این فایل را به انتهای _worker.js اضافه کن (بعد از بلوک v79).

   گام ۲ — در تابع fetch، این سه خط را درست *بالای* خط
           return env.ASSETS.fetch(request);  اضافه کن:

     if (path === "/api/tahlil-comment") return handleTahlilCommentPost(request, env);
     if (path === "/tahlil-comments-admin" || path === "/tahlil-comments-admin/") return handleTahlilCommentsAdminPage();
     if (path === "/tahlil-comments-admin/api") return handleTahlilCommentsAdminApi(request, env);

   گام ۳ — در تابع handleTahlilPageI18n (داخل بلوک v79)، این خط را پیدا کن:

     <a class="home-link" href="${L.list}">${escHtml(L.allTahlil)}</a>

   و درست *بالایش* این خط را اضافه کن:

     ${await tahlilEngagementHtml(env, id, lang)}

   ⚠️ آن خط دقیقاً یک بار در کل فایل وجود دارد و داخل handleTahlilPageI18n است.
      خط مشابهی در handleTahlilListI18n هست ولی آن href="${L.home}" دارد — به آن دست نزن.

   گام ۴ — در خط اول فایل، v79 را به v80 تغییر بده.

   ----------------------------------------------------------------------------
   تست بعد از استقرار:
     ۱) /tahlil/1405-05-06 را باز کن — پایین صفحه دکمه ♥ و فرم نظر باید باشد
     ۲) یک نظر آزمایشی بفرست — باید پیام «پس از بررسی منتشر می‌شود» بدهد
        و روی صفحه دیده نشود
     ۳) /tahlil-comments-admin را باز کن، وارد شو، نظر را تأیید کن
     ۴) صفحه تحلیل را رفرش کن (تا ۵ دقیقه کش دارد) — نظر باید دیده شود
     ۵) در همان پنل، بخش «نظرهای منتشرشده» → تحلیل را انتخاب کن →
        «حذف کامل» را بزن و مطمئن شو از صفحه پاک می‌شود

   نکته‌ی حقوقی: چون نظر کاربران روی سایت منتشر می‌شود، در
   Datenschutzerklärung یک بند کوتاه لازم است: چه چیزی ذخیره می‌شود
   (نام دلخواه و متن نظر)، چه چیزی ذخیره نمی‌شود (IP و ایمیل)،
   و اینکه نظرها پیش از انتشار بررسی می‌شوند.
   ============================================================================ */

/* ============================================================================
   v99 — اتاق خبر هوشمند  (ماژول مستقل، همه توابع با پیشوند ai)
   پنل: /ai-newsroom   |   نیاز به Secret: GEMINI_API_KEY  (رایگان)
   صفر نوشتن در KV — فیدها در کش لبه، لیست دیده‌شده در localStorage مرورگر
   نام مدل در کد ثابت نیست؛ فهرست زنده از گوگل خوانده و در پنل انتخاب می‌شود
============================================================================ */

/* نام مدل‌های Gemini مدام عوض می‌شود و بعضی aliasها ناپایدارند،
   پس هیچ نامی در کد ثابت نشده — فهرست از خود گوگل خوانده می‌شود
   و در پنل انتخاب می‌کنید. این فقط انتخابِ پیش‌فرض است. */
const AI_GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const AI_MODEL_HINT = "flash";    // ردهٔ رایگان گوگل فقط Flash است
const AI_FEED_TTL = 600;          // ثانیه — کش لبه برای فیدها
const AI_PER_FEED = 10;           // حداکثر آیتم از هر فید
const AI_XML_CAP = 60000;         // حداکثر کاراکتر XML که پارس می‌شود
const AI_PAGE_CAP = 100000;       // حداکثر کاراکتر صفحه خبر برای متن کامل
const AI_TEXT_CAP = 6000;         // حداکثر کاراکتر متنی که به مدل می‌رود

const AI_FEEDS = [
  { name: "Guardian",    url: "https://www.theguardian.com/world/iran/rss" },
  { name: "Guardian",    url: "https://www.theguardian.com/world/middleeast/rss" },
  { name: "Al Jazeera",  url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { name: "BBC",         url: "https://feeds.bbci.co.uk/news/world/middle_east/rss.xml" },
  { name: "DW",          url: "https://rss.dw.com/rdf/rss-en-world" },
  { name: "France 24",   url: "https://www.france24.com/en/middle-east/rss" },
  { name: "Times of Israel", url: "https://www.timesofisrael.com/feed/" }
];

/* ---------------------------------------------------------------- helpers */

function aiCheckAdmin(request, env) {
  const want = env && env.ADMIN_TOKEN ? String(env.ADMIN_TOKEN).trim() : ""; /* v105 */
  if (!want) return false;
  const url = new URL(request.url);
  const got = (request.headers.get("x-admin-token") || url.searchParams.get("token") || "").trim();
  return got === want;
}

function aiJson(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function aiDecode(s) {
  if (!s) return "";
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#(\d+);/g, function (m, d) { return String.fromCodePoint(parseInt(d, 10)); })
    .replace(/&#[xX]([0-9a-fA-F]+);/g, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function aiStripTags(s) {
  if (!s) return "";
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function aiTag(block, tag) {
  const re = new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)<\\/" + tag + ">", "i");
  const m = block.match(re);
  return m ? aiDecode(m[1]).trim() : "";
}

function aiLink(block) {
  const direct = aiTag(block, "link");
  if (direct && /^https?:/i.test(direct)) return direct;
  const href = block.match(/<link[^>]*href="([^"]+)"/i);
  return href ? aiDecode(href[1]) : "";
}

function aiParseFeed(xml, sourceName) {
  const out = [];
  const body = xml.length > AI_XML_CAP ? xml.slice(0, AI_XML_CAP) : xml;
  const blocks = body.split(/<item[\s>]|<entry[\s>]/i).slice(1);
  for (let i = 0; i < blocks.length && out.length < AI_PER_FEED; i++) {
    const b = blocks[i];
    const title = aiStripTags(aiTag(b, "title"));
    if (!title) continue;
    const link = aiLink(b);
    if (!link) continue;
    let summary = aiStripTags(aiTag(b, "description") || aiTag(b, "summary") || aiTag(b, "content"));
    if (summary.length > 800) summary = summary.slice(0, 800);
    const date = aiTag(b, "pubDate") || aiTag(b, "published") || aiTag(b, "updated") || aiTag(b, "dc:date");
    out.push({ title: title, link: link, summary: summary, date: date, source: sourceName });
  }
  return out;
}

async function aiFetchOne(feed) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 6000);
    const r = await fetch(feed.url, {
      signal: ctl.signal,
      headers: {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "accept": "application/rss+xml, application/xml, text/xml, */*"
      }
    });
    clearTimeout(t);
    if (!r.ok) return [];
    const xml = await r.text();
    return aiParseFeed(xml, feed.name);
  } catch (e) {
    return [];
  }
}

async function aiFetchFeeds() {
  const cacheKey = new Request("https://pulseiran24.com/__ai-feeds-v1");
  const cache = caches.default;
  try {
    const hit = await cache.match(cacheKey);
    if (hit) return await hit.json();
  } catch (e) { /* کش در دسترس نبود، ادامه */ }

  const settled = await Promise.allSettled(AI_FEEDS.map(aiFetchOne));
  let items = [];
  for (let i = 0; i < settled.length; i++) {
    if (settled[i].status === "fulfilled") items = items.concat(settled[i].value);
  }

  // حذف تکراری بر اساس لینک
  const seen = {};
  const uniq = [];
  for (let i = 0; i < items.length; i++) {
    const k = items[i].link.split("?")[0];
    if (seen[k]) continue;
    seen[k] = 1;
    uniq.push(items[i]);
  }
  uniq.sort(function (a, b) {
    const ta = Date.parse(a.date || "") || 0;
    const tb = Date.parse(b.date || "") || 0;
    return tb - ta;
  });

  const payload = { ok: true, count: uniq.length, items: uniq };
  try {
    await cache.put(cacheKey, new Response(JSON.stringify(payload), {
      headers: { "content-type": "application/json", "cache-control": "public, max-age=" + AI_FEED_TTL }
    }));
  } catch (e) { /* کش نشد، مهم نیست */ }
  return payload;
}

async function aiFullText(url) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 7000);
    const r = await fetch(url, {
      signal: ctl.signal,
      headers: {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "accept": "text/html,application/xhtml+xml"
      }
    });
    clearTimeout(t);
    if (!r.ok) return "";
    let html = await r.text();
    if (html.length > AI_PAGE_CAP) html = html.slice(0, AI_PAGE_CAP);
    const paras = html.match(/<p[^>]*>[\s\S]{40,}?<\/p>/gi) || [];
    let text = paras.map(aiStripTags).filter(function (p) { return p.length > 40; }).join("\n\n");
    if (!text) text = aiStripTags(html);
    return text.slice(0, AI_TEXT_CAP);
  } catch (e) {
    return "";
  }
}

/* ------------------------------------------------------------ the prompt */

function aiSystemPrompt(format) {
  const base = [
    "تو سردبیر کمکی سایت خبری فارسی‌زبان «پالس ایران ۲۴» هستی.",
    "کار تو ترجمه نیست؛ بازنویسی خبری یک متن خارجی برای خوانندهٔ فارسی‌زبان است.",
    "",
    "خط قرمزهای منابع (غیرقابل مذاکره):",
    "- هرگز به خبرگزاری‌های داخل ایران استناد نکن و نامشان را نیاور (تسنیم، مهر، ایسنا، ایرنا، فارس، تابناک، باشگاه خبرنگاران، صداوسیما).",
    "  اگر متن اصلی از آن‌ها نقل کرده، همان محتوا را به شکل «به گزارش [رسانهٔ بین‌المللی]، مقام‌های ایرانی اعلام کردند...» بنویس یا حذفش کن.",
    "- مجاهدین خلق / شورای ملی مقاومت (MEK/NCRI) اصلاً وارد متن نمی‌شود؛ نه به‌عنوان منبع، نه نقل‌قول، نه اشاره.",
    "",
    "محدودیت فنی پنل انتشار — بسیار مهم:",
    "- بدنه فقط متن ساده است. هیچ HTML و هیچ مارک‌داون (** یا # یا -) ننویس؛ روی سایت به شکل متن خام دیده می‌شود.",
    "- برای تیتربندی داخلی فقط 🔹 و برای فهرست ▪️ . نشانهٔ 📌 فقط برای خط منبع در انتهاست و در تیتربندی داخلی نیاید. هیچ نشانهٔ دیگری (◆ ► ● ★ …) نیاور.",
    "",
    "جملهٔ اول — مهم‌ترین قاعده:",
    "باید یک جملهٔ کامل خبری باشد که می‌گوید چه اتفاقی افتاد و به گفتهٔ چه کسی.",
    "خلاصهٔ کارت صفحهٔ اول از همین جمله برداشته می‌شود، پس نباید توصیفی یا زمینه‌ای باشد.",
    "غلط: «همکاری نظامی و اقتصادی پیونگ‌یانگ با مسکو درآمدهای قابل‌توجهی به همراه داشته است.»",
    "درست: «کره‌شمالی درآمد حاصل از همکاری نظامی با روسیه را صرف توسعه زیرساخت و برنامه‌های تسلیحاتی کرده است؛ این را گزارشی از دویچه‌وله می‌گوید.»",
    "هرگز با تیتر، ایموجی یا جملهٔ زمینه‌ای شروع نکن.",
    "- تیتر زیر ۱۱۰ کاراکتر، بدون علامت تعجب، ترجمهٔ تحت‌اللفظی تیتر اصلی نباشد.",
    "",
    "زبان انتساب:",
    "- دو منبع مستقل: «رخ داد» / «اعلام شد»",
    "- یک منبع: «به گزارش [نام رسانه]...»",
    "- منبع رسمی طرف درگیر: «[نهاد] مدعی شد» — ننویس «تأیید شد»",
    "- شبکه‌های اجتماعی: «ویدئویی منتشر شده که ادعا می‌شود...» — ننویس «ویدئو نشان می‌دهد»",
    "- اگر تأیید مستقلی نیست، همین را صریح بنویس؛ این جمله را حذف نکن.",
    "",
    "لحن و تایپ:",
    "- فارسی روشن و خبری، بدون ادبیات احساسی و بدون صفت ارزشی («رژیم»، «شهید»، «تروریست») مگر داخل نقل‌قول مستقیم با ذکر گوینده.",
    "- ی و ک فارسی (نه ي و ك عربی)، گیومهٔ «» ، ویرگول فارسی ، و علامت سؤال ؟",
    "",
    "اعداد — این قاعده را دقیق رعایت کن، دو حالت دارد:",
    "- عدد در متن عادی: فارسی. مثال: «سه کشور»، «ده‌ها نفر»، «دو هفته پیش».",
    "- آمار، ارقام، درصد، مبلغ، تعداد کشورها و تاریخ میلادی: لاتین.",
    "  درست: «28 هزار تبعه خارجی از 136 کشور»، «7.7 میلیارد دلار»، «26.6 میلیارد دلار»، «سال 2024»، «80 کیلومتر».",
    "  غلط: «۲۸ هزار تبعه خارجی از ۱۳۶ کشور»، «۷.۷ میلیارد دلار»، «سال ۲۰۲۴».",
    "- خط منبع انتها هم تاریخ میلادی است، پس لاتین: «📌 منبع: الجزیره، 10 سپتامبر 2026».",
    "- نیم‌فاصله رعایت شود: می‌شود، نه می شود.",
    "- تاریخ میلادی برای رویداد بین‌المللی. مایل را به کیلومتر تبدیل کن.",
    "- یک تا دو جمله زمینه اضافه کن که خوانندهٔ فارسی‌زبان لازم دارد ولی در متن اصلی نیست.",
    "- انتساب‌های متن اصلی («مقامی که نخواست نامش فاش شود») را حذف نکن.",
    "- متن فارسی معمولاً کوتاه‌تر از اصل است؛ بخش‌های مخصوص مخاطب داخلی آن رسانه را حذف کن.",
    "",
    "در انتهای بدنه، این خط را بیاور:",
    "📌 منبع: [نام رسانه]، [تاریخ میلادی]"
  ];

  if (format === "tahlil") {
    base.push("", "این مورد را به شکل مطلب تحلیلی بلند بنویس: دست‌کم ۴۵۰ کلمه، با زمینه، پیشینه و پیامدها. باز هم فقط متن ساده.");
  } else {
    base.push("", "طول بدنه: ۱۵۰ تا ۳۰۰ کلمه، ۳ تا ۵ پاراگراف.");
  }

  base.push(
    "",
    "اگر خبر با قواعد بالا اصلاً قابل انتشار نیست، به‌جای متن این را برگردان:",
    '{"skip": true, "reason": "دلیل کوتاه"}',
    "",
    "خروجی را فقط و فقط به شکل JSON خام برگردان، بدون ``` و بدون هیچ توضیح اضافه:",
    '{"title": "تیتر فارسی", "body": "متن کامل فارسی با \\n بین پاراگراف‌ها"}'
  );

  return base.join("\n");
}

/* فهرست مدل‌های در دسترسِ همین کلید — تا نام مدل در کد ثابت نباشد */
async function aiListModels(env) {
  if (!env || !env.GEMINI_API_KEY) {
    return { ok: false, error: "GEMINI_API_KEY در تنظیمات Cloudflare ثبت نشده است." };
  }
  try {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 12000);
    const r = await fetch(AI_GEMINI_BASE + "/models?pageSize=200", {
      signal: ctl.signal,
      headers: { "x-goog-api-key": env.GEMINI_API_KEY }
    });
    clearTimeout(t);
    const data = await r.json();
    if (!r.ok) {
      const msg = (data && data.error && data.error.message) ? data.error.message : ("خطای " + r.status);
      return { ok: false, error: msg };
    }
    const bad = /embedding|aqa|tts|image|imagen|veo|audio|live|native|learnlm|gemma/i;
    /* مدل‌های بازنشسته هنوز در فهرست گوگل می‌مانند ولی موقع صدا زدن ۴۰۴ می‌دهند.
       نسخه‌های ۱.x و ۲.0 دیگر کار نمی‌کنند، پس از فهرست بیرون می‌مانند. */
    const retired = /^gemini-(1\.|1-|2\.0|2-0)/i;
    const list = [];
    const all = (data && data.models) || [];
    for (let i = 0; i < all.length; i++) {
      const m = all[i];
      const methods = m.supportedGenerationMethods || m.supportedActions || [];
      if (methods.indexOf("generateContent") < 0) continue;
      const id = String(m.name || "").replace(/^models\//, "");
      if (!id || bad.test(id) || retired.test(id)) continue;
      const vm = id.match(/gemini-(\d+)(?:\.(\d+))?/i);
      const ver = vm ? (parseInt(vm[1], 10) * 100 + (vm[2] ? parseInt(vm[2], 10) : 0)) : 0;
      /* رتبه: Flash کامل، بعد Flash-Lite، بعد بقیه.
         Lite سریع‌تر است ولی فارسی‌اش محسوس ضعیف‌تر است. */
      let rank = 2;
      if (/flash/i.test(id)) rank = /lite/i.test(id) ? 1 : 0;
      list.push({ id: id, label: (m.displayName || id) + " — " + id, rank: rank, ver: ver });
    }
    list.sort(function (a, b) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      if (a.ver !== b.ver) return b.ver - a.ver;
      return a.id.localeCompare(b.id);
    });
    return { ok: true, models: list };
  } catch (e) {
    return { ok: false, error: "خواندن فهرست مدل‌ها ناموفق بود." };
  }
}

async function aiDraft(env, item, format, model) {
  if (!env || !env.GEMINI_API_KEY) {
    return { ok: false, error: "GEMINI_API_KEY در تنظیمات Cloudflare ثبت نشده است." };
  }
  if (!model) return { ok: false, error: "مدلی انتخاب نشده است." };

  let source = item.summary || "";
  if (item.full) source = item.full;

  const userMsg = [
    "منبع: " + (item.source || "نامشخص"),
    "تاریخ انتشار: " + (item.date || "نامشخص"),
    "تیتر اصلی: " + (item.title || ""),
    "",
    "متن:",
    source
  ].join("\n");

  /* خبر جنگ و اعدام که هیچ — یک خبر عادی دربارهٔ سرشماری آمریکا هم به فیلتر خورد.
     برای متن خبری BLOCK_NONE درست است؛ مسئولیت تحریریه با انسان است، نه با فیلتر گوگل. */
  const safety = [
    "HARM_CATEGORY_HARASSMENT",
    "HARM_CATEGORY_HATE_SPEECH",
    "HARM_CATEGORY_SEXUALLY_EXPLICIT",
    "HARM_CATEGORY_DANGEROUS_CONTENT",
    "HARM_CATEGORY_CIVIC_INTEGRITY"
  ].map(function (c) { return { category: c, threshold: "BLOCK_NONE" }; });

  function aiBody(safetyList) {
    return JSON.stringify({
      systemInstruction: { parts: [{ text: aiSystemPrompt(format) }] },
      contents: [{ role: "user", parts: [{ text: userMsg }] }],
      safetySettings: safetyList,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: format === "tahlil" ? 12000 : 7000,
        responseMimeType: "application/json"
      }
    });
  }

  async function aiSend(bodyStr) {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 55000);
    try {
      const r = await fetch(AI_GEMINI_BASE + "/models/" + encodeURIComponent(model) + ":generateContent", {
        method: "POST",
        signal: ctl.signal,
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: bodyStr
      });
      clearTimeout(t);
      let d = null;
      try { d = await r.json(); } catch (e) { d = null; }
      return { status: r.status, ok: r.ok, data: d };
    } catch (e) {
      clearTimeout(t);
      return { status: 0, ok: false, data: null };
    }
  }

  function aiSleep(ms) {
    return new Promise(function (res) { setTimeout(res, ms); });
  }

  try {
    let res = null;
    let body = aiBody(safety);
    /* شلوغی مدل و سقف درخواست در دقیقه هر دو موقتی‌اند — خودمان صبر می‌کنیم
       به‌جای اینکه خطا را جلوی کاربر بگذاریم. سه تلاش، با فاصلهٔ فزاینده. */
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await aiSend(body);
      if (res.ok) break;
      const emsg = (res.data && res.data.error && res.data.error.message) ? String(res.data.error.message) : "";
      /* اگر مدل یکی از دسته‌های ایمنی را نشناسد، بدون آن دسته دوباره می‌فرستیم */
      if (res.status === 400 && /HARM_CATEGORY|safety/i.test(emsg)) {
        body = aiBody(safety.filter(function (s) { return s.category !== "HARM_CATEGORY_CIVIC_INTEGRITY"; }));
        continue;
      }
      const busy = res.status === 429 || res.status === 503 || res.status === 500 || res.status === 0
        || /high demand|overload|unavailable|exhaust/i.test(emsg);
      if (!busy) break;
      if (attempt < 2) await aiSleep(attempt === 0 ? 4000 : 9000);
    }

    const data = res ? res.data : null;
    if (!res || !res.ok) {
      let msg = (data && data.error && data.error.message) ? String(data.error.message).slice(0, 160) : ("خطای " + (res ? res.status : "نامشخص"));
      let busy = false;
      if (res && (res.status === 429 || /exhaust/i.test(msg))) { msg = "سهمیهٔ رایگان این دقیقه پر شد. یک دقیقه صبر کنید، یا از منو مدل دیگری انتخاب کنید."; busy = true; }
      else if (res && (res.status === 503 || res.status === 500 || /high demand|overload|unavailable/i.test(msg))) { msg = "مدل شلوغ است و سه بار تلاش جواب نداد. کمی بعد دوباره بزنید یا مدل دیگری انتخاب کنید."; busy = true; }
      else if (res && res.status === 404) msg = "این مدل برای کلید شما در دسترس نیست. «تست مدل‌ها» را بزنید.";
      else if (res && res.status === 0) { msg = "پاسخی از گوگل نرسید."; busy = true; }
      return { ok: false, error: msg, busy: busy };
    }

    const cand = (data && data.candidates && data.candidates[0]) || null;
    if (!cand) {
      const blocked = data && data.promptFeedback && data.promptFeedback.blockReason;
      return { ok: false, error: blocked ? ("متن ورودی توسط فیلتر گوگل رد شد (" + blocked + ")") : "پاسخی برنگشت." };
    }
    if (cand.finishReason === "SAFETY") {
      return { ok: false, error: "فیلتر ایمنی گوگل این خبر را رد کرد. این خبر را باید دستی بنویسید." };
    }

    let text = "";
    const parts = (cand.content && cand.content.parts) || [];
    for (let i = 0; i < parts.length; i++) {
      /* بخش‌های «فکر کردن» مدل متن نهایی نیستند */
      if (parts[i] && parts[i].thought) continue;
      if (parts[i] && typeof parts[i].text === "string") text += parts[i].text;
    }
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    if (!text) {
      if (cand.finishReason === "MAX_TOKENS") return { ok: false, error: "پاسخ ناتمام ماند (سقف طول). دوباره بزنید." };
      return { ok: false, error: "پاسخ خالی بود." };
    }

    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      const s = text.indexOf("{");
      const p = text.lastIndexOf("}");
      if (s >= 0 && p > s) {
        try { parsed = JSON.parse(text.slice(s, p + 1)); } catch (e2) { parsed = null; }
      }
    }
    if (!parsed) {
      if (cand.finishReason === "MAX_TOKENS") {
        return { ok: false, error: "پاسخ وسط راه قطع شد. دوباره بزنید؛ اگر تکرار شد، تیک «متن کامل خبر» را بردارید.", busy: true };
      }
      return { ok: false, error: "پاسخ مدل قابل خواندن نبود. دوباره بزنید.", busy: true };
    }
    if (parsed.skip) return { ok: true, skip: true, reason: parsed.reason || "قابل انتشار نیست" };
    if (!parsed.title || !parsed.body) return { ok: false, error: "پاسخ مدل ناقص بود." };

    const usage = data.usageMetadata || {};
    return {
      ok: true,
      title: String(parsed.title).trim(),
      body: String(parsed.body).trim(),
      tokens: { in: usage.promptTokenCount || 0, out: usage.candidatesTokenCount || 0 }
    };
  } catch (e) {
    return { ok: false, error: "تماس با API ناموفق بود: " + (e && e.message ? e.message : "نامشخص") };
  }
}

/* --------------------------------------------------------------- routes */

async function aiHandleFeeds(request, env) {
  if (!aiCheckAdmin(request, env)) return aiJson({ ok: false, error: "دسترسی مجاز نیست" }, 401);
  try {
    const data = await aiFetchFeeds();
    return aiJson(data);
  } catch (e) {
    return aiJson({ ok: false, error: "خواندن فیدها ناموفق بود" }, 200);
  }
}

/* فهرست گوگل مدل‌هایی را هم نشان می‌دهد که کلید اجازهٔ صدا زدنشان را ندارد.
   پس به‌جای حدس زدن از روی نام، هر مدل را با یک درخواست یک‌توکنی امتحان می‌کنیم. */
async function aiProbeOne(env, id) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 15000);
    const r = await fetch(AI_GEMINI_BASE + "/models/" + encodeURIComponent(id) + ":generateContent", {
      method: "POST",
      signal: ctl.signal,
      headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "hi" }] }],
        generationConfig: { maxOutputTokens: 1 }
      })
    });
    clearTimeout(t);
    if (r.ok) return { id: id, ok: true, note: "سالم" };
    /* ۴۲۹ یعنی مدل هست ولی سهمیهٔ این دقیقه پر است — خرابی نیست */
    if (r.status === 429) return { id: id, ok: true, note: "سالم (سهمیه پر بود)" };
    let msg = "خطای " + r.status;
    try {
      const d = await r.json();
      if (d && d.error && d.error.message) msg = String(d.error.message).slice(0, 120);
    } catch (e) { /* بدنه خوانده نشد */ }
    return { id: id, ok: false, note: msg };
  } catch (e) {
    return { id: id, ok: false, note: "پاسخ نداد" };
  }
}

async function aiHandleProbe(request, env) {
  if (!aiCheckAdmin(request, env)) return aiJson({ ok: false, error: "دسترسی مجاز نیست" }, 401);
  const listed = await aiListModels(env);
  if (!listed.ok) return aiJson(listed);
  /* سقف ۸ تا، هم برای سهمیهٔ رایگان و هم برای محدودیت subrequest ورکر */
  const top = listed.models.slice(0, 8);
  const settled = await Promise.allSettled(top.map(function (m) { return aiProbeOne(env, m.id); }));
  const out = [];
  for (let i = 0; i < settled.length; i++) {
    const res = settled[i].status === "fulfilled"
      ? settled[i].value
      : { id: top[i].id, ok: false, note: "پاسخ نداد" };
    res.label = top[i].label;
    out.push(res);
  }
  return aiJson({ ok: true, results: out });
}

async function aiHandleModels(request, env) {
  if (!aiCheckAdmin(request, env)) return aiJson({ ok: false, error: "دسترسی مجاز نیست" }, 401);
  const res = await aiListModels(env);
  return aiJson(res);
}

async function aiHandleDraft(request, env) {
  if (!aiCheckAdmin(request, env)) return aiJson({ ok: false, error: "دسترسی مجاز نیست" }, 401);
  if (request.method !== "POST") return aiJson({ ok: false, error: "POST لازم است" }, 200);

  let body = null;
  try { body = await request.json(); } catch (e) { return aiJson({ ok: false, error: "ورودی نامعتبر" }, 200); }
  if (!body || !body.title) return aiJson({ ok: false, error: "تیتر خبر ارسال نشده" }, 200);

  const item = {
    title: body.title,
    link: body.link || "",
    summary: body.summary || "",
    date: body.date || "",
    source: body.source || ""
  };

  if (body.useFullText && item.link) {
    const full = await aiFullText(item.link);
    if (full && full.length > (item.summary || "").length) item.full = full;
  }

  const format = body.format === "tahlil" ? "tahlil" : "khabar";

  /* اگر مدل انتخابی شلوغ بود یا سهمیه‌اش پر شد، به‌جای خطا سراغ مدل سالم بعدی می‌رویم.
     ترتیب را پنل می‌فرستد: اول انتخاب کاربر، بعد بقیهٔ مدل‌هایی که در «تست مدل‌ها» سالم بودند. */
  let chain = [];
  if (Array.isArray(body.models)) chain = body.models.filter(function (x) { return typeof x === "string" && x; });
  if (body.model && chain.indexOf(body.model) < 0) chain.unshift(body.model);
  if (!chain.length) return aiJson({ ok: false, error: "مدلی انتخاب نشده است." });
  chain = chain.slice(0, 3);

  let last = null;
  for (let i = 0; i < chain.length; i++) {
    last = await aiDraft(env, item, format, chain[i]);
    if (last.ok) {
      if (i > 0) last.usedModel = chain[i];
      return aiJson(last);
    }
    if (!last.busy) break;
  }
  return aiJson(last);
}

/* ----------------------------------------------------------- the panel */

function aiPanelPage() {
  const html = '<!doctype html><html lang="fa" dir="rtl" translate="no" class="notranslate"><head>'
    + '<meta name="google" content="notranslate">'
    + '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta name="robots" content="noindex,nofollow">'
    + '<title>اتاق خبر هوشمند — پالس ایران ۲۴</title>'
    + '<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">'
    + '<style>'
    + ':root{--bg:#0f1115;--card:#171a21;--line:#262b36;--txt:#e8eaed;--dim:#9aa1ad;--red:#e11d2e}'
    + '*{box-sizing:border-box}'
    + 'body{margin:0;background:var(--bg);color:var(--txt);font-family:Vazirmatn,Tahoma,sans-serif;padding:14px;line-height:1.9}'
    + 'h1{font-size:18px;margin:0 0 4px}'
    + '.sub{color:var(--dim);font-size:12px;margin-bottom:14px}'
    + '.bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}'
    + 'input,select,button,textarea{font-family:inherit;font-size:14px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--txt);padding:9px 11px}'
    + 'button{cursor:pointer}'
    + 'button.p{background:var(--red);border-color:var(--red);color:#fff;font-weight:700}'
    + 'button:disabled{opacity:.45;cursor:default}'
    + '.item{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:10px}'
    + '.src{display:inline-block;font-size:11px;color:var(--dim);border:1px solid var(--line);border-radius:6px;padding:1px 7px;margin-inline-end:6px}'
    + '.t{font-weight:700;margin:6px 0;font-size:15px}'
    + '.s{color:var(--dim);font-size:13px;margin-bottom:8px}'
    + '.acts{display:flex;gap:7px;flex-wrap:wrap}'
    + '.acts button{font-size:13px;padding:6px 10px}'
    + 'textarea{width:100%;margin-top:8px;min-height:230px;line-height:2.1;resize:vertical}'
    + 'input.tt{width:100%;margin-top:10px;font-weight:700}'
    + '.note{color:var(--dim);font-size:12px;margin-top:6px}'
    + '.err{color:#ff8a8a;font-size:13px;margin-top:6px}'
    + '.ok{color:#6ee7a0}'
    + '</style></head><body>'
    + '<h1>اتاق خبر هوشمند</h1>'
    + '<div class="sub">بازنویسی خبر رسانه‌های مجاز به فارسی، طبق خط‌مشی سایت. خروجی را بررسی و ویرایش کنید، سپس در /admin منتشر کنید.</div>'
    + '<div class="bar">'
    + '<input id="tok" type="password" placeholder="رمز ادمین" style="flex:1;min-width:150px">'
    + '<label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--dim)">'
    + '<input id="ft" type="checkbox" checked style="width:16px;height:16px;padding:0"> متن کامل خبر</label>'
    + '<select id="fmt"><option value="khabar">خبر عادی</option><option value="tahlil">تحلیل بلند</option></select>'
    + '<select id="mdl" style="min-width:220px;flex:1"><option value="">مدل: پس از ورود</option></select>'
    + '<button class="p" id="load">دریافت خبرها</button>'
    + '<button id="probe">تست مدل‌ها</button>'
    + '</div>'
    + '<div id="msg" class="note"></div>'
    + '<div id="list"></div>'
    + '<script>'
    + 'var TK="";'
    + 'function $(i){return document.getElementById(i)}'
    + 'function seen(){try{return JSON.parse(localStorage.getItem("ai_seen")||"[]")}catch(e){return []}}'
    + 'function mark(l){var s=seen();if(s.indexOf(l)<0){s.push(l);if(s.length>400)s=s.slice(-400);localStorage.setItem("ai_seen",JSON.stringify(s))}}'
    + 'function esc(s){var d=document.createElement("div");d.textContent=s==null?"":s;return d.innerHTML}'
    + 'var ITEMS=[];'
    + 'window.addEventListener("load",function(){var t=localStorage.getItem("ai_tok");if(t){$("tok").value=t}});'
    + '$("load").addEventListener("click",function(){'
    + 'TK=$("tok").value.trim();if(!TK){$("msg").textContent="رمز ادمین را وارد کنید.";return}'
    + 'localStorage.setItem("ai_tok",TK);'
    + '$("msg").textContent="در حال خواندن فیدها...";$("load").disabled=true;'
    + 'loadModels();'
    + 'fetch("/api/ai/feeds",{headers:{"x-admin-token":TK}}).then(function(r){return r.json()}).then(function(d){'
    + '$("load").disabled=false;'
    + 'if(!d.ok){$("msg").textContent=d.error||"خطا";return}'
    + 'var s=seen();ITEMS=d.items.filter(function(x){return s.indexOf(x.link)<0});'
    + '$("msg").textContent=ITEMS.length+" خبر تازه از "+d.count+" مورد دریافت‌شده.";'
    + 'render()}).catch(function(){$("load").disabled=false;$("msg").textContent="اتصال ناموفق بود."})});'
    + '$("probe").addEventListener("click",function(){'
    + 'TK=$("tok").value.trim();if(!TK){$("msg").textContent="رمز ادمین را وارد کنید.";return}'
    + 'localStorage.setItem("ai_tok",TK);'
    + '$("probe").disabled=true;$("msg").textContent="در حال تست مدل‌ها... (تا یک دقیقه)";'
    + 'fetch("/api/ai/probe",{headers:{"x-admin-token":TK}}).then(function(r){return r.json()}).then(function(d){'
    + '$("probe").disabled=false;'
    + 'if(!d.ok){$("msg").textContent=d.error||"خطا";return}'
    + 'var good=[],lines="";'
    + 'for(var i=0;i<d.results.length;i++){var x=d.results[i];'
    + 'lines+=(x.ok?"✅ ":"❌ ")+x.id+" — "+x.note+"\\n";if(x.ok)good.push(x)}'
    + '$("msg").style.whiteSpace="pre-line";$("msg").textContent=lines;'
    + 'if(!good.length){return}'
    + 'var s=$("mdl"),h="";'
    + 'for(var j=0;j<good.length;j++){h+=\'<option value="\'+esc(good[j].id)+\'">\'+esc(good[j].label)+\'</option>\'}'
    + 's.innerHTML=h;localStorage.setItem("ai_model",s.value);'
    + 's.onchange=function(){localStorage.setItem("ai_model",s.value)};'
    + '}).catch(function(){$("probe").disabled=false;$("msg").textContent="اتصال ناموفق بود."})});'
    + 'function allModels(){var s=$("mdl"),o=[];if(s.value)o.push(s.value);'
    + 'for(var i=0;i<s.options.length;i++){var v=s.options[i].value;if(v&&o.indexOf(v)<0)o.push(v)}return o}'
    + 'function loadModels(){'
    + 'fetch("/api/ai/models",{headers:{"x-admin-token":TK}}).then(function(r){return r.json()}).then(function(d){'
    + 'var s=$("mdl");'
    + 'if(!d.ok){s.innerHTML=\'<option value="">\'+esc(d.error)+\'</option>\';return}'
    + 'var saved=localStorage.getItem("ai_model")||"";var h="";'
    + 'for(var i=0;i<d.models.length;i++){var m=d.models[i];'
    + 'h+=\'<option value="\'+esc(m.id)+\'">\'+esc(m.label)+\'</option>\'}'
    + 's.innerHTML=h;'
    + 'if(saved){for(var j=0;j<s.options.length;j++){if(s.options[j].value===saved){s.selectedIndex=j;break}}}'
    + 's.onchange=function(){localStorage.setItem("ai_model",s.value)};'
    + 'if(!saved&&s.value)localStorage.setItem("ai_model",s.value);'
    + '}).catch(function(){})}'
    + 'function render(){'
    + 'var h="";for(var i=0;i<ITEMS.length;i++){var it=ITEMS[i];'
    + 'h+=\'<div class="item" id="it\'+i+\'">\';'
    + 'h+=\'<span class="src">\'+esc(it.source)+\'</span><a href="\'+esc(it.link)+\'" target="_blank" rel="noopener noreferrer" style="color:#7aa7ff;font-size:12px">اصل خبر</a>\';'
    + 'h+=\'<div class="t">\'+esc(it.title)+\'</div>\';'
    + 'h+=\'<div class="s">\'+esc((it.summary||"").slice(0,220))+\'</div>\';'
    + 'h+=\'<div class="acts"><button onclick="draft(\'+i+\')" id="b\'+i+\'">بازنویسی فارسی</button>\';'
    + 'h+=\'<button onclick="hide(\'+i+\')">رد کردن</button></div>\';'
    + 'h+=\'<div id="o\'+i+\'"></div></div>\'}'
    + '$("list").innerHTML=h}'
    + 'function hide(i){mark(ITEMS[i].link);var e=$("it"+i);if(e)e.remove()}'
    + 'function draft(i){'
    + 'if(!$("mdl").value){$("msg").textContent="اول یک مدل انتخاب کنید.";return}'
    + 'if(window.__aiBusy){$("msg").textContent="یک بازنویسی در حال اجراست. سهمیهٔ رایگان اجازهٔ چند درخواست همزمان نمی‌دهد.";return}'
    + 'window.__aiBusy=true;'
    + 'var b=$("b"+i);b.disabled=true;b.textContent="در حال نوشتن...";'
    + 'var it=ITEMS[i];'
    + 'fetch("/api/ai/draft",{method:"POST",headers:{"content-type":"application/json","x-admin-token":TK},'
    + 'body:JSON.stringify({title:it.title,link:it.link,summary:it.summary,date:it.date,source:it.source,'
    + 'useFullText:$("ft").checked,format:$("fmt").value,model:$("mdl").value,models:allModels()})})'
    + '.then(function(r){return r.json()}).then(function(d){'
    + 'window.__aiBusy=false;b.disabled=false;b.textContent="بازنویسی دوباره";'
    + 'var o=$("o"+i);'
    + 'if(!d.ok){o.innerHTML=\'<div class="err">\'+esc(d.error)+\'</div>\';return}'
    + 'if(d.skip){o.innerHTML=\'<div class="err">این خبر منتشر نشود: \'+esc(d.reason)+\'</div>\';return}'
    + 'var html=\'<input class="tt" id="ti\'+i+\'" value="\'+esc(d.title)+\'">\';'
    + 'html+=\'<div class="note">طول تیتر: \'+d.title.length+\' کاراکتر (سقف ۱۱۰)</div>\';'
    + 'html+=\'<textarea id="bo\'+i+\'"></textarea>\';'
    + 'html+=\'<div class="acts" style="margin-top:8px">\';'
    + 'html+=\'<button class="p" onclick="pub(\'+i+\')" id="pb\'+i+\'">انتشار روی سایت</button>\';'
    + 'html+=\'<label style="display:flex;align-items:center;gap:5px;font-size:13px;color:var(--dim)">\';'
    + 'html+=\'<input type="checkbox" id="pu\'+i+\'" style="width:16px;height:16px;padding:0"> اعلان وب‌پوش</label>\';'
    + 'html+=\'<button onclick="cp(\\\'ti\'+i+\'\\\',this)">کپی تیتر</button>\';'
    + 'html+=\'<button onclick="cp(\\\'bo\'+i+\'\\\',this)">کپی متن</button>\';'
    + 'html+=\'<button onclick="window.open(\\\'/admin\\\',\\\'_blank\\\')">پنل انتشار</button></div>\';'
    + 'html+=\'<div class="note">مصرف: \'+d.tokens.in+\' ورودی / \'+d.tokens.out+\' خروجی\'+(d.usedModel?\' — با مدل جایگزین: \'+esc(d.usedModel):\'\')+\'</div>\';'
    + 'o.innerHTML=html;$("bo"+i).value=d.body;'
    + '}).catch(function(){window.__aiBusy=false;b.disabled=false;b.textContent="بازنویسی فارسی";$("o"+i).innerHTML=\'<div class="err">اتصال ناموفق بود.</div>\'})}'
    + 'function pub(i){'
    + 'var t=$("ti"+i).value.trim(),b=$("bo"+i).value.trim();'
    + 'if(!t){alert("تیتر خالی است.");return}'
    + 'if(!confirm("این خبر روی سایت منتشر شود؟\\n\\n"+t)){return}'
    + 'var pb=$("pb"+i);pb.disabled=true;pb.textContent="در حال انتشار...";'
    + 'fetch("/admin/api",{method:"POST",headers:{"content-type":"application/json"},'
    + 'body:JSON.stringify({action:"create",title:t,body:b,push:$("pu"+i).checked,token:TK})})'
    + '.then(function(r){return r.json()}).then(function(d){'
    + 'if(!d.ok){pb.disabled=false;pb.textContent="انتشار روی سایت";'
    + 'alert("انتشار ناموفق بود: "+(d.error||"نامشخص"));return}'
    + 'mark(ITEMS[i].link);'
    + 'pb.textContent="منتشر شد";pb.className="ok";'
    + 'var extra=d.pushed?" (اعلان فرستاده شد)":(d.pushError?" (اعلان نرفت: "+d.pushError+")":"");'
    + '$("o"+i).innerHTML+=\'<div class="note ok">منتشر شد: <a href="\'+esc(d.url)+\'" target="_blank" rel="noopener noreferrer" style="color:#6ee7a0">\'+esc(d.url)+\'</a>\'+esc(extra)+\'</div>\';'
    + '}).catch(function(){pb.disabled=false;pb.textContent="انتشار روی سایت";alert("اتصال ناموفق بود.")})}'
    + 'function cp(id,btn){var el=$(id);el.select();'
    + 'navigator.clipboard.writeText(el.value).then(function(){btn.textContent="کپی شد";btn.className="ok";'
    + 'setTimeout(function(){btn.textContent=id.indexOf("ti")===0?"کپی تیتر":"کپی متن";btn.className=""},1500)})}'
    + '</script></body></html>';

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow"
    }
  });
}

/* ===================== END AI NEWSROOM MODULE ===================== */

/* ============================================================================
   PULSE IRAN 24 — LIVE BLOG MODULE  (append-only, target build v103)
   ----------------------------------------------------------------------------
   Routen sind in route() bereits eingetragen (v103):

     if (path === "/live-admin")  return lbAdminPage();
     if (path === "/api/live")    return lbApi(request, env);
     if (path === "/live" || path.startsWith("/live/")) return lbPage(request, env, url);

   KV-Binding: PULSE_STATS (wie gehabt).
   KV-Budget:  1 put pro neuem Eintrag, 1 put beim Anlegen/Schliessen.
               Alle Leseanfragen laufen ueber die Edge Cache API (20 s).
   Alle Bezeichner tragen das Praefix lb -> keine Kollision mit bestehendem Code.
   ========================================================================== */

const LB_KEY_INDEX   = "live_index";
const LB_HIDDEN      = ["test-1"]; /* v111: پوشش‌های آزمایشی که نباید دیده شوند */
const LB_MAX_ENTRIES = 300;
const LB_MAX_BLOGS   = 30;
const LB_EDGE_TTL    = 20;
const LB_ORIGIN      = SITE_ORIGIN; /* aus dem bestehenden Worker */

/* ---------- kleine Helfer ---------------------------------------------- */

function lbEsc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function lbJson(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function lbSlug(s) {
  return String(s || "").toLowerCase().trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 40) || ("live-" + Date.now());
}

function lbAdminOk(request, env) {
  const url = new URL(request.url);
  const t = (request.headers.get("x-admin-token") || url.searchParams.get("token") || "").trim();
  const want = env && env.ADMIN_TOKEN ? String(env.ADMIN_TOKEN).trim() : ""; /* v105 */
  return Boolean(want) && t === want;
}

function lbTehran(ts) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit"
    }).format(new Date(ts));
  } catch (e) {
    const d = new Date(ts + 3.5 * 3600 * 1000);
    const p = n => String(n).padStart(2, "0");
    return p(d.getUTCHours()) + ":" + p(d.getUTCMinutes());
  }
}

function lbTehranDate(ts) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran", day: "numeric", month: "long", year: "numeric"
    }).format(new Date(ts));
  } catch (e) {
    return new Date(ts).toISOString().slice(0, 10);
  }
}

/* ---------- Medien (v109): YouTube, Telegram-Post, Video-/Bilddatei ------ */

/* Wandelt einen eingefuegten Link in ein gepruefts Medienobjekt um.
   null = kein Link, { bad: true } = Link nicht unterstuetzt. */
function lbMedia(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  let u;
  try { u = new URL(s, LB_ORIGIN); } catch (e) { return { bad: true }; }
  if (u.protocol !== "https:") return { bad: true };
  const host = u.hostname.replace(/^(www|m)\./, "");

  let yt = null;
  if (host === "youtu.be") yt = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") yt = u.searchParams.get("v") || "";
    else {
      const m = u.pathname.match(/^\/(shorts|live|embed)\/([^/]+)/);
      if (m) yt = m[2];
    }
  }
  if (yt !== null) {
    return /^[A-Za-z0-9_-]{11}$/.test(yt)
      ? { type: "youtube", id: yt, vertical: u.pathname.indexOf("/shorts/") === 0 }
      : { bad: true };
  }

  if (host === "t.me" || host === "telegram.me") {
    const m = u.pathname.match(/^\/(?:s\/)?([A-Za-z0-9_]{4,32})\/(\d{1,10})\/?$/);
    return m ? { type: "telegram", ch: m[1], post: m[2] } : { bad: true };
  }

  const ext = ((u.pathname.match(/\.([a-z0-9]{2,5})$/i) || [])[1] || "").toLowerCase();
  const src = s.charAt(0) === "/" || u.origin === LB_ORIGIN ? u.pathname + u.search : u.href;
  if (["mp4", "webm", "m4v"].indexOf(ext) >= 0) return { type: "video", src: src };
  if (["jpg", "jpeg", "png", "webp", "gif"].indexOf(ext) >= 0) return { type: "image", src: src };
  return { bad: true };
}

function lbMediaHtml(m) {
  if (!m || !m.type) return "";
  if (m.type === "youtube") {
    return '<div class="lb-media lb-yt' + (m.vertical ? " lb-vert" : "") + '">' +
      '<iframe src="https://www.youtube-nocookie.com/embed/' + lbEsc(m.id) + '" title="ویدیو" loading="lazy" ' +
      'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen ' +
      'referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
  }
  if (m.type === "telegram") {
    const p = lbEsc(m.ch) + "/" + lbEsc(m.post);
    return '<div class="lb-media lb-tg"><iframe src="https://t.me/' + p + '?embed=1&amp;dark=1" ' +
      'title="ویدیو در تلگرام" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
      '<a class="lb-tg-a" href="https://t.me/' + p + '" target="_blank" rel="noopener noreferrer">مشاهده در تلگرام</a></div>';
  }
  if (m.type === "video") {
    return '<div class="lb-media"><video src="' + lbEsc(m.src) + '" controls preload="metadata" playsinline></video></div>';
  }
  if (m.type === "image") {
    return '<div class="lb-media"><img src="' + lbEsc(m.src) + '" alt="" loading="lazy" decoding="async"></div>';
  }
  return "";
}

/* ---------- Speicher ---------------------------------------------------- */

async function lbEdgeGet(key) {
  try {
    const c = caches.default;
    const r = await c.match(new Request(LB_ORIGIN + "/__lb/" + encodeURIComponent(key)));
    return r ? await r.json() : null;
  } catch (e) { return null; }
}

async function lbEdgePut(key, data) {
  try {
    const c = caches.default;
    await c.put(
      new Request(LB_ORIGIN + "/__lb/" + encodeURIComponent(key)),
      new Response(JSON.stringify(data), {
        headers: { "content-type": "application/json", "cache-control": "max-age=" + LB_EDGE_TTL }
      })
    );
  } catch (e) { /* Cache ist optional */ }
}

async function lbRead(env, key) {
  const hot = await lbEdgeGet(key);
  if (hot) return hot;
  if (!env || !env.PULSE_STATS) return null;
  let raw = null;
  try { raw = await env.PULSE_STATS.get(key); } catch (e) { return null; }
  if (!raw) return null;
  let obj = null;
  try { obj = JSON.parse(raw); } catch (e) { return null; }
  if (obj) await lbEdgePut(key, obj);
  return obj;
}

async function lbWrite(env, key, obj) {
  if (!env || !env.PULSE_STATS) throw new Error("KV binding PULSE_STATS missing");
  await env.PULSE_STATS.put(key, JSON.stringify(obj));
  await lbEdgePut(key, obj);
}

async function lbIndex(env) {
  const idx = await lbRead(env, LB_KEY_INDEX);
  return Array.isArray(idx) ? idx.filter(b => LB_HIDDEN.indexOf(b.id) < 0) : [];
}

async function lbIndexUpsert(env, meta) {
  let idx = await lbIndex(env);
  idx = idx.filter(x => x.id !== meta.id);
  idx.unshift(meta);
  if (idx.length > LB_MAX_BLOGS) idx = idx.slice(0, LB_MAX_BLOGS);
  await lbWrite(env, LB_KEY_INDEX, idx);
  return idx;
}

/* ---------- Push (optional, nutzt vorhandenes OneSignal-Secret) ---------- */

async function lbPush(env, title, url) {
  /* nutzt den vorhandenen Helfer des Workers (ONESIGNAL_APP_ID + Secret) */
  try {
    const r = await sendPush(env, title, url);
    return Boolean(r && r.ok);
  } catch (e) { return false; }
}

/* ---------- API --------------------------------------------------------- */

async function lbApi(request, env) {
  const url = new URL(request.url);

  if (request.method === "GET") {
    if (url.searchParams.get("list") === "1") {
      return lbJson({ ok: true, blogs: await lbIndex(env) });
    }
    const id = url.searchParams.get("id") || "";
    if (!id) return lbJson({ ok: false, error: "id missing" }, 400);
    const blog = await lbRead(env, "live:" + id);
    if (!blog) return lbJson({ ok: false, error: "not found" }, 404);
    const since = Number(url.searchParams.get("since") || 0);
    const entries = since
      ? (blog.entries || []).filter(e => e.ts > since)
      : (blog.entries || []);
    return lbJson({
      ok: true, id: blog.id, title: blog.title, status: blog.status,
      updated: blog.updated, count: (blog.entries || []).length, entries: entries
    });
  }

  if (request.method !== "POST") return lbJson({ ok: false, error: "method" }, 405);
  if (!lbAdminOk(request, env)) return lbJson({ ok: false, error: "unauthorized" }, 401);

  let body = {};
  try { body = await request.json(); } catch (e) { return lbJson({ ok: false, error: "bad json" }, 400); }
  const action = String(body.action || "");
  const now = Date.now();

  if (action === "create") {
    const title = String(body.title || "").trim();
    if (!title) return lbJson({ ok: false, error: "title missing" }, 400);
    const id = lbSlug(body.id || title);
    const existing = await lbRead(env, "live:" + id);
    if (existing) return lbJson({ ok: false, error: "id exists" }, 409);
    const blog = {
      id: id, title: title, summary: String(body.summary || "").trim(),
      status: "open", created: now, updated: now, entries: []
    };
    await lbWrite(env, "live:" + id, blog);
    await lbIndexUpsert(env, { id: id, title: title, status: "open", created: now, updated: now, count: 0 });
    return lbJson({ ok: true, id: id, url: "/live/" + id });
  }

  const id = lbSlug(body.id || "");
  if (!id) return lbJson({ ok: false, error: "id missing" }, 400);
  const blog = await lbRead(env, "live:" + id);
  if (!blog) return lbJson({ ok: false, error: "not found" }, 404);

  if (action === "entry") {
    const text = String(body.text || "").trim();
    if (!text) return lbJson({ ok: false, error: "text missing" }, 400);
    const media = lbMedia(body.media); /* v109 */
    if (media && media.bad) return lbJson({ ok: false, error: "media link not supported" }, 400);
    const entry = {
      id: "e" + now,
      ts: now,
      text: text,
      level: ["breaking", "confirmed", "unconfirmed", "denied", "normal"].indexOf(String(body.level)) >= 0
        ? String(body.level) : "normal",
      source: String(body.source || "").trim()
    };
    if (media) entry.media = media;
    blog.entries = [entry].concat(blog.entries || []).slice(0, LB_MAX_ENTRIES);
    blog.updated = now;
    await lbWrite(env, "live:" + id, blog);
    await lbIndexUpsert(env, {
      id: blog.id, title: blog.title, status: blog.status,
      created: blog.created, updated: now, count: blog.entries.length
    });
    let pushed = false;
    if (body.push) pushed = await lbPush(env, text, LB_ORIGIN + "/live/" + id + "#" + entry.id);
    return lbJson({ ok: true, entry: entry, pushed: pushed });
  }

  if (action === "delete-entry") {
    const eid = String(body.entryId || "");
    blog.entries = (blog.entries || []).filter(e => e.id !== eid);
    blog.updated = now;
    await lbWrite(env, "live:" + id, blog);
    return lbJson({ ok: true, count: blog.entries.length });
  }

  if (action === "status") {
    const st = String(body.status) === "closed" ? "closed" : "open";
    blog.status = st;
    blog.updated = now;
    if (st === "closed") blog.closed = now; else delete blog.closed;
    await lbWrite(env, "live:" + id, blog);
    await lbIndexUpsert(env, {
      id: blog.id, title: blog.title, status: st,
      created: blog.created, updated: now, count: (blog.entries || []).length
    });
    return lbJson({ ok: true, status: st });
  }

  return lbJson({ ok: false, error: "unknown action" }, 400);
}

/* ---------- gemeinsames CSS -------------------------------------------- */

const LB_CSS = `
:root{--lb-bg:#0f1115;--lb-card:#171a20;--lb-line:#262a33;--lb-ink:#e9e9ec;
--lb-muted:#9aa0ab;--lb-red:#e02b20;--lb-green:#39a15a;--lb-amber:#d99a1a}
*{box-sizing:border-box}
body{margin:0;background:var(--lb-bg);color:var(--lb-ink);
font-family:Vazirmatn,system-ui,Tahoma,sans-serif;line-height:1.9}
a{color:inherit}
.lb-wrap{max-width:760px;margin:0 auto;padding:0 14px 70px}
.lb-top{position:sticky;top:0;z-index:5;background:rgba(15,17,21,.94);
backdrop-filter:blur(8px);border-bottom:1px solid var(--lb-line);padding:12px 0;margin-bottom:16px}
.lb-top .lb-in{max-width:760px;margin:0 auto;padding:0 14px;display:flex;
align-items:center;gap:10px;flex-wrap:wrap}
.lb-badge{display:inline-flex;align-items:center;gap:6px;background:var(--lb-red);
color:#fff;border-radius:999px;padding:3px 11px;font-size:12.5px;font-weight:700}
.lb-badge.off{background:#3a3f49}
.lb-pulse{width:7px;height:7px;border-radius:50%;background:#fff;animation:lbp 1.4s infinite}
@keyframes lbp{0%,100%{opacity:1}50%{opacity:.25}}
h1.lb-h{font-size:21px;margin:10px 0 6px;line-height:1.6}
.lb-sum{color:var(--lb-muted);font-size:14.5px;margin:0 0 4px}
.lb-meta{color:var(--lb-muted);font-size:12.5px}
.lb-feed{border-right:2px solid var(--lb-line);padding-right:16px;margin-top:22px}
.lb-item{position:relative;background:var(--lb-card);border:1px solid var(--lb-line);
border-radius:12px;padding:13px 14px;margin-bottom:14px}
.lb-item::before{content:"";position:absolute;right:-23px;top:20px;width:11px;height:11px;
border-radius:50%;background:var(--lb-line);border:2px solid var(--lb-bg)}
.lb-item.breaking::before{background:var(--lb-red)}
.lb-item.confirmed::before{background:var(--lb-green)}
.lb-item.unconfirmed::before{background:var(--lb-amber)}
.lb-item.denied::before{background:#7a8290}
.lb-new{animation:lbn 1.6s ease-out}
@keyframes lbn{from{background:#24303f}to{background:var(--lb-card)}}
.lb-head{display:flex;align-items:center;gap:8px;margin-bottom:7px;flex-wrap:wrap}
.lb-time{font-size:13px;color:var(--lb-muted);font-variant-numeric:tabular-nums}
.lb-tag{font-size:11.5px;border-radius:5px;padding:1px 8px;font-weight:700}
.lb-tag.breaking{background:#3a1512;color:#ff8d82}
.lb-tag.confirmed{background:#14301d;color:#82d69c}
.lb-tag.unconfirmed{background:#332609;color:#e8c46a}
.lb-tag.denied{background:#23262c;color:#aeb5c0}
.lb-text{margin:0;white-space:pre-wrap;word-wrap:break-word;font-size:15.5px}
.lb-src{margin:8px 0 0;font-size:12.5px;color:var(--lb-muted)}
.lb-link{border:0;background:none;color:var(--lb-muted);font-family:inherit;
font-size:12.5px;cursor:pointer;padding:0;margin-top:8px}
.lb-link:hover{color:var(--lb-ink)}
.lb-empty{color:var(--lb-muted);text-align:center;padding:40px 0}
.lb-new-bar{position:fixed;top:64px;left:0;right:0;display:none;justify-content:center;z-index:9}
.lb-new-bar button{background:var(--lb-red);color:#fff;border:0;border-radius:999px;
padding:9px 20px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;
box-shadow:0 6px 20px rgba(0,0,0,.45)}
.lb-list a{display:block;background:var(--lb-card);border:1px solid var(--lb-line);
border-radius:12px;padding:14px;margin-bottom:12px;text-decoration:none}
.lb-list h3{margin:0 0 6px;font-size:16.5px}
:target .lb-item,.lb-item:target{outline:2px solid var(--lb-red)}
.lb-media{margin:10px 0 2px;border-radius:10px;overflow:hidden;background:#000}
.lb-media iframe,.lb-media video,.lb-media img{display:block;width:100%;border:0}
.lb-media video{max-height:75vh;background:#000}
.lb-media img{height:auto}
.lb-yt{aspect-ratio:16/9}
.lb-yt iframe{height:100%}
.lb-yt.lb-vert{aspect-ratio:9/16;max-width:340px;margin-inline:auto}
.lb-tg{background:transparent;border-radius:0}
.lb-tg iframe{height:480px;border-radius:10px}
.lb-tg-a{display:inline-block;margin-top:6px;font-size:12.5px;color:var(--lb-muted)}
`;

/* ---------- Client-Skript ---------------------------------------------- */

function lbClientScript(id, lastTs) {
  return `
(function(){
  var ID=${JSON.stringify(id)}, since=${Number(lastTs) || 0}, pending=[], timer=null, fails=0;
  var feed=document.getElementById('lbFeed'), bar=document.getElementById('lbNewBar'),
      barBtn=document.getElementById('lbNewBtn'), upd=document.getElementById('lbUpdated');

  function rel(ts){
    var s=Math.floor((Date.now()-ts)/1000);
    if(s<60) return 'همین الان';
    if(s<3600) return Math.floor(s/60)+' دقیقه پیش';
    if(s<86400) return Math.floor(s/3600)+' ساعت پیش';
    return Math.floor(s/86400)+' روز پیش';
  }
  function fa(n){return String(n).replace(/[0-9]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d]});}
  function ticks(){
    [].forEach.call(document.querySelectorAll('.lb-time[data-ts]'),function(el){
      el.textContent = fa(rel(Number(el.getAttribute('data-ts'))));
    });
  }
  var TAGS={breaking:'فوری',confirmed:'تأییدشده',unconfirmed:'تأییدنشده',denied:'رد شد'};
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
  function at(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function med(m){ /* v109: muss lbMediaHtml im Worker entsprechen */
    if(!m||!m.type) return '';
    if(m.type==='youtube') return '<div class="lb-media lb-yt'+(m.vertical?' lb-vert':'')+'">'+
      '<iframe src="https://www.youtube-nocookie.com/embed/'+at(m.id)+'" title="ویدیو" loading="lazy" '+
      'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen '+
      'referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    if(m.type==='telegram'){ var p=at(m.ch)+'/'+at(m.post);
      return '<div class="lb-media lb-tg"><iframe src="https://t.me/'+p+'?embed=1&amp;dark=1" '+
      'title="ویدیو در تلگرام" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>'+
      '<a class="lb-tg-a" href="https://t.me/'+p+'" target="_blank" rel="noopener noreferrer">مشاهده در تلگرام</a></div>'; }
    if(m.type==='video') return '<div class="lb-media"><video src="'+at(m.src)+'" controls preload="metadata" playsinline></video></div>';
    if(m.type==='image') return '<div class="lb-media"><img src="'+at(m.src)+'" alt="" loading="lazy" decoding="async"></div>';
    return '';
  }
  /* Telegram-Einbettung meldet ihre Hoehe per postMessage */
  window.addEventListener('message',function(ev){
    if(ev.origin!=='https://t.me') return;
    var d=ev.data; try{ if(typeof d==='string') d=JSON.parse(d); }catch(x){ return; }
    if(!d||d.event!=='resize'||!d.height) return;
    [].forEach.call(document.querySelectorAll('.lb-tg iframe'),function(f){
      if(f.contentWindow===ev.source) f.style.height=parseInt(d.height,10)+'px';
    });
  });
  function node(e){
    var d=document.createElement('article');
    d.className='lb-item lb-new '+e.level; d.id=e.id;
    var tag = TAGS[e.level] ? '<span class="lb-tag '+e.level+'">'+TAGS[e.level]+'</span>' : '';
    d.innerHTML='<div class="lb-head"><span class="lb-time" data-ts="'+e.ts+'"></span>'+tag+'</div>'+
      '<p class="lb-text">'+esc(e.text)+'</p>'+med(e.media)+
      (e.source?'<p class="lb-src">📌 منبع: '+esc(e.source)+'</p>':'')+
      '<button class="lb-link" data-anchor="'+e.id+'">کپی لینک این بند</button>';
    return d;
  }
  function flush(){
    pending.reverse().forEach(function(e){ feed.insertBefore(node(e), feed.firstChild); });
    pending=[]; bar.style.display='none'; ticks();
  }
  barBtn.addEventListener('click',function(){ flush(); window.scrollTo({top:0,behavior:'smooth'}); });

  document.addEventListener('click',function(ev){
    var b=ev.target.closest('.lb-link'); if(!b) return;
    var u=location.origin+location.pathname+'#'+b.getAttribute('data-anchor');
    (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject())
      .then(function(){b.textContent='لینک کپی شد ✓';setTimeout(function(){b.textContent='کپی لینک این بند';},1500);})
      .catch(function(){ prompt('لینک این بند:', u); });
  });

  function poll(){
    fetch('/api/live?id='+encodeURIComponent(ID)+'&since='+since,{cache:'no-store'})
      .then(function(r){return r.json();})
      .then(function(d){
        fails=0;
        if(d && d.ok){
          if(d.updated && upd) upd.textContent='آخرین به‌روزرسانی: '+fa(rel(d.updated));
          if(d.entries && d.entries.length){
            since=Math.max.apply(null,d.entries.map(function(e){return e.ts;}));
            pending=d.entries.concat(pending);
            if(window.scrollY<80){ flush(); }
            else { bar.style.display='flex';
                   barBtn.textContent=fa(pending.length)+' بند تازه'; }
          }
          if(d.status==='closed' && timer){ clearInterval(timer); timer=null; }
        }
      })
      .catch(function(){ fails++; if(fails>5 && timer){clearInterval(timer);timer=null;} });
  }
  function start(){ if(!timer) timer=setInterval(poll,20000); }
  function stop(){ if(timer){clearInterval(timer);timer=null;} }
  document.addEventListener('visibilitychange',function(){ document.hidden?stop():(poll(),start()); });
  ticks(); setInterval(ticks,30000);
  if(${JSON.stringify(String(id))} && document.body.dataset.status==='open'){ start(); }
})();`;
}

/* ---------- Seite: Liste + einzelner Live-Blog -------------------------- */

const LB_TAGS = { breaking: "فوری", confirmed: "تأییدشده", unconfirmed: "تأییدنشده", denied: "رد شد" };

function lbEntryHtml(e) {
  const tag = LB_TAGS[e.level]
    ? '<span class="lb-tag ' + e.level + '">' + LB_TAGS[e.level] + "</span>" : "";
  return '<article class="lb-item ' + lbEsc(e.level) + '" id="' + lbEsc(e.id) + '">' +
    '<div class="lb-head"><span class="lb-time" data-ts="' + Number(e.ts) + '">' +
      lbEsc(lbTehran(e.ts)) + "</span>" + tag + "</div>" +
    '<p class="lb-text">' + lbEsc(e.text) + "</p>" + lbMediaHtml(e.media) +
    (e.source ? '<p class="lb-src">📌 منبع: ' + lbEsc(e.source) + "</p>" : "") +
    '<button class="lb-link" data-anchor="' + lbEsc(e.id) + '">کپی لینک این بند</button>' +
    "</article>";
}

function lbShell(title, inner, extraHead, bodyAttrs) {
  return '<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + lbEsc(title) + "</title>" +
    '<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">' +
    "<style>" + LB_CSS + "</style>" + (extraHead || "") +
    "</head><body " + (bodyAttrs || "") + ">" + inner + "</body></html>";
}

async function lbListPage(env) {
  const idx = await lbIndex(env);
  const items = idx.length
    ? idx.map(b =>
        '<a href="/live/' + lbEsc(b.id) + '">' +
        '<h3>' + lbEsc(b.title) + "</h3>" +
        '<div class="lb-meta">' +
          (b.status === "open" ? "در حال پیگیری" : "بسته‌شده") + " · " +
          lbEsc(lbTehranDate(b.updated)) + "</div></a>").join("")
    : '<p class="lb-empty">هنوز پوشش زنده‌ای منتشر نشده است.</p>';
  const inner = '<div class="lb-top"><div class="lb-in">' +
    '<a href="/" style="text-decoration:none">→ پالس ایران ۲۴</a>' +
    "</div></div>" +
    '<div class="lb-wrap"><h1 class="lb-h">پوشش زنده</h1>' +
    '<div class="lb-list">' + items + "</div></div>";
  return new Response(lbShell("پوشش زنده | پالس ایران ۲۴", inner), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" }
  });
}

async function lbPage(request, env, url) {
  const path = url.pathname.replace(/\/+$/, "");
  if (path === "/live") return lbListPage(env);

  const id = lbSlug(decodeURIComponent(path.slice("/live/".length)));
  const blog = LB_HIDDEN.indexOf(id) >= 0 ? null : await lbRead(env, "live:" + id);
  if (!blog) {
    const inner = '<div class="lb-wrap"><p class="lb-empty">این پوشش زنده یافت نشد.' +
      '<br><a href="/live">فهرست پوشش‌های زنده</a></p></div>';
    return new Response(lbShell("یافت نشد | پالس ایران ۲۴", inner), {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" }
    });
  }

  const entries = blog.entries || [];
  const open = blog.status === "open";
  const lastTs = entries.length ? entries[0].ts : blog.created;

  const ld = {
    "@context": "https://schema.org",
    "@type": "LiveBlogPosting",
    headline: String(blog.title).slice(0, 110),
    description: blog.summary || String(blog.title).slice(0, 160),
    url: LB_ORIGIN + "/live/" + blog.id,
    datePublished: new Date(blog.created).toISOString(),
    dateModified: new Date(blog.updated).toISOString(),
    coverageStartTime: new Date(blog.created).toISOString(),
    inLanguage: "fa",
    publisher: { "@type": "Organization", name: "Pulse Iran 24", url: LB_ORIGIN },
    liveBlogUpdate: entries.slice(0, 25).map(e => {
      const u = {
        "@type": "BlogPosting",
        headline: String(e.text).slice(0, 110),
        articleBody: e.text,
        datePublished: new Date(e.ts).toISOString(),
        url: LB_ORIGIN + "/live/" + blog.id + "#" + e.id
      };
      const m = e.media; /* v109 */
      if (m && m.type === "image") {
        u.image = m.src.charAt(0) === "/" ? LB_ORIGIN + m.src : m.src;
      } else if (m && m.type === "youtube") {
        u.video = {
          "@type": "VideoObject",
          name: String(e.text).slice(0, 110),
          description: String(e.text).slice(0, 300),
          thumbnailUrl: "https://i.ytimg.com/vi/" + m.id + "/hqdefault.jpg",
          uploadDate: new Date(e.ts).toISOString(),
          embedUrl: "https://www.youtube-nocookie.com/embed/" + m.id
        };
      }
      return u;
    })
  };
  if (!open && blog.closed) ld.coverageEndTime = new Date(blog.closed).toISOString();

  const head =
    '<meta name="description" content="' + lbEsc(blog.summary || blog.title) + '">' +
    '<link rel="canonical" href="' + LB_ORIGIN + "/live/" + lbEsc(blog.id) + '">' +
    '<meta property="og:type" content="article">' +
    '<meta property="og:title" content="' + lbEsc(blog.title) + '">' +
    '<meta property="og:description" content="' + lbEsc(blog.summary || blog.title) + '">' +
    '<meta property="og:url" content="' + LB_ORIGIN + "/live/" + lbEsc(blog.id) + '">' +
    '<meta property="og:image" content="' + LB_ORIGIN + '/logo.png">' +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "<\/script>";

  const inner =
    '<div class="lb-top"><div class="lb-in">' +
      '<a href="/" style="text-decoration:none">→ پالس ایران ۲۴</a>' +
      '<span class="lb-badge' + (open ? "" : " off") + '">' +
        (open ? '<span class="lb-pulse"></span>زنده' : "پایان پوشش") + "</span>" +
      '<span class="lb-meta" id="lbUpdated"></span>' +
    "</div></div>" +
    '<div class="lb-new-bar" id="lbNewBar"><button id="lbNewBtn">بند تازه</button></div>' +
    '<div class="lb-wrap">' +
      '<h1 class="lb-h">' + lbEsc(blog.title) + "</h1>" +
      (blog.summary ? '<p class="lb-sum">' + lbEsc(blog.summary) + "</p>" : "") +
      '<div class="lb-meta">آغاز پوشش: ' + lbEsc(lbTehranDate(blog.created)) +
        " · " + lbEsc(String(entries.length)) + " بند</div>" +
      '<div class="lb-feed" id="lbFeed">' +
        (entries.length ? entries.map(lbEntryHtml).join("")
                        : '<p class="lb-empty">هنوز بندی ثبت نشده است.</p>') +
      "</div>" +
    "</div>" +
    "<script>" + lbClientScript(blog.id, lastTs) + "<\/script>";

  return new Response(
    lbShell(blog.title + " | پالس ایران ۲۴", inner, head, 'data-status="' + (open ? "open" : "closed") + '"'),
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=15" } }
  );
}

/* ---------- Admin-Panel ------------------------------------------------- */

function lbAdminPage() {
  const html = `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>پنل پوشش زنده</title>
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<style>${LB_CSS}
.lb-f{background:var(--lb-card);border:1px solid var(--lb-line);border-radius:12px;padding:14px;margin-bottom:14px}
label{display:block;font-size:12.5px;color:var(--lb-muted);margin:10px 0 5px}
input,textarea,select{width:100%;background:#0f1115;color:var(--lb-ink);border:1px solid var(--lb-line);
border-radius:9px;padding:10px;font-family:inherit;font-size:15px}
textarea{min-height:110px;resize:vertical;line-height:1.9}
button.b{border:0;border-radius:9px;background:var(--lb-red);color:#fff;font-family:inherit;
font-weight:700;font-size:15px;padding:11px 18px;cursor:pointer;margin-top:12px}
button.g{background:#2a2f38}
.msg{font-size:13.5px;margin-top:10px;min-height:20px}
.ok{color:#82d69c}.no{color:#ff8d82}
.rowf{display:flex;gap:10px;flex-wrap:wrap}.rowf>div{flex:1 1 150px}
</style></head><body><div class="lb-wrap">
<h1 class="lb-h">پنل پوشش زنده</h1>

<div class="lb-f">
  <label>توکن مدیریت</label>
  <input id="tok" type="password" placeholder="ADMIN_TOKEN">
  <button class="b g" id="save">ذخیره در این مرورگر</button>
</div>

<div class="lb-f">
  <h3 style="margin:0 0 4px">۱. پوشش زنده</h3>
  <label>انتخاب پوشش موجود</label>
  <select id="sel"><option value="">— در حال بارگذاری —</option></select>
  <div class="rowf">
    <div><label>یا عنوان پوشش تازه</label><input id="ntitle" placeholder="حمله به تنگهٔ هرمز"></div>
    <div><label>توضیح کوتاه (اختیاری)</label><input id="nsum"></div>
    <div><label>شناسهٔ لاتین برای آدرس (اختیاری)</label><input id="nid" placeholder="hormoz-2026-09-18"></div>
  </div>
  <button class="b" id="create">ساخت پوشش تازه</button>
  <button class="b g" id="close">بستن این پوشش</button>
  <div class="msg" id="m1"></div>
</div>

<div class="lb-f">
  <h3 style="margin:0 0 4px">۲. افزودن بند</h3>
  <label>متن بند (متن ساده، بدون HTML)</label>
  <textarea id="txt" placeholder="یک تا سه جملهٔ کامل خبری با ذکر منبع"></textarea>
  <div class="rowf">
    <div><label>وضعیت</label>
      <select id="lvl">
        <option value="normal">بدون برچسب</option>
        <option value="breaking">فوری</option>
        <option value="confirmed">تأییدشده</option>
        <option value="unconfirmed">تأییدنشده</option>
        <option value="denied">رد شد</option>
      </select></div>
    <div><label>منبع</label><input id="src" placeholder="رویترز"></div>
  </div>
  <label>لینک ویدیو یا عکس (اختیاری)</label>
  <input id="med" dir="ltr" placeholder="https://t.me/pulseiran24/1234">
  <div class="lb-meta" style="margin-top:5px">پشتیبانی: پست تلگرام (t.me/کانال/شماره)، یوتیوب و شورتز، فایل mp4/webm یا عکس jpg/png/webp — مثلاً /assets/video/paris.mp4 از گیت‌هاب</div>
  <label style="display:flex;gap:8px;align-items:center;margin-top:12px">
    <input type="checkbox" id="push" style="width:auto"> ارسال اعلان پوش (فقط برای خبر فوری واقعی)
  </label>
  <button class="b" id="add">ثبت بند</button>
  <div class="msg" id="m2"></div>
</div>

<div class="lb-f">
  <h3 style="margin:0 0 8px">۳. بندهای اخیر</h3>
  <div id="recent" class="lb-meta">—</div>
</div>

</div><script>
var $=function(i){return document.getElementById(i)};
var tok=localStorage.getItem('lbTok')||''; $('tok').value=tok;
$('save').onclick=function(){tok=$('tok').value.trim();localStorage.setItem('lbTok',tok);say('m1','ذخیره شد',1)};
function say(id,t,ok){var e=$(id);e.textContent=t;e.className='msg '+(ok?'ok':'no')}
function post(b){return fetch('/api/live',{method:'POST',
  headers:{'content-type':'application/json','x-admin-token':tok},body:JSON.stringify(b)})
  .then(function(r){return r.json()})}

function loadList(){
  fetch('/api/live?list=1',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
    var s=$('sel'); s.innerHTML='';
    (d.blogs||[]).forEach(function(b){
      var o=document.createElement('option'); o.value=b.id;
      o.textContent=b.title+(b.status==='open'?' — زنده':' — بسته');
      s.appendChild(o);
    });
    if(!s.options.length){var o=document.createElement('option');o.value='';o.textContent='— هنوز پوششی ساخته نشده —';s.appendChild(o)}
    loadRecent();
  });
}
function loadRecent(){
  var id=$('sel').value; if(!id){$('recent').textContent='—';return}
  fetch('/api/live?id='+encodeURIComponent(id),{cache:'no-store'})
   .then(function(r){return r.json()}).then(function(d){
     var w=$('recent'); w.innerHTML='';
     (d.entries||[]).slice(0,10).forEach(function(e){
       var row=document.createElement('div');
       row.style.cssText='border-bottom:1px solid var(--lb-line);padding:8px 0';
       row.innerHTML='<div style="font-size:14px;color:var(--lb-ink)"></div>';
       row.firstChild.textContent=(e.media?(e.media.type==='image'?'🖼 ':'🎬 '):'')+e.text.slice(0,120);
       var del=document.createElement('button');
       del.className='lb-link'; del.textContent='حذف';
       del.onclick=function(){ if(!confirm('حذف این بند؟'))return;
         post({action:'delete-entry',id:id,entryId:e.id}).then(loadRecent)};
       row.appendChild(del); w.appendChild(row);
     });
     if(!(d.entries||[]).length) w.textContent='بندی ثبت نشده است.';
   });
}
$('sel').onchange=loadRecent;

$('create').onclick=function(){
  var t=$('ntitle').value.trim(); if(!t){say('m1','عنوان را بنویسید');return}
  post({action:'create',title:t,summary:$('nsum').value.trim(),id:$('nid').value.trim()||undefined}).then(function(d){
    if(d.ok){say('m1','ساخته شد: '+d.url,1);$('ntitle').value='';$('nsum').value='';$('nid').value='';loadList()}
    else say('m1','خطا: '+(d.error||''));
  });
};
$('close').onclick=function(){
  var id=$('sel').value; if(!id)return;
  if(!confirm('این پوشش بسته شود؟'))return;
  post({action:'status',id:id,status:'closed'}).then(function(d){
    d.ok?say('m1','بسته شد',1):say('m1','خطا: '+(d.error||'')); loadList();
  });
};
$('add').onclick=function(){
  var id=$('sel').value, t=$('txt').value.trim();
  if(!id){say('m2','اول یک پوشش انتخاب کنید');return}
  if(!t){say('m2','متن بند خالی است');return}
  post({action:'entry',id:id,text:t,level:$('lvl').value,source:$('src').value.trim(),media:$('med').value.trim(),push:$('push').checked})
  .then(function(d){
    if(d.ok){say('m2','ثبت شد'+(d.entry&&d.entry.media?' (با رسانه)':'')+(d.pushed?' + پوش ارسال شد':''),1);
      $('txt').value='';$('med').value='';$('push').checked=false;$('lvl').value='normal';loadRecent()}
    else if(d.error==='media link not supported') say('m2','این لینک پشتیبانی نمی‌شود — پست تلگرام، یوتیوب، یا فایل mp4/عکس بدهید');
    else say('m2','خطا: '+(d.error||''));
  });
};
loadList();
<\/script></body></html>`;
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow"
    }
  });
}

/* ---------- Sitemap-Helfer (optional) ----------------------------------- */

async function lbSitemapUrls(env) {
  const idx = await lbIndex(env);
  /* gibt ein ARRAY zurueck — handleSitemap iteriert mit for...of */
  return idx.map(b =>
    "<url><loc>" + LB_ORIGIN + "/live/" + encodeURI(b.id) + "</loc><lastmod>" +
    new Date(b.updated).toISOString() + "</lastmod><changefreq>" +
    (b.status === "open" ? "hourly" : "monthly") + "</changefreq></url>");
}


/* ============================================================================
   PULSE IRAN 24 — AI ALERT DESK  (append-only, build v104, همه با پیشوند ax)
   AI خودکار خبرهای ایران را از فیدهای /ai-newsroom پیدا می‌کند، پوشش چندمنبعی
   را می‌سنجد، پیش‌نویس فارسی می‌نویسد و در تلگرام خصوصی سردبیر با دکمهٔ
   انتشار/ویرایش/رد هشدار می‌دهد. هیچ چیز بدون تأیید انسان منتشر نمی‌شود.

   مسیرها (در route() ثبت شده‌اند):
     POST /api/ax/scan    ← Worker زمان‌بند (هدر x-scan-key) یا ?token=ADMIN_TOKEN برای تست دستی
     POST /api/ax/tg      ← وبهوک تلگرام (هدر مخفی + بررسی Chat ID)
     GET  /api/ax/setup   ← یک‌بار: ثبت وبهوک در تلگرام (?token=ADMIN_TOKEN)
     GET  /api/ax/status  ← وضعیت (?token=ADMIN_TOKEN)
     GET/POST /api/ax/draft ← خواندن/انتشار/رد پیش‌نویس از صفحهٔ ویرایش
     GET  /ax-edit?id=…   ← صفحهٔ ویرایش (noindex، پشت توکن)

   Secretها: GEMINI_API_KEY، TELEGRAM_BOT_TOKEN، TELEGRAM_CHAT_ID، ADMIN_TOKEN (همه موجود)
             + SCAN_KEY (جدید — همان مقدار در Worker زمان‌بند)
   KV: فقط یک کلید ax_state؛ هر اسکن حداکثر ۱ نوشتن و فقط وقتی چیزی عوض شده.
============================================================================ */

const AX_STATE_KEY = "ax_state";
const AX_MIN_IMPORTANCE = 3;      // زیر این اهمیت هشدار نمی‌آید
const AX_MAX_DRAFTS = 2;          // حداکثر پیش‌نویس در هر اسکن (زمان و سهمیهٔ Gemini)
const AX_DAILY_GEMINI_CAP = 150;  // سقف روزانهٔ فراخوانی Gemini از این ماژول
const AX_SEEN_CAP = 600;
const AX_PENDING_TTL = 12 * 3600 * 1000;
const AX_LOG_CAP = 100;           // خبرهای منتشرشده با شهر — برای نقشهٔ بعدی

const AX_SOURCE_FA = {
  "Guardian": "گاردین",
  "Al Jazeera": "الجزیره",
  "BBC": "بی‌بی‌سی",
  "DW": "دویچه‌وله",
  "France 24": "فرانس ۲۴",
  "Times of Israel": "تایمز اسرائیل"
};

/* ------------------------------------------------------------ helpers */

function axJson(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" }
  });
}

function axFa(n) {
  return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
}

function axKey(link) {
  return String(link || "").split("?")[0].split("#")[0].slice(0, 300);
}

function axId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function axAdminOk(request, env) {
  const want = env && env.ADMIN_TOKEN ? String(env.ADMIN_TOKEN).trim() : ""; /* v105 */
  if (!want) return false;
  const url = new URL(request.url);
  const h = request.headers.get("authorization") || "";
  const m = h.match(/^Bearer\s+(.+)$/i);
  const got = (m ? m[1] : "") || request.headers.get("x-admin-token") || url.searchParams.get("token") || "";
  return !!got && timingSafeEqual(got.trim(), want);
}

function axScanOk(request, env) {
  const k = (request.headers.get("x-scan-key") || "").trim();
  const want = env && env.SCAN_KEY ? String(env.SCAN_KEY).trim() : ""; /* v105 */
  if (want && k && timingSafeEqual(k, want)) return true;
  return axAdminOk(request, env);
}

/* رمز وبهوک از توکن ربات ساخته می‌شود تا Secret جدیدی لازم نباشد */
async function axHookSecret(env) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ax-hook:" + env.TELEGRAM_BOT_TOKEN));
  return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("").slice(0, 48);
}

async function axLoad(env) {
  let s = null;
  try { s = JSON.parse(await env.PULSE_STATS.get(AX_STATE_KEY) || "null"); } catch (e) { s = null; }
  if (!s || typeof s !== "object") s = { fresh: true };
  if (!Array.isArray(s.seen)) s.seen = [];
  if (!s.pending || typeof s.pending !== "object") s.pending = {};
  if (!Array.isArray(s.log)) s.log = [];
  return s;
}

async function axSave(env, s) {
  delete s.fresh;
  if (s.seen.length > AX_SEEN_CAP) s.seen = s.seen.slice(-AX_SEEN_CAP);
  if (s.log.length > AX_LOG_CAP) s.log = s.log.slice(0, AX_LOG_CAP);
  const now = Date.now();
  for (const id in s.pending) {
    if (now - (s.pending[id].ts || 0) > AX_PENDING_TTL) delete s.pending[id];
  }
  await env.PULSE_STATS.put(AX_STATE_KEY, JSON.stringify(s));
}

/* شمارندهٔ روزانه در کش لبه، مثل v102 — بدون نوشتن در KV */
async function axBudget(n) {
  const k = "axGem:" + new Date().toISOString().slice(0, 10);
  const used = parseInt(await edgeGet(k) || "0", 10) || 0;
  if (used + n > AX_DAILY_GEMINI_CAP) return false;
  await edgePut(k, String(used + n), 90000);
  return true;
}

async function axTg(env, method, payload) {
  try {
    const r = await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/" + method, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await r.json().catch(function () { return { ok: false }; });
  } catch (e) {
    return { ok: false, description: "network" };
  }
}

/* ------------------------------------------------------ triage (Gemini) */

function axTriagePrompt() {
  return [
    "You are the triage desk of «Pulse Iran 24», a Persian-language news site that covers ONLY Iran.",
    "You receive numbered items from international outlets. Items marked NEW arrived since the last check.",
    "",
    "Tasks:",
    "1. Group items that report the SAME concrete event.",
    "2. Keep only groups that are directly about Iran: Iranian state, military, nuclear programme, economy, people, protests, executions,",
    "   or the Iran–US / Iran–Israel confrontation. Regional stories count only when Iran is central.",
    "3. Keep only groups that contain at least one NEW item.",
    "",
    "For each kept group return:",
    "- items: the item numbers in the group",
    "- importance: 1–5 (5 = strikes, war, mass casualties, nuclear; 4 = major security or political move; 3 = significant; 1–2 = minor)",
    "- headline_fa: short neutral Persian headline",
    "- city_fa: the Iranian city or province where it happened, in Persian, or \"\" if not in Iran or unknown",
    "- origin_fa: who is the ORIGINAL source of the core claim, in Persian. Examples: «ارتش اسرائیل»، «سپاه پاسداران»، «مقام‌های ایرانی»،",
    "  «مقام‌های آمریکایی»، «سنتکام»، «گزارش مستقل خبرنگاران»، «شبکه‌های اجتماعی»، «نامشخص».",
    "  Several outlets relaying the same statement share ONE origin. Never name Iranian domestic news agencies — write «مقام‌های ایرانی» instead.",
    "- independent: true ONLY if at least one outlet reports its own reporting, eyewitnesses, or independent verification",
    "  (satellite imagery, geolocated footage, own correspondent) rather than relaying a party's claim. Otherwise false.",
    "- conflict_fa: \"\" or one short Persian sentence describing factual contradictions between the items (numbers, timing, responsibility).",
    "",
    "Never mention or use the MEK / NCRI (مجاهدین خلق) in any field.",
    "Return ONLY raw JSON, no code fences: {\"groups\":[{\"items\":[0,3],\"importance\":4,\"headline_fa\":\"…\",\"city_fa\":\"…\",\"origin_fa\":\"…\",\"independent\":false,\"conflict_fa\":\"\"}]}",
    "If nothing qualifies return {\"groups\":[]}."
  ].join("\n");
}

async function axGeminiJson(env, model, system, user) {
  const cats = ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "HARM_CATEGORY_DANGEROUS_CONTENT", "HARM_CATEGORY_CIVIC_INTEGRITY"];
  const bodyFor = function (list) {
    return JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      safetySettings: list.map(function (c) { return { category: c, threshold: "BLOCK_NONE" }; }),
      generationConfig: { temperature: 0.1, maxOutputTokens: 8000, responseMimeType: "application/json" }
    });
  };
  async function send(b) {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 45000);
    try {
      const r = await fetch(AI_GEMINI_BASE + "/models/" + encodeURIComponent(model) + ":generateContent", {
        method: "POST", signal: ctl.signal,
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: b
      });
      let d = null;
      try { d = await r.json(); } catch (e) {}
      return { status: r.status, ok: r.ok, data: d };
    } catch (e) {
      return { status: 0, ok: false, data: null };
    } finally { clearTimeout(t); }
  }
  let res = await send(bodyFor(cats));
  const emsg = res.data && res.data.error && res.data.error.message ? String(res.data.error.message) : "";
  if (!res.ok && res.status === 400 && /HARM_CATEGORY|safety/i.test(emsg)) res = await send(bodyFor(cats.slice(0, 4)));
  if (!res.ok) return { ok: false, busy: [0, 429, 500, 503].indexOf(res.status) >= 0, error: "http_" + res.status };
  const cand = res.data && res.data.candidates && res.data.candidates[0];
  if (!cand) return { ok: false, error: "no_candidate" };
  let text = "";
  for (const p of (cand.content && cand.content.parts) || []) {
    if (p && !p.thought && typeof p.text === "string") text += p.text;
  }
  text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  let parsed = null;
  try { parsed = JSON.parse(text); } catch (e) {
    const s = text.indexOf("{"), q = text.lastIndexOf("}");
    if (s >= 0 && q > s) { try { parsed = JSON.parse(text.slice(s, q + 1)); } catch (e2) {} }
  }
  if (!parsed) return { ok: false, busy: cand.finishReason === "MAX_TOKENS", error: "unparsable" };
  return { ok: true, data: parsed };
}

/* خروجی مدل را سخت‌گیرانه اعتبارسنجی می‌کند — شمارش منابع کار کد است، نه مدل */
function axCleanGroups(raw, items, newSet) {
  const out = [];
  const groups = raw && Array.isArray(raw.groups) ? raw.groups : [];
  const used = {};
  for (const g of groups) {
    if (!g || !Array.isArray(g.items)) continue;
    const idx = [];
    for (const n of g.items) {
      const i = parseInt(n, 10);
      if (i >= 0 && i < items.length && !used[i] && idx.indexOf(i) < 0) idx.push(i);
    }
    if (!idx.length) continue;
    if (!idx.some(function (i) { return newSet[i]; })) continue;
    idx.forEach(function (i) { used[i] = 1; });
    let imp = parseInt(g.importance, 10);
    if (!(imp >= 1 && imp <= 5)) imp = 1;
    const clean = function (v, cap) {
      return String(v || "").replace(/مجاهدین|MEK|NCRI/gi, "").replace(/\s+/g, " ").trim().slice(0, cap);
    };
    out.push({
      idx: idx,
      importance: imp,
      headline: clean(g.headline_fa, 140),
      city: clean(g.city_fa, 40),
      origin: clean(g.origin_fa, 60) || "نامشخص",
      independent: g.independent === true,
      conflict: clean(g.conflict_fa, 200)
    });
  }
  out.sort(function (a, b) { return b.importance - a.importance; });
  return out;
}

function axSourcesOf(group, items) {
  const names = [];
  for (const i of group.idx) {
    const fa = AX_SOURCE_FA[items[i].source] || items[i].source || "";
    if (fa && names.indexOf(fa) < 0) names.push(fa);
  }
  return names;
}

function axCoverageLines(names, origin, independent, conflict) {
  const cov = names.length > 1
    ? "گزارش‌شده در " + axFa(names.length) + " رسانه: " + names.join("، ")
    : "تک‌منبعی: " + (names[0] || "نامشخص");
  const lines = ["📊 پوشش: " + cov + " · منبع اصلی ادعا: " + origin + " · تأیید مستقل: " + (independent ? "دارد" : "ندارد")];
  if (conflict) lines.push("⚠️ تناقض میان گزارش‌ها: " + conflict);
  return lines;
}

const AX_AI_NOTE = "🤖 این خبر با کمک هوش مصنوعی تهیه و پیش از انتشار توسط سردبیر بازبینی شده است.";

/* ------------------------------------------------------------ the scan */

async function axHandleScan(request, env) {
  if (!axScanOk(request, env)) return axJson({ ok: false, error: "unauthorized" }, 401);
  if (!env.PULSE_STATS) return axJson({ ok: false, error: "kv_missing" }, 503);
  if (!env.GEMINI_API_KEY || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return axJson({ ok: false, error: "missing_secret" }, 503);
  }

  /* قفل ۴ دقیقه‌ای: دو اسکن هم‌زمان دو هشدار تکراری نسازند */
  if (await edgeGet("axScanLock")) return axJson({ ok: true, skipped: "locked" });
  await edgePut("axScanLock", "1", 240);

  const state = await axLoad(env);
  const feeds = await aiFetchFeeds();
  const items = (feeds && feeds.items) || [];
  const report = { ok: true, items: items.length, fresh: 0, groups: 0, alerts: 0, updates: 0, errors: [] };
  if (!items.length) return axJson(report);

  const seenSet = {};
  state.seen.forEach(function (k) { seenSet[k] = 1; });
  const newSet = {};
  items.forEach(function (it, i) { if (!seenSet[axKey(it.link)]) newSet[i] = 1; });
  report.fresh = Object.keys(newSet).length;

  /* اجرای اول: همهٔ خبرهای موجود «دیده‌شده» ثبت می‌شوند تا سیلی از هشدارهای قدیمی نیاید */
  if (state.fresh) {
    state.seen = items.map(function (it) { return axKey(it.link); });
    state.lastScan = Date.now();
    await axSave(env, state);
    report.note = "first_run_seeded";
    return axJson(report);
  }
  if (!report.fresh) return axJson(report);

  const models = await artTrModels(env);
  if (!models.length) { report.errors.push("no_model"); return axJson(report); }
  if (!(await axBudget(1))) { report.errors.push("daily_cap"); return axJson(report); }

  /* همهٔ خبرهای فعلی به مدل می‌رود (نه فقط تازه‌ها) تا پوشش چندمنبعی درست سنجیده شود */
  const listing = items.map(function (it, i) {
    return "[" + i + "]" + (newSet[i] ? " NEW" : "") + " | " + it.source + " | " + (it.date || "") + "\n" +
      it.title + "\n" + String(it.summary || "").slice(0, 220);
  }).join("\n\n");

  let tri = null;
  for (const m of models.slice(0, 2)) {
    tri = await axGeminiJson(env, m, axTriagePrompt(), listing);
    if (tri.ok || !tri.busy) break;
  }
  if (!tri || !tri.ok) {
    report.errors.push("triage_" + (tri ? tri.error : "none"));
    return axJson(report); /* چیزی «دیده‌شده» ثبت نمی‌شود؛ اسکن بعدی دوباره امتحان می‌کند */
  }

  const groups = axCleanGroups(tri.data, items, newSet);
  report.groups = groups.length;

  /* خبرهایی که در هیچ گروه ایرانی نیستند همین حالا «دیده‌شده» می‌شوند */
  const inGroup = {};
  groups.forEach(function (g) { g.idx.forEach(function (i) { inGroup[i] = 1; }); });
  const markSeen = function (i) { state.seen.push(axKey(items[i].link)); };
  Object.keys(newSet).forEach(function (i) { if (!inGroup[i]) markSeen(parseInt(i, 10)); });

  /* نقشهٔ لینک ← پیش‌نویس در انتظار، برای «منبع تازه به همان رویداد پیوست» */
  const linkToPending = {};
  for (const pid in state.pending) {
    (state.pending[pid].links || []).forEach(function (l) { linkToPending[l] = pid; });
  }

  let drafted = 0;
  for (const g of groups) {
    const newIdx = g.idx.filter(function (i) { return newSet[i]; });

    /* ۱) اگر رویداد قبلاً هشدار گرفته و هنوز در انتظار است: فقط به‌روزرسانی پوشش */
    let pid = null;
    for (const i of g.idx) { if (linkToPending[axKey(items[i].link)]) { pid = linkToPending[axKey(items[i].link)]; break; } }
    if (pid) {
      const p = state.pending[pid];
      g.idx.forEach(function (i) {
        const k = axKey(items[i].link);
        if (p.links.indexOf(k) < 0) p.links.push(k);
      });
      const names = axSourcesOf(g, items);
      names.forEach(function (n) { if (p.sources.indexOf(n) < 0) p.sources.push(n); });
      if (g.independent) p.independent = true;
      if (g.conflict) p.conflict = g.conflict;
      newIdx.forEach(markSeen);
      await axTg(env, "sendMessage", {
        chat_id: env.TELEGRAM_CHAT_ID,
        reply_to_message_id: p.msgId,
        allow_sending_without_reply: true,
        text: "📊 منبع تازه برای همین خبر — اکنون " + axFa(p.sources.length) + " رسانه: " + p.sources.join("، ") +
          (p.independent ? "\nتأیید مستقل: دارد" : "") +
          (p.conflict ? "\n⚠️ " + p.conflict : "") +
          "\n(خط پوشش هنگام انتشار خودکار به‌روز می‌شود)",
        disable_web_page_preview: true
      });
      report.updates++;
      continue;
    }

    /* ۲) رویداد کم‌اهمیت: هشدار نمی‌آید */
    if (g.importance < AX_MIN_IMPORTANCE) { newIdx.forEach(markSeen); continue; }

    /* ۳) سقف این اسکن پر شد: دیده‌نشده می‌ماند تا اسکن بعدی */
    if (drafted >= AX_MAX_DRAFTS) continue;
    if (!(await axBudget(1))) { report.errors.push("daily_cap"); break; }

    const names = axSourcesOf(g, items);
    const lead = g.idx.slice().sort(function (a, b) {
      return String(items[b].summary || "").length - String(items[a].summary || "").length;
    })[0];
    const combined = g.idx.map(function (i) {
      return "[" + items[i].source + "] " + items[i].title + "\n" + (items[i].summary || "");
    }).join("\n\n") +
      "\n\nیادداشت میز بررسی (برای انتخاب زبان انتساب): منبع اصلی ادعا: " + g.origin +
      "؛ تأیید مستقل: " + (g.independent ? "دارد" : "ندارد") + "." +
      (g.conflict ? " تناقض: " + g.conflict : "");
    const item = {
      title: items[lead].title,
      link: items[lead].link,
      summary: "",
      full: combined.slice(0, AI_TEXT_CAP),
      date: items[lead].date,
      source: names.join("، ")
    };

    let d = null;
    for (const m of models.slice(0, 2)) {
      d = await aiDraft(env, item, "khabar", m);
      if (d.ok || !d.busy) break;
    }
    if (!d || !d.ok) { report.errors.push("draft_" + (d ? d.error : "none")); continue; }
    if (d.skip) { newIdx.forEach(markSeen); continue; }

    const id = axId();
    const record = {
      id: id, ts: Date.now(),
      title: d.title, body: d.body,
      city: g.city, importance: g.importance,
      origin: g.origin, independent: g.independent, conflict: g.conflict,
      sources: names,
      links: g.idx.map(function (i) { return axKey(items[i].link); }),
      urls: g.idx.map(function (i) { return items[i].source + " — " + items[i].link; }).slice(0, 5),
      msgId: 0
    };

    const sent = await axTg(env, "sendMessage", axAlertPayload(env, record));
    if (!sent || !sent.ok) { report.errors.push("telegram_" + (sent && sent.description)); continue; }
    record.msgId = sent.result && sent.result.message_id;
    state.pending[id] = record;
    newIdx.forEach(markSeen);
    drafted++;
    report.alerts++;
  }

  state.lastScan = Date.now();
  await axSave(env, state);
  return axJson(report);
}

function axStars(n) {
  let s = "";
  for (let i = 1; i <= 5; i++) s += i <= n ? "★" : "☆";
  return s;
}

function axAlertPayload(env, r) {
  const cov = axCoverageLines(r.sources, r.origin, r.independent, r.conflict).join("\n");
  let body = r.body;
  if (body.length > 2600) body = body.slice(0, 2600) + " …";
  const text = [
    "🔴 خبر تازه · اهمیت " + axStars(r.importance) + (r.city ? " · 📍" + r.city : ""),
    "",
    r.title,
    "",
    body,
    "",
    cov,
    "",
    "لینک‌های منبع:",
    r.urls.join("\n")
  ].join("\n").slice(0, 4000);
  return {
    chat_id: env.TELEGRAM_CHAT_ID,
    text: text,
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: axButtons(r.id) }
  };
}

function axButtons(id) {
  return [
    [{ text: "✅ انتشار", callback_data: "ax:p:" + id }, { text: "✅ انتشار + پوش", callback_data: "ax:pp:" + id }],
    [{ text: "✏️ ویرایش", url: SITE_ORIGIN + "/ax-edit?id=" + id }, { text: "❌ رد", callback_data: "ax:r:" + id }]
  ];
}

/* ------------------------------------------------------ publish / reject */

async function axPublish(env, state, id, opts) {
  const p = state.pending[id];
  if (!p) return { ok: false, error: "not_pending" };
  const title = String(opts.title || p.title).trim().slice(0, 200);
  let body = String(opts.body || p.body).trim();
  /* خط پوشش و برچسب AI با آخرین شمارش منابع ساخته می‌شود */
  body += "\n\n" + axCoverageLines(p.sources, p.origin, p.independent, p.conflict).join("\n") + "\n" + AX_AI_NOTE;

  /* همان مسیر /admin/api — بدون مسیر موازی */
  const req = new Request(SITE_ORIGIN + "/admin/api", {
    method: "POST",
    headers: { "content-type": "application/json", "authorization": "Bearer " + String(env.ADMIN_TOKEN).trim() },
    body: JSON.stringify({ action: "create", title: title, body: body, push: opts.push === true })
  });
  const res = await handleAdminApi(req, env, null);
  let j = {};
  try { j = await res.json(); } catch (e) {}
  if (!j.ok) return { ok: false, error: j.error || ("http_" + res.status) };

  state.log.unshift({ id: j.id, city: p.city, title: title, importance: p.importance, ts: Date.now() });
  delete state.pending[id];
  await axSave(env, state);
  return { ok: true, newsId: j.id, pushed: j.pushed, pushError: j.pushError, msgId: p.msgId };
}

async function axReject(env, state, id) {
  const p = state.pending[id];
  if (!p) return { ok: false, error: "not_pending" };
  delete state.pending[id];
  await axSave(env, state);
  return { ok: true, msgId: p.msgId };
}

async function axMarkMessage(env, msgId, label, url) {
  if (!msgId) return;
  const btn = url ? { text: label, url: url } : { text: label, callback_data: "ax:x" };
  await axTg(env, "editMessageReplyMarkup", {
    chat_id: env.TELEGRAM_CHAT_ID, message_id: msgId,
    reply_markup: { inline_keyboard: [[btn]] }
  });
}

/* --------------------------------------------------- telegram webhook */

async function axHandleTg(request, env) {
  if (request.method !== "POST") return new Response("ok");
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return new Response("ok");
  const secret = await axHookSecret(env);
  const got = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!got || !timingSafeEqual(got, secret)) return new Response("forbidden", { status: 403 });

  let u = null;
  try { u = await request.json(); } catch (e) { return new Response("ok"); }
  const cq = u && u.callback_query;
  if (!cq) return new Response("ok");

  const from = String(cq.from && cq.from.id);
  const chat = String(cq.message && cq.message.chat && cq.message.chat.id);
  const allowed = String(env.TELEGRAM_CHAT_ID);
  const answer = function (text) {
    return axTg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: text, show_alert: false });
  };
  if (from !== allowed || chat !== allowed) { await answer("⛔"); return new Response("ok"); }

  const m = String(cq.data || "").match(/^ax:(p|pp|r):([a-z0-9]{4,20})$/);
  if (!m) { await answer(""); return new Response("ok"); }

  const state = await axLoad(env);
  if (!state.pending[m[2]]) {
    await answer("این پیش‌نویس دیگر در انتظار نیست (منتشر، رد یا منقضی شده).");
    if (cq.message) await axMarkMessage(env, cq.message.message_id, "— بسته شد —");
    return new Response("ok");
  }

  if (m[1] === "r") {
    const r = await axReject(env, state, m[2]);
    await answer(r.ok ? "رد شد" : "خطا");
    await axMarkMessage(env, r.msgId || (cq.message && cq.message.message_id), "❌ رد شد");
    return new Response("ok");
  }

  const r = await axPublish(env, state, m[2], { push: m[1] === "pp" });
  if (!r.ok) { await answer("انتشار ناموفق: " + r.error); return new Response("ok"); }
  await answer(m[1] === "pp" ? (r.pushed ? "منتشر شد و پوش رفت" : "منتشر شد؛ پوش ناموفق") : "منتشر شد");
  await axMarkMessage(env, r.msgId || (cq.message && cq.message.message_id), "✅ منتشر شد — مشاهده", SITE_ORIGIN + "/news/" + r.newsId);
  return new Response("ok");
}

/* ----------------------------------------------------- setup / status */

async function axHandleSetup(request, env) {
  if (!axAdminOk(request, env)) return axJson({ ok: false, error: "unauthorized" }, 401);
  if (!env.TELEGRAM_BOT_TOKEN) return axJson({ ok: false, error: "TELEGRAM_BOT_TOKEN missing" }, 503);
  const set = await axTg(env, "setWebhook", {
    url: SITE_ORIGIN + "/api/ax/tg",
    secret_token: await axHookSecret(env),
    allowed_updates: ["callback_query"],
    drop_pending_updates: true
  });
  const info = await axTg(env, "getWebhookInfo", {});
  if (info && info.result) delete info.result.ip_address;
  return axJson({ ok: !!(set && set.ok), setWebhook: set, info: info && info.result });
}

async function axHandleStatus(request, env) {
  if (!axAdminOk(request, env)) return axJson({ ok: false, error: "unauthorized" }, 401);
  const s = await axLoad(env);
  const used = parseInt(await edgeGet("axGem:" + new Date().toISOString().slice(0, 10)) || "0", 10) || 0;
  return axJson({
    ok: true,
    lastScan: s.lastScan ? new Date(s.lastScan).toISOString() : null,
    seen: s.seen.length,
    pending: Object.keys(s.pending).map(function (k) { return { id: k, title: s.pending[k].title, sources: s.pending[k].sources }; }),
    published: s.log.slice(0, 10),
    geminiToday: used + " / " + AX_DAILY_GEMINI_CAP,
    scanKeySet: !!env.SCAN_KEY
  });
}

/* --------------------------------------------------------- edit page */

async function axHandleDraft(request, env) {
  if (!axAdminOk(request, env)) return axJson({ ok: false, error: "unauthorized" }, 401);
  const url = new URL(request.url);
  const state = await axLoad(env);

  if (request.method === "GET") {
    const id = String(url.searchParams.get("id") || "");
    const p = state.pending[id];
    if (!p) return axJson({ ok: false, error: "not_pending" });
    return axJson({
      ok: true, id: id, title: p.title, body: p.body, city: p.city,
      coverage: axCoverageLines(p.sources, p.origin, p.independent, p.conflict).join("\n"),
      note: AX_AI_NOTE, urls: p.urls
    });
  }

  let b = {};
  try { b = await request.json(); } catch (e) {}
  const id = String(b.id || "");
  if (!state.pending[id]) return axJson({ ok: false, error: "not_pending" });

  if (b.action === "reject") {
    const r = await axReject(env, state, id);
    if (r.ok) await axMarkMessage(env, r.msgId, "❌ رد شد");
    return axJson(r);
  }
  if (b.action === "publish") {
    const r = await axPublish(env, state, id, { title: b.title, body: b.body, push: b.push === true });
    if (r.ok) await axMarkMessage(env, r.msgId, "✅ منتشر شد — مشاهده", SITE_ORIGIN + "/news/" + r.newsId);
    return axJson(r);
  }
  return axJson({ ok: false, error: "unknown_action" }, 400);
}

function axEditPage() {
  const html = '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">'
    + '<title>ویرایش پیش‌نویس AI</title><link rel="stylesheet" href="/assets/fonts/vazirmatn.css">'
    + '<style>body{font-family:Vazirmatn,Tahoma,sans-serif;margin:0;padding:16px;background:#f6f6f4;color:#111;max-width:760px;margin:auto}'
    + 'h1{font-size:18px}input,textarea{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #ccc;border-radius:8px;margin:6px 0 12px}'
    + 'textarea{min-height:320px;line-height:1.9}.box{background:#fff;border:1px solid #e3e3e3;border-radius:10px;padding:10px;font-size:13px;white-space:pre-wrap;margin-bottom:12px}'
    + 'button{font:inherit;padding:10px 14px;border:0;border-radius:8px;margin:4px;cursor:pointer}.pub{background:#c0392b;color:#fff}.rej{background:#ddd}'
    + '#msg{margin-top:10px;font-weight:700}a{color:#c0392b;word-break:break-all}</style></head><body>'
    + '<h1>ویرایش پیش‌نویس AI</h1>'
    + '<div id="login"><input id="tok" type="password" placeholder="توکن ادمین"><button class="pub" onclick="go()">ورود</button></div>'
    + '<div id="app" style="display:none"><label>تیتر</label><input id="t"><label>متن</label><textarea id="b"></textarea>'
    + '<div class="box" id="cov"></div><div class="box" id="src"></div>'
    + '<label><input type="checkbox" id="push" style="width:auto"> ارسال پوش</label><br>'
    + '<button class="pub" onclick="act(\'publish\')">انتشار</button><button class="rej" onclick="act(\'reject\')">رد</button><div id="msg"></div></div>'
    + '<script>'
    + 'var ID=new URLSearchParams(location.search).get("id")||"",TK="";'
    + 'function $(i){return document.getElementById(i)}'
    + 'function go(){TK=$("tok").value.trim();if(!TK)return;try{localStorage.setItem("ai_tok",TK)}catch(e){}load()}'
    + 'function load(){fetch("/api/ax/draft?id="+encodeURIComponent(ID),{headers:{"x-admin-token":TK}}).then(function(r){return r.json()}).then(function(j){'
    + 'if(!j.ok){$("login").style.display="block";$("app").style.display="none";$("msg").textContent="";alert(j.error==="not_pending"?"این پیش‌نویس دیگر در انتظار نیست.":"توکن نادرست است.");return}'
    + '$("login").style.display="none";$("app").style.display="block";$("t").value=j.title;$("b").value=j.body;'
    + '$("cov").textContent="این دو خط هنگام انتشار خودکار به انتهای متن اضافه می‌شوند:\\n\\n"+j.coverage+"\\n"+j.note;'
    + '$("src").innerHTML="";(j.urls||[]).forEach(function(u){var m=u.match(/https?:\\/\\/\\S+/);var a=document.createElement("a");a.textContent=u;if(m){a.href=m[0];a.target="_blank";a.rel="noopener noreferrer"}$("src").appendChild(a);$("src").appendChild(document.createElement("br"))})})}'
    + 'function act(a){if(a==="reject"&&!confirm("رد شود؟"))return;$("msg").textContent="…";'
    + 'fetch("/api/ax/draft",{method:"POST",headers:{"content-type":"application/json","x-admin-token":TK},body:JSON.stringify({action:a,id:ID,title:$("t").value,body:$("b").value,push:$("push").checked})})'
    + '.then(function(r){return r.json()}).then(function(j){if(!j.ok){$("msg").textContent="خطا: "+j.error;return}'
    + 'if(a==="publish"){$("msg").innerHTML="";var l=document.createElement("a");l.href="/news/"+j.newsId;l.textContent="منتشر شد — مشاهده";$("msg").appendChild(l)}else{$("msg").textContent="رد شد."}'
    + '$("app").querySelectorAll("button").forEach(function(x){x.disabled=true})})}'
    + 'try{TK=localStorage.getItem("ai_tok")||""}catch(e){}if(TK)load();'
    + '</script></body></html>';
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" }
  });
}

/* v105 — عیب‌یابی Secretها بدون افشای مقدار: فقط وجود، طول و وجود فاصله/خط‌جدید */
function axHandleDiag(env) {
  const info = function (v) {
    if (typeof v !== "string" || !v) return { set: false };
    return { set: true, length: v.length, trimmedLength: v.trim().length, hasWhitespace: /\s/.test(v) };
  };
  return axJson({ ADMIN_TOKEN: info(env && env.ADMIN_TOKEN), SCAN_KEY: info(env && env.SCAN_KEY) });
}

/* ============================================================
   v110 — اخبار آلمان، هسن و هانائو
   /api/de-news  : تیترهای خودکار (ترجمهٔ ماشینی آلمانی→فارسی با Gemini) + پست‌های دستی
   /almaan       : صفحهٔ اختصاصی؛ /almaan?embed=1 نسخهٔ جمع‌وجور برای صفحهٔ اول
   پست دستی: در /admin متن را با #آلمان یا #هسن یا #هانائو شروع کنید.
   v111: نقشهٔ ترجمه در یک کلید KV (deTrMap) می‌ماند؛ هر دستهٔ موفق ۱ نوشتن، حداکثر DE_TR_DAILY_CAP در روز.
   ============================================================ */
const DE_FEEDS = [
  { r: "de",    s: "Tagesschau",  url: "https://www.tagesschau.de/index~rss2.xml" },
  { r: "hessen", s: "hessenschau", url: "https://www.hessenschau.de/index.rss" },
  { r: "hanau", s: "Op-Online Hanau", url: "https://www.op-online.de/region/hanau/rssfeed.rdf" }
];
const DE_PER_FEED = 10;
const DE_TR_DAILY_CAP = 80;
const DE_TR_BATCH = 20; /* سهمیهٔ رایگان بر اساس تعداد درخواست است، پس دستهٔ بزرگ‌تر به‌صرفه‌تر است */
const DE_TR_KEEP = 400; /* حداکثر ترجمهٔ نگه‌داشته‌شده در KV */
const DE_REGION_FA = { de: "آلمان", hessen: "هسن", hanau: "هانائو" };
const DE_TAGS = [["#هانائو", "hanau"], ["#هسن", "hessen"], ["#آلمان", "de"]];

function deTag(xmlItem, name) {
  const m = new RegExp("<" + name + "[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/" + name + ">", "i").exec(xmlItem);
  return m ? decodeEntities(m[1]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
}

/* عکس خبر از خود فید (enclosure / media:content / اولین img در content:encoded) + نام عکاس/آژانس.
   عکس روی سرور ما کپی نمی‌شود؛ مستقیم از سایت منبع نشان داده می‌شود و منبع ذکر می‌شود. */
function deImage(it, f) {
  let im = "", cr = "";
  let m = /<enclosure[^>]+url="([^"]+)"[^>]*type="image\//i.exec(it) || /<enclosure[^>]+type="image\/[^"]*"[^>]*url="([^"]+)"/i.exec(it);
  if (m) im = m[1];
  if (!im) { m = /<media:content[^>]+url="([^"]+)"/i.exec(it) || /<media:thumbnail[^>]+url="([^"]+)"/i.exec(it); if (m) im = m[1]; }
  if (!im) {
    const ce = /<content:encoded>([\s\S]*?)<\/content:encoded>/i.exec(it);
    if (ce) {
      const img = /<img[^>]+src="([^"]+)"[^>]*>/i.exec(ce[1]);
      if (img) {
        im = img[1];
        const alt = /alt="([^"]*)"/i.exec(img[0]);
        if (alt && alt[1].indexOf("|") >= 0) cr = alt[1].split("|").pop().trim();
      }
    }
  }
  const mc = /<media:copyright>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/media:copyright>/i.exec(it);
  if (mc) cr = decodeEntities(mc[1]).trim();
  im = decodeEntities(im).trim();
  if (!/^https:\/\//.test(im)) im = "";
  /* tagesschau عکس ۱۹۲۰ پیکسلی می‌دهد؛ برای کارت نسخهٔ کوچک‌تر کافی است */
  if (im && /images\.tagesschau\.de/.test(im)) im = im.replace(/width=\d+/, "width=640");
  cr = cr.replace(/<[^>]+>/g, "").slice(0, 80);
  return { im: im || null, cr: cr || null };
}

function deParseFeed(xml, f) {
  const out = [];
  const re = /<item[\s>][\s\S]*?<\/item>/gi;
  let m;
  const x = String(xml).slice(0, 400000);
  while ((m = re.exec(x)) && out.length < DE_PER_FEED) {
    const it = m[0];
    const t = deTag(it, "title");
    const l = deTag(it, "link");
    if (!t || !/^https?:\/\//.test(l)) continue;
    let d = deTag(it, "description");
    if (d === t) d = "";
    if (d.length > 260) d = d.slice(0, 257).replace(/\s+\S*$/, "") + "…";
    const pd = deTag(it, "pubDate") || deTag(it, "dc:date");
    const ts = Date.parse(pd);
    const { im, cr } = deImage(it, f);
    const v = /\/(video|multimedia\/video)\//i.test(l) ? 1 : 0;
    out.push({ r: f.r, s: f.s, t, d, l, p: isNaN(ts) ? null : new Date(ts).toISOString(), im, cr, v });
  }
  return out;
}

async function deFetchFeeds() {
  const res = await Promise.allSettled(DE_FEEDS.map(async f => {
    const r = await fetch(f.url, {
      headers: { "User-Agent": "Mozilla/5.0 (PulseIran24 DeNews)" },
      cf: { cacheTtl: 600, cacheEverything: true }
    });
    if (!r.ok) throw new Error(f.s + " " + r.status);
    return deParseFeed(await r.text(), f);
  }));
  const items = [], status = {};
  res.forEach((x, i) => {
    const f = DE_FEEDS[i];
    if (x.status === "fulfilled") { items.push(...x.value); status[f.r] = x.value.length; }
    else status[f.r] = "error";
  });
  return { items, status };
}

/* کلید کوتاه برای نقشهٔ ترجمه */
function deKey(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + s.length.toString(36);
}

async function deTrCall(env, model, texts, ms) {
  const sys = "You translate German news headlines and teasers into Persian (Farsi) for an Iranian diaspora audience in Germany. " +
    "Translate faithfully in a neutral news-agency style. Keep names, numbers, dates and attributions exactly; do not add, omit or comment. " +
    "Write German place and person names in common Persian spelling. " +
    "Return ONLY a JSON array of strings with exactly the same number of items, in the same order, as the input array.";
  const gen = { temperature: 0.2, maxOutputTokens: 8192, responseMimeType: "application/json" };
  /* فکر کردن طولانی مدل‌های ۳ به بعد از مهلت ۳۰ ثانیه‌ای کار پس‌زمینه بیرون می‌زند */
  if (/^gemini-[3-9]/i.test(model)) gen.thinkingConfig = { thinkingLevel: "low" };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(AI_GEMINI_BASE + "/models/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST", signal: ctl.signal,
      headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: "user", parts: [{ text: JSON.stringify(texts) }] }],
        /* مثل artTrCall: خبر عادی پلیس و حادثه نباید در فیلتر گیر کند */
        safetySettings: ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"]
          .map(c => ({ category: c, threshold: "BLOCK_NONE" })),
        generationConfig: gen
      })
    });
    if (!r.ok) {
      let m = "";
      try { const j = await r.json(); m = String(j && j.error && j.error.message || "").slice(0, 300); } catch (e) {}
      return { err: "http " + r.status + " " + m };
    }
    const d = await r.json();
    const cand = d && d.candidates && d.candidates[0];
    if (!cand) return { err: "no candidate" };
    let text = "";
    for (const p of (cand.content && cand.content.parts) || []) if (p && !p.thought && typeof p.text === "string") text += p.text;
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    let arr = null;
    try { arr = JSON.parse(text); } catch (e) {
      const a = text.indexOf("["), b = text.lastIndexOf("]");
      if (a >= 0 && b > a) { try { arr = JSON.parse(text.slice(a, b + 1)); } catch (e2) {} }
    }
    if (!Array.isArray(arr) || arr.length !== texts.length || arr.some(v => typeof v !== "string" || !v.trim())) return { err: "bad array " + cand.finishReason };
    return { out: arr.map(v => v.trim()) };
  } catch (e) { return { err: "exception " + String(e && e.name || e) }; } finally { clearTimeout(timer); }
}

/* حرف کوچک لاتین چسبیده به حرف فارسی = ترجمهٔ خراب، مثل «خوانdند» */
const DE_TR_BROKEN = /[\u0620-\u06D3][a-z]|[a-z][\u0620-\u06D3]/;

/* نقشهٔ ترجمه: { day, n, map } در KV. null یعنی خواندن ناموفق بود (پس چیزی رویش ننویس) */
async function deTrLoad(env) {
  if (!env || !env.PULSE_STATS) return null;
  try {
    const j = JSON.parse(await env.PULSE_STATS.get("deTrMap") || "{}") || {};
    const map = j.map || {};
    for (const k of Object.keys(map)) if (DE_TR_BROKEN.test(map[k])) delete map[k];
    return { day: j.day || "", n: j.n || 0, map };
  } catch (e) { return null; }
}

/* تا ۳ مدل Flash و بعد ۲ مدل Flash-Lite، بدون آن‌هایی که سهمیه‌شان تازه تمام شده */
async function deTrModels(env) {
  let ids = null;
  try { ids = JSON.parse(await edgeGet("deTrModels") || "null"); } catch (e) {}
  if (!Array.isArray(ids) || !ids.length) {
    const l = await aiListModels(env);
    if (!l.ok) return [];
    ids = [...l.models.filter(m => m.rank === 0).slice(0, 3), ...l.models.filter(m => m.rank === 1).slice(0, 2)].map(m => m.id);
    if (ids.length) await edgePut("deTrModels", JSON.stringify(ids), 21600);
  }
  const out = await Promise.all(ids.map(id => edgeGet("deTrOut:" + id)));
  return ids.filter((id, i) => !out[i]);
}

/* ترجمهٔ یک دسته از متن‌های تازه و ذخیره در KV */
async function deTranslate(env, texts) {
  if (!env || !env.GEMINI_API_KEY) return false;
  if (await edgeGet("deTrLock")) return false;
  await edgePut("deTrLock", "1", 60);
  const note = o => edgePut("deTrLast", JSON.stringify({ at: new Date().toISOString(), ...o }), 86400);

  const st = await deTrLoad(env);
  if (!st) { await note({ err: "kv read" }); return false; }
  const day = new Date().toISOString().slice(0, 10);
  if (st.day !== day) { st.day = day; st.n = 0; }
  const capKey = "deTrCount:" + day;
  const tries = parseInt(await edgeGet(capKey) || "0", 10) || 0;
  if (st.n >= DE_TR_DAILY_CAP || tries >= DE_TR_DAILY_CAP) return false;

  let todo = [...new Set(texts.filter(t => t && !st.map[deKey(t)]))];
  if (!todo.length) return false;
  /* بعد از شکست، چند متن تصادفی: یک خبرِ مشکل‌دار نباید بقیه را نگه دارد */
  const failed = !!(await edgeGet("deTrFail"));
  if (failed) todo = todo.map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 4);
  else todo = todo.slice(0, DE_TR_BATCH);
  await edgePut(capKey, String(tries + 1), 90000);

  const models = await deTrModels(env);
  if (!models.length) { await note({ err: "no models (list failed or all out of quota)" }); return false; }
  const t0 = Date.now();
  let err = "", badText = false;
  for (const model of models) {
    const left = 25000 - (Date.now() - t0); /* کار پس‌زمینه در Cloudflare حدود ۳۰ ثانیه فرصت دارد */
    if (left < 4000) break;
    const res = await deTrCall(env, model, todo, Math.min(left, 18000));
    if (res.out) {
      todo.forEach((t, i) => { if (!DE_TR_BROKEN.test(res.out[i])) st.map[deKey(t)] = res.out[i]; });
      const keys = Object.keys(st.map);
      if (keys.length > DE_TR_KEEP) {
        const live = new Set(texts.map(deKey));
        for (const k of keys) {
          if (Object.keys(st.map).length <= DE_TR_KEEP) break;
          if (!live.has(k)) delete st.map[k];
        }
      }
      st.n++;
      try { await env.PULSE_STATS.put("deTrMap", JSON.stringify(st)); }
      catch (e) { await note({ err: "kv write" }); return false; }
      if (failed) await edgePut("deTrFail", "", 1);
      await note({ ok: todo.length, model });
      return true;
    }
    if (/^http 429/.test(res.err)) await edgePut("deTrOut:" + model, "1", 10800);
    if (/^(no candidate|bad array)/.test(res.err)) badText = true;
    err += model + ": " + res.err.slice(0, 90) + "; ";
  }
  if (badText) await edgePut("deTrFail", "1", 900);
  await note({ err });
  return false;
}

function deManualFromPosts(posts) {
  const out = [];
  const cutoff = Date.now() - 30 * 86400000;
  for (const p of posts || []) {
    const raw = String(p && p.text || "").trim();
    const tag = DE_TAGS.find(([h]) => raw.startsWith(h));
    if (!tag) continue;
    const ts = Date.parse(p.published);
    if (!isNaN(ts) && ts < cutoff) continue;
    const { title, body } = splitTitleBody(raw.slice(tag[0].length).trim());
    let d = String(body || "").replace(/\s+/g, " ").trim();
    if (d.length > 260) d = d.slice(0, 257).replace(/\s+\S*$/, "") + "…";
    out.push({ r: tag[1], s: "پالس ایران ۲۴", t: title, d, l: p.link || "/", p: isNaN(ts) ? null : new Date(ts).toISOString(), m: 1,
               im: p.photo || p.vthumb || null, vd: p.video || null, v: p.video ? 1 : 0 });
  }
  out.sort((a, b) => String(b.p || "").localeCompare(String(a.p || "")));
  return out;
}

async function deBuild(env, ctx) {
  const hit = await edgeGet("deNews:v2");
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }

  const [{ items, status }, posts] = await Promise.all([deFetchFeeds(), getManualPosts(env).catch(() => [])]);
  const map = ((await deTrLoad(env)) || { map: {} }).map;

  const texts = [];
  for (const it of items) texts.push(it.t);
  for (const it of items) if (it.d) texts.push(it.d);
  const missing = texts.some(t => !map[deKey(t)]);
  /* ترجمه پس‌زمینه انجام می‌شود تا صفحه منتظر نماند؛ تا آن موقع متن آلمانی نشان داده می‌شود */
  if (missing && ctx && ctx.waitUntil) ctx.waitUntil(deTranslate(env, texts));

  const auto = items.map(it => {
    const ft = map[deKey(it.t)], fd = it.d ? map[deKey(it.d)] : "";
    return { r: it.r, s: it.s, t: ft || it.t, d: it.d ? (fd || it.d) : "", l: it.l, p: it.p,
             tr: ft ? 1 : 0, o: ft ? it.t : undefined, im: it.im, cr: it.cr, v: it.v };
  });
  auto.sort((a, b) => String(b.p || "").localeCompare(String(a.p || "")));
  const data = { ok: true, updated: new Date().toISOString(), status, manual: deManualFromPosts(posts), items: auto };
  /* اگر هنوز ترجمه کامل نیست کش کوتاه، وگرنه ۲۰ دقیقه */
  await edgePut("deNews:v2", JSON.stringify(data), missing ? 120 : 1200, ctx);
  return data;
}

async function handleDeNews(url, env, ctx) {
  /* ?trtest=1 : یک دور ترجمه را داخل همین درخواست اجرا می‌کند و نتیجه را برمی‌گرداند (عیب‌یابی) */
  if (url.searchParams.get("trtest") === "1") {
    const t0 = Date.now();
    const { items } = await deFetchFeeds();
    const texts = items.map(i => i.t);
    const lock = await edgeGet("deTrLock");
    const cap = await edgeGet("deTrCount:" + new Date().toISOString().slice(0, 10));
    const ran = await deTranslate(env, texts);
    const map = ((await deTrLoad(env)) || { map: {} }).map;
    let last = null;
    try { last = JSON.parse(await edgeGet("deTrLast") || "null"); } catch (e) {}
    return new Response(JSON.stringify({ ran, ms: Date.now() - t0, lockBefore: !!lock, capBefore: cap, mapSize: Object.keys(map).length, last }), { headers: JSON_HEADERS });
  }
  const data = await deBuild(env, ctx);
  const region = url.searchParams.get("r");
  const limit = Math.max(1, Math.min(60, parseInt(url.searchParams.get("limit") || "60", 10) || 60));
  const f = a => region && DE_REGION_FA[region] ? a.filter(x => x.r === region) : a;
  let trLast = null;
  try { trLast = JSON.parse(await edgeGet("deTrLast") || "null"); } catch (e) {}
  const out = { ...data, trKey: !!(env && env.GEMINI_API_KEY), trLast, manual: f(data.manual).slice(0, limit), items: f(data.items).slice(0, limit) };
  return new Response(JSON.stringify(out), { headers: { ...JSON_HEADERS, "Cache-Control": "public, max-age=120" } });
}

function deAgo(iso) {
  const ts = Date.parse(iso);
  if (isNaN(ts)) return "";
  const min = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (min < 60) return toFaDigits(min) + " دقیقه پیش";
  const h = Math.round(min / 60);
  if (h < 24) return toFaDigits(h) + " ساعت پیش";
  return formatFaDate(iso);
}

function deCard(x, embed, lead) {
  const ext = /^https?:\/\//.test(x.l);
  const target = ext || embed ? ' target="_blank" rel="noopener noreferrer"' : ' target="_top"';
  const badge = x.m ? '<span class="b own">گزارش پالس</span>' : (x.tr ? '<span class="b">ترجمهٔ خودکار</span>' : '<span class="b de">آلمانی</span>');
  const vbadge = x.v ? '<span class="b vid">▶ ویدیو</span>' : "";
  const de = x.tr || x.m ? "" : ' dir="ltr" lang="de"';
  const credit = x.m ? "" : ("© " + (x.cr ? x.cr + " / " : "") + x.s);
  let media = "";
  /* ویدیوی خودِ پالس (mp4) در صفحهٔ کامل همان‌جا پخش می‌شود */
  if (x.vd && !embed && lead) {
    media = '<div class="media"><video controls playsinline preload="metadata"' + (x.im ? ' poster="' + escHtml(x.im) + '"' : "") + ' src="' + escHtml(x.vd) + '"></video></div>';
  } else if (x.im) {
    media = '<div class="media"><img src="' + escHtml(x.im) + '" alt="" loading="' + (lead ? "eager" : "lazy") + '" decoding="async" onerror="this.parentNode.remove()">' +
      (x.v ? '<span class="play" aria-hidden="true">▶</span>' : "") +
      (credit ? '<span class="cr">' + escHtml(credit) + '</span>' : "") + '</div>';
  }
  const inner = '<div class="meta"><span class="reg">' + escHtml(DE_REGION_FA[x.r] || "") + '</span>' + badge + vbadge +
    '<span class="src">' + escHtml(x.s) + '</span><span class="ago">' + escHtml(deAgo(x.p)) + '</span></div>' +
    '<h3' + de + '>' + escHtml(x.t) + '</h3>' +
    (x.d && !embed ? '<p' + de + '>' + escHtml(x.d) + '</p>' : "");
  /* کارت ویدیویی پالس: لینک کل کارت روی پلیر نیفتد */
  if (x.vd && !embed && lead) {
    return '<div class="card lead" data-r="' + escHtml(x.r) + '">' + media + '<a class="txt" href="' + escHtml(x.l) + '"' + target + '>' + inner + '</a></div>';
  }
  return '<a class="card' + (lead ? " lead" : "") + (media ? " hasimg" : "") + '" data-r="' + escHtml(x.r) + '" href="' + escHtml(x.l) + '"' + target + '>' +
    media + '<div class="txt">' + inner + '</div></a>';
}

async function handleAlmaanPage(url, env, ctx) {
  const embed = url.searchParams.get("embed") === "1";
  let data;
  try { data = await deBuild(env, ctx); } catch (e) { data = { manual: [], items: [] }; }
  const all = [...(data.manual || []), ...(data.items || [])];
  const list = embed ? [...(data.manual || []).slice(0, 2), ...(data.items || [])].slice(0, 5) : all;
  const cards = list.length ? list.map((x, i) => deCard(x, embed, !embed && i === 0)).join("")
    : '<div class="empty">فعلاً خبری دریافت نشد. چند دقیقهٔ دیگر دوباره سر بزنید.</div>';
  const title = "اخبار آلمان، هسن و هانائو | پالس ایران ۲۴";
  const desc = "تیترهای روز آلمان، ایالت هسن و شهر هانائو به فارسی — ترجمهٔ خودکار از رسانه‌های آلمانی و گزارش‌های پالس ایران ۲۴.";
  const tabs = embed ? "" : '<nav class="tabs" role="tablist">' +
    [["all", "همه"], ["de", "آلمان"], ["hessen", "هسن"], ["hanau", "هانائو"]]
      .map(([k, v], i) => '<button role="tab" data-f="' + k + '"' + (i === 0 ? ' class="on" aria-selected="true"' : "") + '>' + v + '</button>').join("") + '</nav>';
  const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(title)}</title>
<meta name="description" content="${escHtml(desc)}">
${embed ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE_ORIGIN}/almaan">
<meta property="og:title" content="${escHtml(title)}"><meta property="og:description" content="${escHtml(desc)}">
<meta property="og:url" content="${SITE_ORIGIN}/almaan"><meta property="og:image" content="${SITE_ORIGIN}/logo.png">`}
<link rel="stylesheet" href="/assets/fonts/vazirmatn.css">
<script>(function(){var t='light';try{t=localStorage.getItem('pi24-theme')||'light'}catch(e){}document.documentElement.setAttribute('data-theme',t)})();</script>
<style>
:root{--bg:#0D1117;--card:#161B22;--line:#2A313C;--tx:#E6EDF3;--mu:#8B949E;--ac:#E5484D;--de:#D4A72C}
html[data-theme="light"]{--bg:#F7F8FA;--card:#FFFFFF;--line:#E3E6EB;--tx:#16202C;--mu:#5B6573;--ac:#C62E37;--de:#9A6B00}
*{box-sizing:border-box}
body{margin:0;background:${embed ? "transparent" : "var(--bg)"};color:var(--tx);font-family:Vazirmatn,Tahoma,sans-serif;line-height:1.7}
.wrap{max-width:820px;margin:0 auto;padding:${embed ? "0" : "20px 16px 48px"}}
header.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px}
header.top a.home{color:var(--mu);text-decoration:none;font-size:14px}
h1{font-size:24px;margin:6px 0 4px}
.lead{color:var(--mu);font-size:14px;margin:0 0 14px}
.flag{display:inline-block;width:22px;height:14px;border-radius:2px;vertical-align:-1px;margin-left:6px;background:linear-gradient(#000 0 33.3%,#DD0000 33.3% 66.6%,#FFCE00 66.6%)}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.tabs button{font:inherit;font-size:14px;padding:6px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--tx);cursor:pointer}
.tabs button.on{background:var(--ac);border-color:var(--ac);color:#fff}
.list{display:grid;gap:10px}
.card{display:flex;gap:12px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;color:inherit;text-decoration:none;overflow:hidden}
.card .txt{flex:1;min-width:0;color:inherit;text-decoration:none;display:block}
.media{position:relative;flex:0 0 ${embed ? "112px" : "168px"};aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:var(--line)}
.media img,.media video{width:100%;height:100%;object-fit:cover;display:block}
.media .play{position:absolute;inset:0;margin:auto;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;padding-left:3px}
.media .cr{position:absolute;bottom:0;left:0;right:0;font-size:9.5px;line-height:1.4;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.7));padding:10px 6px 3px;direction:ltr;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.card.lead{flex-direction:column;padding:0}
.card.lead .media{flex:none;width:100%;border-radius:0}
.card.lead .media .cr{font-size:11px}
.card.lead .txt{padding:10px 14px 14px;width:100%}
.card.lead h3{font-size:20px}
.b.vid{border-color:var(--ac);color:var(--ac)}
@media (max-width:520px){.media{flex-basis:${embed ? "96px" : "112px"}}.card:not(.lead) p{display:none}}
.card:hover{border-color:var(--ac)}
.card h3{font-size:16px;margin:4px 0 2px;font-weight:700}
.card p{font-size:14px;color:var(--mu);margin:2px 0 0}
.meta{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:12px;color:var(--mu)}
.reg{color:var(--ac);font-weight:700}
.b{border:1px solid var(--line);border-radius:6px;padding:0 6px}
.b.own{border-color:var(--ac);color:var(--ac)}
.b.de{border-color:var(--de);color:var(--de)}
.ago{margin-inline-start:auto}
.empty{color:var(--mu);padding:24px;text-align:center;border:1px dashed var(--line);border-radius:14px}
.more{display:block;text-align:center;margin-top:10px;color:var(--ac);font-weight:700;text-decoration:none}
.note{color:var(--mu);font-size:12px;margin-top:18px;border-top:1px solid var(--line);padding-top:10px}
</style></head><body><div class="wrap">
${embed ? "" : `<header class="top"><a class="home" href="/">→ پالس ایران ۲۴</a></header>
<h1><span class="flag" aria-hidden="true"></span>اخبار آلمان، هسن و هانائو</h1>
<p class="lead">تیترهای روز به فارسی برای ایرانیان آلمان. روی هر خبر بزنید تا متن کامل در منبع اصلی باز شود.</p>`}
${tabs}
<div class="list" id="list">${cards}</div>
${embed ? '<a class="more" href="/almaan" target="_top">همهٔ اخبار آلمان و هسن ←</a>' :
`<p class="note">تیترهایی که «ترجمهٔ خودکار» دارند با هوش مصنوعی از منبع آلمانی ترجمه شده‌اند و ممکن است خطا داشته باشند؛ متن معتبر همان منبع اصلی است. منابع: Tagesschau (ARD)، hessenschau (hr)، Op-Online (هانائو). «گزارش پالس» نوشتهٔ تحریریهٔ پالس ایران ۲۴ است.</p>`}
</div>
<script>
(function(){
  var tabs=document.querySelectorAll('.tabs button');
  tabs.forEach(function(b){b.addEventListener('click',function(){
    tabs.forEach(function(x){x.classList.remove('on');x.removeAttribute('aria-selected')});
    b.classList.add('on');b.setAttribute('aria-selected','true');
    var f=b.getAttribute('data-f');
    document.querySelectorAll('#list .card').forEach(function(c){c.style.display=(f==='all'||c.getAttribute('data-r')===f)?'':'none'});
  })});
  function h(){try{parent.postMessage({type:'almaan-height',height:document.documentElement.scrollHeight},'*')}catch(e){}}
  if(${embed ? "true" : "false"}){window.addEventListener('load',h);setTimeout(h,300);}
})();
</script>
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=120" } });
}
