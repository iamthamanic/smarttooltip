/**
 * smarttooltip – configurable, editable tooltips for React.
 * Use SmartTooltip with a registry backend, or InlineTooltip for static content.
 */

export { SmartTooltip } from "./SmartTooltip";
export { InlineTooltip } from "./InlineTooltip";
export { SmartTooltipProvider, useSmartTooltipConfig } from "./SmartTooltipContext";
export { tooltipManager } from "./tooltipManager";
export { createFetchAdapter } from "./registryAdapter";
export type {
  TooltipRecord,
  UpsertTooltipBody,
  SmartTooltipAdapter,
} from "./types";
export type { SmartTooltipConfig } from "./SmartTooltipContext";
export type { FetchAdapterOptions } from "./registryAdapter";
