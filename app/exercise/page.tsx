'use client'
import ExerciseBoard from "@/components/exercise/ExerciseBoard"
import { Box } from "@mui/material";
import SmallScreenNotice from "@/components/common/SmallScreenNotice/SmallScreenNotice";
// app/exercise/page.tsx  —  Exercise page  (route: /exercise)
// Drag-and-drop lesson: place every CA component into its correct layer.
// See the mockup in the project Figma / design images for the full spec.

export default function ExercisePage() {
  // Subtract height of header
  return <main className="page-shell">
    <SmallScreenNotice>
      This drag-and-drop exercise needs a wider screen to show the whole board. Turn your device sideways,
      or use a tablet or computer.
    </SmallScreenNotice>
    <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 64px)'}}>
      <ExerciseBoard />
    </Box>
  </main>
}
