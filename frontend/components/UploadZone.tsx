"use client";

import { useRef, useState } from "react";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  onError?: (message: string) => void;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export default function UploadZone({
  onFileSelected,
  onError,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!file.name.toLowerCase().endsWith(".csv")) {
      onError?.("Only .csv files are supported. Please choose a CSV file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onError?.("This file exceeds the 10 MB limit. Please upload a smaller CSV.");
      return;
    }

    onFileSelected(file);
  }

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-[4px] border border-dashed px-8 py-14 text-center cursor-pointer transition-colors ${
          isDragging
            ? "border-pine bg-pine-tint/40"
            : "border-border-strong bg-canvas hover:bg-subtle/60"
        }`}
      >
        <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-[4px] border border-hairline bg-surface text-ink">
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M10 13V4M10 4L6.5 7.5M10 4L13.5 7.5M4 15.5H16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </div>

        <h2 className="text-[17px] font-semibold text-ink">
          Drop a CSV file here to inspect and clean it
        </h2>
        <p className="mt-1.5 max-w-xl text-[13px] text-ink-secondary">
          Any header layout works: CRM exports, order sheets, inventory logs, or
          raw spreadsheets up to 10 MB.
        </p>

        <span className="mt-5 inline-flex items-center rounded-[4px] bg-ink px-4 py-2 text-[13px] font-medium text-ink-inverse">
          Select CSV file
        </span>

        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-muted">
        <span>Parsed locally before upload. Nothing is sent until you confirm.</span>
        <span className="font-mono text-[11px]">
          CSV files up to 10 MB &middot; Auto-saved to your account
        </span>
      </div>
    </div>
  );
}