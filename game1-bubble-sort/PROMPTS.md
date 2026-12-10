# Bubble Swap: follow-along prompts

Type these prompts into your AI assistant one at a time, in order.
After each prompt: save the file as `index.html`, open it in your browser and go through the **Check** list.
Only move on once every check passes.

> Using a chat assistant (ChatGPT, Claude.ai, Gemini, ...)? Prompts 2 to 7 end with "Reply with the complete updated file."
> Always replace your whole `index.html` with the new reply.

---

## Prompt 0: the vague prompt (demo only, don't build on it)

```
make a bubble sort game
```

Discuss: what did you get? Is it a game? Is it the same as your neighbour's? Can you tell whether it's correct?

---

## Prompt 1: the board

```
Create a single HTML file with no external libraries, images or fonts.

Page: dark background #1b1f2a, white text, the title "Bubble Swap" centred
at the top, and below it a canvas that is 1000 x 560 pixels with background
#242a38 and rounded corners, centred on the page.

On the left part of the canvas (x from 40 to 620) draw 7 vertical bars
standing on a grey floor line at y = 390, with a 12 px gap between bars
(so each bar is about 72 px wide). The bars hold the numbers 1 to 7 in a
random order, stored in an array called arr. A bar's height shows its
value: value 1 is 40 px tall and value 7 is 300 px tall, evenly in between.
Give each value its own bright colour. Print the value in bold dark text near
the bottom inside each bar, and print the index (0 to 6) in small grey text
under each bar.

Leave the right part of the canvas (x from 650) empty for now.
```

**Check**
- 7 coloured bars, all different heights, in a random order
- Numbers inside the bars, indexes 0–6 underneath
- Reloading the page gives a new order

---

## Prompt 2: the pointer

```
Next to arr, add the rest of the bubble sort state as JavaScript variables:
n = 7, i = 0 (the current pass), j = 0 (the pointer) and swapped = false.

Draw the pointer under the bars: a white upward triangle (about 22 px wide)
with its tip 30 px below the floor, placed under the gap between bar j and
bar j+1. Below the index numbers, show the labels "j = 0" under bar j and
"j+1 = 1" under bar j+1 (the numbers follow the real value of j).

Highlight the two bars being compared (bars j and j+1): lift them up by
10 px and give them a white outline. Draw all the other bars at 55% opacity.

Reply with the complete updated file.
```

**Check**
- A white triangle under the first two bars, labelled `j = 0` and `j+1 = 1`
- Those two bars are lifted and outlined; the rest are faded

---

## Prompt 3: the rules

```
Add two buttons under the canvas: "Swap" (orange, keyboard shortcut S)
and "Don't swap" (green, keyboard shortcut D).

When the player presses one, bubble sort decides if they were right:
the correct answer is Swap if arr[j] > arr[j+1], otherwise Don't swap.

- Right answer: if it was a swap, swap the two values in arr straight away
  and set swapped = true. Then move the pointer one step right (j = j + 1).
  For now, when the pointer reaches the last pair (j = n-2), keep it there:
  passes come in the next prompt.
- Wrong answer: do NOT change the array. Shake both bars for half a second
  and show a red message above the bars explaining the rule, for example
  "4 > 2, so bubble sort swaps them." or "2 < 4, already in order. Don't swap."
  The message disappears after the next right answer.

When two bars swap, they slide smoothly from their old places to their new
places (about 0.3 s) instead of jumping.

Reply with the complete updated file.
```

**Check**
- Pressing the right button moves the pointer one step right
- A swap slides the two bars past each other
- Pressing the wrong button shakes the bars, shows the red message and nothing moves
- S and D work on the keyboard

---

## Prompt 4: passes, locking and the early exit

```
Make the passes work like real bubble sort.

Replace the "keep the pointer on the last pair" rule with real passes.
A pass ends when j reaches n-1-i. At that moment the bar at index n-1-i is
in its final place. Do these in this order:
- lock it: draw a small lock icon on it and a light blue "sorted" area
  behind all the locked bars. Locked bars are always drawn at full opacity.
- if swapped is still false, no swaps happened in this pass, so the array
  is already sorted: lock all the bars and end the game (this is bubble
  sort's early exit).
- otherwise start the next pass: i = i + 1, j = 0, swapped = false,
  and show the message "Pass 2 begins" (with the right number).

If every pass has run (i reaches n-1), lock all the bars and end the game.
When the game ends, hide the pointer and disable both buttons.

Reply with the complete updated file.
```

**Check**
- At the end of pass 1 the tallest bar (7) is locked at the far right
- The pointer jumps back to `j = 0` and the next pass is shorter by one
- Play to the end: the game stops, and it can stop early if a pass makes no swaps

---

## Prompt 5: the variables panel

```
In the right part of the canvas (x from 650 to 980), draw a darker panel
with rounded corners and two sections, using a monospace font:

VARIABLES: arr, n, i (pass), j (pointer), arr[j], arr[j+1] and swapped.
COUNTERS: comparisons (+1 for every right answer), swaps, and mistakes.

A wrong answer only adds 1 to mistakes. Every value must update the moment
it changes. When swapped is true, show it in orange. When the game is over,
show "-" for i, j, arr[j] and arr[j+1].
Leave room at the bottom of the panel for one more section.

Reply with the complete updated file.
```

**Check**
- All variables match what you see on the bars at every step
- `swapped` turns orange and `true` after a swap, back to `false` on a new pass
- A wrong answer only changes `mistakes`

---

## Prompt 6: the pseudocode

```
Add a third section at the bottom of the panel, PSEUDOCODE, showing this
exact code in the monospace font, one line per row:

for i = 0 to n-2:
  swapped = false
  for j = 0 to n-2-i:
    if arr[j] > arr[j+1]:
      swap(arr[j], arr[j+1])
      swapped = true
  if not swapped: break

Highlight the line that just ran in orange: the "if" line after a "Don't
swap", the "swap" line after a swap, the "swapped = false" line when a new
pass starts, and the "break" line when the game ends. At the start of the
game highlight the "if" line. A wrong answer doesn't change the highlight.

Reply with the complete updated file.
```

**Check**
- The pseudocode appears with its indentation
- The highlighted line follows what just happened: if, swap, swapped = false, break

---

## Prompt 7: win screen and new game

```
When the array is sorted, draw a "Sorted!" overlay on top of the bars with
stars: 3 stars for 0 mistakes, 2 stars for 1 or 2 mistakes, 1 star otherwise.
Under the stars show: passes, comparisons, swaps and mistakes.

Add a third button "New game" (keyboard shortcut N). Clicking the overlay
also starts a new game. A new game shuffles the bars again and resets every
variable and counter. Only accept shuffles that need at least 8 swaps, so
the puzzle is never almost sorted. The first game, when the page loads,
follows the same rule. N works at any time.

Reply with the complete updated file.
```

**Check**
- Finish a game: the overlay shows stars and the four numbers
- New game (button, N, or clicking the overlay) resets everything

You now have the full game. Try to get 3 stars!

---

## After the build: customization demo (instructor) and ideas (students)

The instructor demos three restyled versions (Ocean, Retro arcade, Card table).
They have the same logic as your game and only look different.

Ideas to prompt for your own version. Always start with
"Keep all the game logic exactly as it is" and be specific about what to change:

- **Theme:** underwater bubbles, space planets, candy jars, a library shelf of books
- **Shapes:** bubbles sized by value, stacks of blocks, playing cards, animals by size
- **Swap animation:** orbit, jump in an arc, flip, squash and stretch
- **Pointer:** a fish, a robot hand, poker chips, a magnifying glass
- **Feedback:** sounds (Web Audio, no files), screen shake, particles, confetti
- **Game rules:** a timer, a score with combos, levels with more bars, a "speed run" mode
- **Learning:** a "show me" button that plays one correct step, a step counter vs. the worst case n(n-1)/2

---
## When something breaks: the bug-report prompt

```
Bug: when I [what you did], I expected [what should happen],
but instead [what actually happened].
The browser console (F12) shows: [paste the error, or "no errors"].
Fix only this bug and don't change anything else.
Reply with the complete updated file.
```
