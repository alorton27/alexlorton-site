"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import "./toolbar.css";

export default function ToolBar({ names }: { names: Record<string, string> }) {
  const path = (usePathname() || "/").replace(/\/+$/, "");
  const name = names[path];
  return (
    <nav className="tool-bar" aria-label="Project">
      <Link href="/?open=lab" className="tool-back">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to the study
      </Link>
      {name && (
        <span className="tool-name">
          <span className="k">Projects</span>
          <span aria-hidden="true">/</span>
          <span className="n">{name}</span>
        </span>
      )}
      <Link href="/" className="tool-home" aria-label="Alex Lorton, home">
        Alex Lorton
      </Link>
    </nav>
  );
}
