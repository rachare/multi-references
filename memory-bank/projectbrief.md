# Project Brief: Multi-References View

## 1. Core Mission

The primary goal of this project is to provide a suite of powerful, independent code navigation views that enhance the default VS Code experience. The extension will offer separate, dedicated views for **References**, **Implementations**, and **Call Hierarchy**, allowing a developer to track multiple symbol queries simultaneously without losing context.

## 2. Key Objectives

1.  **Independent, Multi-View Architecture**: The extension will provide three distinct and independent tree views, one for each of the following:
    *   Find All References
    *   Find All Implementations
    *   Show Call Hierarchy
    Each view will maintain its own state and history, allowing users to arrange and cross-reference them as needed.

2.  **Universal Append Functionality**: Every primary "find" action within each view must be accompanied by a corresponding "Find and Append" action. This allows users to add new results to an existing view instead of replacing them.

3.  **Consolidated UI**: All related commands will be grouped logically under a single "Multi-References" submenu in the editor context menu. This provides a single, clean entry point for all the extension's functionality.

4.  **Extensibility**: The architecture must be modular, allowing for the easy addition of new, independent views in the future (e.g., a dedicated Type Definitions view).

## 3. Success Criteria

-   The extension provides three separate views in the VS Code sidebar/panel.
-   Users can run a "Find All References" search, and the results appear in the "References" view.
-   Users can then run a "Find All Implementations" search, and the results appear in the "Implementations" view *without* affecting the "References" view.
-   The editor context menu prominently features the "Multi-References" submenu, which correctly routes commands to the appropriate view.
-   Each view correctly supports both "Find" (replace) and "Find and Append" actions.
