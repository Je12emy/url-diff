# Product Context: URL Diff Tool

## 1. The Problem

Manually comparing long and complex URLs is tedious, error-prone, and time-consuming. It's especially difficult to spot subtle differences in query parameters, which can significantly impact application behavior or analytics tracking.

## 2. The Solution

The URL Diff Tool provides a simple, clear, and automated way to compare two URLs. It solves the problem by:

- **Visualizing Differences:** Presenting a `git diff`-like view for the URL paths, making changes immediately obvious.
- **Structuring Query Parameters:** Displaying query parameters in a structured table, allowing for easy comparison of values, regardless of their order in the original URL.
- **Reducing Human Error:** Automating the comparison process to eliminate mistakes that come from manual inspection.

## 3. User Experience

The user journey should be as follows:

1.  The user arrives at the page and sees two input fields: "Original URL" and "Target URL".
2.  As the user types into the fields, the application validates the input.
3.  Once two valid URLs are entered, the comparison results appear instantly below the inputs.
4.  The results section contains two parts:
    - A visual diff of the URL paths.
    - A table of the query parameters and their corresponding values for each URL.
5.  The user can then edit the URLs to perform a new comparison at any time.

The experience should feel fast, responsive, and require no complex steps. The results should be easy to read and understand at a glance.
