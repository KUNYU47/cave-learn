'use client'

import { Box } from "@mui/material";
import SmallScreenNotice from "@/components/common/SmallScreenNotice/SmallScreenNotice";
import MatchingExerciseBoard from '@/components/matching-exercise/MatchingExerciseBoard';

export default function MatchingExercisePage() {
  return <main className="page-shell">
    <SmallScreenNotice>
      This matching exercise needs a wider screen to show the whole board. Turn your device sideways,
      or use a tablet or computer.
    </SmallScreenNotice>
    <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 64px)'}}>
      <MatchingExerciseBoard />
    </Box>
  </main>
}
