# Progress & Status: Multi-References View

## 1. What Works

*   **Core References Search**: The "Find All References" and "Find and Append in View" for references are functional.
*   **Implementation & Type Definition Search**: The basic "Find All Implementations" and "Find All Type Definitions" commands work, though they are not yet organized into their own modules.
*   **Consolidated Submenu**: All commands are correctly grouped under a single "Multi-References" submenu in the editor context menu.
*   **Basic View Functionality**: The `SymbolsTree` can accept inputs and render results provided by a `TreeDataProvider`. The view can be cleared, and individual symbol groups can be removed.

## 2. What's Left to Build

*   **Append for Implementations**: The `findImplementationsAppend` command and its corresponding logic do not yet exist.
*   **Append for Type Definitions**: The `findTypeDefinitionsAppend` command and its corresponding logic do not yet exist.
*   **Dedicated `calls` Module**: The logic for "Show Call Hierarchy" is still mixed with other concerns. It needs to be extracted into its own `src/calls/` module, with both "Show" and "Show and Append" commands.
*   **Dedicated `types` Module**: The "Find Type Definitions" logic needs to be moved from the `references` module into its own `src/types/` module.
*   **Disabling the Default View**: The `package.json` has not yet been updated to disable the built-in `references-view.tree`.

## 3. Current Status

The foundational work is complete, but the implementation is incomplete and not yet fully aligned with the target architecture. The immediate next steps from `activeContext.md`—implementing the remaining "append" commands and refactoring into separate modules—are critical.

## 4. Known Issues & Blockers

*   **Scalability**: The `src/references/` module is currently doing too much. It handles references, implementations, and type definitions, which violates the single-responsibility principle and makes the code harder to maintain. This is the main architectural debt that needs to be addressed.
*   **UI Inconsistency**: Without the "append" functionality for implementations and type definitions, the user experience is inconsistent. Users can append references but must replace the entire view for other lookups.
