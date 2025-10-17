# Implementation Plan: URL Diff Tool

## Phase 1: Setup and Core UI

1.  **Install Dependencies:** We'll start by installing the `diff` library, which is essential for comparing the URL paths.
2.  **Create UI Shell:** We will modify `src/routes/index.tsx` to build the basic structure of the application. This includes:
    - A main container and a title.
    - Two `Input` fields for the "Original" and "Target" URLs, using components from `shadcn/ui`.
    - `useState` hooks to manage the values of the input fields.
    - Placeholder sections where the comparison results will be displayed.

## Phase 2: Core Logic and Utility Functions

1.  **Create Utility File:** All the core comparison logic will be centralized in a new file at `src/lib/url-diff.ts`.
2.  **Implement URL Parsing and Diffing:** Inside `url-diff.ts`, we'll create a primary function that:
    - Accepts the two URL strings as input.
    - Safely parses them using the browser's built-in `URL` object.
    - Generates a path comparison using the `diff` library.
    - Processes the `URLSearchParams` to create a dataset for the parameters table, ensuring an order-independent comparison.
    - Returns a structured object containing both the path diff and the parameter data.

## Phase 3: Result Display Components

1.  **Create `PathDiffView` Component:** A new component at `src/components/PathDiffView.tsx` will be responsible for visualizing the path differences. It will render the output from the `diff` library with distinct styles for added, removed, and unchanged parts.
2.  **Create `ParamsTableView` Component:** A new component at `src/components/ParamsTableView.tsx` will display the search parameters in a structured table, using `shadcn/ui`'s `Table` components for a clean and readable layout.

## Phase 4: Integration and Finalization

1.  **Integrate Logic in `index.tsx`:** We will connect all the pieces in the main route file.
    - The core diffing function from `src/lib/url-diff.ts` will be called whenever the input URLs change. We'll use the `useMemo` hook to optimize this, preventing unnecessary recalculations.
    - The results will be passed as props to the `PathDiffView` and `ParamsTableView` components.
    - We'll add conditional rendering to ensure that results are only displayed when both URLs are valid.
2.  **Styling and Polish:** Finally, we'll refine the styling to ensure the application is user-friendly and the results are easy to interpret.

## Component Interaction Diagram

```mermaid
flowchart TD
    subgraph "URL Input (index.tsx)"
        A[useState: originalUrl]
        B[useState: targetUrl]
    end

    subgraph "Core Logic (url-diff.ts)"
        C[useMemo: diffLogic(originalUrl, targetUrl)]
    end

    subgraph "Result Display (index.tsx)"
        D[PathDiffView Component]
        E[ParamsTableView Component]
    end

    A --> C
    B --> C
    C --> D
    C --> E
```
