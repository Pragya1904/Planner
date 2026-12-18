# M4 test report

| Check | Result |
|-------|--------|
| Events: once, daily, weekdays, ending after a number of times, across a year end | Pass (unit) |
| Form: missing title, end before start, last hour of the day | Pass (unit) |
| Week view: Monday to Sunday, moving between weeks, adding from a slot, editing and deleting a series | Pass (unit) |
| Overlapping and very short events; days stretched for early and late ones | Pass (unit) |
| Timeline: empty day, sky by time of day, adding for today | Pass (unit) |
| Habits with a time: scheduled days, length, done, ended and removed | Pass (unit) |
| Dated to-dos: shown and ticked on the timeline, earning XP | Pass (unit) |
| Daylight saving and month and year edges (day arithmetic) | Pass (unit, earlier tests) |
| Saved data survives a reload; no sideways scrolling; earlier journeys | End to end (GitHub Actions) |
| Owner tries it on the live site | Pending |

## Found and fixed during testing
- On iPad, overlapping events were squeezed until their titles wrapped letter by letter. Day columns now
  keep a minimum width and the week scrolls sideways, starting at today.
- Half-hour events cut off their time; they now use one line.
- Timeline cards could cover each other on narrow screens.

## Not covered
- iPad and phone sizes are emulated, not physical devices.
- No screen reader testing. Slots are clicked with a pointer; from the keyboard use Add event.

## Behaviour to know
- Editing or deleting a repeating event changes the whole series, including past weeks.
- Events cannot repeat "a number of times a week", because that names no particular days.
- A habit's new time applies to past weeks on the calendar too.
