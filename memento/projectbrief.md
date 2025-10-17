# Project Brief: URL Diff Tool

## 1. Project Goal

To create a web application that allows users to compare two URLs and identify differences in their paths and search parameters.

## 2. Core Functionality

- **URL Inputs:** The user will be presented with two text input fields to enter the "Original" and "Target" URLs.
- **Comparison Trigger:** The comparison will be triggered automatically when both input fields contain valid URLs.
- **Path Difference Display:** The application will display a "git diff" style comparison of the URL paths, highlighting any additions, deletions, or modifications.
- **Search Parameter Table:** A table will display all unique search parameters from both URLs, with columns for the parameter name, the value in the "Original" URL, and the value in the "Target" URL.
- **Order-Independent Comparison:** The comparison of search parameters will be order-independent, meaning that `?a=1&b=2` and `?b=2&a=1` will be considered identical.

## 3. Key Technologies

- **Framework:** TanStack Start
- **Language:** TypeScript
- **UI:** React

## 4. Non-Functional Requirements

- **Usability:** The interface should be simple, intuitive, and provide clear results.
- **Performance:** The comparison should be fast and efficient, happening client-side.
- **Accuracy:** The diffing logic must correctly identify all differences in paths and search parameters.
