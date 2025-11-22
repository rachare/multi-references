# Technical Context: Multi-References View

## 1. Core Technologies

*   **[TypeScript](https://www.typescriptlang.org/)**: The entire extension is written in TypeScript, providing type safety and modern JavaScript features.
*   **[VS Code API](https://code.visualstudio.com/api)**: This is the fundamental toolkit for building the extension. Key parts of the API in use include:
    *   **`vscode.commands`**: For registering and executing commands. The core logic relies on executing built-in commands like `vscode.executeReferenceProvider`.
    *   **`vscode.window.createTreeView`**: To create and manage the custom view pane.
    *   **`vscode.TreeDataProvider`**: The interface used to supply data to the tree view.
    *   **Menus Contribution (`package.json`)**: To add commands to the editor's context menu.

## 2. Development & Build Process

*   **`npm`**: Used for dependency management.
*   **`tsc` (TypeScript Compiler)**: Used to compile the TypeScript source code (`.ts`) into JavaScript (`.js`) in the `out` directory.
    *   The command `npm run compile` (which runs `tsc -p ./`) is used for a one-time build.
    *   The command `npm run watch` (which runs `tsc -watch -p ./`) is used during development to automatically recompile on file changes.
*   **`vscode:prepublish`**: This npm script ensures that the project is compiled before it's packaged and published as a VS Code extension.

## 3. Key Dependencies

*   **`@types/vscode`**: TypeScript definitions for the VS Code API.
*   **`@types/node`**: TypeScript definitions for the Node.js environment in which the extension runs.
*   **`typescript`**: The TypeScript compiler.

## 4. Technical Constraints & Decisions

*   **Leveraging Built-in Providers**: The extension's core functionality is intentionally built on top of VS Code's native `execute*Provider` commands. This avoids the need to implement language-specific parsing and analysis. The trade-off is that the extension's effectiveness is dependent on the quality of the language servers the user has installed.
*   **Stateless Command-based Architecture**: The "finders" are largely stateless. When a command is run, a new `*TreeInput` is created, which fetches all the necessary data. The "append" logic is the one exception, where the state of the previous input (`results`) is explicitly carried over to the new one.
