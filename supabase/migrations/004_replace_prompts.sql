-- Replace the 25 bingo prompts with the event's custom questions.
-- Updates by position so tile IDs (and any existing submissions) are preserved.

update public.bingo_tiles set prompt_text = v.prompt
from (
  values
    (1,  'Stays in the north-east'),
    (2,  'Has a pet'),
    (3,  'Good spice tolerance'),
    (4,  'Plays an instrument'),
    (5,  'Traveled overseas < 2 times this year'),
    (6,  'Can speak more than 2 languages'),
    (7,  'Is left-handed'),
    (8,  'Plays a sport < 2 times a week'),
    (9,  'Finished a series recently'),
    (10, 'Born in first half of year'),
    (11, 'Can cook well'),
    (12, 'Only child in family'),
    (13, 'Free space'),
    (14, 'Met a celebrity this year'),
    (15, 'Works part-time'),
    (16, 'Attended a concert recently'),
    (17, 'Is a morning person'),
    (18, 'Owns a pair of Crocs'),
    (19, 'Prefers cats over dogs'),
    (20, 'Battery percentage is below 50%'),
    (21, 'Sleeps past midnight'),
    (22, 'Can drive'),
    (23, 'Name has more than 6 letters'),
    (24, 'Uses a non-iPhone/Samsung phone'),
    (25, 'Good at video games')
) as v(position, prompt)
where bingo_tiles.position = v.position;
