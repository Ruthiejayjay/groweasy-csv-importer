import { ImportStep } from "@/lib/types";
interface StepIndicatorProps {
  currentStep: ImportStep;
}

const STEPS: { id: ImportStep; code: string; label: string }[] = [
  { id: "upload", code: "01", label: "Upload CSV" },
  { id: "preview", code: "02", label: "Configure & Preview" },
  { id: "processing", code: "03", label: "Clean & Map" },
  { id: "results", code: "04", label: "Review & Export" },
];

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <ol
      aria-label="Import progress"
      className="grid grid-cols-2 md:grid-cols-4 overflow-hidden rounded-[6px] border border-hairline bg-surface divide-y md:divide-y-0 md:divide-x divide-hairline"
    >
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <li
            key={step.id}
            className={`flex items-center gap-2 px-4 py-3 font-mono text-xs transition-colors ${
              isCurrent
                ? "bg-active font-semibold text-ink"
                : isDone
                  ? "text-pine font-medium"
                  : "text-ink-muted font-medium"
            }`}
          >
            {isDone && (
              <svg
                width="14"
                height="14"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M4.5 10.5L8.2 14L15.5 6.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </svg>
            )}
            <span className="truncate">
              {step.code} {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
