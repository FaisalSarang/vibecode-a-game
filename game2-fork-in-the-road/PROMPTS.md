# Fork in the Road: follow-along prompts

Type these prompts into your AI assistant one at a time, in order.
After each prompt: save the file as `index.html`, open it in your browser and go through the **Check** list.
Only move on once every check passes.

> This game loads Three.js from the internet (unpkg.com), so you need a connection.
> A blank page almost always means a JavaScript error: press F12, open the Console and use the bug-report prompt.
> Always replace your whole `index.html` with the new reply.

---

## Prompt 0: the vague prompt (demo only, don't build on it)

```
make a 3d binary search tree game
```

Discuss: what do you actually do in it? Is it the same as your neighbour's? Would you learn how a binary search tree works?

---

## Prompt 1: the world and the van

```
Make a 3D browser game in a single HTML file using Three.js loaded from
a CDN. No other libraries, images or fonts.

The world fills the window and resizes with it: a light blue sky, a
little fog in the distance, green grass, and soft sunlight with shadows.

A grey road with white edge lines and a dashed yellow centre line runs
straight ahead to a junction: a round, flat grey area. Just past the
junction stands a green highway sign on a pole showing "50" in big
white text, with "◀ smaller" and "bigger ▶" in small text underneath.

The van: a red and cream delivery van with rounded edges, black wheels,
headlights, red tail lights and a few cardboard parcels on the roof.

The camera follows behind and above the van, turning with it. The van
drives up the road to the junction and stops in the middle of it.
```

**Check**
- A sky, fog in the distance, green ground and a road with dashed lines
- A rounded red and cream van with wheels and parcels on the roof
- The van drives up to the junction with the "50" sign and stops

---

## Prompt 2: the tree on the road

```
Now the highway becomes a binary search tree. Keep everything from before.

Data:
- arr: 11 different whole numbers. arr[0] is random from 40 to 60, the
  other 10 are random from 1 to 99.
- class Node with key, left and right (left and right start as null).
- root = new Node(arr[0])
- insert(key): start at the root and go left if key < node.key, otherwise
  right, until that child is null. Put a new Node there.

Layout, redone after every change: smaller keys are always further left
(place the nodes left to right in in-order), and each level of the tree
is one step further down the road. The root stays where it is.

Draw every node as a junction with its own sign showing its key, and a
road from each node to each of its children. Where a child is null,
draw a short dead-end road that ends in traffic cones.

For testing, put insert and a redraw function on window, so typing
insert(30); redraw() in the console adds junction 30 on the left.
Reply with the complete updated file.
```

**Check**
- One junction with the number arr[0] and two dead-end roads with cones
- Reloading gives a different root number between 40 and 60
- In the console (F12): `insert(arr0 - 10); redraw()` adds a junction on the left, with a bigger number one on the right

---

## Prompt 3: the forks

```
Now the player delivers the parcels. Keep everything from before.

- i starts at 1. parcel = arr[i] is shown on a small label just above
  the van's roof, small enough that it never covers a sign.
- The van drives to the root and stops. The player picks an exit with
  ← or A (left) and → or D (right), or with two big buttons at the bottom:
  "← Left: smaller" in blue and "Right: bigger →" in red.
- The correct exit is left if parcel < node.key, otherwise right.
- Right choice: comparisons + 1, a green message like "30 < 50: left", and
  the van drives along that road to the next junction and stops again.
- Wrong choice: mistakes + 1, the van does NOT move, the sign shakes, and a
  red message explains it, like "52 > 50, so go RIGHT (bigger)."
- If that child is null, the van drives to the end of the dead-end road and
  a junction for parcel is built right there with insert. The layout is
  redone and every junction slides smoothly to its new place.
- A moment later the next parcel starts: i + 1, comparisons = 0, and the van
  goes back to the start of the first road.
- A key pressed while the van is driving is used when it reaches the fork.
- Messages appear at the top centre and fade out after a few seconds.
- After the 10th parcel, stop and show "All parcels delivered!".
- Remove the window test functions from the previous step.
Reply with the complete updated file.
```

**Check**
- Wrong exit: red message, sign shakes, the van stays
- Right exit: the van drives on to the next junction
- At a dead end a new junction appears with the parcel's number, and the others slide aside
- From above, the junctions are always sorted from left to right

---

## Prompt 4: the panel

```
Add a HUD on top of the 3D view. Keep everything from before.

Top left, a white rounded card with:
- A big orange badge with the current parcel number.
- "arr = [ ]" with every number of the array as a small chip: arr[0] dark
  green (the root), already built light green, the current parcel orange
  and slightly bigger, the rest grey.
- "Your route": the forks taken so far, like <50 → >25 → new 41, with left
  turns in blue, right turns in red and the new junction in green.

Top right, a white card in a code-style (monospace) font:
- VARIABLES: i, parcel = arr[i], node.key, node.left, node.right and
  comparisons. node.left and node.right show the child's key or "empty".
  Show "-" for the node values while the van is not heading to a junction.
- THE TREE: parcels delivered (like 3 / 10), junctions (nodes), height,
  minimum height and mistakes. Height counts the hops from the root to the
  deepest junction, so one junction has height 0. Minimum height is
  ceil(log2(nodes + 1)) - 1: the lowest any tree with that many nodes has.
- Leave room under THE TREE for more sections.
Update every value the moment it changes.
Move the messages to just below the top-left card.
Reply with the complete updated file.
```

**Check**
- The whole array is visible, and the chip colours move along as you play
- node.key, node.left and node.right change at every junction
- The height goes up when a parcel is built deeper than ever before
- One junction shows height 0; three junctions in a line show height 2, minimum 1

---

## Prompt 5: the pseudocode and the map

```
Add two sections at the bottom of the right card. Keep everything else.

PSEUDOCODE: this exact code, one line per row:
root = arr[0]
for i = 1 to n-1:
  parcel = arr[i]
  node = root
  while node is not empty:
    if parcel < node.key:
      node = node.left
    else:
      node = node.right
  build a junction for parcel here

Highlight in orange what the game is doing (a wrong choice doesn't change it):
- a new parcel driving to the root: "node = root"
- driving to any other junction: "while node is not empty:"
- stopped at a junction: "if parcel < node.key:"
- just turned left: "node = node.left"; right: "else:" and "node = node.right"
- building the new junction: "build a junction for parcel here"
MAP: a small 2D drawing of the tree: circles with the keys, lines to the
children, the route so far in orange and the van as a red dot.
Reply with the complete updated file.
```

**Check**
- The highlight follows the van: "node = root", "if", then "node.left" or "node.right"
- A wrong choice leaves the highlight on the "if" line
- The map grows with the tree and the red dot moves with the van

---

## Prompt 6: start, overview and results

```
Add a start screen, an overview and an end screen. Keep everything else.

Start screen, a card over the dimmed game: the title "Fork in the Road",
the rules in three lines, and two buttons:
- "Random parcels": the array from before.
- "Parcels in order": 11 different numbers sorted from small to big.
When a game starts, the root for arr[0] appears first for a moment, with
the message "arr[0] = 50 becomes the root" and "root = arr[0]" highlighted.

Overview: after every new junction, the camera flies smoothly up and back
to show the whole tree for a couple of seconds, with "for i = 1 to n-1:"
highlighted. Then the next parcel starts.
End screen after the 10th parcel: "All parcels delivered!", three big
numbers: tree height, minimum height best = ceil(log2(nodes + 1)) - 1 (show
this formula under it) and mistakes. Then an insight:
- height <= best + 1: the tree is "bushy"
- height >= best + 4: "lopsided"; explain that sorted input sends every
  parcel right, so the tree becomes one long line
- otherwise "a bit uneven"
Two buttons: "Play again: random" and "Try: parcels in order".
Reply with the complete updated file.
```

**Check**
- Both start buttons work and the root appears first
- After every delivery the camera shows the whole tree, then returns
- Parcels in order make one long line to the right and a "lopsided" verdict

---

## Prompt 7: animations

```
Add animations. Keep all the game logic exactly as it is.

The van:
- Speeds up gently from a stop and brakes before every junction.
- The wheels spin with the distance driven; the front wheels steer.
- The body leans a little in turns, dips its nose when braking and bounces
  slightly on its springs while driving.
- Orange indicator lights blink on the side the player chose.
- Small grey exhaust puffs that grow and fade quickly.

The junctions:
- A yellow ring pulses under the junction the van is driving to.
- Wrong choice: the sign flashes red and shakes, and the van
  wiggles left and right like it is saying "no".
- New junction: the parcel label flies in an arc from the van to where the
  sign will be, then the disc pops up with a small overshoot, the sign drops
  in from above and bounces, confetti bursts and the dead-end roads roll out.

The world: add low-poly trees in the fields that sway gently, far
enough from the roads that they never block the view, and a few
white clouds that drift by.
Reply with the complete updated file.
```

**Check**
- Wheels spin, the van leans in turns and dips when it brakes
- A wrong choice flashes the sign red and the van wiggles
- A new junction pops up with a bouncing sign and confetti
- Play one full game: the rules still work exactly as before

---

## Restyle demo (instructor)

The instructor demos three restyled versions (Sky Courier, Neon Night,
Toy Railway, in `variants/index.html`). They have the same logic as your
game and only look different. This is the kind of prompt behind them:

```
Keep all the game logic exactly as it is: the tree, the forks, the
comparisons, the panel, the pseudocode and the map.
Change only the look, into "Sky Courier":
- The van becomes a small propeller plane flying just above the
  route. Its propeller spins faster at higher speed, it banks strongly
  into turns, and white contrail puffs stream from both wingtips.
- Every junction is a floating grass island with a rocky underside.
  New islands grow out of nothing when they are built.
- Roads become see-through dashed flight paths. Dead ends end in a
  small cloud with a red balloon.
- Signs are cloth banners on a white flagpole that ripple in the wind.
- The ground is a sea far below. Add slow clouds under the islands,
  far-away floating islands and a few flapping birds.
- The panels look like frosted glass with rounded corners.
Reply with the complete updated file.
```

## After the build: your own game

In groups of 3, turn this game into a new one about a tree, heap or graph
algorithm. The topics, the recipe and a binary search starter prompt are in
[YOUR-OWN-GAME.md](../YOUR-OWN-GAME.md).
