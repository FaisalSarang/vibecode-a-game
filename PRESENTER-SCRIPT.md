# Presenter script: Vibecode a Game

A word-for-word script for the 3-hour workshop, one section per slide of
`Vibecode-a-Game.pptx`. The same text is in each slide's speaker notes.

- Plain paragraphs are what you say. Adapt them; don't read them flat.
- **Do:** lines are actions, not speech.
- Times are wall-clock targets from the start of the session.

| Block | Slides | Time |
|---|---|---|
| Specific prompts | 1–4 | 0:00–0:15 |
| Game 1: Bubble Swap | 5–16 | 0:15–1:00 |
| Game 2: Fork in the Road | 17–28 | 1:00–2:00 |
| Showcase | 29–30 | 2:00–3:00 |

Before the session: open both finished games and both variant galleries in
browser tabs, and share the repo link
(https://faisalsarang.github.io/vibecode-a-game/) so everyone has
PROMPTS.md and the checkpoints folder.

---

## 1. Title (0:00)

Hi everyone, I'm Faisal. Welcome to Vibecode a Game.

In the next three hours you'll build two complete games, a 2D one and a 3D
one, without writing the code yourself. You'll describe each game to an AI
and it writes the code.

Both games are about algorithms you know from this course. The first is
bubble sort. The second is inserting into a binary search tree. But the
real skill today isn't the games. It's learning to write a prompt so
specific that the AI gives you exactly what you meant the first time.

## 2. Agenda (0:02)

Here's the plan. Fifteen minutes on why vague prompts fail. Then Game 1,
Bubble Swap: everyone types the same seven prompts and ends up with the
same game. Then Game 2, Fork in the Road: same method, but in 3D. The last
hour is yours: each team shows the games they customized.

One skill runs through all of it: be specific.

## 3. Try it: the vague prompt (0:04)

**Do:** Have everyone type the prompt. Give 2 minutes. Ask 3 or 4 people to show their screen.

Before I explain anything, let's try it. Open your AI assistant and type
exactly this: "make a bubble sort game". Nothing else.

*(after 2 minutes)* Let's see a few. Is it actually a game? What do you do
in it? Does it look like your neighbour's? Is it really bubble sort, or
just something that sorts?

And the big one: how would you check that it's correct? You can't, because
you never said what correct means. Every vague word is a dice roll the AI
makes for you. Close that file; we won't build on it.

## 4. Vague vs specific (0:09)

So what does specific look like? On the left are things people usually
write. On the right are lines from today's real prompts.

"Draw some bars" becomes: seven bars on a floor line at y = 390, value 1 is
40 pixels tall and value 7 is 300. "Check if the move is right" becomes the
exact rule: Swap if arr[j] is greater than arr[j+1], otherwise Don't swap.

**Do:** Ask: "For the pointer row, what would the AI have to guess in the vague version?" Take two answers.

Every specific line removes a guess. Fewer guesses means fewer surprises.

## 5. What we're building: Bubble Swap (0:13)

**Do:** Switch to the finished Game 1 and play one full pass.

This is Game 1. You are the bubble sort. The white pointer shows two
neighbours, arr[j] and arr[j+1]. If the left one is bigger, you press Swap.
Otherwise, Don't swap.

*(press the wrong button once)* A wrong answer shakes the bars and tells
you why. At the end of every pass the biggest remaining bar locks at the
right. The panel shows every variable and highlights the line of
pseudocode that just ran.

In about 40 minutes, every one of you will have this exact game.

## 6. How to follow along (0:15)

Here's how we work. Make a new empty folder and open a new chat. Type each
prompt exactly as it's shown on the slide. Yes, type it; don't paste it.
Typing makes you read every word and notice which details matter.

Save the reply as index.html, replacing the whole file every time, and
refresh your browser. Then run the check list on the slide. Only move on
when every check passes.

If you fall behind or something breaks, don't panic. The checkpoints
folder has the finished game after every step. step3.html is the game
after prompt 3, and so on. Open it and keep going.

## 7. Game 1, Prompt 1: the board (0:17, ~4 min)

**Do:** Read the amber parts aloud, then start the timer.

Prompt 1 draws the board. Look at the amber text: a single HTML file, a
canvas 1000 by 560, seven bars, a floor at y = 390, heights from 40 to 300.
Each of those is a decision the AI would otherwise make for you.

Notice also the last line: leave the right side empty. We're saving room
for the panel later. Saying what not to do is part of being specific.

*(after 4 minutes)* Check: seven coloured bars, all different, numbers
inside, indexes underneath, and a new order when you reload.

## 8. Prompt 2: the pointer (0:22, ~4 min)

Prompt 2 adds the pointer. We also create the bubble sort variables now:
n, i, j and swapped. Why do we name the variables ourselves instead of
letting the AI pick? Because later prompts talk about them by name, and
because they're the real names from the algorithm.

*(after 4 minutes)* Check: a white triangle under the first two bars,
labelled j = 0 and j+1 = 1, and those two bars lifted while the rest fade.

## 9. Prompt 3: the rules (0:27, ~4 min)

This is the heart of bubble sort, written as one condition: Swap if
arr[j] is greater than arr[j+1].

Look at the wrong-answer line: do NOT change the array. Without it, many
AIs would swap anyway and just show a warning. We even give the exact
wording of the error message, so the game teaches the rule.

*(after 4 minutes)* Check: the right button moves the pointer, a swap
slides the bars, a wrong button shakes them, and S and D work.

## 10. Prompt 4: passes, locking and the early exit (0:32, ~4 min)

This is where vague prompts usually break. When does a pass end? What
happens if a pass makes no swaps?

**Do:** Ask: "Which bar will lock first?" (The tallest, 7.)

The prompt answers both: a pass ends when j reaches n-1-i, and if swapped
is still false, the array is sorted and we stop early. That's bubble sort's
early exit, and you just wrote it in plain English.

*(after 4 minutes)* Check: 7 locks at the far right after pass 1, the next
pass is one shorter, and the game ends.

## 11. Prompt 5: the variables panel (0:37, ~3 min)

Now the panel. Every variable of the algorithm appears on screen and
updates the moment it changes. You can watch the algorithm's state while
you play.

**Do:** Ask: "What is j right before a pass ends?"

*(after 3 minutes)* Check: the variables match the bars at every step,
swapped turns orange after a swap, and a wrong answer only changes the
mistakes counter.

## 12. Prompt 6: the pseudocode (0:41, ~3 min)

The most specific thing you can give an AI is the exact text. So we paste
the pseudocode word for word.

Then we say exactly which line lights up after each event: the "if" line
after a Don't swap, the "swap" line after a swap, and so on. There's
nothing left to guess.

*(after 3 minutes)* Check: the code appears with its indentation, and the
highlight follows what you just did.

## 13. Prompt 7: win screen and new game (0:45, ~3 min)

The last prompt. Notice we don't say "make it fun". We give measurable
rules: three stars for zero mistakes, and a shuffle must need at least 8
swaps so the puzzle is never almost sorted.

*(after 3 minutes)* Who has three stars? That's the finished Game 1.

## 14. When something breaks: the bug report (0:48)

Something will break today. When it does, "it doesn't work" is the vaguest
prompt there is.

A good bug report has four parts: what you did, what you expected versus
what happened, the browser console from F12, and "fix only this bug". That
last line protects everything that already works. A bug report is just a
specific prompt about something broken.

## 15. Demo: same logic, three different prompts (0:50)

**Do:** Open the Game 1 variants gallery and play a few moves in Ocean, Retro arcade and Card table.

Here are three more versions of the same game. Ocean, Retro arcade and
Card table. The variables, the rules and the pseudocode are identical in
all of them. Only the look changed, and each change came from one specific
line in a prompt.

## 16. Ideas to prompt for your version (0:52)

Now it's your turn. In your team, pick two or three ideas from this slide,
or your own, and turn each one into a specific prompt. Same rules: one
feature per prompt, say what must stay the same, and check after every
prompt. You have until the top of the hour.

**Do:** Walk around. Push teams from "make it look cool" to exact colours, sizes and timings.

## 17. Game 2: Fork in the Road (1:00)

Time for Game 2. We go 3D. Start a new folder and a new chat; don't build
on Game 1.

In this game every fork you take is one step of inserting into a binary
search tree. Same method as before: one prompt, one feature, one check.

## 18. What we're building: Fork in the Road (1:01)

**Do:** Open the finished Game 2 and deliver two parcels. Take one deliberate wrong turn.

You drive a van carrying a parcel, arr[i]. At every junction you compare:
smaller goes left, bigger goes right. That's exactly what insert does.

When you hit a dead end, that's an empty child, and a new junction is
built there with your parcel's number. The panel shows i, node.key, the
tree height and the live pseudocode.

And watch what happens later if the parcels arrive in sorted order.

## 19. Game 2, Prompt 1: the world and the van (1:04, ~6 min)

This is the hardest prompt of the day: a 3D scene from nothing. Look at
how much we pin down: the Three.js version, the colours, the road width,
the junction at the origin, and the direction "forward" is minus z.

If you get a blank page, it's almost always a JavaScript error, often the
import map. Press F12 and read the console.

*(after 6 minutes)* Check: sky, fog, road with dashed lines, a red and
cream van that drives up to the "50" sign and stops.

## 20. Prompt 2: the tree on the road (1:11, ~5 min)

Now the highway becomes a binary search tree. The data comes first: an
array, a Node class and the insert function, written the way you'd write
it in class.

Then the layout rule: x comes from the in-order position, z from the
depth. That's why the tree always looks sorted from above.

*(after 5 minutes)* Everyone, open the console and type insert with a
number smaller than the root, then redraw. A junction should appear on the
left. This is how you check code you didn't write.

## 21. Prompt 3: the forks (1:17, ~6 min)

Now you are the insert algorithm. The correct exit is left if parcel is
less than node.key, otherwise right. A wrong choice doesn't move the van,
and the message explains why, just like Game 1.

**Do:** Before anyone drives, ask: "Where will this parcel end up?"

*(after 6 minutes)* Check: wrong exits shake the sign, right exits drive
on, a dead end builds a new junction, and from above the junctions are
always sorted left to right.

## 22. Prompt 4: the panel (1:24, ~5 min)

The panel again. Every value on it is a variable of the algorithm:
parcel, node.key, node.left, node.right.

Look at the tree section. Height counts hops from the root, so a tree with
one junction has height 0. The minimum height is ceil of log base 2 of
nodes plus 1, minus 1. That's the lowest height any tree with that many
nodes can have.

**Do:** Ask: "What is node.left right before a new junction is built?" (Empty.)

*(after 5 minutes)* Check: three junctions in a line show height 2,
minimum 1.

## 23. Prompt 5: the pseudocode and the map (1:30, ~5 min)

Same trick as Game 1: paste the exact pseudocode, then say which line
lights up at each moment. We also add a small 2D map of the tree, so you
can see where you are.

*(after 5 minutes)* Check: the highlight follows the van, a wrong choice
leaves it on the "if" line, and the red dot moves on the map.

## 24. Prompt 6: start, overview and results (1:36, ~5 min)

This prompt adds the big lesson. Two start buttons: random parcels, and
parcels in order. After every delivery the camera flies up to show the
whole tree. At the end you see the height next to the minimum height.

*(after 5 minutes)* Everyone, press "Parcels in order" and play it.

**Do:** Ask: "What does that shape mean for the time to find a parcel?"

## 25. Prompt 7: animations (1:42, ~5 min)

Polish comes last, once the logic works. The first line of the prompt is
the important one: keep all the game logic exactly as it is.

Everything after that is still exact: how the van leans, how long the
sign flashes red, how far the trees are from the road.

*(after 5 minutes)* Play one full game and check that the rules still work.

## 26. Same algorithm, different input (1:48)

Here's the payoff. Same insert code, same 11 parcels. On the left, random
order: height 4. On the right, sorted order: height 10, one long line.

The minimum for 11 junctions is 3, because a full tree of height 3 holds
up to 15 nodes. Random input lands close to that. Sorted input sends every
parcel right at every fork, and you get the worst case, height n minus 1.
Finding a parcel in that tree is as slow as searching a list.

That's why real libraries use balanced trees like AVL and red-black trees.
A question to think about: how could we keep the tree bushy?

## 27. Demo: same tree, three different prompts (1:51)

**Do:** Open the Game 2 variants gallery. Drive a parcel in Sky Courier, Neon Night and Toy Railway.

Three more versions: a plane between floating islands, a hover car in a
neon city, a wooden train. The tree, the comparisons and the panel never
change. Only the world, the vehicle and the animations do, and each came
from specific lines in a prompt.

## 28. Example: from van to plane (1:53)

Here's how one of those started. Look at the second line: keep all the
game logic exactly as it is. That stops the AI rewriting the algorithm.

**Do:** Fill in the brackets with the class: pick a plane colour and a time of day.

Then everything else is still exact, even the decoration. Use this pattern
for your own version: say what changes, say what must stay, and check one
full game after every prompt. Customize until 2:00.

## 29. How to present: 4 minutes per team (2:00)

Showcase time. Each team gets four minutes. One minute playing your games.
A minute and a half on your best prompt: show it and point at what made it
specific. One minute on your best bug and the bug report that fixed it.
Then the class asks one question.

The best-prompt part matters most, because that's the skill of the day. At
the end we vote: most fun game, best customization and most specific prompt.

**Do:** Keep strict time. Run hands-up voting after the last team.

## 30. Be specific (2:55)

That's it. Three habits to take with you. Exact numbers, names and rules.
One feature per prompt. Check before you continue.

They work for any project you build with an AI, not just games. Thanks,
everyone.
