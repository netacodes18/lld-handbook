## How to solve any design problem

A low-level design interview gives you a sentence such as "design a parking lot" and about forty-five minutes. The sentence is deliberately vague. The interviewer wants to watch how you turn something fuzzy into classes that make sense, and how you react when the requirements change. Knowing a "right answer" matters far less than having a clear way of working.

The order below is that way of working. It stops you from freezing in front of a blank page, and it stops the opposite mistake of typing code before you know what you are building.

### Step 1: Ask what you are building (about 5 minutes)
Start with questions. For a parking lot: How many floors? Which kinds of vehicle? Is there a fee, and how is it worked out? Can there be several entrances? Each answer removes a whole branch of design you might otherwise have wasted time on.

Write the agreed answers down as a short list of requirements, and say what you are leaving out. "I'll ignore online booking unless you want it" shows judgement, and it protects you if you run out of time.

### Step 2: Find the things (about 5 minutes)
Read your requirements and look at the nouns: vehicle, spot, floor, ticket, fee. Many of these become classes. A noun deserves a class when it has its own data or behaviour. "Licence plate" is usually just a field on a vehicle, while "ticket" has an entry time, a spot and a vehicle, so it earns a class.

### Step 3: Find the actions (about 5 minutes)
Now look at the verbs: park, leave, pay, search. Each becomes a method, and the real question is **which class should own it**. A good guide is to put behaviour next to the data it needs. A spot knows its own size and whether it is taken, so the spot should answer "can this vehicle fit here?".

### Step 4: Draw how they connect (about 10 minutes)
Sketch the boxes and lines. A parking lot owns its floors, and a floor owns its spots. A ticket only refers to a spot and a vehicle; it does not own them. Getting this right decides what gets deleted together and who is allowed to change what.

This is also the moment to spot what is likely to change. If the fee rules might differ by day or by vehicle, put them behind an interface now. That is where a design pattern earns its place: it answers a change you can actually name.

### Step 5: Write the core code (about 20 minutes)
Build the main journey first, from beginning to end: a car arrives, gets a ticket, leaves and pays. A complete simple path is worth far more than three polished classes that do not work together.

### Step 6: Try to break it (about 5 minutes)
Ask yourself awkward questions out loud. What if the lot is full? What if two cars are given the same spot? What if we add electric vehicles tomorrow? Finding your own weak points before the interviewer does is a strong signal.

### Mistakes that cost marks
- Writing code before agreeing what to build.
- One "manager" class that does everything while the others only hold data.
- Adding patterns to show you know them, without a problem they solve.
- Thinking silently. The interviewer cannot credit reasoning they never hear.

## SOLID principles

SOLID is five habits that keep code easy to change. They matter because software is rarely finished: new payment types, vehicle types and rules keep arriving. In badly shaped code, one small request forces edits in ten places and breaks something unrelated. Each letter protects against a different way that happens.

Treat them as questions to ask about a design, not laws. A tiny script may need none of them.

### S: Single responsibility
**A class should have one reason to change.** Picture an `Invoice` that calculates the total, creates a PDF and emails it. A tax rule changes, then the PDF layout, then the mail server. Three unrelated changes all edit the same file, and any of them can break the others.

Splitting it into `Invoice`, `InvoicePrinter` and `InvoiceMailer` gives each change one home. The warning sign is a class you can only describe using the word "and".

### O: Open for extension, closed for modification
**Add behaviour by adding code, not by rewriting code that already works.** Suppose a method has `if (shape is circle) ... else if (shape is square) ...`. Every new shape means reopening that method.

```java
interface Shape { double area(); }

class Circle implements Shape {
    final double r;
    Circle(double r) { this.r = r; }
    public double area() { return 3.14159 * r * r; }
}
```

Now a triangle is a new class. The code that adds up areas never changes, so the new shape cannot break it.

### L: Liskov substitution
**A subclass must work wherever its parent is expected.** If `Penguin extends Bird` and `Bird` has `fly()`, any code that makes all birds fly will fail on the penguin. The compiler is happy, but the promise is broken.

The fix is to describe abilities honestly: keep `Bird` for what all birds share, and put `fly()` in a `Flyer` interface. If a subclass throws "not supported" from an inherited method, the inheritance is wrong.

### I: Interface segregation
**Nobody should be forced to implement methods they do not need.** One big `Machine` interface with `print`, `scan` and `fax` forces a basic printer to fake two of them. Three small interfaces let each class promise only what it can really do.

### D: Dependency inversion
**Important code should depend on interfaces, not on specific tools.** An `OrderService` that creates its own `EmailSender` is stuck with email, and testing it sends real messages.

```java
interface MessageSender { void send(String text); }

class OrderService {
    private final MessageSender sender;
    OrderService(MessageSender sender) { this.sender = sender; }
}
```

Now `OrderService` works with email, SMS, or a fake that only records what would have been sent.

## DRY, KISS and YAGNI

These three are about restraint. SOLID tells you how to shape code that must change; these remind you not to build more shape than you need.

### DRY: don't repeat yourself
Every rule of your system should live in one place. If the late fee is calculated in the return screen and again in the monthly report, sooner or later someone updates one and forgets the other.

DRY is about **knowledge**, not text. A student discount and a senior discount may both be ten percent today but change for different reasons, so joining them creates a problem later.

### KISS: keep it simple
Choose the design a new teammate would understand on first reading. A plain method with an `if` is often better than a factory, an interface and three classes. Every extra layer is one more thing to read when something breaks.

### YAGNI: you aren't gonna need it
Do not build for a future nobody has asked for. Support for twelve currencies in an app that sells in one country must be tested and maintained but earns nothing. When the need arrives, you will understand it better than you can guess it now.

### When they pull against each other
Removing every repeat can create a clever shared helper full of flags, which breaks KISS. A useful habit is to wait until you have seen the same rule three times before pulling it out.

## Reading class diagrams

A class diagram is a map of a design. It shows many classes and how they relate on one page, without code. In an interview it is the fastest way to agree on a design before building it.

### The box
Each class is a box with three parts: the name, the fields (what it knows) and the methods (what it can do). A symbol says who may use a member: `+` means anyone (public), `-` only this class (private), and `#` this class and its subclasses (protected).

### The lines
The lines carry most of the meaning. They say how strongly two classes are tied.

| Line | Meaning | Example |
|---|---|---|
| Solid line | Association: knows about | Teacher and student |
| Hollow diamond | Aggregation: has, parts survive | Team and players |
| Filled diamond | Composition: owns, parts die with it | Order and order lines |
| Solid line, hollow triangle | Inheritance | Car is a Vehicle |
| Dashed line, hollow triangle | Implements an interface | Card implements Payment |
| Dashed arrow | Dependency: uses briefly | Service uses a formatter |

The diamond sits at the end of the **whole**, and the triangle points to the **parent** or interface.

### Numbers on the lines
`1` means exactly one, `0..1` means optional, and `*` means any number. "One order has many lines" is written with `1` at the order end and `*` at the line end.

### How to read an unfamiliar diagram
Start with the class that has the most lines, since it is usually the centre. Follow the filled diamonds to see what it owns. Then look for triangles: each group of children under one interface is a place where the design expects variety.

## Which pattern should I use?

A design pattern is a well-known answer to a problem that keeps coming back. The useful skill is not reciting patterns but noticing the problem. Start from the pain in your code and let it point to a pattern.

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

### The three families
**Creational** patterns are about making objects, so code does not depend on exactly which class it creates. **Structural** patterns fit objects together into larger shapes. **Behavioral** patterns are about how objects share work and talk to each other.

### Pairs people confuse
- **Strategy and State** look alike in code. You pick a strategy from outside, while a state changes itself as things happen.
- **Decorator and Proxy** both wrap an object. A decorator adds behaviour; a proxy controls access.
- **Adapter and Facade** both sit in front of something. An adapter makes an interface fit; a facade makes it simpler.
- **Factory Method and Abstract Factory** differ in size: one product versus a matching family.

### When to use none
If a plain class or a single function solves the problem clearly, stop there. A pattern adds files and indirection, and that cost is only worth paying for variation you can describe.

## Concurrency basics

A program often does many things at once: hundreds of people booking seats, or several lifts moving. Each line of work is a **thread**. Threads are useful because nobody has to wait for everyone else, and dangerous because they share data.

These bugs matter because testing usually misses them. The code works a thousand times and fails on the busiest day.

### Race condition
A race condition happens when the result depends on which thread gets there first. Two people check that seat A1 is free, both see yes, and both book it. The problem is the **gap between checking and acting**.

The cure is to make the check and the action one step:

```java
synchronized boolean book() {
    if (taken) return false;
    taken = true;
    return true;
}
```

### Your tools
**Locks.** `synchronized` or a `ReentrantLock` lets one thread at a time into a section. They are simple and safe, but threads queue up, so keep the locked section short.

**Concurrent collections.** `ConcurrentHashMap` makes single operations safe. "Check if the key exists, then add it" is still two operations; use `putIfAbsent` or `compute`.

**Atomic types.** `AtomicInteger` gives safe counters without a lock.

**Immutable objects.** If data never changes, any number of threads can read it freely.

### How big should the lock be?
One lock for a whole cinema is safe but slow: people booking different films wait for each other. One lock per show or per seat lets unrelated work run together. Start simple and narrow the lock where waiting actually hurts.

### Deadlock
Two threads each hold one lock and wait for the other, so both wait forever. It can happen in a money transfer if one thread locks account A then B while another locks B then A. Always take locks in the same order, for example by account number.

### Questions to ask about any design
1. What data can two users change at the same moment?
2. Which steps must happen together or not at all?
3. How small can the lock be while staying correct?
4. What happens if something fails halfway?
