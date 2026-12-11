## How to solve any design problem

A repeatable order stops you freezing in front of a blank page.

1. **Clarify** (5 minutes). Ask what is in scope. Write the answers down.
2. **List the things** (5 minutes). Nouns in the requirements often become classes: vehicle, ticket, floor.
3. **List the actions** (5 minutes). Verbs become methods: park, pay, leave.
4. **Draw relationships** (10 minutes). Who owns what? Who only knows about whom?
5. **Write the core code** (20 minutes). Make the main flow work first.
6. **Stress it** (5 minutes). What if two people act at once? What if a new type is added?

Say your reasoning aloud. A simple design you can defend beats a clever one you cannot.

## SOLID principles

Five habits that keep code easy to change.

### S: Single responsibility
A class should have one reason to change. An `Invoice` that calculates totals, prints PDFs and sends email has three. Split it into `Invoice`, `InvoicePrinter` and `InvoiceMailer`.

### O: Open for extension, closed for modification
Add behaviour by adding code, not by editing working code. Instead of another `if` for each shape, give every shape its own `area()` method.

### L: Liskov substitution
A subclass must work wherever its parent does. If `Penguin extends Bird` and `Bird` has `fly()`, the penguin breaks that promise. Move flying into a separate interface.

### I: Interface segregation
Many small interfaces beat one large one. A basic printer should not be forced to implement `fax()`.

### D: Dependency inversion
Depend on interfaces, not concrete classes.

```java
interface MessageSender { void send(String text); }

class OrderService {
    private final MessageSender sender;
    OrderService(MessageSender sender) { this.sender = sender; }
}
```

`OrderService` now works with email, SMS or a fake used in tests.

## DRY, KISS and YAGNI
- **DRY, don't repeat yourself.** One rule should live in one place. Two pieces of code that only look alike today are not necessarily the same rule.
- **KISS, keep it simple.** Choose the design a new teammate would understand first.
- **YAGNI, you aren't gonna need it.** Don't build for a future nobody has asked for.

## Reading class diagrams

Each box has three parts: name, fields and methods. `+` means public, `-` private, `#` protected.

| Line | Meaning | Example |
|---|---|---|
| Solid line | Association: knows about | Teacher and student |
| Hollow diamond | Aggregation: has, parts survive | Team and players |
| Filled diamond | Composition: owns, parts die with it | Order and order lines |
| Solid line, hollow triangle | Inheritance | Car is a Vehicle |
| Dashed line, hollow triangle | Implements an interface | Card implements Payment |
| Dashed arrow | Dependency: uses briefly | Service uses a formatter |

## Which pattern should I use?

| If you notice... | Consider |
|---|---|
| An `if` chain choosing an algorithm | Strategy |
| Behaviour changing with status | State |
| Several objects reacting to one event | Observer |
| A constructor with many options | Builder |
| The class to create depends on input | Factory Method |
| Optional features that stack | Decorator |
| A third-party class that doesn't fit | Adapter |
| A need for undo or queued actions | Command |
| A tree of items and groups | Composite |
| A request that several handlers might take | Chain of Responsibility |

If none fits, plain classes are fine.

## Concurrency basics

Problems appear when two threads change the same data at once.

### Race condition
Two people check that seat A1 is free, then both book it. The check and the booking must happen as one step.

```java
synchronized boolean book() {
    if (taken) return false;
    taken = true;
    return true;
}
```

### Your tools
- `synchronized` or a lock: one thread at a time.
- Concurrent collections such as `ConcurrentHashMap`: safe single operations, but a check followed by an update still needs care.
- Atomic types such as `AtomicInteger`: safe counters without a lock.

### Deadlock
Two threads each hold one lock and wait for the other. Avoid it by always taking locks in the same order, for example by account number.
