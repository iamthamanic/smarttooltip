/**
 * smarttooltip – shared types
 */

export interface TooltipRecord {
  target_type: string;
  target_key: string;
  locale: string;
  short_text?: string;
  long_text?: string;
  version?: number;
  updated_at?: string;
  updated_by?: string;
}

export interface UpsertTooltipBody {
  target_type: string;
  target_key: string;
  locale: string;
  short_text: string;
  long_text?: string;
}

/**
 * Adapter for fetching and optionally saving tooltips.
 * Host app provides this (e.g. via SmartTooltipProvider) to wire your API.
 */
export interface SmartTooltipAdapter {
  getTooltip(tKey: string, locale?: string): Promise<TooltipRecord | null>;
  upsertTooltip?(body: UpsertTooltipBody): Promise<TooltipRecord | void>;
}
