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
  - Animated the data flow of each step: a labelled packet travels along the diagram arrows in the direction the data really moves (e.g. the View sending the user's input to the Controller, or the round trip to the Database), named in the example's own classes. It can be hidden, and is off with the "reduce motion" setting
  - Autoplay stays on each step long enough to watch its data flow
- Added a third step card on the home page and a `Walkthrough` link in the navbar
- Added a "See it in action in the walkthrough" link to the diagram page's component sidebar
- Diagram components can now be focused and selected with the keyboard (Tab, then Enter or Space)

### Bug Fix

- Fixed typos in the component descriptions in `ca-data.ts` and on the test yourself page
- Removed the default black outline that appeared on diagram components after clicking them
- Lined up the call-to-action links at the bottom of the home page step cards
- Fixed the GitHub Pages deploy: the site is now built as a static export into `out/`

### Accessibility

- Raised the text size tokens: body 14px → 16px, small 12px → 14px, micro 11px → 12px. Replaced every `px` and `vw` font size with `rem`/`clamp()`, so text follows the reader's browser font-size setting and never drops below 12px (the exercise chips went as low as 4px on small screens)
- Darkened `--color-text-faint` and added `--color-layer-*-text` colours (and `textHex` in `ca-data.ts`) so layer-coloured labels, links and badges pass WCAG AA contrast
- The diagram keeps a readable size on phones and scrolls sideways instead of shrinking to unreadable text
- Added a "Skip to main content" link, a site-wide keyboard focus ring, `aria-current` on the active nav link, one `h1` per page, and support for the "reduce motion" setting
- Dependency cards say "depends on" / "implements" in words, not only with the arrow shape

### UI/UX

- Component descriptions on the diagram page use regular text instead of large bold type, which is easier to read
- On phones, picking a component on the diagram scrolls to its explanation
- The navbar switches to the menu before its links run out of room (also with larger text)
- Fixed the drag-and-drop board being cut off on the left on small laptops, and the pieces sidebar overflowing the screen
- The drag-and-drop and matching exercises show a note on phones that they need a wider screen
- The matching exercise's full descriptions also open on tap, not only on hover
- Linked the matching exercise from the Test Yourself page and replaced the empty placeholder cards with a "more activities are on the way" card

### Removed

- Removed the "Test Your Repository" page, its dashboard, the `/api/cave` proxy and the server code that ran CAVE on a repository (out of scope for CAVE Learn). The whole site is now a static export, so the GitHub Pages workflow no longer needs a special build step

### Internal Change

- Refactored `ComponentPieces` and `ExerciseBoardSubheader` into a common folder
