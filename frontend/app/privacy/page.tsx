import Link from "next/link";
import BrandMark from "@/components/BrandMark";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-canvas text-ink px-6 py-12">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="flex items-center justify-between border-b border-hairline pb-5">
          <BrandMark />
          <Link
            href="/"
            className="rounded-[4px] border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
          >
            Back to workspace
          </Link>
        </div>

        <article className="rounded-[6px] border border-hairline bg-surface p-7 space-y-5">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-ink">Privacy Policy</h1>
            <p className="font-mono text-xs text-ink-muted">
              Last updated: January 2027
            </p>
          </div>

          <div className="space-y-4 text-[13px] leading-relaxed text-ink-secondary">
            <p>
              RowCraft collects only the information needed to authenticate your
              account and store the CSV files you choose to clean and import.
            </p>
            <p>
              <strong className="font-semibold text-ink">CSV Preview:</strong>{" "}
              Files selected for preview are parsed locally in your browser. Data
              is only uploaded when you explicitly start cleaning and importing.
            </p>
            <p>
              <strong className="font-semibold text-ink">AI Schema Planning:</strong>{" "}
              Only column headers, summary statistics, and a small sample of rows
              (up to 12 rows) are sent to the AI model to build the cleaning plan.
              The full file is transformed directly on the application server.
            </p>
            <p>
              <strong className="font-semibold text-ink">Account Data:</strong>{" "}
              Authentication is managed by Clerk. Imported records are tied to
              your user ID and can be deleted by you at any time.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}