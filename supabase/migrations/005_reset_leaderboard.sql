-- Reset leaderboard by clearing all photo submissions.
-- Tile layouts are reshuffled client-side (layout v2); this zeros completion counts.

DELETE FROM public.submissions;
