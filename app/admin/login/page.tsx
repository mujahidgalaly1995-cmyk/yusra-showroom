import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { ArrowUpLeft } from "@/components/site/Icons";
import { isAuthed } from "@/lib/auth";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "چوونەژوورەوە" };

export default async function LoginPage() {
  if (await isAuthed()) redirect("/admin");
  const store = await readStore();
  const { settings } = store;
  const hero = settings.heroImages[0] || "/uploads/kitchen-02.jpg";

  return (
    <div className="login-wrap">
      <aside className="login-aside">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hero} alt="" />
        <Link href="/" className="brand" aria-label={`${settings.brandName} — ماڵپەڕ`}>
          <span className="brand-mark latin">MG</span>
          <span className="brand-text">
            <span className="brand-name">{settings.brandName}</span>
            <span className="brand-sub">{settings.brandLatin}</span>
          </span>
        </Link>
        <div className="login-quote">
          <h2>هەموو دیزاینەکانت لە یەک شوێن بەڕێوە ببە.</h2>
          <p>
            وێنە زیاد بکە، زانیاری نوێ بکەرەوە و دیزاینەکان بڵاو بکەرەوە — بە
            ئاسانی و بێ کۆدنووسین.
          </p>
        </div>
        <div className="login-aside__foot">
          <span>{settings.brandLatin}</span>
          <span>پانێلی تایبەت</span>
        </div>
      </aside>

      <main className="login-main">
        <div className="login-card">
          <span
            className="brand-mark latin"
            style={{ marginBottom: 18, display: "inline-grid" }}
          >
            MG
          </span>
          <h1>چوونەژوورەوەی بەڕێوەبەر</h1>
          <p>وشەی نهێنی بنووسە بۆ دەستڕاگەیشتن بە پانێل.</p>
          <LoginForm brandName={settings.brandName} />
          <div className="login-foot">
            <Link href="/">
              <ArrowUpLeft size={14} style={{ verticalAlign: "-2px" }} /> ماڵپەڕی
              سەرەکی
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
