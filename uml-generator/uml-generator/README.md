# UML class diagram forge

An interactive, browser-based UML class diagram builder. Draw classes on a canvas, edit their attributes and methods, connect them with UML relationships (inheritance, realization, composition, aggregation, association), and get matching Java source generated live.

## Features

- Add/delete classes on a draggable canvas
- Edit each class's name, abstract/interface flag, attributes (visibility, name, type) and methods (visibility, name, return type, parameters)
- Draw relationships between classes by picking a relationship type then clicking source then target
- Live Java code generation per class, with correct `extends`/`implements` clauses and composition/aggregation/association fields
- Download a single `.java` file or all of them at once

## Run it from scratch

You need [Node.js](https://nodejs.org) 18 or newer installed.

1. Unzip the project and open a terminal in the folder:
   ```bash
   cd uml-generator
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open the URL it prints (usually `http://localhost:5173`) in your browser.

To build a production bundle instead:
```bash
npm run build
npm run preview
```

## How to use it

1. Click **+ Add class** to drop a new class box onto the canvas.
2. Click a class box (or the class in the left list) to select it, then use the **Inspector** tab on the right to rename it and add attributes/methods.
3. Drag class boxes around by their header to arrange the diagram.
4. To connect two classes, pick a relationship type in the left panel (e.g. "Inheritance"), then click the child class, then the parent class.
5. Switch to the **Java output** tab on the right to see generated code per class, and download individual files or all of them.

## Project structure

```
uml-generator/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx          # React entry point
    ├── App.jsx           # UI: canvas, inspector, relationships, code panel
    ├── javaGenerator.js  # Pure functions that turn the diagram model into Java source
    └── styles.css        # Visual theme
```

`javaGenerator.js` has no UI dependencies, so it's easy to unit test or reuse if you want to generate code from a different diagram source later.
