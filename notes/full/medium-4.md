=== p-social-networking-service
A social network is a set of people, the links between them, and the things they share. A good design here keeps three ideas apart: **who people are**, **what they post**, and **who hears about it**.

### What are we building?
Users sign up and add friends. They write posts, and other users can like and comment. Friends are told when someone posts, and an author is told when someone likes or comments. A news feed shows posts from around the user.

### Questions to ask first
- Are friendships two-way (friends) or one-way (followers)?
- Can comments be liked or replied to?
- How is the feed ordered?
- Who sees which post?

### Finding the classes
The code divides the work into small services behind a facade.

| Class | Job |
|---|---|
| `SocialNetworkFacade` | the single entry point |
| `UserService` | creating users and friendships |
| `PostService` | creating posts, likes and comments |
| `NewsFeedService` | building the feed |
| `PostRepository`, `UserRepository` | storing and finding by ID |
| `UserNotifier` | telling people about activity |

Data classes are `User`, `Post` and `Comment`.

### Likes and comments are shared
You can like and comment on a post, and also on a comment. Rather than write that twice, both extend **`CommentableEntity`**, which stores a set of likes and a list of comments.

Likes are kept in a `Set`, so liking twice has no effect: a person is either in the set or not.

### Telling people with observers
`PostService` keeps a list of observers and calls them after each action. `UserNotifier` implements three methods:

- `onPostCreated` tells all the **author's friends**.
- `onLike` and `onComment` tell the **author**.

The post service does not know how notifications are shown. Replacing printed messages with push notifications means writing a new observer.

### Feeds with strategies
`NewsFeedService` holds a `NewsFeedGenerationStrategy`. The default is chronological. A strategy that ranks by popularity is a new class, and the service can switch with `setStrategy`.

### Repositories
Posts are stored in a repository, and found by ID. This keeps lookup separate from the logic. The repository is a Singleton backed by a concurrent map, so it can be shared safely.

### Following one post
1. Asha creates a post. It is saved, added to her own posts, and her friends are notified.
2. Ravi likes it. The post's like set grows by one, and Asha is notified.
3. Ravi comments. The comment is added and Asha is notified.
4. A friend opens their feed. The strategy collects the relevant posts and sorts them.

### Things to notice
- The list of observers in `PostService` is a plain list, so adding observers while others are being notified would be a problem.
- Visibility settings do not exist: every friend sees every post.
- Feed generation loops through friends' posts each time. For large networks you would store a ready-made feed.
- A like cannot be removed.

### Common mistakes
- Adding a friend on only one side.
- Writing separate like and comment logic for posts and comments.
- Building the notification message inside the post.

### Extending it
**Privacy.** Give each post a visibility (public, friends, only me) and filter the feed by it.

**Ranked feeds.** A strategy that scores posts by recency and engagement.

**Scale.** Send notifications through a queue and process them in the background.

### Interview questions
**Why a facade?** The outside world needs one simple object, not five services.

**Why a repository?** It hides how and where objects are stored.

**How does the feed scale?** Pre-compute it when posts are created (push), or build it on request (pull). Large systems combine both.

=== p-restaurant-management-system
A restaurant system follows a customer's order from the table to the kitchen and back to the bill. It is a nice problem because a single order contains several **items that move through stages at different times**.

### What are we building?
Waiters take orders for a table. The kitchen prepares each dish. When a dish is ready the waiter is told, and serves it. At the end the system produces a bill with tax and a service charge.

### Questions to ask first
- Can customers reserve tables?
- Is the kitchen one chef or many?
- How are tax and service charge applied?
- Can an item be cancelled after cooking starts?

### Finding the classes
- **`RestaurantManagementSystemFacade`** is the front door: add tables, staff and menu items, take orders, mark items ready, serve and bill.
- **`Restaurant`** holds the tables, menu and staff. **`Menu`** has **`MenuItem`**s.
- **`Order`** belongs to a table and holds **`OrderItem`**s.
- **`Waiter`** and **`Chef`** extend **`Staff`**.
- **`Command`** classes (`PrepareOrderCommand`, `ServeOrderCommand`) carry out actions.
- **`BillComponent`** classes build the bill.

### Each item has its own status
The most important decision: the **status belongs to the item, not the order**. A starter might be ready while the main course is still cooking.

Each `OrderItem` has a state: **ordered, preparing, ready for pickup, served**. Each state knows what comes next, so `nextState()` simply moves it forward.

### Telling the waiter
When the waiter takes an order, they register as an **observer** of every item. When an item reaches "ready for pickup", it notifies its observers and the waiter hears "your dish for table 4 is ready". The item does not know who is listening.

### Commands separate who asks from who does
The facade does not tell the chef directly. It creates a `PrepareOrderCommand`, which knows the order and the chef, and calls `execute()`. The same applies to serving. This is the **Command** pattern. Here it keeps the waiter (who asks) apart from the chef (who does). It would also make it simple to queue commands, log them or add priorities later.

### Building the bill
The bill starts with a base amount, the sum of the item prices. Two decorators then add to it:

```java
BillComponent bill = new BaseBill(order);
bill = new TaxDecorator(bill, 0.08);           // 8% tax
bill = new ServiceChargeDecorator(bill, 5.00); // flat charge
```

Each wrapper adds its part to what is inside and adds a line to the description. Because tax is applied first, **the flat service charge is not taxed**. If your country taxes service charges, the order of wrapping must change. This is the kind of detail to say aloud in an interview.

### Following a table
1. The waiter takes an order for table 3: two starters and a main. Each item starts as "ordered" and the waiter observes them.
2. A command sends the order to the chef.
3. The kitchen marks items ready. They move preparing, then ready for pickup, and the waiter is notified.
4. The waiter serves the order, and the items become served.
5. The bill is produced.

### Things to notice
- The bill reads each item's **current menu price** when the total is calculated. If the menu price changes between ordering and billing, the bill changes. Storing the price on the order item at the time of ordering is safer.
- The first chef is always chosen. There is no load balancing.
- An unknown menu item ID would cause a null reference error.
- Money is a `double`.
- Reserving tables is declared but not shown in this flow.

### Common mistakes
- One status for the whole order.
- Hard-coding tax into the total.
- Letting the waiter ask the kitchen repeatedly instead of being told.

### Extending it
**Split the bill.** Assign items to people, or divide the total and give the leftover cent to one person.

**Kitchen priorities.** Put commands in a priority queue.

**Stock.** Reduce ingredients when cooking starts and hide dishes that cannot be made.

### Interview questions
**Why the Command pattern?** To separate who asks from who does, and to allow queues and logs.

**Why decorators for the bill?** Charges are optional and can be stacked in any order.

**How would you handle a cancelled dish?** Add a cancelled state that is allowed only before cooking begins.

=== p-concert-ticket-booking-system
Selling tickets is a problem of **fairness under pressure**. When a popular concert opens, thousands of people want the same few seats at the same instant. The design must make sure each seat is sold once, and that a person buying several seats gets all of them or none.

### What are we building?
Concerts have an artist, venue, date and a set of seats of different types (regular, premium, VIP) with prices. Users search for concerts, choose seats, and book them. A booking can later be cancelled, which frees the seats.

### Questions to ask first
- Are seats chosen individually or assigned?
- How long can a person hold seats while paying?
- Can part of a booking be cancelled?
- What if payment fails?

### Finding the classes
- **`ConcertTicketBookingSystem`** is the Singleton that holds concerts and bookings.
- **`Concert`** has an artist, venue, date and seats.
- **`Seat`** has a number, type, price and status.
- **`Booking`** links a user, a concert and a list of seats, with its own status and total price.
- **`User`** is the buyer.

### The key rule: all or nothing
A user wants seats A1, A2 and A3. If A3 is already taken, they should not end up owning A1 and A2. The code makes this explicit inside a locked section:

```java
synchronized (lock) {
    for (Seat seat : seats)
        if (seat.getStatus() != SeatStatus.AVAILABLE)
            throw new SeatNotAvailableException(...);   // nothing changed yet
    seats.forEach(Seat::book);                          // now take them all
    ...
}
```

It **checks every seat first**, and only if all are free does it book them. The lock ensures nobody can change a seat between the check and the booking.

### Two levels of protection
`Seat.book()` is also `synchronized` and throws if the seat is not available. This second layer protects the seat even if some other code tried to book it outside the main lock.

### The life of a booking
A booking starts `PENDING`, becomes `CONFIRMED`, and can end `CANCELLED`. Cancelling only works on a confirmed booking, and releases the seats, which only works if they were booked. These small checks stop impossible transitions, such as cancelling twice and releasing seats twice.

### Search
`searchConcerts` matches on artist, venue and exact date and time together, ignoring case for the text. That is strict: you need to know all three. A real search would let any combination be left blank.

### Things to notice
- There is **one lock for the whole system**. A person booking Concert A waits for someone booking Concert B. Locking per concert, or per seat, would be much faster.
- Payment is a placeholder, and the booking is confirmed immediately. If payment could fail, the seats would already be booked, and the code has nothing to give them back.
- The `RESERVED` seat status exists but is unused. It is exactly what you would need for **holding seats while the customer pays**.
- Nothing checks that the seats in a request belong to the given concert.

### Common mistakes
- Checking availability and booking in separate unprotected steps.
- Booking seats one at a time, leaving a partial result on failure.
- One lock for everything.
- Never freeing seats from unpaid bookings.

### Extending it
**Hold for ten minutes.** Mark seats as reserved with an expiry. A timer returns them to available if payment does not arrive.

**Heavy demand.** Place buyers in a waiting queue and let a few through at a time.

**Several servers.** A lock inside one program is not enough. Update the seat in the database only if its status is still available.

### Interview questions
**Why check all seats before booking any?** To guarantee all-or-nothing without needing to undo.

**How do you make it faster?** Lock per concert, or per seat in a consistent order to avoid deadlock.

**How would you sell the same seat across several servers?** A conditional database update, such as "set booked where status is available", succeeds for exactly one buyer.
