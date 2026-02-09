import React, { createContext, useContext, useMemo } from "react";
import type { SmartTooltipAdapter } from "./types";

export interface SmartTooltipConfig {
  adapter: SmartTooltipAdapter;
  enabled: boolean;
  locale?: string;
}

const SmartTooltipContext = createContext<SmartTooltipConfig | null>(null);

export interface SmartTooltipProviderProps {
  adapter: SmartTooltipAdapter;
  enabled?: boolean;
  locale?: string;
  children: React.ReactNode;
}

export function SmartTooltipProvider({
  adapter,
  enabled = true,
  locale = "de",
  children,
}: SmartTooltipProviderProps) {
  const value = useMemo(
    () => ({ adapter, enabled, locale }),
    [adapter, enabled, locale]
  );
  return (
    <SmartTooltipContext.Provider value={value}>
      {children}
    </SmartTooltipContext.Provider>
  );
}

export function useSmartTooltipConfig(): SmartTooltipConfig | null {
  return useContext(SmartTooltipContext);
}
