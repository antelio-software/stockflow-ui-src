# acme-design-system

React component library used by StockFlow UI (vendored build).

- Radix UI based, accessible headless components
- Tailwind CSS utility-first styling, customizable via CSS variables
- Typed with TypeScript; custom SVG icon components

## Usage

```tsx
// app.tsx or index.tsx
import '@acme/design-system/dist/acme-design-system.css';
import { Button, Input } from '@acme/design-system';

<Input placeholder="Enter name" />
<Button>Submit</Button>
```
