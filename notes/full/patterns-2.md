=== dp-facade
**In one line:** one simple door into a complicated set of classes.

### What is it?
A Facade is a class that offers a few easy methods and, behind them, coordinates many other objects in the right order.

Think of a hotel reception. You say "I'd like to check out", and the receptionist deals with billing, housekeeping and the key system.

### The problem
Placing an order means checking stock, taking payment, creating a shipment and sending an email. If every screen and every API does these steps itself, one of them will eventually forget a step or get the order wrong.

### The solution
```java
class OrderFacade {
    private final Inventory inventory = new Inventory();
    private final Payments payments = new Payments();
    private final Shipping shipping = new Shipping();

    boolean placeOrder(Cart cart) {
        if (!inventory.reserve(cart)) return false;
        if (!payments.charge(cart.total())) {
            inventory.release(cart);          // undo the reservation
            return false;
        }
        shipping.schedule(cart);
        return true;
    }
}
```

Callers write `facade.placeOrder(cart)`. The sequence, including what to undo on failure, lives in one place.

### What it is not
A facade does not lock anyone out. Code with special needs can still use the inner classes. It also should not do the real work itself. It **directs** others. When it starts calculating taxes and formatting emails, it has become a giant class that does everything.

### Use it when
- A subsystem needs several calls to do one common job.
- You want to hide a messy library behind your own clean methods.
- You want one entry point per layer of your application.

### Where you'll see it
Service classes in web applications often act as facades. The hotel, social network and course registration problems on this site use one.

### Interview questions
**Facade or Adapter?** A facade simplifies; an adapter converts to an interface someone already expects.

**Facade or Mediator?** A facade is called from outside and the parts do not know about it. A mediator is known by the parts and passes messages between them.

=== dp-flyweight
**In one line:** share the parts that are identical, so that huge numbers of objects fit in memory.

### What is it?
Flyweight splits an object's data into what is **common** to many and what is **unique** to each. The common part is created once and shared.

Think of the letters on a printed page. The shape of "e" is stored once by the printer; each place on the page only records where to put it.

### The problem
A game draws a forest of one million trees. If each tree stores its image and colours, memory runs out, although there are only three kinds of tree.

### The solution
```java
record TreeType(String name, String texture) {}   // shared

record Tree(int x, int y, TreeType type) {}        // one per tree

class TreeTypes {
    private final Map<String, TreeType> cache = new HashMap<>();

    TreeType get(String name) {
        return cache.computeIfAbsent(name,
            n -> new TreeType(n, loadTexture(n)));
    }

    private String loadTexture(String n) { return n + ".png"; }
}
```

A million small `Tree` objects point to three `TreeType` objects.

### Two kinds of state
**Intrinsic** state is shared and never changes (the texture). **Extrinsic** state belongs to each use (the position) and is stored outside the flyweight or passed in when needed. The shared object **must be immutable**, or changing one tree's colour would change thousands.

### Use it when
There are very many similar objects, memory is actually a problem, and much of their data repeats.

### Do not use it when
You have a few hundred objects. The added indirection costs more in clarity than it saves.

### Where you'll see it
Java reuses small `Integer` values (at least -128 to 127) through `Integer.valueOf`, and string literals are shared. Text editors and games use the pattern for glyphs and sprites.

### Interview questions
**What is the trade-off?** Less memory in exchange for more complex code, and sometimes extra lookups.

**How is it different from Singleton?** A singleton has one instance in total. Flyweight has one per distinct value.

=== dp-proxy
**In one line:** a stand-in that controls access to the real object.

### What is it?
A Proxy has the same interface as the real thing. Callers use it as if it were the original, and it decides when and whether to pass the call on.

Think of a debit card. It stands in for your bank account: it can check a PIN and a limit before any money moves.

### The problem
Some objects are expensive to create, must be protected, or live on another machine. You do not want every caller to handle that.

### The solution: loading only when needed
```java
interface Image { void show(); }

class RealImage implements Image {
    RealImage(String file) { /* slow load from disk */ }
    public void show() { /* draw */ }
}

class LazyImage implements Image {
    private final String file;
    private RealImage real;

    LazyImage(String file) { this.file = file; }

    public void show() {
        if (real == null) real = new RealImage(file);
        real.show();
    }
}
```

A gallery can create a thousand `LazyImage` objects instantly and pays for loading only those actually shown. (This simple version is not thread safe.)

### Common kinds
| Kind | What it does |
|---|---|
| Virtual | delays creating something expensive |
| Protection | checks permission first |
| Caching | remembers earlier answers |
| Remote | makes a call to another machine look local |

### Trade-offs
Callers cannot tell a quick call from a slow one, which can surprise them. A caching proxy must know when its stored answer is out of date.

### Where you'll see it
Frameworks such as Spring wrap your objects in proxies to add transactions and security, and database libraries load related records only when you touch them.

### Interview questions
**Proxy or Decorator?** Both wrap. A proxy controls access and often creates the real object itself; a decorator is given the object and adds features.

=== dp-iterator
**In one line:** walk through a collection without knowing how it is stored.

### What is it?
An Iterator is a small object that remembers a position in a collection and answers two questions: is there more, and what is next?

Think of a TV remote's "next channel" button. You move along without knowing how the channels are stored.

### The problem
If callers loop using array positions or linked nodes, changing the storage breaks them all. Giving them the internal list also lets them modify it.

### The solution
```java
class Playlist implements Iterable<String> {
    private final String[] songs = {"One", "Two", "Three"};

    public Iterator<String> iterator() {
        return new Iterator<>() {
            private int next = 0;
            public boolean hasNext() { return next < songs.length; }
            public String next() {
                if (!hasNext()) throw new NoSuchElementException();
                return songs[next++];
            }
        };
    }
}

for (String song : new Playlist()) System.out.println(song);
```

Implementing `Iterable` lets your class work in a for-each loop. The array could become a database cursor and the loop would not change.

### Why a separate object
Because the position lives in the iterator, two loops can walk the same collection at once without disturbing each other.

### Several ways to walk
A tree can offer one iterator that goes level by level and another that goes branch by branch. A social feed can offer "newest first" and "most liked first".

### Watch out
Changing a collection while iterating usually throws `ConcurrentModificationException`. Use the iterator's `remove`, or `removeIf`, or iterate over a copy.

### Use it when
You build your own collection or data structure. For ordinary lists, Java already provides iterators, and streams cover most processing.

### Interview questions
**What is an external and an internal iterator?** With external, the caller pulls items. With internal, such as `forEach`, you hand over the action and the collection drives.

**What is fail-fast?** An iterator that throws as soon as it notices the collection changed underneath it.

=== dp-observer
**In one line:** when one object changes, everyone who asked to be told hears about it.

### What is it?
A **subject** keeps a list of **observers**. When something happens, it calls each of them. Observers can join and leave at any time, and the subject knows nothing about what they do.

Think of subscribing to a channel. The creator uploads once; every subscriber is notified.

### The problem
When an order ships you want an email, an SMS and an analytics record. If the order class calls all three, it depends on all three, and each new reaction means editing it.

### The solution
```java
interface OrderListener { void onShipped(String orderId); }

class Order {
    private final List<OrderListener> listeners = new ArrayList<>();
    private final String id;

    Order(String id) { this.id = id; }

    void subscribe(OrderListener l) { listeners.add(l); }
    void unsubscribe(OrderListener l) { listeners.remove(l); }

    void ship() {
        listeners.forEach(l -> l.onShipped(id));
    }
}

Order order = new Order("A1");
order.subscribe(id -> System.out.println("Email for " + id));
order.subscribe(id -> System.out.println("SMS for " + id));
order.ship();
```

`Order` is finished. New reactions are new listeners.

### Push or pull
**Push** sends the details with the event. **Pull** sends only a signal, and the observer asks for what it needs. Push is simple; pull suits observers that want different things.

### Things that bite
- A listener that is never removed keeps its object alive: a memory leak.
- One listener throwing an exception can stop the rest.
- A slow listener delays everyone, unless you notify on other threads.
- Do not rely on the order of notification.

### Use it when
One event has several independent reactions, or you do not know in advance who will care.

### Where you'll see it
Button click handlers, live scores, and most problems on this site that send notifications.

### Interview questions
**Observer or publish/subscribe?** In publish/subscribe a broker sits in the middle, so sender and receiver never meet.

=== dp-strategy
**In one line:** put each way of doing something in its own class, and plug in the one you want.

### What is it?
A Strategy is an interchangeable algorithm. The main class holds one through an interface and uses it without knowing which one it is.

Think of travelling to the airport. Taxi, bus and train all get you there, with different cost and speed. You pick one for today.

### The problem
A checkout calculates shipping with `if (type.equals("express")) ... else if ...`. Each new option makes the method longer and risks breaking the others.

### The solution
```java
interface ShippingCost { int cost(int weightKg); }

class Standard implements ShippingCost {
    public int cost(int kg) { return 40 + kg * 10; }
}
class Express implements ShippingCost {
    public int cost(int kg) { return 100 + kg * 20; }
}

class Checkout {
    private final ShippingCost shipping;
    Checkout(ShippingCost shipping) { this.shipping = shipping; }
    int total(int goods, int kg) { return goods + shipping.cost(kg); }
}
```

Each rule can be read and tested alone, and the checkout never changes.

### Lambdas
When a strategy is a single method, a lambda is enough:

```java
new Checkout(kg -> 0);   // free shipping
```

### Who chooses?
Something outside the strategy: a user's selection, configuration, or a factory. Keeping the choice in one place avoids rebuilding the `if` chain elsewhere.

### Use it when
There are several ways to do a job and they change or grow: pricing, sorting, matching drivers, splitting expenses.

### Do not use it when
There are two fixed cases that will never change. An `if` is honest and shorter.

### Where you'll see it
Java's `Comparator` is a strategy for ordering. Parking, fee and search rules on this site are strategies.

### Interview questions
**Strategy or State?** You choose a strategy from outside; states switch themselves.

**What principle does it show?** Open/closed, and composition over inheritance.

=== dp-command
**In one line:** turn a request into an object, so it can be stored, queued or undone.

### What is it?
A Command wraps "do this to that" in an object with an `execute` method. Whoever triggers it does not need to know what it does.

Think of an order slip in a restaurant. The waiter hands it to the kitchen. It can wait in line, be cancelled, or be kept as a record.

### The problem
A text editor has buttons, menus and keyboard shortcuts doing the same things, and now it needs undo. Calling editor methods directly from each button leaves nowhere to remember what happened.

### The solution
```java
interface Command { void execute(); void undo(); }

class AddText implements Command {
    private final StringBuilder doc;
    private final String text;

    AddText(StringBuilder doc, String text) { this.doc = doc; this.text = text; }

    public void execute() { doc.append(text); }
    public void undo() { doc.setLength(doc.length() - text.length()); }
}

Deque<Command> history = new ArrayDeque<>();
StringBuilder doc = new StringBuilder();

Command c = new AddText(doc, "hello");
c.execute();
history.push(c);

history.pop().undo();    // doc is empty again
```

### The parts
The **invoker** (a button) triggers a command. The **command** knows what to call. The **receiver** (the document) does the work.

### What it unlocks
- **Undo and redo** with two stacks.
- **Queues**: run commands later, or on another thread.
- **Logs**: replay them after a crash.
- **Macros**: a command made of commands.

### The hard part
Undo needs enough information to restore the past. Deleting text must save what was deleted. Some actions, such as sending an email, cannot be undone at all.

### Use it when
You need history, scheduling, or the same action from several places. For a simple one-off call it is unnecessary.

### Interview questions
**Command or Strategy?** A command represents a request to do something; a strategy is a way of doing it.

**Where is it on this site?** The restaurant, music player and stock brokerage problems.
