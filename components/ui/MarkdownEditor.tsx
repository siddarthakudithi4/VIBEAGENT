"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "./skeleton";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-[500px] w-full" />,
});

export interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  height?: number;
  preview?: "live" | "edit" | "preview";
}

export function MarkdownEditor({
  value,
  onChange,
  height = 500,
  preview = "live",
}: MarkdownEditorProps) {
  return (
    <div data-color-mode="light">
      <MDEditor
        value={value}
        onChange={(v) => onChange(v || "")}
        height={height}
        preview={preview}
      />
    </div>
  );
}
