=== p-pub-sub-system
Publish/subscribe is the idea behind notifications, chat rooms and message queues. One side sends messages about a topic without knowing who is listening. The other side says which topics it cares about without knowing who sends. This problem is about keeping those two sides apart, and about doing the delivery without one slow listener holding everyone up.

### What are we building?
A central service where you can create **topics**, subscribe to them, unsubscribe, and publish messages. Everyone subscribed to a topic receives each message published to it.

Think of a radio station. The station broadcasts on a frequency and cannot tell who is tuned in. Listeners can tune in or out whenever they like.

### Questions to ask first
- Must messages arrive in order?
- What if a subscriber is slow, or fails?
- Is delivery guaranteed, or best effort?
- What happens to messages when nobody is subscribed?

### Finding the classes
**`PubSubService`** keeps a registry of topics by name and offers `createTopic`, `subscribe`, `unsubscribe` and `publish`. There is one service, so it is a Singleton.

**`Topic`** holds its list of subscribers and sends each message to them.

**`Message`** carries a payload and the time it was created.

**`Subscriber`** is an interface with an `onMessage` method. The code includes a news subscriber and an alert subscriber as examples. Anything that implements the interface can listen.

This is the **Observer** pattern, scaled up with named topics.

### Delivery without waiting
If publishing called each subscriber one after another on the caller's thread, one slow subscriber would delay the publisher and everyone behind it. Instead, the topic **submits each delivery as a separate task** to a thread pool, and `publish` returns immediately.

```java
for (Subscriber subscriber : subscribers) {
    deliveryExecutor.submit(() -> {
        try { subscriber.onMessage(message); }
        catch (Exception e) { /* report and carry on */ }
    });
}
```

The `try`/`catch` is important: one subscriber's crash must not stop the others.

### Safe lists
Subscribers are kept in a `CopyOnWriteArraySet`. Each change makes a fresh copy of the list, so a thread that is in the middle of looping over subscribers is never disturbed by someone subscribing or leaving. It suits this case, where messages are sent far more often than people join.

### What you give up
- **Order is not guaranteed.** Two messages published one after another become two tasks that may run in either order, even for one subscriber. If order matters, give each subscriber its own queue and a single worker.
- **Delivery is best effort.** If a subscriber is offline or throws, the message is lost for them.
- **No memory.** A subscriber who joins later never sees earlier messages.
- **Publishing to an unknown topic** throws an error rather than creating the topic.

### Shutting down
`shutdown()` stops accepting new tasks and waits up to 60 seconds for running ones, then forces a stop. Without it the thread pool can keep the program alive.

### Common mistakes
- Looping over a plain list while others modify it.
- Letting one subscriber's exception stop delivery to the rest.
- Delivering on the publisher's thread.
- Never shutting down the pool.

### Extending it
**Replay for late joiners.** Keep recent messages per topic and send them on subscribe.

**Reliable delivery.** Require an acknowledgement and retry. Subscribers must then cope with receiving the same message twice.

**Filtering.** Let a subscriber give a condition, and have the topic apply it before sending.

### Interview questions
**Observer or publish/subscribe?** In classic Observer the subject knows its observers directly. Here a central service and named topics sit between sender and listener, so they never meet.

**How would you keep order per subscriber?** One queue and one worker for each subscriber.

**What if a subscriber is too slow?** Bound its queue and either drop old messages or slow the publisher.

=== p-elevator-system
An elevator system decides **which lift should go where**, and what each lift should do next. It is a classic because it mixes state, scheduling and concurrency in a setting everyone knows.

### What are we building?
A building with several lifts. People press a button in the hall to call a lift (going up or down), then press a floor inside it. The system chooses a lift for each hall call. Every lift moves one floor at a time, serving the requests assigned to it, and a display shows where each lift is.

### Questions to ask first
- How many lifts and floors?
- Is every request from the hall, or also from inside?
- How should a lift be chosen?
- Is there a weight limit or an emergency stop?

### Finding the classes
**`ElevatorSystem`** is the front desk. It offers `requestElevator(floor, direction)` for hall calls and `selectFloor(elevatorId, floor)` for button presses inside.

**`Elevator`** is one lift. It runs on its own thread and moves once every second.

**`Request`** holds a target floor, a direction and where it came from (`INTERNAL` or `EXTERNAL`).

**`ElevatorState`** has three classes: idle, moving up and moving down.

**`ElevatorSelectionStrategy`** picks a lift. The code includes a nearest-lift strategy.

**`ElevatorDisplay`** is told every time a lift moves or changes direction.

### How a lift decides where to go
A lift should not rush to whichever button was pressed last. It keeps going in one direction and serves every stop on the way, like a bus on a route, then turns around.

To do that, each lift keeps **two sorted sets of floors**:

- `upRequests`, sorted lowest first
- `downRequests`, sorted highest first

While moving up, the next stop is simply the first floor in the up set. A set also removes duplicates, so two people pressing floor 7 cause one stop.

### The three states
| State | What it does on each tick |
|---|---|
| Idle | if there are up requests, start moving up; otherwise if there are down requests, start moving down; else wait |
| Moving up | move one floor up; remove the floor if it is a stop; if no up requests remain, become idle |
| Moving down | the same in reverse |

A new request also depends on the state. When idle, a floor above goes into the up set and one below into the down set. When moving up, a hall call going UP at or above the lift is accepted into the up set, while a DOWN call waits in the down set until the lift turns.

### Choosing a lift
The nearest-lift strategy first filters out unsuitable lifts: an idle lift is fine, and a moving lift is only suitable when it is heading the same way and has not already passed the caller. Among those it picks the smallest distance. A lift travelling away from you is excluded even if it is close.

### Following one call
1. Someone on floor 6 presses UP.
2. The strategy chooses lift 2, which is idle on floor 4.
3. The request is added to lift 2's up set, and on the next tick it goes to the moving-up state.
4. It reaches 6, removes the stop and becomes idle (or continues to further stops).
5. The person presses 9 inside, which goes through `selectFloor` into the same lift.

### Things this code does not handle
- If **no lift is suitable**, the hall call is not queued anywhere, so it can be lost.
- `addRequest` is `synchronized`, but the lift's own `move()` runs on another thread without that lock, and the sorted sets are not thread safe. Two threads could touch them at once.
- A request for the floor the lift is already on, while idle, does nothing.
- Doors, weight limits and emergency stops are not modelled.

### Common mistakes
- Serving requests in the order pressed, so the lift zig-zags.
- Choosing the nearest lift even when it is moving away.
- Using a plain list, which makes "next stop" a search.
- Forgetting that requests come from different threads.

### Extending it
**Peak hours.** Swap in a strategy that sends idle lifts to the ground floor in the morning.

**Maintenance mode.** Add a state that accepts no new requests.

**Capacity.** When full, the lift skips hall calls and serves only its passengers.

### Interview questions
**Why two sets rather than one?** Moving up and down each want their own order.

**Why State?** The same call, "add request" or "move", means different things in each state.

**How would you make it thread safe?** Lock around every access to a lift's request sets, or push all changes through one queue per lift.

=== p-car-rental-system
Renting a car looks like a simple inventory problem: a car is either free or taken. In reality, a car is free on some **dates** and booked on others, so the key skill is handling date ranges.

### What are we building?
A rental company with a fleet of cars. A customer searches by make, model and dates, reserves a car, pays, and can cancel. The system must never rent one car to two people on overlapping dates.

### Questions to ask first
- Are reservations by day or by hour?
- Can a car be returned and rented out on the same day?
- Is payment taken at booking or at pickup?
- What happens to a booking if the car breaks down?

### Finding the classes
- **`CarRentalSystem`** is the single entry point: `addCar`, `searchCars`, `makeReservation`, `cancelReservation` and `processPayment`.
- **`Car`** has a make, model, year, licence plate, a daily price and an availability flag.
- **`Customer`** is the renter.
- **`Reservation`** links one customer, one car and a date range, and works out the total price.
- **`PaymentProcessor`** is an interface with credit card and PayPal versions.

### The heart of it: do two date ranges overlap?
Two ranges clash when **each starts before the other ends**.

```java
startDate.isBefore(reservation.getEndDate())
    && endDate.isAfter(reservation.getStartDate())
```

Draw it on a line: if a booking runs 10th to 14th and you want 12th to 16th, your start (12th) is before their end (14th) and your end (16th) is after their start (10th), so they overlap. If you want the 14th to the 16th, your start is not **before** their end, so there is no clash and a same-day turnover is allowed.

### Check and book as one step
`makeReservation` is `synchronized`. It checks availability and creates the reservation inside the same locked method, so two customers cannot both pass the check for the same car and dates. This is the lesson of the whole problem: **the check and the booking must be one step.**

### Pricing
`Reservation` multiplies the daily price by the number of days, counting both the first and last day. Note this counts the last day even though the availability check allows another customer to start on that day.

### Payment
The payment processor is a **Strategy**. The system uses credit card by default, and `processPayment` takes a reservation's total. Changing to PayPal means a different object, not different code.

### A real bug to find
When a reservation is made, the code calls `car.setAvailable(false)`. But search only returns cars whose `isAvailable()` flag is true. So **one booking in March makes the car vanish from all searches**, even for April. Cancelling sets the flag back to true even if the car has other bookings.

The date check already tells you whether a car is free, so the flag is not needed for bookings. Keep it only for things such as "in maintenance". That change is a good practice exercise.

### Other things to notice
- Payment is separate from reservation, so a reservation exists even if the payment fails.
- Money is a `double`. Use whole cents or `BigDecimal`.
- Search scans every reservation for every car.

### Common mistakes
- A single "available" flag for a car that has future bookings.
- Getting the edge days wrong.
- Checking availability in one call and booking in another.

### Extending it
**Several branches.** Give each car a location and filter on it.

**Seasonal prices.** Move the price calculation into a pricing strategy.

**Late returns.** Compare the actual return with the booking and add a fee.

### Interview questions
**How do you detect overlap?** Each starts before the other ends.

**How would you search faster?** Keep each car's reservations sorted by date, or in a per-car list, instead of scanning all of them.

**How do you handle a car going into repair?** Add a block of dates as a special reservation, or a maintenance status that search respects.

=== p-online-auction-system
An online auction lets people compete for an item. Everything depends on getting one thing exactly right: when several people bid at almost the same moment, only a bid that really beats the current highest should win.

### What are we building?
Sellers create auctions with an item, a starting price and an end time. Users place bids, each of which must beat the current highest. People who are outbid are told. When the time runs out the auction closes, the highest bidder wins and everyone involved is told the result.

### Questions to ask first
- Is the starting price a minimum or a reserve?
- Can a user bid on their own item?
- What if two equal bids arrive?
- What happens at the last second?

### Finding the classes
- **`AuctionService`** creates users and auctions, lists active ones, and routes bids.
- **`Auction`** holds the item, the end time, a status and all bids.
- **`Bid`** records a bidder, an amount and the time. Bids can be compared with each other.
- **`User`** implements `AuctionObserver`, so it can be told things.

### The danger: two bids at once
Imagine the highest bid is 100. Ava and Ben each offer 110 at the same moment. If both read "highest is 100", both pass the check and both are saved. Only one of them should be accepted.

`placeBid` is therefore `synchronized` **per auction**: reading the highest bid, comparing, and saving the new one happen as one step. Other auctions are unaffected, since each has its own lock.

### The steps inside `placeBid`
1. If the auction is not active, reject.
2. If the clock is past the end time, close the auction and reject. Checking the time on every bid means a late bid is refused even before the timer fires.
3. Compare the amount with the highest bid, or the starting price if there are no bids. It must be **strictly higher**.
4. Save the bid and add the bidder to the people to notify.
5. Tell the previous highest bidder, unless it was the same person, that they were outbid.

### Money
Amounts are `BigDecimal`, not `double`. Decimal fractions such as 0.1 cannot be stored exactly in `double`, which creates tiny rounding errors in money.

### Comparing bids
`Bid` implements `Comparable`. It orders first by amount, and if amounts tie, the **earlier bid counts as higher**. So `Collections.max(bids)` gives the winner, and a tie goes to whoever bid first.

### Ending automatically
When an auction is created, a **scheduler** is told to call `endAuction` at the end time. `endAuction` marks the auction closed, remembers the winning bid, and notifies all observers. It does nothing if the auction has already ended, so calling it twice is safe.

### Telling people
Users who bid become **observers**. The previous leader hears "you've been outbid", and everyone hears the final result. As in other problems here, the auction does not know how a user wants to be notified.

### Things to notice
- `AuctionStatus` has `PENDING`, but auctions start directly as `ACTIVE`.
- Nothing stops a seller from bidding on their own item.
- A person who bids is subscribed for good. There is no way to unsubscribe.
- The scheduler uses one thread. If ending an auction became slow, others would wait.

### Common mistakes
- Checking the highest bid and saving the new one in separate steps.
- Locking the whole service, so unrelated auctions wait.
- Trusting the timer alone to close the auction.
- Using floating point for money.

### Extending it
**Anti-sniping.** Extend the end time by a few minutes when a bid arrives near the end.

**Automatic bidding.** Store each user's maximum and raise their bid only as far as needed.

**Reserve price.** Declare no winner if the highest bid is below it.

### Interview questions
**Why lock per auction?** It gives correctness for one auction and full speed across many.

**Why check the time in `placeBid`?** Timers can fire late.

**How would it scale across servers?** An in-memory lock no longer works. You would update the highest bid in a database only if the stored value is still the one you read.
