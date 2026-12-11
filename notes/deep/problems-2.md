## car-rental-system
### The main classes
- `CarRentalSystem` adds cars, searches, reserves and cancels.
- `Car` has a type, price and status. `Customer` is the renter.
- `Reservation` links a customer, a car and a date range.
- `PaymentProcessor` has credit card and PayPal versions.

### The tricky part
A car is not simply "available" or "not". It can be booked next week and free today. Availability must be worked out from **date ranges**. Two ranges overlap if each one starts before the other ends. Check this and create the reservation as one locked step.

### Common mistakes
- Using a single available flag for the whole car.
- Keeping the reservation when payment fails.
- Getting the edge days wrong: decide whether a car returned on Friday can be rented on Friday.

### Follow-ups, with answers
**Several branches?** Give each car a location and include it in the search.

**Late returns?** Compare the actual return time with the booked one, charge a late fee, and warn the next customer.

**Seasonal pricing?** Move price calculation into a pricing strategy.

## online-auction-system
### The main classes
- `AuctionService` creates auctions and takes bids.
- `Auction` holds the item, its end time, its status and the bids.
- `Bid` records who offered how much, and can be compared with other bids.
- `User` is told when they have been outbid or the auction ends.

### The tricky part
Two people bid at almost the same moment. Each sees the highest bid as 100 and offers 110. Only one should win. "Read the highest bid, compare, then save" must be locked per auction.

### Common mistakes
- Accepting bids after the end time because the timer has not fired yet. Check the time on every bid.
- Locking the whole service, so unrelated auctions wait for each other.
- Not deciding what happens with equal bids.

### Follow-ups, with answers
**Last-second bidding?** Extend the end time by a few minutes when a bid arrives near the end.

**Automatic bidding?** Store each user's maximum and raise their bid just enough when someone else bids.

**Reserve price?** Declare no winner if the highest bid is below it.

## hotel-management-system
### The main classes
- `HotelManagerFacade` offers book, check in and check out.
- `Room`, created by `RoomFactory`, has a type, style and state (available, occupied, maintenance).
- `Booking` and `Guest` record who is staying and when.
- Breakfast and spa are decorators added on top of a basic room booking.
- Specification classes combine search conditions.
- Email and SMS notifiers hear about bookings.

### The tricky part
Search conditions come in many mixes: free **and** deluxe **and** double. A specification is a small object that answers "does this room match?". Joining two with `and` gives a new specification, so you never write a method for each mix.

### Common mistakes
- Checking only the current room state, not the requested dates.
- Adding a price field for every extra instead of composing them.
- Double booking when two guests choose the last room.

### Follow-ups, with answers
**Cancellation fees?** A cancellation policy object that looks at how close the check-in date is.

**Overbooking?** Allow bookings up to a set percentage above capacity per room type, and plan for upgrades.

**Several hotels?** Add a `Hotel` that owns rooms, and search by city first.

## digital-wallet-service
### The main classes
- `DigitalWallet` creates users and accounts and transfers money.
- `Account` has a balance, a currency and a list of transactions.
- `PaymentMethod` covers credit cards and bank accounts.
- `CurrencyConverter` converts between currencies.

### The tricky part
A transfer is two changes: take from one account, add to another. Both must happen or neither. And if A pays B while B pays A, each thread can lock one account and wait forever for the other. This is **deadlock**. Always lock accounts in the same order, for example by account ID.

### Common mistakes
- Using floating point for money. Use `BigDecimal` or whole minor units.
- Checking the balance outside the lock.
- Changing a balance without recording a transaction.

### Follow-ups, with answers
**The same request sent twice?** Give each transfer a unique ID and refuse to run one already done.

**Daily limits?** Add up today's outgoing transactions inside the same lock.

**Exchange rates changing?** Record the rate used on each transaction.

## airline-management-system
### The main classes
- `Flight` has a route, times, status and seats. `Aircraft` is the plane flying it.
- `Seat` has a class and a status.
- `Passenger` and `Booking` record who sits where.
- `FlightSearch` finds flights. `BookingManager` creates and cancels bookings. `PaymentProcessor` takes money.

### The tricky part
A **flight** is one trip on one date; an aircraft is reused for many flights. So seat status belongs to the flight, not to the aircraft. Reserving a seat must be locked so two passengers cannot get it.

### Common mistakes
- Marking a seat booked before payment and never releasing it if payment fails.
- Mixing search, booking and payment in one class.
- Not releasing seats on cancellation.

### Follow-ups, with answers
**Connecting flights?** Treat airports as points and flights as links, and search for paths with a sensible gap between flights.

**Hold a seat while paying?** Give the reservation an expiry time after which the seat is free again.

**Flight cancelled?** Notify all booked passengers and refund or rebook them.

## library-management-system
### The main classes
- `LibraryItem` is the title (`Book` or `Magazine`). `BookCopy` is one physical copy.
- `Member` borrows copies. `Loan` records which copy, who and when.
- `ItemState` classes: available, checked out, on hold.
- Search strategies look by title or author.
- `TransactionService` creates and ends loans.

### The tricky part
Separate the **title** from the **copy**. A library may own three copies of one book. You search for a title but you borrow a copy. Merging the two makes it impossible to say which copy is out.

### Common mistakes
- One class for both title and copy.
- Letting someone else take a returned copy that is held for a member.
- No limit on how many items a member can borrow.

### Follow-ups, with answers
**Late fees?** Compare the return date with the due date, using a fee strategy.

**A queue of holds?** Keep a first-come, first-served list per title and notify the next member on return.

**E-books?** A new item type whose "copies" are licences.

## social-networking-service
### The main classes
- `SocialNetworkFacade` is the simple front for users, friends and posts.
- `User`, `Post` and `Comment` are the core. Posts and comments share liking and commenting through `CommentableEntity`.
- Repositories store users and posts.
- `UserNotifier` hears about likes and comments.
- `NewsFeedService` builds the feed using a feed strategy.

### The tricky part
Comments can be liked and replied to, just like posts. Putting that shared behaviour in one base class avoids writing it twice, and allows replies to replies.

### Common mistakes
- Adding a friend on only one side.
- Letting one person like a post twice.
- Building the whole feed from all posts every time.

### Follow-ups, with answers
**Privacy settings?** Give each post a visibility (public, friends, only me) and filter the feed by it.

**Ranked feed?** Add a new feed strategy that scores posts by age and activity.

**Notifications for millions?** Put them on a queue and send in the background.

## restaurant-management-system
### The main classes
- `Restaurant` holds tables, waiters and chefs. `Menu` holds `MenuItem`s.
- `Order` contains `OrderItem`s, each with its own state: ordered, preparing, ready, served.
- Commands such as prepare and serve carry out actions.
- `Bill` starts with a base amount; tax and service charge are decorators.

### The tricky part
Dishes in one order are ready at different times, so the **status belongs to each item**, not just the order. When an item becomes ready, the waiter is notified.

### Common mistakes
- Hard-coding tax into the order total.
- Reading prices from the menu at billing time. Store the price when ordering.
- Reserving a table without checking the time slot.

### Follow-ups, with answers
**Split the bill?** Assign items to people, or divide the total, giving any leftover cent to one person.

**Ingredient stock?** Reduce stock when cooking starts and hide dishes that cannot be made.

**Priority orders in the kitchen?** Put commands in a priority queue.

## concert-ticket-booking-system
### The main classes
- `Concert` has an artist, venue, date and seats.
- `Seat` has a type, price and status.
- `Booking` ties a `User` to chosen seats and is pending, confirmed or cancelled.
- `ConcertTicketBookingSystem` searches and books.

### The tricky part
Thousands try to buy the same seats at once. Booking several seats must be **all or nothing**: if one is taken, release the others and tell the user.

### Common mistakes
- Checking availability, then booking in a separate unprotected step.
- One lock for every concert.
- Never freeing seats from abandoned payments.

### Follow-ups, with answers
**Hold seats for ten minutes?** Mark them reserved with an expiry, and release them if payment does not arrive.

**Huge demand?** Put buyers in a waiting queue and let a few through at a time.

**Several servers?** A lock inside one program is not enough. Update the seat in the database only where its status is still available.

## cricinfo
### The main classes
- `Match`, `Team` and `Player` are the basics. `Innings` collects balls.
- `Ball` records bowler, batter, runs, wicket and extras. It is built step by step.
- `MatchState` classes: scheduled, live, in break, finished.
- `MatchFormatStrategy` covers T20 and ODI rules.
- Observers update the scorecard, commentary and followers.

### The tricky part
Everything flows from **one event: a ball**. The match records it once, then tells every observer. Also, wides and no-balls add runs but do not count towards the over.

### Common mistakes
- Updating the scorecard and commentary separately from many places.
- Counting extras as legal deliveries.
- Accepting balls when the match is not live.

### Follow-ups, with answers
**Correct a wrong entry?** Keep the list of balls and recalculate the score after editing, rather than only keeping totals.

**Millions of viewers?** Push updates through a message queue and cache the current scorecard.

**Test matches?** A new format strategy with more innings and no over limit.

## splitwise
### The main classes
- `User` and `Group` are the people. Each user has a `BalanceSheet`.
- `Expense` says who paid, how much and who shares it.
- `SplitStrategy` divides it equally, by exact amounts or by percentage.
- `Transaction` is a suggested payment when settling up.

### The tricky part
Simplifying debts. Work out each person's **net** balance: what they are owed minus what they owe. Then repeatedly make the biggest debtor pay the biggest creditor. If A owes B 100 and B owes C 100, A just pays C.

### Common mistakes
- Not checking that exact amounts add up to the total, or percentages to 100.
- Rounding: 100 split three ways leaves one cent over. Give it to someone.
- Updating only one person's side of a balance.

### Follow-ups, with answers
**Edit or delete an expense?** Reverse its effect on balances, then apply the new one.

**Several currencies?** Keep balances per currency, or convert at the rate on the expense date.

**Fewest possible payments?** The biggest-first method is good but not always the minimum. Finding the true minimum is much harder.

## chess-game
### The main classes
- `ChessGame` runs the turns between two `Player`s.
- `Board` is an 8x8 grid of `Cell`s.
- `Piece` is the base class; each of the six pieces answers `canMove` in its own way.
- `Move` records a start and end square.

### The tricky part
A move can follow the piece's shape and still be illegal: the path may be blocked, the target may hold your own piece, or it may leave your king in check. The usual check is to try the move, see whether your king is attacked, then undo it. Note that checkmate and stalemate are left unfinished in the code on this site.

### Common mistakes
- One huge `switch` on piece type instead of a method per piece.
- Forgetting blocked paths (only the knight jumps).
- Ignoring castling, en passant and promotion without saying so.

### Follow-ups, with answers
**Detect checkmate?** The king is in check and no legal move by that side removes the check.

**Undo moves?** Keep a history that includes any captured piece.

**Computer opponent?** Search a few moves ahead and score positions by material.

## snake-and-ladder
### The main classes
- `Game` runs turns until someone wins. It is assembled with a builder.
- `Board` has a size and the jumps on it.
- `BoardEntity` has a start and an end; `Snake` goes down and `Ladder` goes up.
- `Dice` rolls and `Player` has a position.

### The tricky part
Snakes and ladders are the same thing: a jump from one square to another. Storing them as a map from start to end makes each move a single lookup.

### Common mistakes
- Allowing a jump to start on the last square, or two jumps on one square.
- Making a loop where a ladder leads to a snake that leads back.
- Not deciding what happens when the roll goes past the end.

### Follow-ups, with answers
**Roll again on a six?** Repeat the turn, often with a limit of three sixes.

**Test random dice?** Pass the dice into the game so tests can supply fixed rolls.

**Online play?** The server rolls the dice and holds the true state.

## ride-sharing-service
### The main classes
- `Rider` and `Driver` are users; a driver has a `Vehicle` and a status.
- `Trip` links them and moves through requested, assigned, in progress and completed.
- `DriverMatchingStrategy` finds nearby drivers.
- `PricingStrategy` works out the fare.
- Observers tell riders and drivers about changes.

### The tricky part
Several drivers see the same request. Only the **first to accept** should get it, so accepting must check the trip is still unassigned in one locked step.

### Common mistakes
- Letting a driver on a trip receive new requests.
- Allowing a trip to end before it started.
- Putting distance and pricing rules inside `Trip`.

### Follow-ups, with answers
**Find nearby drivers quickly?** Divide the map into grid cells and search only the cells around the rider.

**Surge pricing?** A pricing strategy that multiplies the fare when requests outnumber drivers.

**Shared rides?** A trip holds several riders, with a route that adds only a small detour.

## course-registration-system
### The main classes
- `Course` is the subject; `CourseOffering` is one scheduled class of it, with capacity and time.
- `Student` and `Professor` are the people.
- Rule handlers check prerequisites, schedule clashes and capacity.
- `WaitlistManager` acts when a seat opens.

### The tricky part
Registration has several rules, and colleges add more. Each rule is a link in a chain: it either rejects the request or passes it on. A new rule is a new link. The final capacity check and enrolment must be locked together.

### Common mistakes
- One long method full of `if`s.
- Confusing a course with its offering.
- Not giving the dropped seat to the waitlist.

### Follow-ups, with answers
**Registration day rush?** Lock per offering, and queue requests.

**Priority for final-year students?** Order the waitlist by priority, then by time.

**Credit limits?** Add one more rule handler.

## movie-ticket-booking-system
### The main classes
- `City`, `Cinema`, `Screen` and `Seat` describe places. `Movie` and `Show` describe what plays when.
- `SeatLockManager` holds seats while a user pays.
- `Booking` and `Payment` complete the purchase.
- Pricing strategies differ for weekdays and weekends.

### The tricky part
A user needs a few minutes to pay. Seats are **locked with a timeout**: others cannot take them, but if payment never comes they are freed automatically.

### Common mistakes
- Storing seat status on the screen instead of per show.
- Locks with no expiry, so seats stay blocked forever.
- Confirming after the lock already expired. Check again at confirmation.

### Follow-ups, with answers
**Several servers?** Keep locks in a shared store with expiry, such as a database or Redis.

**Offers and coupons?** Wrap or chain price calculations.

**Show cancelled?** Notify all booking holders and refund.

## online-shopping-service
### The main classes
- `Product`, `Customer`, `ShoppingCart` and `CartItem` cover browsing.
- `Order` with `OrderLineItem`s is what was bought. Its states: placed, shipped, delivered, cancelled.
- `InventoryService`, `OrderService`, `PaymentService` and `SearchService` split the work.
- Payment strategies cover card and UPI. Gift wrap is a decorator.

### The tricky part
A cart is a wish; an order is a record. When ordering, **copy the price** into the order line, and reduce stock safely so the last item is not sold twice. If payment fails, put the stock back.

### Common mistakes
- Orders that point at the live product price.
- Cancelling after shipping without a return process.
- One service class doing everything.

### Follow-ups, with answers
**Reserve stock in the cart?** Usually reserve at checkout, with a time limit.

**Flash sales?** Use an atomic "reduce only if stock is above zero" update and a queue.

**Recommendations?** A separate service that looks at past orders.

## online-stock-brokerage-system
### The main classes
- `User` has an `Account` with cash and shares.
- `Order` is buy or sell, market or limit, with states open, filled and cancelled.
- `OrderBuilder` creates orders clearly. Commands submit them.
- `StockExchange` matches buyers with sellers.
- `Stock` tells watchers when its price changes.

### The tricky part
A **market** order trades at the current price. A **limit** order waits until the price is good enough: at or below the limit to buy, at or above to sell. Money and shares must move together or not at all.

### Common mistakes
- Letting someone spend the same cash on two open orders.
- Cancelling an order that is already filled.
- Using floating point for prices.

### Follow-ups, with answers
**Partial fills?** Track the filled quantity and keep the rest open.

**Match fairly?** Best price first, then earliest order, using priority queues.

**Audit trail?** Record every order event and never edit past records.

## music-streaming-service
### The main classes
- `Song`, `Album` and `Playlist` are all `Playable`. `Artist` releases albums.
- `Player` has states: playing, paused, stopped. Buttons are commands.
- Playback strategies differ for free and premium users.
- Followers are notified of new releases.
- A recommendation strategy suggests songs by genre.

### The tricky part
You can press play on a song, an album or a playlist. Because all three are `Playable` and can hand over a list of tracks, the player does not care which it received.

### Common mistakes
- Separate play methods for each content type.
- `if (premium)` scattered everywhere instead of one strategy.
- Not handling "next" at the end of the queue.

### Follow-ups, with answers
**Shuffle and repeat?** A strategy that decides the next track.

**Offline downloads?** A premium-only feature that checks the subscription periodically.

**Many devices?** Keep playback state on the server and allow one active device.

## food-delivery-service
### The main classes
- `Customer`, `Restaurant` and `DeliveryAgent` are the three parties.
- `Menu`, `MenuItem`, `Order` and `OrderItem` describe the food.
- Order status runs from pending to delivered.
- Search strategies filter by city, dish or distance.
- A delivery strategy picks an agent. All parties observe the order.

### The tricky part
One agent must not get two orders at once. Choosing the nearest free agent and marking them busy has to be one step.

### Common mistakes
- Allowing cancellation after cooking started with no rule about cost.
- Letting any party jump to any status.
- Mixing items from two restaurants without deciding to support it.

### Follow-ups, with answers
**No agent free?** Keep the order waiting and retry when one finishes.

**Delivery time estimate?** Add cooking time to travel time.

**Ratings?** Store them per completed order, so only real customers can rate.

## file-directory
### The main classes
- `AbstractNode` is anything with a name. `FileNode` holds content; `DirectoryNode` holds other nodes.
- `FileSystem` creates folders and files from paths.
- Filters by name and size can be chained for searching.

### The tricky part
Folders contain files **and** folders. Because both are nodes, one method can walk the whole tree: handle this node, then repeat for each child. This is the Composite pattern.

### Common mistakes
- Separate lists and separate code for files and folders.
- Allowing two children with the same name.
- Letting a folder be moved inside itself.

### Follow-ups, with answers
**Folder size?** Add up the children's sizes; cache it if asked often.

**Permissions?** Store them per node and inherit from the parent.

**Shortcuts (links)?** A node type that points to another, with care to avoid loops while searching.

## voting-system
### The main classes
- `Voter` and `Candidate` are the people.
- `VoteRecord` stores that a vote happened.
- `VotingSystem` registers people, opens and closes voting, and counts.

### The tricky part
One person, one vote, even if they press the button twice at once. "Has this voter voted?" and "record the vote" must be a single locked step.

### Common mistakes
- Accepting votes before opening or after closing.
- Allowing votes from unregistered people or for unknown candidates.
- Storing the voter next to the chosen candidate when ballots should be secret.

### Follow-ups, with answers
**Keep ballots secret?** Store who voted separately from what was voted.

**Detect tampering?** Keep an append-only log where each entry includes a fingerprint of the previous one.

**Ties?** Report them and apply a rule agreed in advance.
