<div align="center">

# URL Diff

Compare and diff URL query parameters across multiple URLs. Paste two or more URLs and instantly see added, removed, and changed parameters and values. Useful for debugging redirects, marketing tags (UTM), A/B test params, or backend integration changes.

![Logo](src/logo.svg)

</div>

---

## Features

- Fast diff of query parameters (added / removed / modified)
- Preserves empty string values to catch subtle issues
- Clean terminal-inspired UI theme (accessible & keyboard-friendly)
- Copy/export tabular diff (planned)
- Privacy-friendly – all parsing done client-side
- Nested URL diffing: if a query parameter's value is itself a URL, its path and its own query parameters are diffed recursively (up to a configurable depth) so you can inspect redirect chains or embedded tracking links.
- Bulk CSV diff: upload a CSV of URL pairs and get an aggregated overview of differing params across many comparisons.
- Persistent top navigation bar to switch between single URL diffing (`Single Diff`) and bulk CSV comparisons (`Bulk Diff`).

## Logo

The SVG logo lives at `src/logo.svg`. You can replace or recolor it by editing the fill values in the `<style>` block. To use it in the app, import it or reference it via `<img src="/src/logo.svg" alt="URL Diff logo" />`.

## Getting Started

To run this application:

```bash
pnpm install
pnpm start
```

Then open http://localhost:3000. Use the top nav bar:

- "Single Diff" for comparing two individual URLs
- "Bulk Diff" for uploading a CSV of URL pairs

The active section is highlighted for clarity.

````

## Building For Production

To build this application for production:

```bash
pnpm build
````

## Testing

This project uses [Vitest](https://vitest.dev/) for testing. You can run the tests with:

````bash
pnpm test
### Nested URL Diffing

`diffUrls(original, target)` will automatically attempt to parse each query parameter value as a URL if it matches a `scheme://` pattern. When both sides are valid URLs, a nested diff is attached to that parameter under `nestedDiff`, containing its own `pathDifferences` and `paramComparisons`.

Basic example:

```ts
import { diffUrls } from "./src/lib/url-diff";

const res = diffUrls(
  "https://host.com/?redirect=https://example.com/path/one?a=1",
  "https://host.com/?redirect=https://example.com/path/two?a=2"
);

const redirectParam = res?.paramComparisons.find(p => p.key === 'redirect');
// redirectParam?.nestedDiff?.pathDifferences -> diff of /path/one vs /path/two
// redirectParam?.nestedDiff?.paramComparisons -> shows 'a' changed from 1 to 2
````

You can control recursion depth via an optional third argument `{ maxDepth }` if you process URLs that may themselves contain nested URLs as values:

```ts
diffUrls(urlA, urlB, { maxDepth: 2 });
```

If parsing fails or values are not valid URLs, `nestedDiff` is simply omitted.

#### Viewing Nested Diffs in the UI

Parameters whose values are nested URLs display a small "View" toggle in the parameters table. Click it to expand an inline pane showing:

- A character-level path diff with added segments highlighted in green and removed segments struck-through in red.
- A nested parameters table with added/removed/modified highlighting similar to the top-level diff.

Collapse the pane again with the "Hide" toggle.

## Bulk CSV Diffing

Navigate to `/bulk` (or add a link in your UI) to access the Bulk URL Diff feature.

### CSV Format

Provide a header row containing columns named either `original` & `target` or `original_url` & `target_url` (case-insensitive). Extra columns are ignored.

Example:

```csv
original,target
https://example.com?a=1&b=2,https://example.com?a=1&b=3
https://a.com/path?x=foo,https://a.com/path?x=foo
```

### Output Summary

Once uploaded, each row is classified as:

- Differing: At least one query parameter value changed or added/removed.
- Identical: No param-level differences detected.
- Invalid/Missing: One or both URL fields empty or invalid.

For nested URL values inside parameters, the same recursive diff applies and contributes to the differing count.

### Notes & Limits

- Parsing is done client-side; large files may impact memory. Consider chunking for very large datasets (>5k rows).
- Quoted fields with commas are minimally supported (double quotes and escaped quotes). For more advanced CSV needs, integrate a library like PapaParse.
- Errors (missing headers, unreadable file) display inline and abort processing.

### Extending Bulk Mode

Potential enhancements:

- Downloadable CSV/JSON report of differences
- Filtering (show only differing rows)
- Progress bar & streaming parser for very large files
- URL validation & normalization (strip tracking params globally)
- Worker offloading for performance

### Row Expansion (Detailed Diff)

In the bulk results table each row now includes a small `View` toggle next to its index. Clicking this toggle expands an inline panel showing:

- A path diff with added segments highlighted in green and removed segments struck-through in red.
- A nested query parameter table reusing the same highlighting conventions (added / removed / modified).

Use the `Hide` toggle to collapse the panel. This enables quick spot checks on specific URL pairs without leaving bulk mode.

````

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Terminal Theme

The application is configured with a "terminal" aesthetic inspired by vintage phosphor monitors:

Palette highlights:

- Background: `#0d0f11` near-black with subtle panels `#121417`
- Foreground text: soft light gray `#d6d9e0`
- Primary accent (neon green): `#00ff5a`
- Secondary accent (cyan): `#3ddcff`
- Warning: `#ffb347`, Error: `#ff3b30`, Success: `#21c55d`
- Borders/Input: `#2a3138`

All colors are exposed as CSS variables in `src/styles.css` under `:root` (and `.dark` if you choose to add other variants later). Components consume semantic tokens (`--primary`, `--accent`, `--background`, etc.), so you can adjust the theme by editing those variables without touching component files.

Monospace font stack: JetBrains Mono, Fira Code, IBM Plex Mono, Menlo, Monaco, Consolas.

Glow utility: apply the `terminal-glow` class to any element to give it a subtle phosphor halo.

Focus styling: interactive elements use a green ring and a soft outline for accessibility.

To customize:

1. Open `src/styles.css` and change variable values under `:root`.
2. Optionally add new semantic tokens (e.g., `--info`) and map them in components.
3. Run `pnpm dev` to see changes live.

If you prefer a lighter terminal theme, duplicate the current `:root` values into a `.light` class or modify `.dark` accordingly and toggle that class at the document root.

## Linting & Formatting

This project uses [Biome](https://biomejs.dev/) for linting and formatting. The following scripts are available:

```bash
pnpm lint
pnpm format
pnpm check
````

## Shadcn

Add components using the latest version of [Shadcn](https://ui.shadcn.com/).

```bash
pnpx shadcn@latest add button
```

## Routing

This project uses [TanStack Router](https://tanstack.com/router). The initial setup is a file based router. Which means that the routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add another a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router";
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you use the `<Outlet />` component.

Here is an example layout that includes a header:

```tsx
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import { Link } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: () => (
    <>
      <header>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <Outlet />
      <TanStackRouterDevtools />
    </>
  ),
});
```

The `<TanStackRouterDevtools />` component is not required so you can remove it if you don't want it in your layout.

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
const peopleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/people",
  loader: async () => {
    const response = await fetch("https://swapi.dev/api/people");
    return response.json() as Promise<{
      results: {
        name: string;
      }[];
    }>;
  },
  component: () => {
    const data = peopleRoute.useLoaderData();
    return (
      <ul>
        {data.results.map((person) => (
          <li key={person.name}>{person.name}</li>
        ))}
      </ul>
    );
  },
});
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

### React-Query

React-Query is an excellent addition or alternative to route loading and integrating it into you application is a breeze.

First add your dependencies:

```bash
pnpm add @tanstack/react-query @tanstack/react-query-devtools
```

Next we'll need to create a query client and provider. We recommend putting those in `main.tsx`.

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// ...

const queryClient = new QueryClient();

// ...

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);

  root.render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
```

You can also add TanStack Query Devtools to the root route (optional).

```tsx
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <ReactQueryDevtools buttonPosition="top-right" />
      <TanStackRouterDevtools />
    </>
  ),
});
```

Now you can use `useQuery` to fetch your data.

```tsx
import { useQuery } from "@tanstack/react-query";

import "./App.css";

function App() {
  const { data } = useQuery({
    queryKey: ["people"],
    queryFn: () =>
      fetch("https://swapi.dev/api/people")
        .then((res) => res.json())
        .then((data) => data.results as { name: string }[]),
    initialData: [],
  });

  return (
    <div>
      <ul>
        {data.map((person) => (
          <li key={person.name}>{person.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
```

You can find out everything you need to know on how to use React-Query in the [React-Query documentation](https://tanstack.com/query/latest/docs/framework/react/overview).

## State Management

Another common requirement for React applications is state management. There are many options for state management in React. TanStack Store provides a great starting point for your project.

First you need to add TanStack Store as a dependency:

```bash
pnpm add @tanstack/store
```

Now let's create a simple counter in the `src/App.tsx` file as a demonstration.

```tsx
import { useStore } from "@tanstack/react-store";
import { Store } from "@tanstack/store";
import "./App.css";

const countStore = new Store(0);

function App() {
  const count = useStore(countStore);
  return (
    <div>
      <button onClick={() => countStore.setState((n) => n + 1)}>
        Increment - {count}
      </button>
    </div>
  );
}

export default App;
```

One of the many nice features of TanStack Store is the ability to derive state from other state. That derived state will update when the base state updates.

Let's check this out by doubling the count using derived state.

```tsx
import { useStore } from "@tanstack/react-store";
import { Store, Derived } from "@tanstack/store";
import "./App.css";

const countStore = new Store(0);

const doubledStore = new Derived({
  fn: () => countStore.state * 2,
  deps: [countStore],
});
doubledStore.mount();

function App() {
  const count = useStore(countStore);
  const doubledCount = useStore(doubledStore);

  return (
    <div>
      <button onClick={() => countStore.setState((n) => n + 1)}>
        Increment - {count}
      </button>
      <div>Doubled - {doubledCount}</div>
    </div>
  );
}

export default App;
```

We use the `Derived` class to create a new store that is derived from another store. The `Derived` class has a `mount` method that will start the derived store updating.

Once we've created the derived store we can use it in the `App` component just like we would any other store using the `useStore` hook.

You can find out everything you need to know on how to use TanStack Store in the [TanStack Store documentation](https://tanstack.com/store/latest).

# Demo files

Files prefixed with `demo` can be safely deleted. They are there to provide a starting point for you to play around with the features you've installed.

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).
