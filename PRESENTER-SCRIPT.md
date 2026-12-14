# Presenter script: Vibecode a Game

A word-for-word script for the 3-hour workshop, one section per slide of
`Vibecode-a-Game.pptx`. The same text is in each slide's speaker notes.

- Plain paragraphs are what you say. Adapt them; don't read them flat.
- **Do:** lines are actions, not speech.
- Times are wall-clock targets from the start of the session.

| Block | Slides | Time |
|---|---|---|
| Specific prompts | 1–4 | 0:00–0:10 |
| Game 1: Bubble Swap (everyone follows along) | 5–15 | 0:10–0:45 |
| Your 2D game (groups of 3) | 16–17 | 0:45–1:15 |
| Game 2: Fork in the Road (everyone follows along) | 18–28 | 1:15–1:55 |
| Your 3D game (groups of 3) | 29–30 | 1:55–2:30 |
| Showcase | 31–32 | 2:30–3:00 |

Before the session: open both finished games and both variant galleries in
browser tabs, and share the repo link
(https://faisalsarang.github.io/vibecode-a-game/) so everyone has
PROMPTS.md, the checkpoints folder and YOUR-OWN-GAME.md (the topic lists).
With about 30 students you'll have about 10 groups and 12 topics per game,
so every group can have its own.

The guided builds are tight. If the room falls behind, tell people to open
the checkpoint for the step and keep going rather than stretching the time:
the group builds matter more.

---

## 1. Title (0:00)

Hi everyone, I'm Faisal. Welcome to Vibecode a Game.

Today you'll build games without writing the code yourself. You'll describe
each game to an AI and it writes the code.

First we build two games together: a 2D bubble sort game and a 3D binary
search tree game. After each one, your group builds a brand-new game about
a different algorithm from this course. The real skill today is learning to
write a prompt so specific that the AI gives you exactly what you meant.

## 2. Agenda (0:01)

Here's the plan. Ten minutes on why vague prompts fail. Then Game 1, Bubble
Swap: everyone types the same seven prompts. Then your group gets thirty
minutes to build your own 2D game on a different sorting algorithm.

After that, Game 2 in 3D, the same way, followed by your own 3D game on a
tree or graph algorithm. The last half hour is the showcase, where every
group plays the two games it made.

One skill runs through all of it: be specific.

## 3. Try it: the vague prompt (0:03)

**Do:** Have everyone type the prompt. Give 2 minutes. Ask 2 or 3 people to show their screen.

Before I explain anything, let's try it. Open your AI assistant and type
exactly this: "make a bubble sort game". Nothing else.

*(after 2 minutes)* Let's see a few. Is it actually a game? Does it look
like your neighbour's? Is it really bubble sort, or just something that
sorts?

And the big one: how would you check that it's correct? You can't, because
you never said what correct means. Every vague word is a dice roll the AI
makes for you. Close that file; we won't build on it.

## 4. Vague vs specific (0:07)

So what does specific look like? On the left are things people usually
write. On the right are lines from today's real prompts.

"Draw some bars" becomes: seven bars holding the numbers 1 to 7 in a random
order, where a taller bar means a bigger number. "Check if the move is
right" becomes the exact rule: Swap if arr[j] is greater than arr[j+1],
otherwise Don't swap.

Notice what's not there: no pixel sizes, no coordinates, no colour codes.
Specific doesn't mean technical. It means you say the things you actually
care about: the names, the rules, what the player sees and what happens
after a right or a wrong move. Every specific line removes a guess. Fewer guesses means fewer surprises.
Keep this slide in mind, because in an hour you'll write prompts like these
for your own game.

## 5. What we're building: Bubble Swap (0:10)

**Do:** Switch to the finished Game 1 and play one pass.

This is Game 1. You are the bubble sort. The white pointer shows two
neighbours, arr[j] and arr[j+1]. If the left one is bigger, you press Swap.
Otherwise, Don't swap.

*(press the wrong button once)* A wrong answer shakes the bars and tells
you why. At the end of every pass the biggest remaining bar locks at the
right. The panel shows every variable and highlights the line of
pseudocode that just ran.

Watch how it's built, because your group will build one like it next.

## 6. How to follow along (0:12)

Here's how we work. Make a new empty folder and open a new chat. Type each
prompt exactly as it's shown on the slide. Typing makes you read every word
and notice which details matter.

Save the reply as index.html, replacing the whole file every time, and
refresh your browser. Run the check list on the slide, and only move on
when every check passes.

If you fall behind, the checkpoints folder has the finished game after
every step. step3.html is the game after prompt 3, and so on.

## 7. Game 1, Prompt 1: the board (0:14, ~4 min)

**Do:** Read the amber parts aloud, then start the timer.

Prompt 1 draws the board. Look at the amber text: a single HTML file,
seven bars, the numbers 1 to 7 in an array called arr, taller means bigger.
Each of those is a decision the AI would otherwise make for you, and none
of them needs a pixel or a coordinate.

Notice the last line: keep the right third empty. We're saving room for the
panel later. Saying what not to do is part of being specific.

*(after 4 minutes)* Check: seven coloured bars, numbers inside, indexes
underneath, and a new order when you reload.

## 8. Prompt 2: the pointer (0:18, ~4 min)

Prompt 2 adds the pointer, and we create the bubble sort variables: n, i, j
and swapped. We name them ourselves because later prompts talk about them
by name, and because they're the names from the algorithm.

*(after 4 minutes)* Check: a white triangle under the first two bars,
labelled j = 0 and j+1 = 1, and those two bars lifted while the rest fade.

## 9. Prompt 3: the rules (0:22, ~4 min)

This is the heart of bubble sort, written as one condition: Swap if arr[j]
is greater than arr[j+1].

Look at the wrong-answer line: do NOT change the array. Without it, many
AIs would swap anyway. We even give the exact wording of the error message,
so the game teaches the rule. Remember this prompt: it's the one you'll
copy most for your own game.

*(after 4 minutes)* Check: the right button moves the pointer, a swap
slides the bars, a wrong button shakes them, and S and D work.

## 10. Prompt 4: passes, locking and the early exit (0:26, ~4 min)

This is where vague prompts usually break. When does a pass end? What
happens if a pass makes no swaps?

**Do:** Ask: "Which bar will lock first?" (The tallest, 7.)

The prompt answers both: a pass ends when j reaches n-1-i, and if swapped
is still false, the array is sorted and we stop early.

*(after 4 minutes)* Check: 7 locks at the far right after pass 1, the next
pass is one shorter, and the game ends.

## 11. Prompt 5: the variables panel (0:30, ~4 min)

Now the panel. Every variable of the algorithm appears on screen and
updates the moment it changes.

*(after 4 minutes)* Check: the variables match the bars at every step,
swapped turns orange after a swap, and a wrong answer only changes the
mistakes counter.

## 12. Prompt 6: the pseudocode (0:34, ~4 min)

The most specific thing you can give an AI is the exact text. So we paste
the pseudocode word for word, then say exactly which line lights up after
each event. There's nothing left to guess.

*(after 4 minutes)* Check: the code appears with its indentation, and the
highlight follows what you just did.

## 13. Prompt 7: win screen and new game (0:38, ~3 min)

The last prompt. We don't say "make it fun". We give measurable rules:
three stars for zero mistakes, and a shuffle must need at least 8 swaps.

*(after 3 minutes)* Who has three stars? That's the finished Game 1.

## 14. When something breaks: the bug report (0:41)

Something will break today, especially in your own games. When it does,
"it doesn't work" is the vaguest prompt there is.

A good bug report has four parts: what you did, what you expected versus
what happened, the browser console from F12, and "fix only this bug". That
last line protects everything that already works.

## 15. Demo: same logic, three different prompts (0:43)

**Do:** Optional. Skip if you're behind. Otherwise open the Game 1 variants gallery and play a few moves.

Quick look at three more versions of the same game. The variables, rules
and pseudocode are identical. Only the look changed, and each change came
from one specific line in a prompt. You can style your own game the same
way once it works.

## 16. Your turn: a new 2D game (0:44)

**Do:** Have people form groups of 3. Write each group's topic on the board as they claim it.

Now it's your turn. Get into groups of three. Each group picks one of these
twelve algorithms, and each topic goes to one group only, first come first
served.

Your job is a brand-new game where the player is that algorithm, just like
you were the bubble sort. For insertion sort, you lift the key and decide
shift or insert. For counting sort, you drop each number into its count.
All twelve are in YOUR-OWN-GAME.md in the repo.

## 17. The recipe: one game in seven prompts (0:46)

How do you start from nothing? Use the same seven steps as Bubble Swap.
Board, state, rules, loop, panel, pseudocode, finish. One prompt each.

Here's what prompt 3 looks like for insertion sort. Notice it reads exactly
like our bubble sort rules prompt: the variables by name, the right answer
as a condition, what happens after a right and a wrong answer, and what
must not happen.

You have until 1:15. Aim for at least the first four prompts working; the
panel and pseudocode are a bonus. Same habits: one feature per prompt and
a check after each one.

**Do:** Walk around. When a group writes "make insertion sort", ask them: what does the player press, and what is the right answer?

## 18. Game 2: Fork in the Road (1:15)

Let's come back together. Time for Game 2, in 3D. Start a new folder and a
new chat.

In this game every fork you take is one step of inserting into a binary
search tree. Same method as before. And again, pay attention to how it's
built: your group will turn it into a new game afterwards.

## 19. What we're building: Fork in the Road (1:16)

**Do:** Open the finished Game 2 and deliver two parcels. Take one deliberate wrong turn.

You drive a van carrying a parcel, arr[i]. At every junction you compare:
smaller goes left, bigger goes right. That's exactly what insert does.

When you hit a dead end, that's an empty child, and a new junction is
built there with your parcel's number. The panel shows the variables, the
tree height and the live pseudocode.

## 20. Game 2, Prompt 1: the world and the van (1:19, ~6 min)

This is the hardest prompt of the day: a 3D scene from nothing. We
describe it the way you'd describe it to a friend: a light blue sky, a grey
road with a dashed yellow line, a junction, a green sign showing 50, and a
red and cream van. The AI handles the 3D maths.

If you get a blank page, it's almost always a JavaScript error, often the
import map. Press F12 and read the console.

*(after 6 minutes)* Check: sky, road with dashed lines, and a red and cream
van that drives up to the "50" sign and stops.

## 21. Prompt 2: the tree on the road (1:25, ~4 min)

Now the highway becomes a binary search tree. The data comes first: an
array, a Node class and the insert function. Then the layout rule in plain
words: smaller keys always further left, each level one step further down
the road. That's why the tree always looks sorted from above.

*(after 4 minutes)* In the console, type insert with a number smaller than
the root, then redraw. A junction should appear on the left.

## 22. Prompt 3: the forks (1:29, ~5 min)

Now you are the insert algorithm. The correct exit is left if parcel is
less than node.key, otherwise right. A wrong choice doesn't move the van,
and the message explains why, just like Game 1.

*(after 5 minutes)* Check: wrong exits shake the sign, right exits drive
on, a dead end builds a new junction, and the junctions stay sorted left to
right.

## 23. Prompt 4: the panel (1:34, ~4 min)

Every value on this panel is a variable of the algorithm. Look at the tree
section: height counts hops from the root, so a tree with one junction has
height 0. The minimum height is ceil of log base 2 of nodes plus 1, minus
1: the lowest any tree with that many nodes can have.

*(after 4 minutes)* Check: three junctions in a line show height 2,
minimum 1.

## 24. Prompt 5: the pseudocode and the map (1:38, ~4 min)

Same trick as Game 1: paste the exact pseudocode, then say which line
lights up at each moment. We also add a small 2D map of the tree.

*(after 4 minutes)* Check: the highlight follows the van, and the red dot
moves on the map.

## 25. Prompt 6: start, overview and results (1:42, ~5 min)

This prompt adds the big lesson. Two start buttons: random parcels, and
parcels in order. At the end you see the height next to the minimum.

*(after 5 minutes)* Everyone, press "Parcels in order" and play it.

## 26. Prompt 7: animations (1:47, ~4 min)

Polish comes last, once the logic works. The first line is the important
one: keep all the game logic exactly as it is. If you're short on time,
skip this prompt and take checkpoint 7; you'll want the time for your own
game.

## 27. Same algorithm, different input (1:51)

Here's the payoff. Same insert code, same 11 parcels. Random order: height
4. Sorted order: height 10, one long line.

The minimum for 11 junctions is 3, because a full tree of height 3 holds up
to 15 nodes. Sorted input sends every parcel right at every fork, and you
get the worst case, height n minus 1. Finding a parcel there is as slow as
searching a list. That's why real libraries use balanced trees, and one of
your topics next is exactly that: AVL rotations.

## 28. Demo: same tree, three different prompts (1:53)

**Do:** Optional. Skip if you're behind. Otherwise drive one parcel in one of the variants.

Three more versions on the same engine: a plane, a hover car and a wooden
train. The tree and the rules never change; only the world does. That's
the idea you'll use next: keep the engine, change what the game is about.

## 29. Your turn: a new 3D game (1:54)

**Do:** Same groups. Groups claim a topic again; write them on the board.

Back to your groups. Pick one of these twelve: searches, heaps, balanced
trees, Huffman coding, and graph algorithms like BFS, DFS, Dijkstra and
Kruskal. Again, one topic per group.

You don't have time to build a 3D world from scratch, and you don't need
to. You'll start from your Fork in the Road file.

## 30. Start from Fork in the Road (1:56)

Here's the first prompt for binary search. It starts by saying what stays:
the world, the van, the camera, the HUD and the animations. Then what goes:
the tree and the fork rules. Then the new rules, as exactly as before:
lo, hi, mid, the three keys, and what happens after a right and a wrong
answer.

Any topic works this way. For BFS, the junctions become cities and the van
follows a queue. For a heap, the junctions become a tower of crates. After
the first prompt, use the same steps as Game 2: panel, pseudocode, finish.

You have until 2:30. Make sure one full game works before you add polish.

**Do:** Walk around. Check that groups kept the engine and that their rules prompt has a condition for the right answer.

## 31. How to present: 3 minutes per group (2:30)

Showcase time. Each group gets three minutes. One minute playing both your
new games: say which algorithm each one teaches. One minute on your best
prompt: show it and point at what made it specific. Thirty seconds on your
best bug and the bug report that fixed it. Then the class asks one
question.

At the end we vote: best algorithm lesson, most fun game and most specific
prompt.

**Do:** Keep strict time: 10 groups take the full 30 minutes. Run hands-up voting after the last group.

## 32. Be specific (2:58)

That's it. Three habits to take with you. Exact numbers, names and rules.
One feature per prompt. Check before you continue.

You just used them to build four games, two of them from nothing. They work
for any project you build with an AI. Thanks, everyone.
