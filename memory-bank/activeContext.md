# Active Context: Multi-References View

## 1. Current Work Focus

The immediate priority is a major architectural refactoring to move from a single, shared view to a **multi-view architecture**. The goal is to provide separate, independent views for References, Implementations, and Call Hierarchy, allowing users to view and interact with them simultaneously.

## 2. Recent Changes (as of 2025-11-22)

*   **Project Vision Pivot**: The core mission of the project has been updated in the memory bank to reflect the new multi-view architecture. All core documentation (`projectbrief.md`, `systemPatterns.md`) has been updated.
*   **UI Cleanup**: The context menu has been refactored to use a clean, single submenu, resolving all previous clutter and activation errors.

## 3. Next Steps & Pending Tasks

The refactoring will be done in the following sequence:

1.  **Update `package.json` for Multiple Views**:
    *   Define three separate views within the `views` contribution point, one for each feature:
        *   `multi-references.references.tree`
        *   `multi-references.implementations.tree`
        *   `multi-references.calls.tree`
    *   Update the `viewsContainers` to ensure all three views are available in the "Multi-References" container.

2.  **Refactor `extension.ts` to Manage Multiple Trees**:
    *   The `activate` function will be modified to create and manage three distinct `SymbolsTree` instances.
    *   A registry or map will be used to hold these instances.
    *   The command registrations will be updated to explicitly route each command to the correct tree instance.

3.  **Modularize "Finder" Logic**:
    *   Create a new `src/implementations` module for implementation-finding logic.
    *   Move the implementation-related commands and models from `src/references` to `src/implementations`.
    *   Ensure the `src/calls` and `src/references` modules are self-contained and only manage their own logic.
    *   The `register` function in each "finder" module will be updated to accept the specific `SymbolsTree` instance it should operate on.

4.  **Verify Independent State**:
    *   After the refactoring, thoroughly test to ensure that running a search in one view does not affect the contents of any other view.
    *   Confirm that "Find and Append" works correctly within each independent view.

## 4. Key Learnings & Insights

*   A single-view model, while simpler to implement initially, is too restrictive for the project's goals. A multi-view architecture is essential for providing the powerful, parallel code navigation experience users need.
*   The `SymbolsTree` class is a well-encapsulated component, which will make this refactoring more manageable. The core of the work lies in the `extension.ts` orchestration and the `package.json` manifest.
