# smarttooltip

Configurable, editable tooltips for React. Use **SmartTooltip** with a registry backend (hover = show, click = edit), or **InlineTooltip** for static content.

## Install

```bash
npm install smarttooltip
```

## Quick start

### InlineTooltip (static content)

No backend. Just wrap content and pass `content`:

```tsx
import { InlineTooltip } from "smarttooltip";

<InlineTooltip content="This is the tooltip text">
  <span>Hover me</span>
</InlineTooltip>
```

### SmartTooltip (registry-backed, editable)

1. Wrap your app with **SmartTooltipProvider** and pass an **adapter** (e.g. the built-in fetch adapter).
2. Use **SmartTooltip** with a `tKey` (e.g. `"tab:analytics.overview"`). Tooltips are loaded from your API; if the adapter implements `upsertTooltip`, click opens an inline editor.

```tsx
import {
  SmartTooltipProvider,
  SmartTooltip,
  createFetchAdapter,
} from "smarttooltip";

const adapter = createFetchAdapter({
  baseUrl: typeof window !== "undefined" ? window.location.origin : "",
  tooltipsPath: "/api/ui/tooltips",
  locale: "de",
});

function App() {
  return (
    <SmartTooltipProvider adapter={adapter} enabled locale="de">
      <div>
        Overview <SmartTooltip tKey="tab:analytics.overview" />
      </div>
    </SmartTooltipProvider>
  );
}
```

## API

- **SmartTooltip** – `tKey` (e.g. `type:key`), optional `className`, optional `children` (default: info icon).
- **InlineTooltip** – `content`, `children`.
- **SmartTooltipProvider** – `adapter`, `enabled?`, `locale?`.
- **createFetchAdapter(options)** – `baseUrl`, `tooltipsPath?`, `locale?`, `fetch?`.
- **tooltipManager** – singleton to coordinate open/close (used internally).
- **useSmartTooltipConfig()** – hook to read current adapter/enabled/locale.

## Backend contract

For **createFetchAdapter** your backend should support:

- **GET** `tooltips?targets[]=type:key&locale=de` → returns array of `{ target_type, target_key, locale, short_text?, long_text?, updated_at? }`.
- **POST** `tooltips` with JSON body `{ target_type, target_key, locale, short_text, long_text? }` for upsert (optional, for edit mode).

## License

MIT
