import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "پانێلی بەڕێوەبردن",
    template: "%s — MG شۆڕوم",
  },
  description: "پانێلی بەڕێوەبردنی MG شۆڕوم",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
