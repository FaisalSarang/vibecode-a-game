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

A dark page with the title "Bubble Swap" at the top and a game board
below it. On the left two-thirds of the board, draw 7 vertical bars
standing on a floor line. The bars hold the numbers 1 to 7 in a random
order, stored in an array called arr. A taller bar means a bigger
number, so 7 is the tallest. Give each number its own bright colour,
print the number inside its bar, and print the index (0 to 6) under
each bar.

Keep the right third of the board empty for now.
```

**Check**
- 7 coloured bars, all different heights, in a random order
- Numbers inside the bars, indexes 0–6 underneath
- Reloading the page gives a new order

---

## Prompt 2: the pointer

```
Add the rest of the bubble sort state as variables: n = 7, i = 0 (the
current pass), j = 0 (the pointer) and swapped = false.

Draw a white triangle pointer under the gap between bar j and bar j+1,
with the labels "j = 0" and "j+1 = 1" under those two bars. The pointer
and the numbers in the labels follow the real value of j.

Make the two bars being compared stand out: lift them up a little and
outline them in white. Fade all the other bars.

Reply with the complete updated file.
```

**Check**
- A white triangle under the first two bars, labelled `j = 0` and `j+1 = 1`
- Those two bars are lifted and outlined; the rest are faded

---

## Prompt 3: the rules

```
Add two buttons under the board: "Swap" (orange, key S) and
"Don't swap" (green, key D).

The correct answer is Swap if arr[j] > arr[j+1], otherwise Don't swap.

- Right answer: if it was a swap, swap the two values in arr and set
  swapped = true. Then move the pointer one step right (j = j + 1).
  For now, when the pointer reaches the last pair, keep it there:
  passes come in the next prompt.
- Wrong answer: do NOT change the array. Shake both bars and show a
  red message that explains the rule, like "4 > 2, so bubble sort
  swaps them." or "2 < 4, already in order. Don't swap."
  The message disappears after the next right answer.

When two bars swap, they slide smoothly into their new places instead
of jumping.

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
On the right third of the board, add a panel in a code-style
(monospace) font with two sections:

VARIABLES: arr, n, i (pass), j (pointer), arr[j], arr[j+1] and swapped.
COUNTERS: comparisons (+1 for every right answer), swaps, and mistakes.

A wrong answer only adds 1 to mistakes. Every value updates the moment
it changes. When swapped is true, show it in orange. When the game is
over, show "-" for i, j, arr[j] and arr[j+1].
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

## After the build: your own game

In groups of 3, build a new game about another sorting algorithm.
The topics, the seven-prompt recipe and an example are in
[YOUR-OWN-GAME.md](../YOUR-OWN-GAME.md).

---
## When something breaks: the bug-report prompt

```
Bug: when I [what you did], I expected [what should happen],
but instead [what actually happened].
The browser console (F12) shows: [paste the error, or "no errors"].
Fix only this bug and don't change anything else.
Reply with the complete updated file.
```
