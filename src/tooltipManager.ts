/**
 * Global tooltip manager to prevent conflicts between multiple tooltips.
 * Only one tooltip is "active" at a time; opening another closes the previous.
 */
class TooltipManager {
  private currentTooltip: string | null = null;
  private listeners = new Set<(id: string | null) => void>();

  register(id: string, onClose: () => void) {
    const listener = (currentId: string | null) => {
      if (currentId && currentId !== id) {
        onClose();
      }
    };
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  open(id: string) {
    if (this.currentTooltip === id) return;
    this.currentTooltip = id;
    this.listeners.forEach((listener) => listener(id));
  }

  close(id: string) {
    if (this.currentTooltip === id) {
      this.currentTooltip = null;
      this.listeners.forEach((listener) => listener(null));
    }
  }

  isOpen(id: string) {
    return this.currentTooltip === id;
  }
}

export const tooltipManager = new TooltipManager();
