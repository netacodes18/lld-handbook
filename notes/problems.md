## parking-lot
Run a multi-floor garage: give each arriving vehicle a spot, hand out a ticket, and charge when it leaves.

### Ask first
- Which vehicle sizes exist, and may a small vehicle use a larger spot?
- Is the fee flat, hourly or per vehicle type?
- Are there several entry gates working at once?

### Requirements
- Several floors, each with spots of set sizes
- Park, issue a ticket, unpark and calculate the fee
- Show free spots per floor

### Key design decisions
- `ParkingStrategy` (nearest, farthest, best fit) keeps spot selection swappable.
- `FeeStrategy` does the same for pricing.
- Spot operations are synchronized, so two gates cannot fill one spot.
- `ParkingLot` is a singleton that owns floors and active tickets.

### Follow-ups
- What if finding a spot and taking it are separate steps and another car gets there first?
- How would you add reserved or charging spots?

## stack-overflow
A question-and-answer site where votes and accepted answers build each author's reputation.

### Ask first
- Which actions change reputation, and by how much?
- Can a user change or withdraw a vote?
- What must search cover?

### Requirements
- Ask, answer, comment, tag and vote
- The asker can accept an answer
- Search by keyword, tag or user

### Key design decisions
- `Question` and `Answer` share a `Post` base that handles voting.
- Posts publish events and `ReputationManager` listens, so scoring rules stay out of the model.
- Each way of searching is a `SearchStrategy`.
- Voting is synchronized and reputation is atomic.

### Follow-ups
- Add badges without touching `Post`.
- How would search work with millions of questions?

## vending-machine
A machine that takes coins, lets the buyer pick an item, dispenses it and returns change.

### Ask first
- Coins only, or notes and cards too?
- What happens if exact change is not available?
- Can the buyer cancel part-way?

### Requirements
- Track items, prices and stock
- Insert coins, select, dispense, return change
- Refund on cancel

### Key design decisions
- The State pattern (idle, item selected, has money, dispensing) rejects actions that make no sense right now.
- `Coin` is an enum with its value built in.
- `Inventory` is separate from the transaction logic.

### Follow-ups
- This code does no locking. What would break with two threads?
- It tracks a balance, not coin stock. How would you make real change?

## logging-framework
A small library that applications call to write messages at different severity levels to different places.

### Ask first
- Which destinations are needed on day one?
- May logging ever block the caller?
- Is configuration per logger or global?

### Requirements
- Levels from DEBUG to FATAL with a minimum threshold
- Pluggable destinations and message formats
- Safe to call from many threads

### Key design decisions
- `LogAppender` and `LogFormatter` interfaces separate where a message goes from how it looks.
- `AsyncLogProcessor` writes on an executor so callers are not held up by I/O.
- `LogManager` keeps one `Logger` per name in a concurrent map.

### Follow-ups
- What happens to queued messages on shutdown or when the queue grows without limit?
- Add file rotation.

## traffic-signal
Coordinate the lights at one or more intersections so crossing directions never both get green.

### Ask first
- How many approaches, and are there turn arrows?
- Fixed timings or sensor driven?
- Must emergency vehicles pre-empt the cycle?

### Requirements
- Cycle green, yellow, red with configurable durations
- Opposite directions move together
- Report changes to a monitor

### Key design decisions
- Two levels of State: one for each light's colour, one for which axis has the intersection.
- Each `IntersectionController` runs on its own thread, built with a builder.
- `CentralMonitor` observes changes.

### Follow-ups
- Emergency handling is not in this code. Where would it interrupt the cycle safely?
- How would you add an all-red safety gap?

## coffee-vending-machine
Brew a chosen drink with optional extras, take payment and keep an eye on ingredients.

### Ask first
- Which drinks and extras, and how are extras priced?
- What happens when one ingredient runs out?
- One user at a time?

### Requirements
- Select a drink and extras, pay, receive coffee and change
- Check and deduct ingredient stock
- Allow cancelling

### Key design decisions
- A factory creates the base drink and decorators add caramel or sugar.
- `Coffee.prepare` is a template method: shared steps, drink-specific condiments.
- Machine behaviour lives in state classes.
- `Inventory.deductIngredients` is synchronized.

### Follow-ups
- Checking stock and deducting it are separate calls. Is that safe?
- Add a low-stock alert.

## task-management-system
A to-do tracker where tasks have owners, priorities, due dates, subtasks and a history.

### Ask first
- Which status changes are allowed?
- Can tasks nest?
- Are reminders in scope?

### Requirements
- Create, assign, update and delete tasks
- Search and sort by priority or due date
- Keep an activity log

### Key design decisions
- `TaskState` classes control moves between to-do, in progress and done.
- A builder handles the many optional fields.
- Sorting is a strategy, and `ActivityLogger` observes changes.

### Follow-ups
- Add reminders. Who triggers them?
- Should completing a parent require its subtasks to be done?

## atm
A cash machine that authenticates a card, then checks balances, takes deposits and pays out notes.

### Ask first
- Which note denominations, and what if they run low?
- Is the bank a remote service that can fail?
- How many wrong PINs are allowed?

### Requirements
- Insert card, enter PIN, choose an operation, eject
- Withdraw, deposit and check balance

### Key design decisions
- State classes (idle, has card, authenticated) guard each action.
- Note dispensing is a Chain of Responsibility from 100s to 50s to 20s.
- `BankService` hides account handling, and account updates are synchronized.

### Follow-ups
- The bank debits but dispensing fails. How do you recover?
- Does taking the largest note first always find a valid combination?

## linkedin
A professional network with profiles, connection requests, posts, a feed and notifications.

### Ask first
- Which features matter in this session? The full product is far too big.
- How is the feed ordered?

### Requirements
- Register and build a profile
- Send and accept connections
- Post, like, comment and see a feed
- Search members by name

### Key design decisions
- Separate services for connections, feed, notifications and search.
- Posts and members use Observer for notifications.
- Feed ordering is a strategy, chronological here.

### Follow-ups
- Messaging and job posts are not in this code. Model one of them.
- Would you build feeds when posting or when reading?

## lru-cache
A fixed-size key-value store that evicts whatever was used least recently.

### Ask first
- What should a miss return?
- Is it shared between threads?
- Do entries expire by time as well?

### Requirements
- `get` and `put` in constant time
- Evict the least recently used entry when full

### Key design decisions
- A hash map finds nodes and a doubly linked list keeps usage order.
- `get`, `put` and `remove` are synchronized: simple and correct, but one lock for everything.

### Follow-ups
- Reduce contention with sharding. What happens to strict LRU order?
- Swap in LFU eviction behind the same interface.

## tic-tac-toe
Two players mark a grid in turn until someone lines up their symbol or the board fills.

### Ask first
- Always 3x3, or N x N?
- Do scores persist across games?

### Requirements
- Validate moves and turns
- Detect a win or draw
- Keep a scoreboard

### Key design decisions
- Row, column and diagonal checks are separate `WinningStrategy` classes.
- Game state objects refuse moves after the end.
- The scoreboard observes the game.

### Follow-ups
- Detect a win in constant time on a large board.
- Add a computer opponent.

## pub-sub-system
Publishers send messages to named topics and every subscriber of a topic receives them.

### Ask first
- Is delivery order important?
- Must messages survive a restart or a slow subscriber?

### Requirements
- Create topics, subscribe, unsubscribe, publish
- Deliver to all current subscribers concurrently

### Key design decisions
- `Subscriber` is a one-method interface.
- Topics hold subscribers in a copy-on-write set, so publishing is safe during changes.
- Delivery runs on an executor so publishers do not wait.

### Follow-ups
- Does a thread pool preserve message order per subscriber?
- Add retries and replay.

## elevator-system
Control several lifts: pick one for each hall call and have it serve floors sensibly.

### Ask first
- How many cars and floors?
- Is there a weight limit?
- Optimise for waiting time or energy?

### Requirements
- Hall calls and in-car floor selection
- Choose a car and move it through its requests

### Key design decisions
- Each elevator is its own thread.
- Idle, moving up and moving down states decide how requests are accepted.
- Car selection is a strategy (nearest first), and displays observe movement.

### Follow-ups
- Capacity limits are not enforced here. Where would they go?
- How do you stop a far floor from waiting forever?

## car-rental-system
Let customers search a fleet, reserve a car for dates, and pay.

### Ask first
- Several branches, or one?
- Can reservations be changed?
- When is payment taken?

### Requirements
- Search by type, price and dates
- Reserve and cancel without double booking
- Pay by card or PayPal

### Key design decisions
- `PaymentProcessor` hides the payment method.
- Making and cancelling reservations is synchronized.
- Availability should come from overlapping date ranges, not only a car's status.

### Follow-ups
- Locking the whole system limits throughput. Lock per car instead.
- Add late-return fees.

## online-auction-system
Sellers list items for a limited time, buyers bid, and the highest bid wins when time runs out.

### Ask first
- Is there a reserve price or minimum increment?
- Are late bids allowed to extend the auction?

### Requirements
- Create timed auctions and place bids
- Notify bidders when outbid and at close

### Key design decisions
- `placeBid` and `endAuction` are synchronized on the auction, so a bid cannot slip in after closing.
- A scheduler ends auctions.
- Users observe the auctions they bid on.

### Follow-ups
- Add automatic bidding up to a maximum.
- What if the server restarts before an auction closes?

## hotel-management-system
Handle room search, booking, check-in, check-out and billing for a hotel.

### Ask first
- Is booking by room or by room type?
- Which extras can be added to a stay?
- Which cancellation rules apply?

### Requirements
- Find rooms by type, style and availability
- Book, check in, check out and pay
- Notify guests

### Key design decisions
- Search criteria combine with the Specification pattern.
- Room states block impossible moves such as checking into a room under maintenance.
- Decorators add breakfast or spa charges, and a facade gives staff one entry point.

### Follow-ups
- How do date ranges fit with a single room state?
- Prevent two guests booking the last room.

## digital-wallet-service
Hold users' money in accounts, link payment methods and move funds, across currencies.

### Ask first
- Who sets exchange rates, and when?
- Do transfers need to be reversible?

### Requirements
- Create users, accounts and payment methods
- Transfer funds with a transaction history
- Reject overdrafts

### Key design decisions
- Money uses `BigDecimal`, never floating point.
- `transferFunds` is synchronized so debit and credit happen together.
- `PaymentMethod` is extended by card and bank account.

### Follow-ups
- One global lock is slow. Lock two accounts without deadlocking.
- Make a repeated request charge only once.

## airline-management-system
Search flights, book seats, take payment and handle cancellation.

### Ask first
- One-way only, or connections too?
- Is a seat held while paying?

### Requirements
- Search by origin, destination and date
- Reserve seats, pay, cancel

### Key design decisions
- Search, booking and payment are separate components.
- Seat reservation on a flight is synchronized.
- Seat, booking and payment statuses are explicit enums.

### Follow-ups
- Expire unpaid holds.
- Crew and baggage are not modelled. Where would they attach?

## library-management-system
Track items and their physical copies as members borrow, return and place holds.

### Ask first
- Loan length and limit per member?
- Are there fines?

### Requirements
- Catalogue books and magazines with multiple copies
- Check out, return, hold
- Search by title or author

### Key design decisions
- `LibraryItem` (the work) is separate from `BookCopy` (the thing on the shelf).
- Copy states: available, checked out, on hold.
- Members observe items to hear when one frees up.

### Follow-ups
- Where would you enforce borrowing limits?
- Make holds a queue with expiry.

## social-networking-service
A friends-based network with posts, likes, comments and a news feed.

### Ask first
- Friendship or one-way follow?
- Who can see a post?

### Requirements
- Add friends, post, like, comment
- Show a newest-first feed
- Notify on activity

### Key design decisions
- A facade sits over user, post and feed services.
- Posts and comments share a `CommentableEntity` base.
- Feed generation is a strategy; repositories hold data.

### Follow-ups
- Add privacy settings. Where is the check made?
- How would a user with millions of followers affect the feed?

## restaurant-management-system
Take table orders, move dishes through the kitchen, and produce the bill.

### Ask first
- Dine-in only?
- Do dishes in one order progress separately?
- How are tax and service charged?

### Requirements
- Manage menu, tables, reservations and staff
- Track each ordered item to served
- Bill and take payment

### Key design decisions
- Each `OrderItem` has its own state.
- Preparing and serving are commands.
- Tax and service charge decorate the base bill, and waiters observe ready items.

### Follow-ups
- Deduct ingredient stock per order.
- Split a bill between diners.

## concert-ticket-booking-system
Sell numbered seats for concerts without ever selling one twice.

### Ask first
- How big is the rush at release time?
- Are seats held during payment?

### Requirements
- Search concerts and view seats
- Book several seats together, cancel

### Key design decisions
- Booking locks while it checks and takes seats, so it is all or nothing.
- Seat `book` and `release` are synchronized.
- A custom exception reports an unavailable seat.

### Follow-ups
- Add a timed hold and a waiting list.
- How would you keep it fair under heavy load?

## cricinfo
Follow cricket matches ball by ball, with scorecards and commentary.

### Ask first
- Which formats?
- How many viewers per live match?

### Requirements
- Create and start matches, record each ball
- Maintain innings and player statistics
- Push updates to subscribers

### Key design decisions
- Match states decide whether a ball can be processed.
- Format rules (T20, ODI) are strategies.
- Scorecard, commentary and notifications observe the match.
- `Ball` and `Wicket` use builders.

### Follow-ups
- How do you correct a wrongly recorded ball?
- Add Test matches.

## splitwise
Record shared expenses and work out who owes whom.

### Ask first
- Which split types?
- Should debts be simplified automatically?
- One currency?

### Requirements
- Users and groups
- Equal, exact and percentage splits
- Balances and simplified settlements

### Key design decisions
- Each split type is a `SplitStrategy`.
- Balance adjustments are synchronized.
- Simplification nets each member's balance, then matches debtors with creditors.

### Follow-ups
- The code uses `double` for balances. What goes wrong, and what instead?
- Edit or delete an old expense.

## chess-game
Two players on an 8x8 board, with each piece moving by its own rules.

### Ask first
- Are castling, en passant and promotion needed?
- Must it detect check and checkmate?

### Requirements
- Alternate turns and validate moves
- End the game on a result

### Key design decisions
- Each piece subclass implements `canMove`.
- `Board` applies moves and rejects illegal ones with an exception.

### Follow-ups
- Checkmate and stalemate are left as TODOs in this code. Design them.
- Add undo with a move history.

## snake-and-ladder
Players roll dice and race to the last square, sliding down snakes and climbing ladders.

### Ask first
- Is an exact roll needed to finish?
- How many dice? Any extra turn rules?

### Requirements
- Configurable board, players and dice
- Run turns until someone wins

### Key design decisions
- `Snake` and `Ladder` are both a `BoardEntity` with a start and end.
- A builder assembles each game, so games are independent.

### Follow-ups
- Reject boards where entities chain into a loop.
- Run many games at once.

## ride-sharing-service
Match riders with nearby drivers and take a trip from request to payment.

### Ask first
- Does the system assign a driver, or do drivers accept?
- How is the fare calculated?

### Requirements
- Register riders and drivers
- Request, accept, start and end a trip
- Notify both sides

### Key design decisions
- Trip states enforce the order of events.
- Driver matching and pricing are separate strategies.
- Riders and drivers observe the trip.

### Follow-ups
- Two drivers accept at once. Who wins?
- How would you index driver locations?

## course-registration-system
Enrol students in course offerings while enforcing rules and managing a waitlist.

### Ask first
- Which rules block enrolment?
- Does the waitlist enrol automatically?

### Requirements
- Check capacity, prerequisites and timetable clashes
- Register and drop

### Key design decisions
- Each rule is a handler in a Chain of Responsibility.
- `WaitlistManager` observes offerings for freed seats.
- `Course` is separate from a scheduled `CourseOffering`.

### Follow-ups
- Two students take the last seat. Where is the lock?
- Add a credit limit rule.

## movie-ticket-booking-system
Pick a show and seats, hold them briefly, pay and confirm.

### Ask first
- How long is a seat held?
- Does price depend on seat type or day?

### Requirements
- Cities, cinemas, screens and shows
- Lock seats, pay, book
- Release seats if payment does not happen

### Key design decisions
- `SeatLockManager` locks per show and releases after a timeout (very short here, for the demo).
- Pricing and payment are strategies.
- Users can observe a movie for new shows.

### Follow-ups
- Make holds work across several servers.
- Payment succeeds just after the hold expires. Then what?

## online-shopping-service
Browse a catalogue, fill a cart, order, pay and track delivery.

### Ask first
- When is stock reserved?
- Can orders be cancelled after shipping?

### Requirements
- Search by name or category
- Cart, order, payment, status tracking

### Key design decisions
- Order states restrict shipping, delivery and cancellation.
- Stock updates are synchronized.
- Payment is a strategy, gift wrap is a decorator, customers observe orders.

### Follow-ups
- Payment fails after stock was taken. Undo it.
- Add discount rules.

## online-stock-brokerage-system
Accept buy and sell orders and match them on an exchange.

### Ask first
- Market and limit orders only?
- Are partial fills allowed?

### Requirements
- Accounts with cash and holdings
- Place, match and cancel orders
- Notify price and order changes

### Key design decisions
- A builder constructs orders and commands submit them.
- Execution rules per order type are strategies.
- Order states control cancellation; account changes are synchronized.

### Follow-ups
- Use priority queues for price-time matching.
- Funds can be spent twice while an order is open. Reserve them.

## music-streaming-service
Search songs, build playlists and control playback, with differences for free and paid users.

### Ask first
- What differs between tiers?
- Are recommendations in scope?

### Requirements
- Songs, albums, artists, playlists
- Play, pause, next
- Follow artists

### Key design decisions
- `Playable` lets a song, album or playlist be queued the same way.
- Player states plus commands drive controls.
- Tier behaviour and recommendations are strategies.

### Follow-ups
- Add shuffle and repeat.
- How would offline downloads expire?

## food-delivery-service
Customers order from restaurants and an agent delivers.

### Ask first
- Who picks the delivery agent?
- Until when can an order be cancelled?

### Requirements
- Search restaurants and menus
- Place and track orders
- Assign agents and notify everyone

### Key design decisions
- Search filters (city, menu, distance) and agent assignment are strategies.
- Customers, restaurants and agents observe the order.
- Agent availability is atomic.

### Follow-ups
- Batch two orders for one agent.
- Which status changes should be rejected?

## file-directory
An in-memory file system with folders, files and search.

### Ask first
- Which search conditions?
- Are permissions or links needed?

### Requirements
- Create directories and files
- Read and append content
- Search by name and size

### Key design decisions
- Composite: files and directories share `AbstractNode`.
- Filters are chained so conditions combine.
- Search itself is a strategy.

### Follow-ups
- Add move and delete, and stop a folder moving into itself.
- Support OR as well as AND.

## voting-system
Register voters and candidates and count one vote per voter while the poll is open.

### Ask first
- How secret must a vote be?
- Must results be auditable?

### Requirements
- Open and close voting
- Reject duplicates and unknown IDs
- Tally results

### Key design decisions
- A read-write lock lets many votes proceed while opening and closing take exclusive access.
- Concurrent collections and atomic counters hold the tally.

### Follow-ups
- Separate voter identity from the ballot.
- Support ranked-choice counting.
