import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import research from "@/data/research.json";

export const metadata: Metadata = {
  title: "Academic papers",
  description: "Academic papers across business, medicine, engineering and science that Barzi Bahaalddin worked on as a writer and editor.",
};

const papers = [...research.papers].sort((a, b) => b.date.localeCompare(a.date));
const month = (date: string) =>
  new Date(date + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default function ResearchPage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap section">
        <h1>Academic papers</h1>
        <p className="soft" style={{ marginBlock: "16px 48px" }}>
          {papers.length} papers I worked on as a freelance writer and editor, newest first.
        </p>
        {papers.map((paper) => (
          <article key={paper.id} className="paper">
            <time className="small soft" dateTime={paper.date}>{month(paper.date)}</time>
            <div>
              <h2><a className="link" href={encodeURI(paper.file)}>{paper.title}</a></h2>
              <details>
                <summary>Abstract</summary>
                <p className="small">{paper.abstract}</p>
              </details>
            </div>
          </article>
        ))}
      </main>
      <Footer />
    </>
  );
}
