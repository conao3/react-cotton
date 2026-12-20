<p align="center"><img src="docs/assets/banner.png" alt="react-cotton: An early drag-and-drop prototype of a form builder in React" width="880"></p>
<p align="center"><strong>An early drag-and-drop prototype of a form builder in React</strong></p>
<p align="center"><a href="https://github.com/conao3/react-cotton/stargazers"><img src="https://img.shields.io/github/stars/conao3/react-cotton?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#overview">Overview</a> | <a href="#getting-started">Getting Started</a> | <a href="#project-structure">Project Structure</a> | <a href="#license">License</a></p>
<h1>react-cotton</h1>

A drag-and-drop widget builder built with Next.js, React Spectrum, and React Aria.

## Overview

Cotton provides a visual interface for building forms and layouts through an intuitive drag-and-drop system. The sidebar contains a collection of widgets that can be dragged onto the main content area to compose interfaces.

<img src="images/main.png" width="840" alt="Cotton with the widget list on the left, Save and Discard buttons at the top, and an empty drop area">

The screenshots show an earlier version of Cotton with the built-in sample widgets.

### Available Widgets

Drag a widget from the sidebar onto the canvas, or activate a widget in the palette to add it without dragging. Each addition appends a new instance, so you can use the same widget more than once.

<img src="images/drop.png" width="840" alt="Cotton after dropping the Textbox widget: the drop area shows textbox">

- Label
- Textbox
- Checkbox
- Dropdown
- Attachment
- Datetime
- Spacer
- Divider

Use **Up**, **Down**, and **Remove** to edit the ordered layout. The canvas holds up to 100 widgets. Widgets describe form structure only: they do not collect or submit responses.

**Save** stores the layout in this browser on the current site and restores it after a reload. **Discard** restores the last saved layout, or an empty canvas if you have not saved one. Layouts are not uploaded or shared between browsers. If browser storage is blocked, you can keep editing, but saving will report an error.

## Tech Stack

- [Next.js](https://nextjs.org/) - React framework
- [React Spectrum](https://react-spectrum.adobe.com/) - Adobe's design system
- [React Aria](https://react-spectrum.adobe.com/react-aria/) - Accessible UI primitives
- [TypeScript](https://www.typescriptlang.org/) - Type safety

## Getting Started

### Prerequisites

- Node.js 26 or later
- pnpm 12.26.0

### Installation

```bash
pnpm install
```

### Development

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

Create a production build:

```bash
pnpm build
```

### Production

Run the production server:

```bash
pnpm start
```

### Checks

Run `pnpm lint`, `pnpm typecheck`, and `pnpm test` after installing dependencies. The tests use Node’s built-in test runner and cover layout edits, drag payload handling, and browser storage using synthetic inputs. With Node.js 26, `node --test tests/*.test.mjs` also works without installing dependencies.

## Project Structure

```
src/
├── pages/          # Next.js pages
│   ├── _app.tsx    # App wrapper
│   ├── _document.tsx
│   └── index.tsx   # Main page
└── parts/          # UI components
    ├── CottonMain.tsx
    ├── CottonHeader.tsx
    ├── CottonSidebar.tsx
    ├── CottonContent.tsx
    └── layout.mts   # Layout, drag payload, and persistence helpers
```

## License

[Apache-2.0](LICENSE)
