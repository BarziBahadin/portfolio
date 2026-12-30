import Link from "next/link";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap section contact">
        <h1>This page does not exist</h1>
        <Link className="link" href="/">Go to the home page</Link>
      </main>
    </>
  );
}
