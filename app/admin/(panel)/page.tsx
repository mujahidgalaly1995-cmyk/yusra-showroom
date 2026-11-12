import Link from "next/link";
import {
  ArrowLeft,
  ImageIcon,
  LayoutGrid,
  MessageSquare,
  Plus,
  Settings,
  Star,
} from "@/components/site/Icons";
import { readStore } from "@/lib/store";
import { getAllMessages } from "@/lib/messages";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "پێشکەوتن" };

export default async function AdminDashboard() {
  const store = await readStore();
  const messages = await getAllMessages(store.messages);
  const published = store.designs.filter((design) => design.status === "published");
  const unread = messages.filter((message) => !message.read);
  const recent = [...store.designs]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  const categoryName = (id: string) =>
    store.categories.find((category) => category.id === id)?.name || "بێ پۆل";

  const cards = [
    { label: "دیزاینەکان", value: store.designs.length, sub: `${published.length} بڵاوکراوە`, icon: ImageIcon },
    { label: "پۆلەکان", value: store.categories.length, sub: "ڕێکخستنی لیست", icon: LayoutGrid },
    { label: "نامەکان", value: messages.length, sub: `${unread.length} نەخوێندراوە`, icon: MessageSquare },
    {
      label: "دیزاینی تایبەت",
      value: store.designs.filter((design) => design.featured).length,
      sub: "لە سەرەتای ماڵپەڕ",
      icon: Star,
    },
  ];

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>بەخێربێیت</h1>
          <p>کورتەیەک لە دۆخی ماڵپەڕ و دیزاینەکان.</p>
        </div>
        <div className="admin-head__actions">
          <Link href="/admin/designs/new" className="btn btn--green">
            <Plus size={17} />
            دیزاینی نوێ
          </Link>
        </div>
      </div>

      <div className="admin-cards">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="stat-card" key={card.label}>
              <div className="stat-card__top">
                <span>{card.label}</span>
                <span className="stat-card__icon">
                  <Icon size={17} />
                </span>
              </div>
              <span className="stat-card__value">{card.value}</span>
              <span className="stat-card__sub">{card.sub}</span>
            </div>
          );
        })}
      </div>

      <div className="admin-grid">
        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>دیزاینەکانی نوێ</h2>
            <Link href="/admin/designs">هەموو</Link>
          </div>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>دیزاین</th>
                  <th>پۆل</th>
                  <th>دۆخ</th>
                  <th>نوێکراوە</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recent.map((design) => (
                  <tr key={design.id}>
                    <td>
                      <div className="table-design">
                        <div className="table-thumb">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={design.cover} alt="" />
                        </div>
                        <div>
                          <strong>{design.title}</strong>
                          <span>{design.images.length} وێنە</span>
                        </div>
                      </div>
                    </td>
                    <td>{categoryName(design.categoryId)}</td>
                    <td>
                      {design.status === "published" ? (
                        <span className="badge badge--green">بڵاوکراوە</span>
                      ) : (
                        <span className="badge badge--gray">نەبڵاوکراوە</span>
                      )}
                    </td>
                    <td style={{ fontSize: 11.5, color: "var(--muted-2)" }}>
                      {formatDate(design.updatedAt)}
                    </td>
                    <td style={{ textAlign: "left" }}>
                      <Link
                        href={`/admin/designs/${design.id}/edit`}
                        className="icon-btn"
                        aria-label={`دەستکاری ${design.title}`}
                      >
                        <ArrowLeft size={16} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {recent.length === 0 && (
            <p style={{ color: "var(--muted)", fontSize: 13, padding: "16px 0" }}>
              هێشتا هیچ دیزاینێک نییە.
            </p>
          )}
        </section>

        <aside style={{ display: "grid", gap: 16 }}>
          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2>نامەکانی نوێ</h2>
              <Link href="/admin/messages">هەموو</Link>
            </div>
            <div className="admin-list">
              {messages.slice(0, 4).map((message) => (
                <div className="admin-list__item" key={message.id}>
                  <div className="admin-list__body">
                    <strong>
                      {message.name}{" "}
                      {!message.read && <span className="badge badge--green">نوێ</span>}
                    </strong>
                    <p>{message.text}</p>
                    <div className="admin-list__meta">
                      <span dir="ltr">{message.phone}</span>
                      <span>{formatDate(message.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                <p style={{ color: "var(--muted)", fontSize: 13 }}>
                  هێشتا هیچ نامەیەک نییە.
                </p>
              )}
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2>کردارە خێراکان</h2>
            </div>
            <div className="quick-actions">
              <Link href="/admin/designs/new" className="quick-action">
                <Plus size={18} />
                زیادکردنی دیزاین
              </Link>
              <Link href="/admin/settings" className="quick-action">
                <Settings size={18} />
                ڕێکخستنی ماڵپەڕ
              </Link>
              <Link href="/admin/categories" className="quick-action">
                <LayoutGrid size={18} />
                بەڕێوەبردنی پۆل
              </Link>
              <Link href="/admin/messages" className="quick-action">
                <MessageSquare size={18} />
                بینینی نامەکان
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
