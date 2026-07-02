"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Search, X, Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
  sublabel?: string;
};

type SearchableSelectProps = {
  /** Dialog title shown at top */
  title: string;
  /** Label shown above the trigger */
  label: string;
  /** Options to choose from */
  options: SelectOption[];
  /** Currently selected value(s) */
  value: string | string[];
  /** Callback when value changes */
  onChange: (value: string | string[]) => void;
  /** Whether multiple items can be selected */
  multiple?: boolean;
  /** Placeholder text when nothing is selected */
  placeholder?: string;
  /** Error message to display */
  error?: string;
  /** Width class (Tailwind) */
  className?: string;
};

const SearchableSelect = ({
  title,
  label,
  options,
  value,
  onChange,
  multiple = false,
  placeholder = "Select...",
  error,
  className = "w-full md:w-1/4",
}: SearchableSelectProps) => {
  const [open, setOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Normalize value to array for internal processing
  const selectedValues = useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value],
  );

  // Filtered options based on search query
  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q)),
    );
  }, [options, query]);

  // Get selected option labels for display
  const selectedLabels = useMemo(
    () =>
      options
        .filter((opt) => selectedValues.includes(opt.value))
        .map((opt) => opt.label),
    [options, selectedValues],
  );

  const handleOpen = () => {
    setOpen(true);
    setQuery("");
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setOpen(false);
      setIsClosing(false);
    }, 200);
  };

  const handleSelect = (optValue: string) => {
    if (multiple) {
      const current = [...selectedValues];
      const idx = current.indexOf(optValue);
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(optValue);
      }
      onChange(current);
    } else {
      onChange(optValue);
      handleClose();
    }
  };

  const removeSelected = (optValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (multiple) {
      onChange(selectedValues.filter((v) => v !== optValue));
    } else {
      onChange("");
    }
  };

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  // Close on backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
      handleClose();
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label className="text-xs text-gray-500">{label}</label>

      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleOpen}
        className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full text-left flex items-center justify-between gap-2 hover:ring-gray-400 transition-all min-h-[38px]"
      >
        <div className="flex-1 min-w-0">
          {selectedLabels.length === 0 ? (
            <span className="text-gray-400">{placeholder}</span>
          ) : multiple ? (
            <div className="flex flex-wrap gap-1">
              {selectedLabels.map((lbl, i) => (
                <span
                  key={selectedValues[i]}
                  className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full border border-blue-200"
                >
                  {lbl}
                  <button
                    type="button"
                    onClick={(e) => removeSelected(selectedValues[i], e)}
                    className="hover:text-blue-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <span className="text-gray-800 truncate block">
              {selectedLabels[0]}
            </span>
          )}
        </div>
        <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
      </button>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* Dialog Overlay — portaled to document.body so it's not trapped inside FormModal */}
      {open &&
        createPortal(
          <div
            className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${
              isClosing ? "modal-backdrop-exit" : "modal-backdrop-enter"
            }`}
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              backdropFilter: "blur(2px)",
            }}
            onClick={handleBackdropClick}
          >
            <div
              ref={panelRef}
              className={`bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden max-h-[70vh] ${
                isClosing ? "modal-panel-exit" : "modal-panel-enter"
              }`}
            >
              {/* Dialog Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/80 shrink-0">
                <h3 className="text-sm font-bold text-gray-800">{title}</h3>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full p-1 hover:bg-gray-200 transition-colors text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Input */}
              <div className="px-4 py-3 border-b border-gray-100 shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search ${title.toLowerCase()}...`}
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Options List */}
              <div className="flex-1 overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-sm text-gray-400">
                    No results found
                  </div>
                ) : (
                  <div className="py-1">
                    {filtered.map((opt) => {
                      const isSelected = selectedValues.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelect(opt.value)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors ${
                            isSelected
                              ? "bg-blue-50 text-blue-800"
                              : "hover:bg-gray-50 text-gray-700"
                          }`}
                        >
                          {/* Checkbox/Radio indicator */}
                          <div
                            className={`w-5 h-5 rounded-${multiple ? "md" : "full"} border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? "bg-blue-600 border-blue-600"
                                : "border-gray-300"
                            }`}
                          >
                            {isSelected && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>

                          {/* Label & sublabel */}
                          <div className="min-w-0 flex-1">
                            <p className="font-medium truncate">{opt.label}</p>
                            {opt.sublabel && (
                              <p className="text-[10px] text-gray-400 truncate">
                                {opt.sublabel}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer with count (multi-select) */}
              {multiple && (
                <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between shrink-0">
                  <p className="text-xs text-gray-500">
                    {selectedValues.length} selected
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default SearchableSelect;
