# System Patterns: Multi-References View

## 1. Core Architecture

The extension is now built around a **multi-view architecture**. Instead of a single, shared `SymbolsTree`, the extension will manage multiple, independent `SymbolsTree` instances. Each instance will be responsible for a dedicated view (e.g., "References", "Implementations").

A central registry or manager in `extension.ts` will hold references to each `SymbolsTree` instance. This manager will be responsible for creating the trees and routing incoming commands to the appropriate instance.

## 2. Key Components

1.  **`extension.ts` (Entry Point & View Manager)**
    *   Initializes multiple `SymbolsTree` instances, one for each view defined in `package.json`.
    *   Stores these instances in a map or a dedicated registry object.
    *   Registers all commands. Each command registration will be explicitly tied to a specific tree instance, ensuring that a "Find All References" command targets the "References" tree, and so on.

2.  **`tree.ts` (`SymbolsTree`)**
    *   The `SymbolsTree` class remains the core controller for a single view, but it is now a reusable component.
    *   Each instance manages its own `vscode.TreeView`, its own `SymbolTreeInput`, and its own history.
    *   The class is self-contained and does not need to know about other tree instances.

3.  **"Finder" Modules (e.g., `src/references/`, `src/calls/`)**
    *   The responsibility of these modules remains the same: define the data model and logic for fetching results.
    *   However, the `register` function in each module's `index.ts` will now accept a specific `SymbolsTree` instance to which it should register its commands.

## 3. Data Flow for a "Find" Operation

1.  **User Action**: The user selects a command, for example, "Find All Implementations."
2.  **Command Execution**: The corresponding command is triggered in `extension.ts`.
3.  **Tree Routing**: The command handler in `extension.ts` retrieves the correct `SymbolsTree` instance (e.g., the "Implementations" tree) from the central registry.
4.  **Input Creation**: The `findLocations` function (or an equivalent) is called on the specific finder module (`implementations/index.ts`), which creates the `ImplementationsTreeInput`.
5.  **Tree Update**: The `tree.setInput()` method is called on the **target tree instance only**.
6.  **Data Resolution & Rendering**: The rest of the flow remains the same as the single-view architecture, but it is now scoped to the targeted `SymbolsTree` instance and its dedicated view.

## 4. "Append" Functionality Pattern

The "append" pattern remains unchanged at the `SymbolsTree` level. The `find*` function for each command will check the input of its **own tree instance** and carry over the results if it's an "append" action. This logic is naturally compartmentalized by the multi-view architecture.
