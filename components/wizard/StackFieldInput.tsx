"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface StackFieldInputProps {
  label: string;
  options: string[];
  value: string[];
  onChange: (tags: string[]) => void;
}

export function StackFieldInput({
  label,
  options,
  value,
  onChange,
}: StackFieldInputProps) {
  const [inputValue, setInputValue] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const filtered = options.filter(
    (o) =>
      o.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.includes(o)
  );

  function addTag(tag: string) {
    const trimmed = tag.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInputValue("");
    setOpen(false);
    inputRef.current?.focus();
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue);
    }
    if (e.key === "Backspace" && !inputValue && value.length > 0) {
      onChange(value.slice(0, -1));
    }
    if (e.key === "Escape") {
      setOpen(false);
    }
  }

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-1.5" ref={containerRef}>
      <label className="text-sm font-body font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        <div
          className={cn(
            "flex flex-wrap gap-1.5 min-h-10 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-soft",
            "focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-transparent transition-all",
            "cursor-text"
          )}
          onClick={() => inputRef.current?.focus()}
        >
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs font-body rounded-lg px-2.5 py-1"
            >
              {tag}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeTag(tag);
                }}
                className="text-gray-500 hover:text-gray-800 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={value.length === 0 ? "Type or choose..." : ""}
            className="flex-1 min-w-[120px] bg-transparent text-sm font-body outline-none placeholder:text-gray-400"
          />
        </div>

        {open && filtered.length > 0 && (
          <div className="absolute z-10 mt-1 w-full rounded-xl bg-white border border-gray-100 shadow-card py-1.5 max-h-48 overflow-auto">
            {filtered.map((option) => (
              <button
                key={option}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(option);
                }}
                className="w-full text-left px-3 py-2 text-sm font-body text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
