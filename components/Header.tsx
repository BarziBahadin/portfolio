import Link from "next/link";
import { profile } from "@/lib/data";

export default function Header() {
  return (
    <header className="wrap head">
      <Link className="name" href="/">{profile.shortName}</Link>
      <nav aria-label="Main">
        <Link href="/">Desktop</Link>
        <Link href="/gallery">Gallery</Link>
        <Link href="/kilim">Kilim</Link>
      </nav>
    </header>
  );
}
