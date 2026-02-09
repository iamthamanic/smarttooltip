"use client";

import React, { useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { tooltipManager } from "./tooltipManager";
import { useSmartTooltipConfig } from "./SmartTooltipContext";
import type { TooltipRecord } from "./types";

const InfoIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

export interface SmartTooltipProps {
  tKey: string;
  className?: string;
  children?: React.ReactNode;
}

export function SmartTooltip({ tKey, className, children }: SmartTooltipProps) {
  const config = useSmartTooltipConfig();
  const [tip, setTip] = useState<TooltipRecord | null>(null);
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draftHtml, setDraftHtml] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const locale = config?.locale ?? "de";

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setPortalContainer(document.body);
    }
    const unregister = tooltipManager.register(tKey, () => {
      setOpen(false);
      setEditing(false);
    });
    return () => {
      unregister();
    };
  }, [tKey]);

  const loadTooltip = useCallback(async () => {
    if (loaded || !config?.enabled || !config?.adapter) return;
    try {
      const found = await config.adapter.getTooltip(tKey, locale);
      setTip(found ?? null);
      setDraftHtml(found?.long_text || found?.short_text || "");
      setLoaded(true);
    } catch {
      setTip(null);
      setDraftHtml("");
      setLoaded(true);
    }
  }, [loaded, tKey, config?.enabled, config?.adapter, locale]);

  const handleMouseEnter = useCallback(() => {
    setTimeout(() => {
      if (!editing && !open) {
        tooltipManager.open(tKey);
        setOpen(true);
        loadTooltip();
      }
    }, 50);
  }, [editing, open, loadTooltip, tKey]);

  const handleMouseLeave = useCallback(() => {
    setTimeout(() => {
      if (!editing) {
        tooltipManager.close(tKey);
        setOpen(false);
      }
    }, 100);
  }, [editing, tKey]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (saving) return;
      setError("");
      if (!editing) {
        tooltipManager.open(tKey);
        setOpen(true);
        setEditing(true);
        loadTooltip();
      }
    },
    [editing, saving, loadTooltip, tKey]
  );

  const save = async () => {
    const upsert = config?.adapter?.upsertTooltip;
    if (!upsert) {
      setError("Editing not configured");
      return;
    }
    try {
      setSaving(true);
      setError("");
      const html = draftHtml || "";
      const div = document.createElement("div");
      div.innerHTML = html;
      const short_text = (div.textContent || div.innerText || "").trim();
      const [target_type, target_key] = tKey.split(":");
      await upsert({
        target_type: target_type || "tab",
        target_key: target_key || tKey,
        locale,
        short_text,
        long_text: html || undefined,
      });
      const fresh = await config.adapter.getTooltip(tKey, locale);
      setTip(fresh ?? null);
      setDraftHtml(fresh?.long_text || fresh?.short_text || "");
      setEditing(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Speichern fehlgeschlagen");
    } finally {
      setSaving(false);
    }
  };

  if (!config?.enabled) {
    return children ? <>{children}</> : null;
  }

  const getPopoverPosition = () => {
    if (!triggerRef.current) return { top: 0, left: 0 };
    const rect = triggerRef.current.getBoundingClientRect();
    return {
      top: rect.bottom + 6,
      left: rect.left + rect.width / 2 - 160,
    };
  };

  const iconClass =
    editing
      ? "border-[#275073] text-[#275073] bg-[#eaf1f6]"
      : "border-gray-300 text-gray-500 bg-white hover:border-[#275073] hover:text-[#275073] hover:bg-[#eaf1f6]";

  return (
    <>
      {children ? (
        <span
          className={className}
          ref={triggerRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        >
          {children}
        </span>
      ) : (
        <span
          ref={triggerRef}
          aria-label="Info"
          className={`ml-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border ${iconClass} ${className ?? ""}`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        >
          <InfoIcon />
        </span>
      )}

      {(open || editing) &&
        portalContainer &&
        createPortal(
          <div
            className="fixed z-[9999] w-[320px] rounded-md border border-gray-200 bg-white p-3 text-xs shadow-xl"
            style={getPopoverPosition()}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={handleMouseLeave}
          >
            {!editing ? (
              <>
                <div
                  className="font-medium text-gray-900"
                  dangerouslySetInnerHTML={{
                    __html:
                      draftHtml ||
                      tip?.long_text ||
                      tip?.short_text ||
                      "Kein Tooltip vorhanden",
                  }}
                />
                {tip?.updated_at && (
                  <div className="mt-1 text-[10px] text-gray-500">
                    Stand: {new Date(tip.updated_at).toLocaleString()}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="mb-2 flex items-center gap-1 text-[11px] text-gray-500">
                  <span>Key: {tKey}</span>
                </div>
                <textarea
                  value={draftHtml}
                  onChange={(e) => setDraftHtml(e.target.value)}
                  className="w-full h-20 px-2 py-1 text-xs border border-gray-300 rounded resize-none focus:border-blue-500 focus:outline-none"
                  placeholder="Tooltip-Text eingeben..."
                />
                {error && (
                  <div className="mt-1 text-[11px] text-rose-600">{error}</div>
                )}
                <div className="mt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="px-2 py-1 text-xs rounded border border-gray-300 bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                    onClick={() => {
                      setEditing(false);
                      setOpen(false);
                    }}
                    disabled={saving}
                  >
                    Abbrechen
                  </button>
                  <button
                    type="button"
                    className="px-2 py-1 text-xs rounded border border-[#275073] bg-[#275073] text-white hover:opacity-90 disabled:opacity-50"
                    onClick={save}
                    disabled={saving}
                  >
                    {saving ? "Speichern…" : "Speichern"}
                  </button>
                </div>
              </>
            )}
          </div>,
          portalContainer
        )}
    </>
  );
}
