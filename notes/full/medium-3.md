=== p-hotel-management-system
A hotel system looks like a booking form, but it mixes several separate jobs: finding a room that matches what the guest wants, reserving it, working out the price with extras, taking payment and telling people. The skill here is giving each job its own place.

### What are we building?
A guest asks for a room of a certain type (single, double, suite) and style (standard, deluxe, ocean view), possibly with extras such as breakfast or the spa. The hotel finds a matching room, books it, works out the total cost, takes payment and sends confirmation by email or SMS.

### Questions to ask first
- Is availability by date, or only "free right now"?
- Which extras exist, and are they priced per stay or per night?
- Can a booking be cancelled or changed?
- Which messages go to guests?

### Finding the classes
- **`HotelManagerFacade`** is the front desk: `bookRoom`, `checkIn` and `checkOut`.
- **`RoomService`** holds the rooms and searches them. **`BookingService`** creates bookings. **`PaymentService`** takes payment.
- **`Room`** has a number, type, style, price and a state. **`RoomFactory`** creates rooms.
- **`Booking`** and **`Guest`** record who is staying and when.
- **`Specification`** classes describe search conditions.
- **`AmenityDecorator`** classes add breakfast and spa.
- **`BookingObserver`** classes send email and SMS.

This problem uses **six patterns at once**, each for a different reason.

### Searching with specifications
The guest's wishes are conditions: the room must be available, of the right type and in the right style. Each is a tiny object with one method, `isSatisfiedBy(room)`. You can join them with `and`:

```java
Specification<Room> wanted = new RoomAvailableSpecification()
        .and(new RoomTypeSpecification(type))
        .and(new RoomStyleSpecification(style));
```

The room service then simply filters its list by that one object. A new condition, such as "has a balcony", is one new class, and no search method has to be rewritten for every combination.

### Rooms have stages
A room is available, occupied or under maintenance, and what you can do with it depends on the stage. For example you cannot book a room in maintenance. These rules live in three **State** classes, and `Room` just passes `book`, `checkIn` and `checkOut` to the current one.

### Extras stack up with decorators
A base booking has a cost. Wrapping it in a `BreakfastDecorator` adds 25 to the cost and " with Breakfast" to the description, and a `SpaDecorator` does the same for the spa. Wrap twice and you get both. The facade builds the chain from the list of requested amenities, so a new extra is one new class.

### Telling people
`BookingService` keeps a list of observers. After creating a booking it tells each one, and the email notifier and SMS notifier each do their own thing.

### Following one booking
1. The guest asks for a deluxe double with breakfast.
2. The specification finds the first matching room.
3. The booking service books it and the room becomes occupied.
4. The notifiers send confirmations.
5. The decorators calculate the total, and payment is taken.

### Things to notice
- "Available" here means the room's **current state**, not whether it is free on certain dates. Booking marks the room occupied straight away, even for a stay next month. Real hotels check **date ranges**, as in the car rental problem.
- Booking, payment and notification are not wrapped together. If payment fails after the room is booked, nothing puts the room back.
- Two requests at once could be given the same room, since there is no locking.
- `checkIn` in the facade is a placeholder.

### Common mistakes
- One `searchRooms(type, style, available, ...)` method with many parameters.
- Pricing extras with a field per extra instead of decorators.
- Letting guests book rooms in maintenance.

### Extending it
**Date-based availability.** Store each room's bookings and use the overlap check from the car rental lesson.

**Cancellation fees.** A cancellation policy that looks at how close check-in is.

**Several hotels.** A `Hotel` that owns rooms, with a search by city first.

### Interview questions
**Why specifications instead of `if` statements?** They can be combined and reused.

**Is a decorator needed for two extras?** For two, a list of extras and a loop is simpler. Decorators pay off when extras also change behaviour.

**How do you prevent two guests booking one room?** Check and book in one locked step per room.

=== p-digital-wallet-service
A digital wallet stores money and moves it between people. The problem is small, but it forces you to think about the most important rule in finance code: **money must never appear or disappear.**

### What are we building?
Users have accounts in different currencies. They can add payment methods, and transfer money between accounts. Every transfer is recorded in both accounts' history, and if the currencies differ, the amount is converted.

### Questions to ask first
- Which currencies, and where do exchange rates come from?
- Can a balance go negative?
- What if two transfers happen at once?
- What if something fails halfway?

### Finding the classes
- **`DigitalWallet`** is the service and a Singleton. It holds users, accounts and payment methods.
- **`Account`** has a balance in one currency and a list of transactions.
- **`PaymentMethod`**, with `BankAccount` and `CreditCard`, is a way to put money in or out.
- **`CurrencyConverter`** changes amounts between currencies.
- **`Transaction`** records who sent what to whom.

### Money is not a `double`
The balance is a `BigDecimal`. A `double` cannot hold 0.1 exactly, and tiny errors add up. `BigDecimal` stores decimal numbers exactly, and you control rounding.

### Protecting the balance
`deposit` and `withdraw` are `synchronized`, so two threads cannot change one balance at once. Withdrawal checks `balance >= amount` and subtracts in the same locked method, and throws `InsufficientFundsException` otherwise. This is **check and act as one step**, again.

### Transferring between currencies
The converter keeps rates relative to US dollars. To convert, it multiplies by the source rate and divides by the target rate. A transfer works like this:

1. If the amount is in a different currency from the sending account, convert it.
2. Withdraw from the source account.
3. If the receiving account uses another currency, convert again.
4. Deposit into the receiving account.
5. Create one transaction and add it to both accounts.

### Why the whole transfer is locked
`transferFunds` is `synchronized` on the wallet itself. That means only one transfer runs at a time across the entire system. It is easy to reason about and it avoids **deadlock**, which is when two transfers each lock one account and wait forever for the other (A to B at the same time as B to A).

The price is speed: unrelated transfers wait for each other. A better design locks only the two accounts involved, **always in the same order**, for example by account ID, so that two threads can never wait on each other in a circle.

### Things this code does not handle
- If the deposit fails **after** the withdrawal succeeded, the money is gone, because there is no rollback. Real systems wrap both steps in a transaction.
- Exchange rates are fixed numbers inside the class. In practice they change, and each transaction should record the rate used.
- Transfers have no unique ID checking, so sending the same request twice moves the money twice. A unique request key fixes this.
- Payment methods exist but are not used by the transfer.

### Common mistakes
- Using `double` for money.
- Checking the balance outside the lock.
- Not recording the transaction.
- Locking two accounts in a different order each time.

### Extending it
**Daily limits.** Total today's outgoing transactions inside the same lock.

**Refunds.** A new transaction that reverses an earlier one, never an edit of history.

**Fees.** A fee strategy applied during transfer.

### Interview questions
**Why `BigDecimal`?** Exact decimal arithmetic.

**What is deadlock, and how do you avoid it here?** Two threads wait on each other's locks. Lock accounts in a consistent order.

**How would you make transfers safe across servers?** Use a database transaction, so both updates succeed or neither does.

=== p-airline-management-system
An airline system lets passengers find flights, choose a seat and book it. It is a good example of a problem with a **scarce resource** (each seat can be sold once) and several steps that must stay in agreement: search, seat, booking and payment.

### What are we building?
The airline owns aircraft and schedules flights between airports. Passengers search by origin, destination and date, pick a seat, book, pay, and can cancel. Cancelling releases the seat.

### Questions to ask first
- One-way only, or return and connecting flights?
- Which seat classes exist, and do they cost differently?
- When does a seat count as taken: when chosen, or when paid?
- What happens if a flight is cancelled?

### Finding the classes
- **`Aircraft`** is a plane with a tail number and a seat count. **`Flight`** is one trip on one date using an aircraft.
- **`Seat`** has a number, a class (economy, premium economy, business, first) and a status.
- **`Passenger`** and **`Booking`** record who is flying where.
- **`FlightSearch`** finds flights.
- **`BookingManager`** and **`PaymentProcessor`** are single shared services.
- **`AirlineManagementSystem`** is the front door.

### Plane versus flight
An aircraft is flying many days a week. If seat status lived on the aircraft, a seat taken on Monday's flight would look taken on Tuesday's. So seats belong to the **flight**. The aircraft is just the thing that tells you how many seats to create.

### Searching
`FlightSearch` filters flights by source, destination (ignoring case) and the date of departure. For a small number of flights that is fine. For millions you would index by route and date.

### Booking a seat
`Flight` keeps its seats in a map and its methods `reserveSeat` and `releaseSeat` are `synchronized`, so two bookings for the same flight cannot interleave. `BookingManager` also protects its bookings map with a lock.

### Statuses tell the story
The code uses status values to make rules explicit:

| Thing | Statuses |
|---|---|
| Seat | available, reserved, occupied |
| Booking | pending, confirmed, cancelled, expired |
| Payment | pending, completed, failed, refunded |
| Flight | on time, delayed, cancelled |

### Things to check carefully
- **Check and reserve are separate calls.** `isSeatAvailable` is one method and `reserveSeat` is another, and `Seat.reserve()` does not refuse an already reserved seat. If the caller checks and then reserves in two steps, two passengers can both succeed. The fix is to make `reserveSeat` itself check and fail if the seat is taken.
- Payment is separate from booking, so a booking can exist without being paid. The `expired` status suggests you hold a seat for a limited time, which needs a timer to release unpaid seats.
- Prices are `double`.
- Connecting flights are not supported.

### Common mistakes
- Putting seat status on the aircraft.
- Mixing search, booking and payment in one class.
- Forgetting to release the seat when a booking is cancelled.

### Extending it
**Hold while paying.** Reserve with an expiry time and release automatically.

**Connections.** Treat airports as points and flights as links, then search for paths with a sensible gap.

**Flight cancelled.** Notify passengers and refund or rebook them.

### Interview questions
**Why a singleton for bookings?** All bookings must go through the same lock and store.

**How do you avoid overselling a seat?** Make "check and take" a single locked operation, or use a database update that only succeeds if the seat is still available.

**Where do prices live?** Usually in a pricing rule per seat class and date, not a field on the seat.

=== p-library-management-system
A library tracks books, members, loans and reservations. The key idea in the design is separating a **title** from the **physical copies** of it. That sounds obvious, but mixing the two is the most common mistake.

### What are we building?
A library holds items (books and magazines) with one or more copies. Members borrow a copy, return it, and place a hold on an item that is out. Staff can search the catalogue by title or author.

### Questions to ask first
- Is there a loan limit per member?
- How long can an item be borrowed, and what is the late fee?
- Who gets a returned copy first when there are holds?
- Are there different rules for books and magazines?

### Finding the classes
- **`LibraryItem`** is the title. **`Book`** and **`Magazine`** extend it. **`ItemFactory`** creates the right one.
- **`BookCopy`** is one physical copy. It has a state and belongs to an item.
- **`Member`** holds loans and gets notified.
- **`Loan`** links a copy and a member.
- **`TransactionService`** creates and ends loans.
- **`LibraryManagementSystem`** is the entry point.
- **`SearchStrategy`** classes search by title or by author.

### Title versus copy
You search for *"Clean Code"* (the item), but you borrow *copy 2 of Clean Code* (the physical object). Three copies share one title, one author and one description. Yet each copy is lent, returned and held separately. That is why there are two classes.

### Each copy has a stage
A copy is available, checked out or on hold. The **State** classes decide what each action does:

| State | Check out | Return | Place hold |
|---|---|---|---|
| Available | creates a loan, becomes checked out | not valid | not needed |
| Checked out | not possible | ends loan; if someone is waiting, becomes on hold, otherwise available | adds the member to the waiting list |
| On hold | only for the member waiting | | |

### Holds with the Observer pattern
Placing a hold registers the member as an observer of the **item**. When a copy is returned and there are observers, the copy moves to the on-hold state and the waiting members are notified that the item is back. The code does not keep a separate "waiting list" class, since the observer list does that job.

### Searching
Searching takes a `SearchStrategy`, either by title or by author. A new way to search is a new class.

### Singletons for the shared parts
There is one library and one transaction service, so both are Singletons. `TransactionService` keeps active loans by copy ID and refuses to lend a copy already out.

### A bug in this code
In `addItem`, each copy is created twice:

```java
BookCopy copy = new BookCopy(copyId, item);          // constructor adds it to item
copies.put(copyId, new BookCopy(copyId, item));      // creates another one
```

The constructor of `BookCopy` registers itself with the item. So an item gets **two** copies for each one requested, and the map stores a different object from the one returned to the caller. As a result, counts of available copies are wrong, and a copy you check out may not be the one the item counts. The fix is to put the same `copy` object in the map.

It is a good reminder that a constructor with side effects can surprise you.

### Other things to notice
- All collections are plain `HashMap`s, so nothing is safe for several threads.
- Loan limits, due dates and fines are not enforced.
- A hold is placed on the first copy that is out, but waiting is tracked per item.

### Common mistakes
- One class that mixes title and copy.
- Letting a returned copy be borrowed by anyone while holds exist.
- Looking up a member's loans by scanning everything.

### Extending it
**Late fees.** Compare the return date with the due date through a fee strategy.

**Loan limits.** Check how many loans a member holds before lending.

**E-books.** A new item type whose "copies" are licences with a limit.

### Interview questions
**Why is `ItemFactory` helpful here?** Callers choose a type, and one place knows which class to create.

**Why is a hold an observer?** Waiting members need to be told when the item returns, without the item knowing who they are.

**How would you handle two members borrowing the last copy?** Check and lend in one locked step.
