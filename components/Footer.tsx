import Link from "next/link";
import { profile } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="wrap foot soft">
      <span>{profile.name}, {profile.location}</span>
      <Link className="link" href="/research">Academic papers</Link>
    </footer>
  );
}
