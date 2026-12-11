## parking-lot
**Think of it like:** a mall car park with an attendant who finds you a space and stamps a ticket.
1. Start with the things: vehicle, spot, floor, ticket.
2. Decide which vehicle fits which spot.
3. Let a `ParkingLot` object park and unpark.
4. Make "how to pick a spot" and "how to charge" swappable.
**A typical run:** a car arrives → a free spot is chosen → the spot is marked taken → a ticket is issued → on exit the fee is worked out and the spot is freed.

## stack-overflow
**Think of it like:** a class noticeboard where good answers earn their writer points.
1. Model user, question, answer, comment and tag.
2. Give questions and answers a shared voting ability.
3. Let a separate object update points when votes happen.
4. Add search last.
**A typical run:** Asha asks → Ben answers → Asha upvotes and accepts it → Ben's reputation goes up.

## vending-machine
**Think of it like:** a snack machine that ignores your button until you have paid enough.
1. List what the machine holds: items, stock, money inserted.
2. List its modes: idle, item selected, has money, dispensing.
3. Write what each action does in each mode.
4. Handle refunds and empty stock.
**A typical run:** choose an item → insert coins → machine dispenses → change comes back → machine is idle again.

## logging-framework
**Think of it like:** a diary that can write to several notebooks and skip unimportant notes.
1. Define the levels in order of seriousness.
2. Make a message object with time, level and text.
3. Define "where to write" as an interface.
4. Filter by level, then send to every destination.
**A typical run:** app calls `error("disk full")` → level passes the filter → message is formatted → console and file both receive it.

## traffic-signal
**Think of it like:** a police officer letting north-south go, then east-west.
1. Model one light with three colours.
2. Group lights by direction pairs.
3. Add a controller that times the changes.
4. Make sure two crossing groups are never green together.
**A typical run:** north-south green → yellow → red → east-west green → repeat.

## coffee-vending-machine
**Think of it like:** a café machine where you pick a drink, then tick extras.
1. Define drinks and their ingredients.
2. Add extras as wrappers around a drink.
3. Track stock.
4. Guide the user through select, pay, dispense.
**A typical run:** pick latte → add caramel → pay → stock is checked and reduced → coffee is prepared → change returned.

## task-management-system
**Think of it like:** a shared to-do board with sticky notes moving between columns.
1. Define task, user and task list.
2. Decide which moves between columns are legal.
3. Record each change.
4. Add search and sorting.
**A typical run:** create a task → assign it → start it → complete it → the log shows each step.

## atm
**Think of it like:** a bank teller who first checks your ID, then serves one request.
1. Keep the bank (accounts, money) apart from the machine (screen, cash).
2. Define machine modes: idle, card in, verified.
3. Add operations one at a time.
4. Work out which notes to hand out.
**A typical run:** insert card → enter PIN → choose withdraw 170 → balance checked → 100 + 50 + 20 dispensed → card ejected.

## linkedin
**Think of it like:** an address book where people must accept before they are added.
1. Pick a small core: member, connection request, post.
2. Add accept and reject for requests.
3. Build the feed from your connections' posts.
4. Notify on likes, comments and requests.
**A typical run:** Asha sends a request → Ben accepts → Ben posts → it appears in Asha's feed.

## lru-cache
**Think of it like:** a small desk: the book you haven't touched longest goes back on the shelf.
1. You need fast lookup, so use a map.
2. You need usage order, so use a doubly linked list.
3. On every use, move the item to the front.
4. When full, drop the item at the back.
**A typical run:** with room for 2 items, put A → put B → read A → put C → B is evicted, because A was used more recently.

## tic-tac-toe
**Think of it like:** the paper game, with a referee watching every move.
1. Model board, cell, player and symbol.
2. Check a move is legal before placing it.
3. After each move check rows, columns and diagonals.
4. Stop the game on win or draw.
**A typical run:** X plays → O plays → ... → X completes a line → scoreboard adds a win for X.

## pub-sub-system
**Think of it like:** newspaper subscriptions: you choose sections, and new issues reach you.
1. Define message, topic and subscriber.
2. A topic keeps its subscriber list.
3. Publishing hands the message to each subscriber.
4. Deliver in the background so publishers don't wait.
**A typical run:** two subscribers join "sports" → a publisher posts a score → both receive it.

## elevator-system
**Think of it like:** a dispatcher sending the closest sensible taxi.
1. Model one lift: current floor, direction, pending stops.
2. Make it keep going one way until nothing is left that way.
3. Add several lifts.
4. Write the rule for choosing which one answers a call.
**A typical run:** call from floor 5 → nearest lift is picked → it travels up → you press 9 → it adds the stop.

## car-rental-system
**Think of it like:** a hotel booking, but for cars.
1. Model car, customer and reservation.
2. Search cars that are free for the dates.
3. Reserve in a way that two people can't take the same car.
4. Take payment.
**A typical run:** search SUVs → pick one → reserve → pay → the car shows as booked for those dates.

## online-auction-system
**Think of it like:** an auctioneer with a timer.
1. Model auction, bid and user.
2. Accept a bid only if it is higher and the auction is open.
3. Tell the previous top bidder.
4. Close automatically and name the winner.
**A typical run:** item listed at 100 → Ben bids 120 → Cara bids 150, Ben is told → time ends → Cara wins.

## hotel-management-system
**Think of it like:** a front desk with a room chart.
1. Model room, guest and booking.
2. Decide room statuses and allowed changes.
3. Search by what the guest wants.
4. Add extras and payment.
**A typical run:** search a deluxe double → book → check in → add breakfast → check out → pay.

## digital-wallet-service
**Think of it like:** a purse that can hold several currencies and send money to friends.
1. Model user, account, payment method and transaction.
2. Never let a balance go below zero.
3. Make a transfer take from one and give to the other as one step.
4. Convert currency where they differ.
**A typical run:** Asha sends 10 USD → her balance drops → it is converted → Ben's EUR balance rises → both histories record it.

## airline-management-system
**Think of it like:** booking a bus seat, with more rules.
1. Model flight, aircraft, seat, passenger, booking.
2. Search by route and date.
3. Reserve a seat safely.
4. Pay, then confirm; cancelling frees the seat.
**A typical run:** search → choose seat 12A → seat reserved → payment → booking confirmed.

## library-management-system
**Think of it like:** a librarian who knows every copy and who has it.
1. Separate the title from its copies.
2. Give each copy a status.
3. Add checkout, return and hold.
4. Tell waiting members when a copy returns.
**A typical run:** Asha borrows the only copy → Ben places a hold → Asha returns it → Ben is notified.

## social-networking-service
**Think of it like:** a group of friends sharing a pinboard.
1. Model user, post and comment.
2. Add friendship.
3. Build a feed from friends' posts, newest first.
4. Notify on likes and comments.
**A typical run:** become friends → one posts → the other sees it, likes it → the author is notified.

## restaurant-management-system
**Think of it like:** the journey of an order slip from table to kitchen and back.
1. Model menu, table, order and order item.
2. Give each item a status.
3. Let the chef and waiter act on it.
4. Total the bill with tax and service.
**A typical run:** waiter takes order → chef prepares → waiter is told it is ready → serves → bill printed.

## concert-ticket-booking-system
**Think of it like:** a box office where two people point at the same seat at once.
1. Model concert, seat, user and booking.
2. Check that every requested seat is free.
3. Take them all in one protected step.
4. Release them if cancelled.
**A typical run:** two users want A1 → one gets in first → A1 is booked → the other is told it is gone.

## cricinfo
**Think of it like:** a scorer writing each ball while screens update.
1. Model match, innings, team, player and ball.
2. Record one ball and update the totals.
3. Let displays listen for updates.
4. Handle innings breaks and the end of the match.
**A typical run:** bowler delivers → four runs recorded → scorecard and commentary update at once.

## splitwise
**Think of it like:** friends keeping a tab after a trip.
1. Model user, group, expense and split.
2. Work out each person's share.
3. Update who owes whom.
4. Simplify so fewer payments are needed.
**A typical run:** Asha pays 300 for three → Ben and Cara each owe Asha 100.

## chess-game
**Think of it like:** a referee who knows how every piece may move.
1. Model board, cell, piece and player.
2. Give each piece its own movement rule.
3. Validate, move, switch turns.
4. Add check and checkmate (the code leaves this open).
**A typical run:** White picks a pawn → the pawn confirms the move is legal → board updates → Black's turn.

## snake-and-ladder
**Think of it like:** the board game itself.
1. Model board, dice, player, snake and ladder.
2. A turn is: roll, move, check for a snake or ladder.
3. Rotate players.
4. Stop at the last square.
**A typical run:** roll 4 → land on a ladder foot → climb → next player.

## ride-sharing-service
**Think of it like:** a taxi dispatcher with a live map.
1. Model rider, driver, vehicle and trip.
2. Find suitable nearby drivers.
3. Move the trip through its stages.
4. Calculate the fare and notify both sides.
**A typical run:** request → driver accepts → trip starts → trip ends → fare charged.

## course-registration-system
**Think of it like:** a registrar ticking a checklist before signing you in.
1. Model student, course and offering.
2. Write each rule separately.
3. Run the rules one after another.
4. Waitlist when full.
**A typical run:** prerequisite passes → no clash → class is full → student joins the waitlist.

## movie-ticket-booking-system
**Think of it like:** a cinema counter holding your seats while you find your wallet.
1. Model cinema, screen, show and seat.
2. Lock chosen seats with a time limit.
3. Take payment.
4. Confirm, or release on failure or timeout.
**A typical run:** pick two seats → they are held → pay → booking confirmed.

## online-shopping-service
**Think of it like:** a supermarket trolley, checkout and delivery.
1. Model product, cart, order and customer.
2. Check stock at checkout.
3. Take payment.
4. Track the order through its stages.
**A typical run:** add to cart → place order → pay → stock reduced → shipped → delivered.

## online-stock-brokerage-system
**Think of it like:** a marketplace pairing buyers with sellers at agreeable prices.
1. Model account, stock and order.
2. Check cash or shares before accepting.
3. Match buy and sell orders.
4. Update both accounts.
**A typical run:** sell order at 100 waits → buy order at 100 arrives → they match → money and shares swap.

## music-streaming-service
**Think of it like:** a music player with a queue.
1. Model song, album, playlist, artist and user.
2. Let all playable things load the same way.
3. Add play, pause and next.
4. Apply free or premium behaviour.
**A typical run:** load a playlist → play → pause → next track.

## food-delivery-service
**Think of it like:** phoning a restaurant that has its own riders.
1. Model customer, restaurant, menu, order and agent.
2. Let customers search and order.
3. Move the order through its stages.
4. Assign a nearby free agent.
**A typical run:** order → restaurant confirms and cooks → agent picks it up → delivered.

## file-directory
**Think of it like:** folders on your computer.
1. Make one base type for files and folders.
2. Folders hold a list of children.
3. Add create and read.
4. Search by walking the tree.
**A typical run:** make `/docs` → add `a.txt` → search for `.txt` files → it is found.

## voting-system
**Think of it like:** a polling booth with a voter list.
1. Model voter, candidate and vote record.
2. Allow votes only while the poll is open.
3. Block a second vote.
4. Count and announce.
**A typical run:** open poll → Asha votes → Asha tries again and is refused → close → count.
