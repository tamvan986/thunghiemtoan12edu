import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Toán 12 Edu - Kho Học Liệu & Thi Trực Tuyến',
  description: 'Hệ thống ôn tập, kho học liệu và thi trực tuyến Toán 12 chuẩn cấu trúc Bộ GD&ĐT',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
