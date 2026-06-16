"use client";

import { useState, KeyboardEvent } from "react";
import { useBrowserStore } from "@/stores/browser";
import { normalizeNavigationTarget } from "@/lib/url-parser";

interface ToolbarProps {
  onSettingsClick: () => void;
  onCancel?: () => void;
}

export default function Toolbar({ onSettingsClick, onCancel }: ToolbarProps) {
  const { currentUrl, isLoading, goBack, goForward, canGoBack, canGoForward, navigate } =
    useBrowserStore();
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = isFocused ? inputValue : currentUrl;

  const handleFocus = () => {
    setInputValue(currentUrl);
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      navigate(normalizeNavigationTarget(inputValue), null);
      setIsFocused(false);
      (e.target as HTMLInputElement).blur();
    }
  };

  const handleRefresh = () => {
    if (currentUrl) {
      navigate(currentUrl, null);
    }
  };

  return (
    <div className="flex items-center gap-2 bg-[var(--bg-primary)] px-3 py-2 border-b border-[var(--border)]">
      <button
        onClick={() => goBack()}
        disabled={!canGoBack()}
        className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        ←
      </button>
      <button
        onClick={() => goForward()}
        disabled={!canGoForward()}
        className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        →
      </button>
      <button
        onClick={isLoading ? onCancel : handleRefresh}
        disabled={!currentUrl}
        className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "×" : "↻"}
      </button>

      <div className="flex-1 flex items-center bg-[var(--bg-secondary)] rounded-full px-4 py-1.5 border border-transparent focus-within:border-[var(--accent)] transition-colors">
        {isLoading && (
          <div className="w-3 h-3 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mr-2" />
        )}
        <input
          type="text"
          value={displayValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder="Enter a URL or search..."
          className="flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
      </div>

      <button
        onClick={onSettingsClick}
        className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
      >
        ⚙
      </button>
    </div>
  );
}
