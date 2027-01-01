import Link from "next/link";
import BrandMark from "@/components/BrandMark";

export default function TermsPage() {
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
            <h1 className="text-xl font-semibold text-ink">Terms of Service</h1>
            <p className="font-mono text-xs text-ink-muted">
              Last updated: January 2027
            </p>
          </div>

          <div className="space-y-4 text-[13px] leading-relaxed text-ink-secondary">
            <p>
              By using RowCraft, you agree to upload only CSV files you have the
              right to process and store.
            </p>
            <p>
              <strong className="font-semibold text-ink">Your Data:</strong> You
              retain full ownership of every CSV file you upload and every cleaned
              dataset you export from RowCraft.
            </p>
            <p>
              <strong className="font-semibold text-ink">Verification:</strong>{" "}
              Automated schema detection and normalization are provided to speed
              up data cleanup. Always review exported files before importing them
              into production systems.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}