import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "月蚀动物园 · ZOOCLIPSE",
  description: "动物园规则怪谈分支解谜游戏 · 月相推进，墨迹会变，握紧地图虚线。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
