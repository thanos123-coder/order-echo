# Changes

## 0.2.0 · 15 December 2026

Matched control and exposure sequences to observed runs and added outcome-specific next steps.

Run 2 already supplies a passing control for seed. An additional failure from the same empty prefix makes that evidence mixed.

Both proposed rerun sequences are now available as unambiguous JSON arrays.

A single test named a, b is one array entry and remains distinct from two tests named a and b.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Build controlled rerun pairs for tests that pass in isolation but fail in particular sequences. Includes offline editing, example inputs, CLI, result exports and automated checks.
