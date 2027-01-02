"use client";

import { useState, useEffect } from "react";

interface ProgressBarProps {
  rowCount: number;
}

export default function ProgressBar({ rowCount }: ProgressBarProps) {
  const [width, setWidth] = useState(8);

  useEffect(() => {
    const interval = setInterval(() => {
      setWidth((w) => (w < 90 ? w + (90 - w) * 0.08 : w));
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-center py-16">
      <h3 className="text-[15px] font-semibold text-ink">
        Analyzing and cleaning your CSV...
      </h3>
      <p className="text-[13px] text-ink-secondary mt-1.5">
        Designing a schema plan and normalizing{" "}
        <span className="font-mono font-medium text-ink">
          {rowCount.toLocaleString()}
        </span>{" "}
        rows.
      </p>
      <div className="w-full max-w-md mx-auto h-1.5 rounded-[2px] bg-subtle mt-5 overflow-hidden">
        <div
          className="h-full bg-pine transition-all duration-300 ease-out"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}
