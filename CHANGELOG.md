# Changelog

## [Unreleased]

### New Feature

- Added component `DiagramNode` for CA Learning graph
- Added styling for `DiagramNode` when selected in CA Learning graph
- Added UI for the test yourself page
- Added component `ExerciseBoard` for the exercise page
- Added styling and subcomponents for `ExerciseBoard`
  - Added component `ComponentBoard` and its styling
  - Added component `ComponentPieces` and its styling
  - Added component `ComponentPiecesDroppableArea` and its styling
  - Added component `ExerciseBoardSidebar` and its styling
  - Added component `ExerciseBoardSubheader` and its styling
- Added warnings to notify users if they submit an incomplete diagram when doing the fill in the diagram exercise
- Added responsive components to diagram page
- Changed the colour of `ComponentPieces` to be based on its placement in the diagram by the user, with sidebar pieces being a neutral colour
- Added a new `MatchingExercise` page and its styling
- Added dashboard to display violations in any GitHub repository
- Added a `Walkthrough` page (`/walkthrough`) that runs a request step by step through the CA diagram, with two examples from the CAVE README: the general CA cycle and the bank transfer
  - Added components `WalkthroughSidebar` and `WalkthroughControls` and their styling
  - Steps can be moved with Previous / Next, autoplay, the step list, the arrow keys, or by clicking a component in the diagram
  - The current example and step are kept in the URL (`?example=bank-transfer&step=4`) so a step can be linked to directly
  - Added a guided mode to `CADiagram` that highlights the active components and arrows and dims the rest
  - Added a "Log in" example with a small, complete Java login feature, one file per CA component
  - Added component `CodePanel`: the example's project files grouped by package, plus the files used in the current step with the lines that run highlighted
  - The class chips in the walkthrough sidebar open that class's file in the code panel
- Added a third step card on the home page and a `Walkthrough` link in the navbar
- Added a "See it in action in the walkthrough" link to the diagram page's component sidebar
- Diagram components can now be focused and selected with the keyboard (Tab, then Enter or Space)

### Bug Fix

- Fixed typos in the component descriptions in `ca-data.ts` and on the test yourself page
- Removed the default black outline that appeared on diagram components after clicking them
- Lined up the call-to-action links at the bottom of the home page step cards
- Fixed the GitHub Pages deploy: the workflow now builds a static export (PAGES_EXPORT=1), and "Test Your Repository" shows how to run it locally on the static site

### Internal Change

- Refactored `ComponentPieces` and `ExerciseBoardSubheader` into a common folder
