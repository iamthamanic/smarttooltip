"use client";

import React, { useState, useRef, useEffect } from "react";

export interface InlineTooltipProps {
  content: string;
  children: React.ReactNode;
}

export function InlineTooltip({ content, children }: InlineTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      let left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
      if (left < 8) left = 8;
      if (left + tooltipRect.width > window.innerWidth - 8) {
        left = window.innerWidth - tooltipRect.width - 8;
      }
      setPosition({ top: triggerRect.bottom + 8, left });
    }
  }, [isVisible]);

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="inline-flex items-center"
      >
        {children}
      </span>
      {isVisible && (
        <div
          ref={tooltipRef}
          className="fixed z-[9999] max-w-xs px-3 py-2 text-xs text-white bg-gray-900 rounded-md shadow-lg pointer-events-none"
          style={{ top: `${position.top}px`, left: `${position.left}px` }}
        >
          {content}
          <div
            className="absolute w-2 h-2 bg-gray-900 transform rotate-45"
            style={{
              top: "-4px",
              left: "50%",
              marginLeft: "-4px",
            }}
          />
        </div>
      )}
    </>
  );
}
