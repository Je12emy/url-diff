# System Patterns: URL Diff Tool

## 1. System Architecture

The application will be a single-page application (SPA) built with React and TanStack Start. All logic will be executed on the client side.

```mermaid
graph TD
    A[User] --> B(React UI);
    B --> C{URL Parsing & Diffing Logic};
    C --> B;
    B -- Renders --> D[Diff View & Parameter Table];
```

## 2. Component Structure

The UI will be broken down into several key components:

- **`URLInputForm`**: A container component that holds the two URL input fields and manages their state.
- **`URLDiffView`**: A presentational component that takes two URL path strings and displays a visual diff.
- **`URLParamsTable`**: A presentational component that takes the search parameters from both URLs and renders them in a comparison table.
- **`App` / `IndexRoute`**: The main application component that orchestrates the flow of data between the input form and the result displays.

## 3. State Management

- **Local Component State:** The state of the URL input fields will be managed within the `URLInputForm` component using React's `useState` hook.
- **Derived State:** The diff results and parameter table data will be derived from the input URLs whenever they change. We will use `useMemo` to prevent unnecessary recalculations. There is no need for a global state management library for this simple application.

## 4. Key Algorithms

- **URL Parsing:** We will use the browser's built-in `URL` constructor to safely parse the input strings into their constituent parts (pathname, search, etc.).
- **Path Diffing:** A library like `diff` (or a simple custom implementation) will be used to compare the two URL pathnames and generate a structured diff.
- **Parameter Comparison:** The `URLSearchParams` object will be used to extract query parameters. We will then convert these to a standard format (e.g., a sorted array of key-value pairs or a Map) to perform an order-independent comparison.
