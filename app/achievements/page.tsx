import Link from "next/link";
import { Archive } from "./Archive";

export default function AchievementsPage() {
  return (
    <main className="shell archive-page">
      <nav>
        <Link href="/">← 返回封面</Link>
        <Link href="/gallery">结局图鉴</Link>
        <Link href="/game?continue=1">回到夜班 →</Link>
      </nav>
      <Archive />
    </main>
  );
}
