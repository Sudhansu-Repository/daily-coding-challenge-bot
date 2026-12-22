export interface Question {
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  statement: string;
  hints: string[];
  answerExplanation: string;
  solutionCode: string;
  complexity: string;
}

export const QUESTION_BANK: Question[] = [
  {
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "easy",
    topic: "Arrays & Hashing",
    statement:
      "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`. Each input has exactly one solution, and you may not use the same element twice.",
    hints: [
      "Brute force checks every pair — O(n²).",
      "For each number, look for `target - num` among the ones you already saw.",
      "A hash map from value to index makes that lookup O(1).",
    ],
    answerExplanation:
      "Walk the array once, keeping a map of value → index seen so far. For each element, check whether `target - num` is already in the map; if yes, return the pair of indices, otherwise store the current value. Total time O(n), space O(n).",
    solutionCode:
      "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}",
    complexity: "O(n) time, O(n) space",
  },
  {
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    difficulty: "easy",
    topic: "Strings",
    statement:
      "Given a string `s`, return true if it is a palindrome considering only alphanumeric characters and ignoring case; otherwise return false.",
    hints: [
      "Filter out non-alphanumeric characters and lowercase everything first.",
      "A palindrome reads the same forwards and backwards.",
      "Two pointers from both ends avoid building a reversed copy.",
    ],
    answerExplanation:
      "Normalise the string by keeping only alphanumeric characters in lowercase, then compare it with its reverse (or use two pointers moving toward the middle). Time and space are O(n).",
    solutionCode:
      "function isPalindrome(s) {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  let l = 0, r = clean.length - 1;\n  while (l < r) {\n    if (clean[l] !== clean[r]) return false;\n    l++; r--;\n  }\n  return true;\n}",
    complexity: "O(n) time, O(n) space",
  },
  {
    slug: "fizzbuzz",
    title: "FizzBuzz",
    difficulty: "easy",
    topic: "Basic",
    statement:
      "Print the numbers 1 to n. For multiples of 3 print \"Fizz\", for multiples of 5 print \"Buzz\", and for multiples of both print \"FizzBuzz\".",
    hints: [
      "Check the combined condition (15) before the single ones.",
      "Avoid building the string with multiple if branches — concat once.",
    ],
    answerExplanation:
      "For each i from 1 to n, build the result string as (i % 3 === 0 ? 'Fizz' : '') + (i % 5 === 0 ? 'Buzz' : '') and fall back to the number itself when both conditions fail. O(n) time, O(1) extra space per line.",
    solutionCode:
      "function fizzBuzz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) {\n    out.push((i % 3 === 0 ? 'Fizz' : '') + (i % 5 === 0 ? 'Buzz' : '') || String(i));\n  }\n  return out;\n}",
    complexity: "O(n) time, O(1) space",
  },
  {
    slug: "reverse-linked-list",
    title: "Reverse a Linked List",
    difficulty: "easy",
    topic: "Linked Lists",
    statement:
      "Given the head of a singly linked list, reverse the list and return the new head.",
    hints: [
      "Keep three pointers: prev, current and next.",
      "Flip one link at a time, then advance all pointers.",
    ],
    answerExplanation:
      "Iterate with `prev = null`. For each node, save `node.next`, point `node.next` at `prev`, then move `prev` and `node` forward. When `node` is null, `prev` is the new head. O(n) time, O(1) space.",
    solutionCode:
      "function reverseList(head) {\n  let prev = null;\n  while (head) {\n    const next = head.next;\n    head.next = prev;\n    prev = head;\n    head = next;\n  }\n  return prev;\n}",
    complexity: "O(n) time, O(1) space",
  },
  {
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    difficulty: "medium",
    topic: "Dynamic Programming",
    statement:
      "Given an integer array `nums`, find the contiguous subarray with the largest sum and return its sum.",
    hints: [
      "The best subarray ending at index i either extends the best one ending at i-1 or starts fresh.",
      "Kadane's algorithm keeps just two numbers as it scans.",
    ],
    answerExplanation:
      "Kadane's algorithm: keep `best` (max sum ending at the current index) and `answer` (max seen). Update `best = max(num, best + num)` each step; O(n) time, O(1) space.",
    solutionCode:
      "function maxSubArray(nums) {\n  let best = nums[0], answer = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    best = Math.max(nums[i], best + nums[i]);\n    answer = Math.max(answer, best);\n  }\n  return answer;\n}",
    complexity: "O(n) time, O(1) space",
  },
  {
    slug: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "medium",
    topic: "Intervals & Sorting",
    statement:
      "Given an array of intervals where `intervals[i] = [start, end]`, merge all overlapping intervals and return the non-overlapping intervals covering the same ranges.",
    hints: [
      "Sorting by start time puts overlapping intervals next to each other.",
      "While the next interval overlaps the current one, extend the current end.",
    ],
    answerExplanation:
      "Sort intervals by start, then sweep: if the next interval's start is ≤ the current end, extend the current end; otherwise emit the current interval and start a new one. O(n log n) time (sorting), O(n) space.",
    solutionCode:
      "function merge(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const out = [intervals[0]];\n  for (const [s, e] of intervals.slice(1)) {\n    const last = out[out.length - 1];\n    if (s <= last[1]) last[1] = Math.max(last[1], e);\n    else out.push([s, e]);\n  }\n  return out;\n}",
    complexity: "O(n log n) time, O(n) space",
  },
  {
    slug: "group-anagrams",
    title: "Group Anagrams",
    difficulty: "medium",
    topic: "Hashing",
    statement:
      "Given an array of strings, group the anagrams together. An anagram is a word or phrase formed by rearranging the letters of another.",
    hints: [
      "Sorted characters are a canonical form for an anagram group.",
      "Use the canonical form as a map key.",
    ],
    answerExplanation:
      "For each word, sort its letters to build a key; push the word into the bucket for that key in a map. Return the map's values. O(n·k log k) time for k = max word length, O(n·k) space.",
    solutionCode:
      "function groupAnagrams(words) {\n  const map = new Map();\n  for (const w of words) {\n    const key = [...w].sort().join('');\n    if (!map.has(key)) map.set(key, []);\n    map.get(key).push(w);\n  }\n  return [...map.values()];\n}",
    complexity: "O(n·k log k) time, O(n·k) space",
  },
  {
    slug: "binary-tree-level-order",
    title: "Binary Tree Level Order Traversal",
    difficulty: "medium",
    topic: "Trees & BFS",
    statement:
      "Given the root of a binary tree, return the level-order traversal of its nodes' values as a list of lists, one list per level.",
    hints: [
      "A queue naturally processes nodes level by level.",
      "Record the queue size before processing a level to know where the level ends.",
    ],
    answerExplanation:
      "BFS with a queue: while the queue is non-empty, take its current length as the level size, pop that many nodes, collect their values and enqueue their children. O(n) time and space.",
    solutionCode:
      "function levelOrder(root) {\n  if (!root) return [];\n  const out = [], queue = [root];\n  while (queue.length) {\n    const level = [];\n    for (let i = 0; i < queue.length; i++) {\n      const node = queue.shift();\n      level.push(node.val);\n      if (node.left) queue.push(node.left);\n      if (node.right) queue.push(node.right);\n    }\n    out.push(level);\n  }\n  return out;\n}",
    complexity: "O(n) time, O(n) space",
  },
  {
    slug: "lru-cache",
    title: "LRU Cache",
    difficulty: "hard",
    topic: "Design",
    statement:
      "Design a data structure that stores key-value pairs with a capacity, supporting `get` and `put` in O(1) average time. When capacity is exceeded, evict the least recently used key.",
    hints: [
      "A hash map gives O(1) lookup; you still need O(1) reordering by recency.",
      "A doubly linked list keeps items ordered by recency with O(1) moves.",
    ],
    answerExplanation:
      "Combine a hash map (key → node) with a doubly linked list where the head is most-recently-used and the tail is least-recently-used. `get` moves the node to the head; `put` inserts or updates, moves to head, and evicts the tail when over capacity. All operations are O(1).",
    solutionCode:
      "class LRUCache {\n  constructor(cap) { this.cap = cap; this.map = new Map(); }\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const node = this.map.get(key);\n    this.map.delete(key); this.map.set(key, node); // refresh recency\n    return node.value;\n  }\n  put(key, value) {\n    if (this.map.has(key)) this.map.delete(key);\n    this.map.set(key, { value });\n    if (this.map.size > this.cap) this.map.delete(this.map.keys().next().value);\n  }\n}",
    complexity: "O(1) average per operation",
  },
  {
    slug: "word-ladder",
    title: "Word Ladder",
    difficulty: "hard",
    topic: "Graphs & BFS",
    statement:
      "Given `beginWord`, `endWord` and a dictionary, return the number of words in the shortest transformation sequence from begin to end, changing one letter at a time with every intermediate word in the dictionary. Return 0 if no such sequence exists.",
    hints: [
      "Treat words as graph nodes; an edge connects words one letter apart.",
      "Shortest path in an unweighted graph is a plain BFS.",
    ],
    answerExplanation:
      "BFS from beginWord level by level; for each word try every single-letter variant and keep those that are in the dictionary and unvisited. The level at which endWord is first reached is the answer. O(N·M·26) time where N = words, M = word length.",
    solutionCode:
      "function ladderLength(begin, end, dict) {\n  const words = new Set(dict);\n  if (!words.has(end)) return 0;\n  let queue = [begin], seen = new Set([begin]), steps = 1;\n  while (queue.length) {\n    const next = [];\n    for (const w of queue) {\n      for (let i = 0; i < w.length; i++) {\n        for (let c = 97; c <= 122; c++) {\n          const cand = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);\n          if (cand === end) return steps + 1;\n          if (words.has(cand) && !seen.has(cand)) { seen.add(cand); next.push(cand); }\n        }\n      }\n    }\n    queue = next; steps++;\n  }\n  return 0;\n}",
    complexity: "O(N·M·26) time, O(N·M) space",
  },
];