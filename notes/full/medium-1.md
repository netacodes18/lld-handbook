=== p-atm
An ATM looks simple from the outside: insert a card, type a PIN, take cash. Underneath there are rules about who you are, what the bank allows and what the machine physically holds. This problem is a good example of keeping those three worlds apart.

### What are we building?
A machine that lets a customer insert a card, enter a PIN, and then check a balance, withdraw cash or deposit money. The machine holds a limited supply of notes. The money itself belongs to the bank, not the machine.

Think of the ATM as a polite messenger. It collects your request, asks the bank whether it is allowed, and then hands over cash from its own drawer.

### Questions to ask first
- Which operations are needed? Here: balance, withdraw and deposit.
- Which notes does the machine hold, and how many?
- How many PIN attempts are allowed?
- What if the machine has plenty of money in total but cannot make the exact amount?
- What if the cash jams after the bank has taken the money?

### Finding the classes
**`ATMSystem`** is the machine. It holds the current state and the card that was inserted.

**`BankService`** knows accounts, cards and PINs. The ATM never touches balances itself; it asks the bank. This mirrors reality, where the machine is only a terminal.

**`Account`** holds a balance and uses `synchronized` for deposits and withdrawals, so two operations cannot corrupt it.

**`Card`** has a number and a PIN.

**`CashDispenser`** controls the physical notes, using a chain of **`NoteDispenser`** objects.

### The machine has stages
The ATM can only do some things at some times. You cannot enter a PIN before inserting a card. Three **State** classes capture this:

| State | What it accepts | What happens next |
|---|---|---|
| Idle | insert card | goes to "has card" |
| Has card | enter PIN | correct: authenticated. Wrong: card ejected, back to idle |
| Authenticated | choose an operation | does it, then ejects the card |

The machine passes every action to its current state, so each state class only contains the few rules that apply at that moment.

### Paying out the right notes
Suppose the machine has $100, $50 and $20 notes and you ask for $270. A **Chain of Responsibility** solves this neatly. Each link handles its own note and passes the leftover to the next:

1. The $100 link gives two notes (200) and passes 70 on.
2. The $50 link gives one note (50) and passes 20 on.
3. The $20 link gives one note and the amount is finished.

Each link also knows how many notes it has left. If the $100 drawer holds only one note, it gives one and passes 170 along.

### Check first, then act
Before taking money from the account, the machine asks the chain `canDispense(amount)`. If the answer is no, it stops with an error and nothing has changed. Only then does it debit the account and dispense. If dispensing fails after the debit, the code **puts the money back** into the account. Order matters here: you never want to have taken money you cannot hand over.

### Things this code does not handle
- A wrong PIN ejects the card at once. There is no attempt counter and no card blocking.
- Balances use `double`. Real systems store money as whole cents, because decimals are inexact.
- The chain takes the largest notes first. That is not always possible: with only $50 and $20 notes, $60 works (3 x $20) but largest-first would try $50 and fail. The code checks first, so it would refuse a withdrawal that could have been made.
- The machine handles one customer at a time and its state is not protected against two threads.
- Card numbers and PINs are stored as plain text.

### Common mistakes
- Debiting the account before checking the machine can pay.
- Letting the ATM keep balances.
- Writing one long method full of `if (hasCard && pinEntered)` checks.

### Extending it
**A new note value.** Add one dispenser class and place it in the chain.

**Daily limits.** Ask the bank for today's total before approving.

**Receipts.** Create a transaction record after each operation, which also gives you an audit trail.

### Interview questions
**Why State instead of boolean flags?** Flags such as `hasCard` and `isAuthenticated` can combine into impossible situations. States make illegal combinations impossible.

**What is the weakness of the chain?** It tries the largest note first and never backtracks.

**How do you make withdrawals safe for a joint account?** The balance check and the debit must happen as one locked step in the bank.

=== p-linkedin
LinkedIn is a professional social network: profiles, connections, posts and a news feed. It is a good test of keeping a large system organised, because it is easy to end up with one enormous class.

### What are we building?
Members register and keep a profile with experience and education. They send connection requests, which the other person can accept. Members write posts that others can like and comment on, and each member sees a feed made from their connections' posts. They get notifications about requests and activity, and can search for other members by name.

### Questions to ask first
- Are connections two-way (as on LinkedIn) or one-way (as on a follow network)?
- How should the feed be ordered?
- Can a request be withdrawn or rejected?
- Which events create notifications?

### Finding the classes
The code splits the work into **services**, each with one job, and a facade in front:

| Class | Job |
|---|---|
| `LinkedInSystem` | the single entry point |
| `ConnectionService` | sending and accepting requests |
| `NewsFeedService` | storing posts and building feeds |
| `NotificationService` | delivering notifications |
| `SearchService` | finding members by name |

Data classes are `Member`, `Profile` (with `Experience` and `Education`), `Post`, `Comment`, `Like`, `Connection` and `Notification`.

### A connection is its own object
When Asha asks to connect with Ravi, the system creates a **`Connection`** with a status (`PENDING`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`) and stores it under a request ID. Ravi accepts by quoting that ID. Only then does the service add each member to the other's list, so the link becomes two-way.

Treating the request as an object gives it a life of its own. You can say who asked, when, and what happened to it, which a plain list of friends cannot.

### Likes and comments reach the author
A `Post` extends a `Subject`, and its author is added as an observer when the post is created. Liking or commenting creates a notification and tells the observers, so the author hears about it. This is the **Observer** pattern, and the post does not need to know how a notification is shown.

### Building the feed
For the member asking, the feed service collects every post by each of their connections, then sorts them through a **Strategy** (`FeedSortingStrategy`). Right now the only strategy is chronological, but a "most popular first" strategy would be a new class.

### Things this code does not handle
- Nothing stops a duplicate request, or a request to yourself.
- Statuses `REJECTED` and `WITHDRAWN` exist, but there are no methods that set them.
- Your own posts do not appear in your feed, only your connections'.
- Feeds are built by scanning every connection's posts on each view. That is fine for a demo and slow for thousands of connections.
- Searching compares every member's name.

### Common mistakes
- One big class doing profiles, feed, search and messaging.
- Adding the connection to one member only.
- Sorting the feed inside the feed class, which hides the choice.

### Extending it
**Recommendations.** Suggest friends of friends, ranked by how many connections you share.

**Faster feeds.** Pre-compute a feed for each member when a post is created, and trade storage for read speed.

**Privacy.** Give each post a visibility and filter the feed by it.

### Interview questions
**Why a facade at the front?** Callers deal with one object and do not need to know the services exist.

**How would you find mutual connections?** Intersect the two members' connection sets.

**Pull or push for feeds?** Pull (build at read time) is simple but slow for popular members; push (build at write time) is fast to read and costly to write. Large systems mix both.

=== p-lru-cache
A cache keeps recent answers close at hand so you do not repeat slow work. An LRU cache has limited room, so when it is full it throws away the item that has gone unused the longest. This problem is mainly about **data structures**: it asks you to make two operations fast at once.

### What are we building?
A fixed-size store with two main actions:

- `get(key)` returns the value, or nothing, and counts as using the key.
- `put(key, value)` stores or updates a value. If the store is full, the **least recently used** entry is removed first.

Both must take constant time, no matter how many items are stored.

Think of a small desk. You keep the papers you used most recently on top. When the desk is full and you need space, you throw away the paper at the bottom.

### Why it is hard
Two needs pull in different directions.

- To **find** a key quickly you want a hash map.
- To know which item is **oldest** you need an order, and every access must move an item to the "newest" end.

A plain map has no order. A plain list has an order but finding a key means searching it. Neither alone gives constant time for both.

### The solution: use both
**A hash map** takes a key straight to its node. **A doubly linked list** keeps the nodes in order, newest at the front and oldest at the back.

```
head <-> [newest] <-> ... <-> [oldest] <-> tail
```

The map points into the list, so you can reach any node instantly and then move it in a few steps.

### Why doubly linked
To remove a node from the middle you must change its neighbours' links. With a doubly linked list the node knows both neighbours, so removal is two assignments. A singly linked list would force a search to find the previous node.

### Dummy head and tail
The list has two fake nodes at each end. They never hold data, but they mean every real node always has a neighbour on both sides. Without them, adding or removing at the ends needs special cases for "is this the first node?", which are a common source of bugs.

### Following the operations
**`get`:** look up the node in the map. If missing, return nothing. Otherwise move it to the front and return its value.

**`put` for an existing key:** update the value and move the node to the front.

**`put` for a new key:** if the cache is full, remove the last real node from the list and its key from the map. Then add the new node at the front and register it in the map.

Notice the order on eviction: you need to delete from **both** structures. Forgetting the map entry leaves a ghost key pointing at a dead node.

### Thread safety
Every public method is `synchronized`. Even `get` changes the order, so it cannot be treated as a read-only action. One lock around the whole cache is simple and correct, though only one thread works at a time. For heavy use, split the cache into several smaller ones by key.

### Common mistakes
- Forgetting that reading counts as use.
- Evicting from the list and leaving the key in the map.
- Treating an update to an existing key as a new entry and evicting something unnecessarily.
- Not using dummy nodes and then breaking on one-item caches.

### Extending it
**Expiry times.** Store an expiry on each node and treat an expired one as missing.

**LFU instead.** Evict the least **frequently** used by tracking counts.

**Generic types.** The class already uses `K` and `V`, so it works for any key and value.

### Interview questions
**What are the time complexities?** Constant for `get` and `put`.

**Why not use Java's `LinkedHashMap`?** It can do this with `removeEldestEntry` and access order, and you should say so. Interviewers ask for it by hand to test your understanding.

**What if capacity is 1?** The dummy nodes keep the code working without special cases.

=== p-tic-tac-toe
Tic Tac Toe is small enough to finish in a short time, yet it contains most of the ideas that bigger board games need: players, a board, turns, a win rule and an end state.

### What are we building?
Two players take turns placing X and O on a 3x3 grid. The first to fill a row, column or diagonal wins. If the grid fills with no winner, it is a draw. A scoreboard remembers who has won.

### Questions to ask first
- Is the board always 3x3, or N x N?
- Can a game be undone, or restarted?
- Do scores last between games?
- Should there be a computer player?

### Finding the classes
- **`TicTacToeSystem`** creates games and owns the scoreboard.
- **`Game`** runs one match: the board, both players and whose turn it is.
- **`Board`** is a grid of **`Cell`** objects. It checks that a position is valid before placing a symbol.
- **`Player`** has a name and a **`Symbol`** (X or O).
- **`WinningStrategy`** has three implementations for rows, columns and diagonals.
- **`GameState`** has classes for in progress, winner and draw.
- **`Scoreboard`** listens for finished games.

### Checking for a win with strategies
After every move, the game asks each strategy in turn: "does this player have a complete line?"

```java
for (WinningStrategy strategy : winningStrategies) {
    if (strategy.checkWinner(board, player)) return true;
}
return false;
```

Each strategy is a few lines. If you invented a new rule (say, four corners also win), you would add a class and one entry in the list, and nothing else changes.

### The game is in a stage
`InProgressState` handles a move like this:

1. Is it this player's turn? If not, throw an error.
2. Place the symbol (the board rejects out-of-range or occupied cells).
3. If the player now has a line, record the winner and move to `WinnerState`.
4. Otherwise, if the board is full, it is a draw.
5. Otherwise, switch players.

Once a game is finished, `WinnerState` and `DrawState` simply refuse any further move. You do not need an `if (gameOver)` check scattered through the code.

Note the order of steps three and four. **A win must be checked before a draw**, because the last square on a full board can also complete a line.

### Invalid moves do not cost a turn
The board throws an error for a bad move before the code reaches `switchPlayer()`. So a player who picks an occupied cell is simply asked to try again.

### The scoreboard as an observer
The game announces when its status leaves "in progress". The scoreboard listens and adds a point for the winner. The game does not know scores exist, which is the **Observer** pattern at work.

### Things to notice
- The board is fixed at 3x3 in `Game`'s constructor, though `Board` itself accepts any size.
- Draws are not recorded on the scoreboard, only wins.
- Each win check scans a full row, column or diagonal. That is cheap for 3x3 and slow for very large boards.

### Common mistakes
- Not rejecting moves from the wrong player.
- Switching turns after an invalid move.
- Testing for a draw before a win.
- Hard-coding the board size in many places.

### Extending it
**N x N and fast wins.** Keep a running total for each row, column and both diagonals, adding 1 for one player and subtracting 1 for the other. A total of N or -N is a win, so each move needs only a few additions.

**A computer player.** Give players a `chooseMove` method. A computer can pick a random empty cell, or use minimax to play perfectly.

**Undo.** Keep a stack of moves and clear the last cell.

### Interview questions
**Why strategies for winning?** Each rule is separate, testable and replaceable.

**Why states?** They remove the need to check "is the game over?" in every method.

**What is the cost of checking a win?** Checking all lines is linear in the board size per move. The running-total trick reduces it to constant.
