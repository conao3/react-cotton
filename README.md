<p align="center"><img src="docs/assets/banner.png" alt="Cotton: A drag-and-drop widget builder for making forms and layouts" width="880"></p>
<p align="center"><strong>A drag-and-drop widget builder for making forms and layouts</strong></p>
<p align="center"><a href="https://github.com/conao3/react-cotton/stargazers"><img src="https://img.shields.io/github/stars/conao3/react-cotton?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#overview">Overview</a> | <a href="#getting-started">Getting Started</a> | <a href="#project-structure">Project Structure</a> | <a href="#license">License</a></p>
<h1>Cotton</h1>

A drag-and-drop widget builder built with Next.js, React Spectrum, and React Aria.

## Overview

Cotton provides a visual interface for building forms and layouts through an intuitive drag-and-drop system. The sidebar contains a collection of widgets that can be dragged onto the main content area to compose interfaces.

<img src="images/main.png" width="840" alt="Cotton with the widget list on the left, Save and Discard buttons at the top, and an empty drop area">

The screenshots show the dark theme with the built-in sample widgets.

### Available Widgets

Drag a widget from the sidebar onto the drop area. The drop area shows the ID of the dropped widget, here `textbox`.

<img src="images/drop.png" width="840" alt="Cotton after dropping the Textbox widget: the drop area shows textbox">

- Label
- Textbox
- Checkbox
- Dropdown
- Attachment
- Datetime
- Spacer
- Divider

## Tech Stack

- [Next.js](https://nextjs.org/) - React framework
- [React Spectrum](https://react-spectrum.adobe.com/) - Adobe's design system
- [React Aria](https://react-spectrum.adobe.com/react-aria/) - Accessible UI primitives
- [TypeScript](https://www.typescriptlang.org/) - Type safety

## Getting Started

### Prerequisites

- Node.js 20.9 or later
- pnpm 7.33.7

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
    └── CottonContent.tsx
```

## License

MIT
