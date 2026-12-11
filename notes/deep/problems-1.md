## parking-lot
### The main classes
- `ParkingLot` is the front desk. You ask it to park or unpark a vehicle.
- `ParkingFloor` holds the spots on one level and can find a free one.
- `ParkingSpot` is one space. It knows its size and whether something is in it.
- `Vehicle`, with `Bike`, `Car` and `Truck`, says how big the thing being parked is.
- `ParkingTicket` records which vehicle went where, and when. It is needed to work out the fee.
- `ParkingStrategy` picks a spot (nearest, farthest or best fit). `FeeStrategy` works out the price.

### The tricky part
Two cars can arrive at two gates at the same moment. If both are told that spot 12 is free, both drive to it. Finding a spot and taking it must therefore happen as **one step** that nobody can interrupt. In Java this is done with `synchronized` or a lock. Checking first and booking later, as two separate steps, is the bug interviewers look for.

### Common mistakes
- Putting the fee calculation inside the spot. Prices change often, so keep them in their own class.
- Using one big `if` on the vehicle type everywhere. Let the vehicle say its size and let the spot answer "can this fit?".
- Forgetting what happens when the lot is full.

### Follow-ups, with answers
**How would you add electric charging spots?** Create a spot type that also has a charger. Prefer giving a spot a list of features over a new subclass for every combination.

**Several entry gates?** The gates share one `ParkingLot`, so the locking above already protects you. Locking each spot or floor separately lets more cars be served at once.

**Show free spots live?** Let floors notify a display board whenever a spot is taken or freed, instead of the board asking again and again.

## stack-overflow
### The main classes
- `StackOverflowService` is the single place the outside world calls.
- `Content` is anything written by a user. `Post` adds voting, and `Question` and `Answer` build on it. `Comment` is content that cannot be voted on.
- `User` holds a reputation score.
- `Tag` groups questions.
- `ReputationManager` listens for votes and accepted answers and updates reputation.
- `SearchStrategy` has one class each for searching by keyword, tag and user.

### The tricky part
Reputation depends on what happens to posts, but a post should not need to know the reputation rules. So the post only announces "I was upvoted". `ReputationManager` hears that and decides the points. This is the Observer pattern. Changing the points, or adding badges, then touches no post code.

### Common mistakes
- Letting a user vote many times on the same post. Remember who voted and how.
- Not handling a changed vote: switching from up to down must first undo the old points.
- Allowing anyone to accept an answer. Only the person who asked may do it.

### Follow-ups, with answers
**How would you add badges?** Write another observer that listens to the same events and awards badges when a count is reached.

**Search with millions of questions?** Checking every question one by one is too slow. Keep an index from each word and tag to the questions that contain it, or hand search to a search engine.

**Stop vote spam?** Limit votes per user per day and require a minimum reputation to downvote.

## vending-machine
### The main classes
- `VendingMachine` holds the money inserted and the current state.
- `VendingMachineState` has one class for each stage: idle, has money, item selected and dispensing.
- `Inventory` tracks how many of each item are left.
- `Item` has a name and a price. `Coin` lists the money the machine accepts.

### The tricky part
The same button must behave differently at different times. Pressing "dispense" before paying should do nothing useful. You could write `if` checks in every method, but they soon become tangled. Instead each stage is its own class that answers every button in its own way, and moves the machine to the next stage. This is the State pattern.

### Common mistakes
- Forgetting the refund path when the item is sold out or the buyer cancels.
- Reducing stock before checking that enough money was paid.
- Using decimals such as `float` for money. Count in the smallest unit (cents or paise) with whole numbers.

### Follow-ups, with answers
**Return change with limited coins?** Keep a count of each coin. Start with the largest coin and work down. With unusual coin values that can fail, and then you need to try combinations. Refuse the sale if exact change is impossible.

**Add card payment?** Put a payment interface in front of the money handling, with a coin version and a card version.

**What if the motor jams?** Do not reduce stock or keep the money until the item is confirmed as dropped. Refund otherwise.

## logging-framework
### The main classes
- `Logger` is what your code calls: `info`, `error` and so on.
- `LogManager` creates loggers and shuts them down cleanly.
- `LogMessage` is one entry: text, level and time.
- `LogLevel` orders messages from debug upwards, so less important ones can be ignored.
- `LogAppender` decides **where** a message goes (console or file). `LogFormatter` decides **how** it looks.
- `AsyncLogProcessor` writes messages in the background.

### The tricky part
Writing to a file is slow, and your program should not wait for it. So the logger puts each message in a queue and returns at once. A separate worker takes messages from the queue and writes them. The catch: when the program stops, messages may still be waiting, so shutdown must empty the queue first.

### Common mistakes
- Building an expensive message and then throwing it away because the level is too low. Check the level first.
- Letting two threads write into the same file at once, which mixes up lines.
- Letting a failing logger crash the application.

### Follow-ups, with answers
**What if logs arrive faster than they can be written?** Give the queue a size limit, then choose: make callers wait, or drop low-level messages and count how many were dropped.

**Rotate log files?** Make an appender that starts a new file when the current one passes a size or the date changes.

**Different levels for different parts of the app?** Give each logger its own level, falling back to the parent's when it has none.

## traffic-signal
### The main classes
- `TrafficControlSystem` manages all the intersections.
- `IntersectionController` runs the cycle for one crossing.
- `TrafficLight` is one signal for one direction.
- `SignalState` has red, yellow and green classes. `IntersectionState` says which pair of roads currently has the green.
- `TrafficObserver` and `CentralMonitor` get told when lights change.

### The tricky part
The one rule that must never break: crossing roads cannot both be green. If every light ran its own timer, they could drift apart and break it. So one controller drives all four lights in order: green, yellow, red, and only then the other road's green.

### Common mistakes
- Going straight from green to red with no yellow.
- Hard-coding the durations. They differ between crossings and times of day.
- Having no safe fallback if the controller stops.

### Follow-ups, with answers
**Ambulance priority?** Add an emergency state. It safely turns the other road yellow then red, gives green to the ambulance's road, and returns to the normal cycle. The code on this site does not include this.

**Adjust timing to traffic?** Read sensor counts and let a timing strategy choose the green duration within fixed minimum and maximum limits.

**Pedestrian crossing?** Add a walk phase when all vehicle lights are red.

## coffee-vending-machine
### The main classes
- `CoffeeVendingMachine` takes the order and the money.
- `Coffee`, with `Espresso`, `Latte` and `Cappuccino`, describes each drink and its ingredients.
- `CoffeeFactory` creates the right drink for the choice made.
- `CoffeeDecorator`, with extra sugar and caramel syrup, adds toppings.
- `Inventory` tracks beans, milk, sugar, water and syrup.
- `VendingMachineState` classes cover ready, selecting, paid and out of ingredients.

### The tricky part
Toppings can be combined freely. A class for every combination (`LatteWithSugarAndCaramel`) would multiply quickly. A decorator wraps a coffee and adds its own price and ingredient, then looks like a coffee itself, so you can wrap it again. Two toppings are just two wrappers.

### Common mistakes
- Checking ingredients for the base drink and forgetting the toppings.
- Deducting some ingredients, then finding another has run out. Check everything first, then deduct everything.
- Taking money for a drink that cannot be made.

### Follow-ups, with answers
**Add a new drink without editing the factory?** Keep a map from drink name to a function that creates it, and register new drinks into the map.

**Alert when ingredients run low?** Let the inventory notify an observer when a stock level drops below a limit.

**Two users at once?** One physical machine makes one drink at a time. If several screens share it, lock the check-and-deduct step.

## task-management-system
### The main classes
- `TaskManagementSystem` is the entry point for users, lists and tasks.
- `Task` holds the title, due date, priority, assignee, subtasks and comments. It is built with a builder because many fields are optional.
- `TaskList` groups tasks.
- `TaskState` classes (to do, in progress, done) control which moves are allowed.
- `TaskSortStrategy` sorts by due date or priority.
- `TaskObserver` and `ActivityLogger` record what happened.

### The tricky part
A task has rules about moving between states. For example, completing something that was never started may not make sense. Putting these rules in state classes means the task simply asks its current state, "can I do this?".

### Common mistakes
- A constructor with ten parameters. A builder is far easier to read.
- Letting any code set the status directly, which skips the rules.
- Deleting a task and leaving it listed under its user.

### Follow-ups, with answers
**Recurring tasks?** Store the repeat rule. When one copy is completed, create the next one with a new due date.

**Dependencies between tasks?** Give each task a list of tasks it waits for, block starting until they are done, and reject any link that would create a loop.

**Reminders?** A scheduled job checks for tasks due soon and sends notifications.

## atm
### The main classes
- `ATMSystem` is the machine and holds its current state.
- `ATMState` classes: idle, has card, authenticated.
- `Card` and `Account` are the customer's details. `BankService` checks the PIN and changes balances.
- `CashDispenser` hands out notes using a chain of `NoteDispenser` objects for 100, 50 and 20.

### The tricky part
To pay out 270, the 100 dispenser gives two notes and passes 70 on. The 50 dispenser gives one and passes 20. The 20 dispenser finishes. Each link only knows its own note and the next link. This is Chain of Responsibility. Always **check the amount can be made before taking money** from the account.

### Common mistakes
- Debiting the account and then failing to give cash.
- Letting the ATM itself store balances. The bank is the source of truth.
- Allowing unlimited PIN attempts.

### Follow-ups, with answers
**What if the cash jams after debiting?** Record the transaction as pending and reverse it if the dispenser reports failure.

**Two people withdrawing from a joint account?** The balance check and the debit must be one locked step in the bank.

**Add a new note, such as 200?** Add one dispenser and place it in the chain. Note that taking the largest note first can fail for some amounts, so a check that tries alternatives is safer.

## linkedin
### The main classes
- `LinkedInSystem` is the entry point.
- `Member` has a `Profile` with `Experience` and `Education`.
- `Connection` is a request between two members, with a status such as pending or accepted.
- `Post`, `Comment` and `Like` make up activity. `NewsFeed` shows it.
- Separate services handle connections, the feed, notifications and search.

### The tricky part
A connection is not just a list of friends. It has a life of its own: sent, then accepted, rejected or withdrawn. Modelling it as its own object lets you store who asked, when, and what happened.

### Common mistakes
- One giant class that does profiles, feed, search and messaging.
- Allowing duplicate requests, or a request to yourself.
- Adding the connection on only one side.

### Follow-ups, with answers
**Feed for a member with many connections?** Either collect posts when the feed is opened (simple, slow to read), or push each new post into followers' feeds (fast to read, costly for popular members). Large systems mix both.

**Mutual connections?** Intersect the two members' connection sets.

**Suggest people?** Start with friends of friends, ranked by how many connections you share.

## lru-cache
### The main classes
- `LRUCache` offers `get` and `put` and has a fixed capacity.
- `Node` holds one key and value, with links to the previous and next node.
- `DoublyLinkedList` keeps nodes in order of use: newest at the front, oldest at the back.

### The tricky part
You need two things to be fast at once: **finding** a key and **reordering** by recent use. A hash map finds quickly but has no order. A linked list has order but finds slowly. Use both: the map points from a key straight to its node, and the list can move that node to the front in one step. It must be *doubly* linked so a node can be removed without searching for its neighbour.

### Common mistakes
- Not moving a node to the front on `get`. Reading counts as using.
- Removing the oldest node from the list but leaving its key in the map.
- Forgetting that updating an existing key must not evict anything.

### Follow-ups, with answers
**Make it thread safe?** Even `get` changes the order, so a simple read/write lock does not help much. One lock around both operations is correct; splitting the cache into several smaller ones reduces waiting.

**Add expiry times?** Store an expiry on each node and treat an expired node as missing.

**LFU instead?** Track how often each key is used, and keep a list of keys for every count so the least used is found quickly.

## tic-tac-toe
### The main classes
- `TicTacToeSystem` creates games and keeps the scoreboard.
- `Game` runs one match: whose turn it is and what state it is in.
- `Board` is a grid of `Cell` objects. `Player` has a `Symbol`, X or O.
- `WinningStrategy` has separate classes for rows, columns and diagonals.
- `GameState` classes cover in progress, won and draw.
- `Scoreboard` listens for the result.

### The tricky part
Checking for a winner. After each move, the game asks each winning strategy "does anyone have a full line?". If none says yes and the board is full, it is a draw. Check for a win **before** a draw, because the last empty square can still complete a line.

### Common mistakes
- Allowing a move on a filled cell or outside the board.
- Switching turns even when the move was invalid.
- Accepting moves after someone has already won.

### Follow-ups, with answers
**Detect a win quickly on a large board?** Keep a running total for each row, column and diagonal: add 1 for X and subtract 1 for O. A total of N or -N is a win, so each move needs only a few additions.

**Add a computer player?** Give players a "choose move" method. The computer can pick a random empty cell, or use minimax to play perfectly on 3x3.

**Undo a move?** Keep a stack of moves and clear the last cell.

## pub-sub-system
### The main classes
- `PubSubService` creates topics and takes subscriptions and messages.
- `Topic` keeps its subscriber list and sends messages to them.
- `Message` is what is sent.
- `Subscriber` is an interface. Anything with `onMessage` can listen, such as the news and alert subscribers.

### The tricky part
The sender must not know who is listening, and one slow listener must not delay the rest. So delivery runs on separate threads. That raises a new question about **order**: messages sent one after another can arrive out of order unless each subscriber has its own queue.

### Common mistakes
- Changing the subscriber list while looping over it.
- Letting one subscriber's error stop delivery to the others.
- Never shutting down the worker threads.

### Follow-ups, with answers
**A subscriber is offline?** Store messages and remember the last one each subscriber confirmed, then resend from there.

**Guarantee delivery?** Require an acknowledgement and retry. This means a message may arrive twice, so subscribers should cope with repeats.

**Filter messages?** Let a subscriber register a condition that the topic checks before sending.

## elevator-system
### The main classes
- `ElevatorSystem` receives calls from floors and from inside cabins.
- `Elevator` runs on its own thread, moving floor by floor.
- `Request` says which floor, and whether it came from the hall or the cabin.
- `ElevatorState` classes: idle, moving up and moving down.
- `ElevatorSelectionStrategy` chooses which lift answers a call.
- `ElevatorDisplay` shows each lift's position.

### The tricky part
A lift should not jump to whoever pressed first. It should keep going in one direction, serving every request on the way, then turn around. Keeping upward and downward stops in two sorted sets makes "what is my next floor?" easy.

### Common mistakes
- Serving requests strictly in the order received, so the lift zig-zags.
- Choosing the nearest lift even when it is moving away.
- Several threads changing the request set without protection.

### Follow-ups, with answers
**Weight limit?** The cabin reports its load; when full it skips hall calls but still serves cabin requests.

**Peak hours?** Swap in a different selection strategy, for example sending idle lifts back to the ground floor in the morning.

**Maintenance mode?** Add a state that accepts no new requests.
