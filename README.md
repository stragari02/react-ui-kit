# React UI Kit

Component library built with React 19 and TypeScript. It has no runtime dependencies besides React.

*Librería de componentes con React 19 y TypeScript, sin más dependencias que React. Los comentarios del código están en español.*

## What it includes

- **Components:** Button, Card, Badge, Field, Navbar, Footer, Section, Toast, Dialog, Skeleton, Calendar and layout primitives.
- **Calendar:** day, week and month views, overlapping events in columns, filters, search and a side panel.
- **8 themes, light and dark:** a theme only changes CSS variables, never the components.
- **Accessibility:** native `<dialog>` and Popover API, labels tied to hints and errors, focus return, and screen reader announcements.

## Design decisions

| Decision | Reason |
|---|---|
| CSS `@layer` instead of a CSS-in-JS library | Predictable priority without specificity fights, and no styling code at runtime |
| Variants as `data-*` attributes | Markup stays readable and CSS can target states directly |
| Typed `as` prop | A button can render as a link and keep that tag's attributes checked by TypeScript |
| Dates without time zone in Calendar | An event at 10:00 shows at 10:00 for everyone |

## Run it

```bash
npm install
npm run dev      # demo
npm test         # Vitest + Testing Library
npm run build    # type check and demo build
```

## Usage

```tsx
import { Button, Field, Input, themeAttributes } from './src';
import './src/tokens/index.css';
import './src/styles/index.css';

<html {...themeAttributes({ theme: 'graphite', mode: 'dark' })} />

<Field label="Email" error="Required">
  <Input type="email" />
</Field>
```

## Structure

```
src/components   React components
src/styles       one CSS file per component
src/tokens       variables and themes
demo             page that shows the components
tests            behavior tests
```
