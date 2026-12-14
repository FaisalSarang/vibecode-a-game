# Build your own game

After each guided game, your group of 3 builds a new game about a different
algorithm. Pick one topic per group (first come, first served), write your
own prompts with the recipe below, and present both games in the showcase.

- **Your 2D game:** 30 minutes, right after Bubble Swap.
- **Your 3D game:** 35 minutes, right after Fork in the Road.
- **Showcase:** 3 minutes per group (play both games, best prompt, best
  bug, one question).

## 2D topics: sorting, selection and arrays

| # | Algorithm | Game idea: the player is the algorithm |
|---|---|---|
| 1 | Insertion sort | Lift the key, shift bigger bars right, drop it in |
| 2 | Selection sort | Scan for the smallest, swap it to the front |
| 3 | Merge sort | Merge two sorted halves: always take the smaller head |
| 4 | Quicksort | Partition around a pivot: smaller to the left |
| 5 | Heapsort | Sift down to fix the heap, then move the max to the end |
| 6 | Counting sort | Count each value, then rebuild the array from the counts |
| 7 | Radix sort | Drop numbers into 10 buckets by the ones digit, then the tens |
| 8 | Bucket sort | Toss values into ranges, sort each bucket, join them |
| 9 | Quickselect | Find the k-th smallest, keeping only one side each time |
| 10 | Count inversions | Count the out-of-order pairs while merging |
| 11 | Maximum subarray | Find the best run of daily profits |
| 12 | 3-way partition | Sort red, white and blue balls in one pass |

## 3D topics: trees, heaps and graphs

Start from your Fork in the Road file: keep the world, the vehicle, the
camera and the HUD, and replace the data and the rules.

| # | Algorithm | Game idea |
|---|---|---|
| 1 | Binary search | Drive to the middle gate, close off the wrong half |
| 2 | BST search | Find a parcel's house, or prove it's missing at a dead end |
| 3 | BST delete | Remove a junction: a leaf, one child, or swap in the successor |
| 4 | Heap insert | A new crate climbs the tower while it beats its parent |
| 5 | Heap extract-min | Take the top crate, sink the last one down |
| 6 | AVL rotations | Insert, spot the imbalance, rotate to fix it |
| 7 | Huffman tree | Merge the two lightest crates until one is left |
| 8 | BFS | Visit a city level by level with a queue |
| 9 | DFS | Escape a maze: go deep, backtrack at dead ends |
| 10 | Dijkstra | Always drive to the closest unvisited town |
| 11 | Kruskal's MST | Build the cheapest bridges, never a loop |
| 12 | Topological sort | Build in order: only when every prerequisite is done |

## The recipe: one game in seven prompts

Both guided games follow the same seven steps. Copy the structure:

1. **Board:** draw the data with exact sizes, colours and layout.
2. **State:** name the variables exactly as in the pseudocode.
3. **Rules:** the player's move, the right answer as a condition, and what
   happens after a right and after a wrong answer.
4. **Loop:** when a step or pass ends, the edge cases, when the game ends.
5. **Panel:** every variable and counter, updated live.
6. **Pseudocode:** paste the exact code, and say which line lights up when.
7. **Finish:** an end screen with numbers to compare (comparisons, height,
   steps against the best case).

One feature per prompt, check after each one, and use the bug-report
template from PROMPTS.md when something breaks.

## Example: insertion sort, prompt 3 (rules)

```
The player is insertion sort. i starts at 1, key = arr[i] floats
40 px above its slot, and j starts at i - 1.
Add two buttons: "Shift" (keyboard S) and "Insert" (keyboard I).
The correct answer is Shift if j >= 0 and arr[j] > key,
otherwise Insert.
- Right Shift: arr[j+1] = arr[j]. Slide that bar one place right
  in 0.3 s, then j = j - 1.
- Right Insert: drop key into index j + 1 (0.3 s). Then i = i + 1,
  j = i - 1 and lift the next key. When i = n, the game ends.
- Wrong answer: do NOT change the array. Shake the key and show
  a red message, like "5 > 3, so shift 5 right."
Reply with the complete updated file.
```

## Example: binary search, prompt 1 (from Fork in the Road)

```
Turn this game into binary search. Keep the world, the van, the
camera, the HUD style and the animations. Remove the tree, the
junctions and the fork rules.
- arr: 15 sorted different numbers from 1 to 99, shown as 15
  numbered gates in a row along one straight road, 6 units apart,
  smallest on the left.
- target is one of them, shown on the label above the van.
- lo = 0, hi = 14, mid = floor((lo + hi) / 2). The van drives to
  gate mid and stops.
- The player presses ← if target < arr[mid], → if target > arr[mid]
  and Space if target = arr[mid].
- Right ← or →: hi = mid - 1 or lo = mid + 1, and the gates outside
  lo..hi sink into the ground. Right Space: "Found in 3 steps!".
- Wrong: do NOT move. Shake gate mid and show a red message.
Reply with the complete updated file.
```
