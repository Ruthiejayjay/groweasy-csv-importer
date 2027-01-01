import Link from "next/link";

export default function BrandMark() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 group focus:outline-none"
    >
      <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[4px] bg-ink text-ink-inverse transition-opacity group-hover:opacity-90">
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <rect x="1.5" y="2" width="13" height="2.5" fill="currentColor" />
          <rect x="1.5" y="6.75" width="8.5" height="2.5" fill="#6EE7B7" />
          <rect x="1.5" y="11.5" width="11" height="2.5" fill="currentColor" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
        RowCraft
      </span>
    </Link>
  );
}
