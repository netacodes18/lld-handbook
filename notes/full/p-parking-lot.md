A parking lot is usually the first design problem people meet, and for good reason. Everyone has used one, so there is nothing new to learn about the business. All the effort goes into the design itself: choosing classes, dividing the work between them, and keeping the parts that change apart from the parts that don't.

### What are we building?
A building with several floors, each with spots of different sizes. A vehicle arrives, the system finds it a suitable spot and issues a ticket. When it leaves, the system frees the spot and works out the fee from how long it stayed.

Think of it as the attendant at the gate. The attendant looks for a space that fits, writes a slip, and takes money on the way out.

### Questions to ask first
- **Which vehicles?** Here: bikes, cars and trucks.
- **Can a small vehicle use a big spot?** This changes the matching rule. In this solution a car may use a large spot, but a bike only uses a small one.
- **How is the fee worked out?** Flat rate, per hour, or by vehicle size?
- **One entrance or several?** Several entrances means two vehicles can be handled at the same moment, which matters a lot.

### Finding the classes
**`ParkingLot`** is the front door. Outside code only needs `parkVehicle` and `unparkVehicle`. It keeps the floors and the active tickets, looked up by licence number. There is one lot, so it is a Singleton.

**`ParkingFloor`** holds the spots of one level and can search them.

**`ParkingSpot`** has an ID, a size and whether it is occupied. It answers `canFitVehicle`, because it is the object that has the information.

**`Vehicle`** is the base class, with `Bike`, `Car` and `Truck` setting their sizes.

**`ParkingTicket`** remembers the vehicle, the spot and the entry time. It is the link between arriving and leaving.

### The two things that change: where to park and what to charge
One owner may want cars near the entrance; another wants the tightest fit so large spots stay free. Pricing changes even more often. Writing these rules inside `ParkingLot` would mean editing the central class every time.

Instead there are two interfaces. `ParkingStrategy` finds a spot (nearest first, farthest first or best fit) and `FeeStrategy` calculates the price (flat rate or by vehicle size). The lot holds one of each and does not care which. This is the **Strategy pattern**, and it is the heart of the design.

```java
parkingLot.setFeeStrategy(new VehicleBasedFeeStrategy());
```

### Following one car through
1. `parkVehicle(car)` asks the parking strategy for a spot.
2. The best fit strategy asks each floor for a free spot that fits, and keeps the smallest one.
3. The spot is marked occupied.
4. A ticket is created and stored under the licence number.
5. Later, `unparkVehicle("C-456")` removes the ticket, records the exit time, frees the spot and asks the fee strategy for the price.

The size-based fee charges 10, 20 or 30 per hour. It counts the hours as whole hours passed **plus one**, so ten minutes costs one hour.

If no spot fits, `parkVehicle` returns an empty `Optional`. The caller is forced to think about the "lot is full" case.

### A gap in this code you should know
The methods on `ParkingSpot` and `ParkingFloor` are `synchronized`, but `parkVehicle` in `ParkingLot` **finds** a spot and then **takes** it as two separate steps. Two gates could both find the same free spot in between, and the second car would simply overwrite the first.

Locking each method is not enough when the check and the action are separate calls. A fix is to make `parkVehicle` `synchronized`, which is simple, or to give the spot a `tryPark` method that checks and occupies in one step and let the lot try the next spot if it fails.

Spotting this in an interview is a very good sign.

### Common mistakes
- Putting fee rules inside the spot or the vehicle.
- A long `if` on vehicle type repeated across classes.
- Searching tickets one by one instead of looking them up by key.
- Forgetting that the lot can be full.

### Extending it
**Electric charging.** Give spots a list of features rather than creating a subclass for every combination, and let the strategy filter on what the vehicle needs.

**Display boards.** Let floors notify a board when a spot changes, so the board does not keep asking.

**Reservations.** Add a reserved state with an expiry time, so unclaimed spots become free again.

### Interview questions
**Why is the ticket a separate class?** It describes one visit. The spot is reused by many vehicles, and a vehicle may visit many times.

**Why Singleton, and is it a good idea?** It models one lot, but it makes testing harder and blocks a second lot. Passing the lot in where needed is a fair alternative.

**How would you make searching faster?** Keep a set of free spots for each size, so you do not scan every spot.
