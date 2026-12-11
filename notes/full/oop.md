=== oop-classes-and-objects
**In one line:** a class is the plan, and an object is a real thing built from that plan.

### What is it?
Programs deal with things: users, orders, cars, bank accounts. Object-oriented programming lets you describe each kind of thing once and then make as many of them as you need.

The description is the **class**. It says what data each thing carries (its **fields**) and what each thing can do (its **methods**). An **object** is one particular thing made from the class, with its own values in those fields.

Think of an architect's drawing and the houses built from it. The drawing is not a house; you cannot live in it. Yet every house built from it has the same rooms, and each can be painted a different colour.

### In code
```java
class BankAccount {
    private final String owner;     // field
    private int balance;            // field

    BankAccount(String owner) {     // constructor
        this.owner = owner;
    }

    void deposit(int amount) {      // method
        balance += amount;
    }

    int balance() { return balance; }
}

BankAccount a = new BankAccount("Asha");
BankAccount b = new BankAccount("Ravi");
a.deposit(500);
System.out.println(a.balance()); // 500
System.out.println(b.balance()); // 0
```

Both accounts follow the same rules, but money put into one does not appear in the other. Each object keeps its own state.

### The constructor
A constructor runs when an object is created. Its job is to leave the object in a sensible state from the first moment. If an account without an owner makes no sense, require the owner in the constructor, and no such account can ever exist.

### Variables hold references
A variable of a class type does not contain the object. It points to it. After `BankAccount c = a;` there is still one account, reachable by two names, and a deposit through `c` shows up through `a`. This explains why `==` asks "is it the very same object?", while `equals` can ask "do they mean the same thing?".

### Static members
A field or method marked `static` belongs to the class itself, not to any one object. A counter of how many accounts have been opened is a good example. Use it sparingly: shared data that anyone can change is hard to reason about.

### How to find classes in a problem
Read the requirements and note the nouns. For a library: book, member, loan. Keep a noun as a class when it has data of its own or something it does. A member's name is just a field; a loan has a date, a due date and a rule for being late, so it deserves a class.

### Common mistakes
- One class that does everything.
- Objects that can be created half empty and filled in later.
- Classes that only hold data, with all the logic written elsewhere.

### Interview questions
**What is the difference between a class and an object?** A class is a definition. An object is an instance of it that exists in memory while the program runs.

**What does `this` mean?** The object whose method is currently running.

**Can a class exist with no objects?** Yes. Its static members can still be used.

=== oop-interfaces
**In one line:** a list of things an object promises it can do, without saying how.

### What is it?
An interface names some methods and leaves their bodies to others. A class that **implements** the interface promises to provide them. Code can then work with the promise and never care which class keeps it.

Think of a wall socket. The socket fixes the shape and the voltage. A lamp, a fan and a charger all work because they follow that shape, and the socket does not need to know what is plugged in.

### The problem it solves
Suppose a shop takes card payments, and the checkout creates a `CardPayment` directly. Adding another payment method means opening the checkout and adding conditions, and testing the checkout would try to charge a real card.

```java
interface PaymentMethod {
    boolean pay(int amount);
}

class CardPayment implements PaymentMethod {
    public boolean pay(int amount) { /* talk to the bank */ return true; }
}

class UpiPayment implements PaymentMethod {
    public boolean pay(int amount) { /* send a UPI request */ return true; }
}

class Checkout {
    boolean complete(int total, PaymentMethod method) {
        return method.pay(total);
    }
}
```

`Checkout` is now finished. A wallet payment is a new class, and a test can pass in `amount -> true` without touching a bank.

### Programming to an interface
You will often hear "program to an interface, not an implementation". It means: declare variables and parameters with the most general type that does what you need.

```java
List<String> names = new ArrayList<>();
```

The rest of the code only relies on `names` being a list, so switching to another kind of list changes one line.

### Several at once
A Java class can extend only one class but implement many interfaces. A `Duck` can be both `Flyer` and `Swimmer`. This describes abilities honestly without forcing everything into one family tree.

### Interface or abstract class?
An **interface** describes what something can do, and suits unrelated classes. An **abstract class** holds shared fields and code for closely related ones. If you find yourself copying the same method body into every implementation, an abstract class may help. Java also allows `default` methods in interfaces, but they cannot hold per-object data.

### Common mistakes
- A huge interface that forces classes to leave methods empty.
- An interface for every class, even with only one implementation and no reason to swap it.
- Names that reveal one implementation, such as `SqlSaver`.

### Interview questions
**Why do interfaces make testing easier?** A fake implementation can replace a slow or risky dependency.

**Can you create an object of an interface?** Not directly, but you can create an anonymous class or a lambda that implements it.

**Which patterns rely on interfaces?** Strategy, Observer, Factory and many more.

=== oop-encapsulation
**In one line:** keep an object's data private, and let it be changed only in ways that make sense.

### What is it?
Encapsulation means putting data and the code that guards it in the same class, and closing the door to everyone else. Other code asks the object to do something; it does not reach in and rearrange its insides.

Think of a bank. You cannot walk into the vault and edit your balance. You ask the cashier to deposit or withdraw, and the cashier follows the rules.

### The problem without it
```java
class Account { public int balance; }

account.balance = -5000;   // nothing stops this
```

Any line anywhere can set a nonsense value. When the balance turns out wrong, every one of those lines is a suspect.

### With encapsulation
```java
class Account {
    private int balance;

    void deposit(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        balance += amount;
    }

    boolean withdraw(int amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }

    int balance() { return balance; }
}
```

Now the rule "a balance is never negative" is enforced in one class. If it ever breaks, you know where to look. You can also change how the balance is stored without touching any caller.

### Getters and setters are not enough
Making a field private and adding `getBalance` and `setBalance` looks tidy but protects nothing. Offer **actions with meaning** (`withdraw`, `cancel`, `approve`) instead of raw setters.

### Watch out for leaking collections
```java
List<Item> items() { return items; }   // callers can clear your list
List<Item> items() { return List.copyOf(items); }   // safe
```

Returning the real list hands outside code a key to your insides.

### Tell, don't ask
Instead of reading an object's data, deciding, and writing it back, tell the object what you want. `if (account.balance() >= x) account.setBalance(...)` becomes `account.withdraw(x)`. The decision and the data stay together, which also helps with thread safety, since the check and the change can be locked as one.

### Interview questions
**Encapsulation versus abstraction?** Encapsulation protects data. Abstraction hides complexity behind a simple surface. They often appear together.

**What access levels does Java have?** `private`, package default, `protected` and `public`.

**Does a private field make an object immutable?** No. Immutability also means nothing can change it after construction.

=== oop-abstraction
**In one line:** show what something does and hide how it does it.

### What is it?
Abstraction is choosing which details matter to the person using your code, and tucking the rest away. You deal with a small, clear surface while the complicated work happens behind it.

Think of driving a car. You use a wheel and pedals. Fuel injection, gear ratios and brake pressure are all real, and you need none of them to get home. A different engine can be fitted without teaching you to drive again.

### In code
```java
abstract class Notification {
    void send(String user, String message) {
        String address = addressOf(user);
        deliver(address, format(message));
    }

    abstract String addressOf(String user);
    abstract void deliver(String address, String message);

    String format(String message) { return message.trim(); }
}

class EmailNotification extends Notification {
    String addressOf(String user) { return user + "@example.com"; }
    void deliver(String address, String message) { /* connect and send */ }
}
```

The rest of the program calls `send`. It knows nothing about mail servers, so replacing email with SMS does not disturb it.

### Two tools
An **abstract class** can provide shared steps and leave some blank. An **interface** lists abilities only. Even a well-named method is a small abstraction: `isEligibleForDiscount()` is easier to read than the five conditions inside it.

### Choosing the right level
A good abstraction is named after **what the caller wants**. `save(order)` is good. `insertIntoMySqlTable(order)` leaks the how, and will mislead everyone once the database changes.

### Too early or too much
Abstracting before you have seen two real cases usually guesses wrong. The result is an interface shaped around the first case that the second does not fit. Layers that only pass calls along make code harder to follow, not easier.

### Common mistakes
- Method signatures that expose internal types.
- One abstraction trying to cover things that are not really alike.
- Forcing callers to call methods in a secret order.

### Interview questions
**Give an everyday example in Java.** `List` lets you add and read items without knowing whether an array or linked nodes sit underneath.

**Can an abstract class have a constructor?** Yes. Subclasses use it to set up the shared fields.

**How does it relate to patterns?** Template Method, Facade and Strategy are all ways of drawing a line between what and how.

=== oop-inheritance
**In one line:** a class can be built on another, receiving what it has and adding or changing the rest.

### What is it?
When several classes are truly kinds of the same thing, the common parts can be written once in a **parent** class. **Child** classes inherit them and add their own.

Think of vehicles. Every vehicle has a number plate and can be parked. A truck is a vehicle that also has a cargo capacity.

### In code
```java
class Employee {
    protected final String name;
    protected final int salary;

    Employee(String name, int salary) { this.name = name; this.salary = salary; }

    int monthlyPay() { return salary; }
}

class Manager extends Employee {
    private final int allowance;

    Manager(String name, int salary, int allowance) {
        super(name, salary);          // set up the parent part
        this.allowance = allowance;
    }

    @Override
    int monthlyPay() { return super.monthlyPay() + allowance; }
}
```

`Manager` reuses the name and salary, and **overrides** how pay is calculated. `super` reaches the parent's version.

### The "is a" test
Use inheritance only when you can honestly say the child **is a** parent, and the child works everywhere the parent does. A manager is an employee. A stack is not really a list, even though Java's old `Stack` class extends one, which lets people insert in the middle of a stack.

### The fragile parent
Children depend on how the parent behaves inside. Changing the parent can break classes you forgot existed. Deep chains make this worse: to understand one method you may have to read five classes.

### Composition is often better
Suppose employees can also be contractors or part time. Subclasses for every combination of role and contract multiply quickly. Instead, **give** the employee objects that supply the varying behaviour:

```java
class Employee {
    private PayPolicy payPolicy;   // can even change at run time
}
```

This is what "favour composition over inheritance" means.

### Common mistakes
- Inheriting only to reuse a few lines of code.
- Overriding a method to throw "not supported".
- Making fields `protected` and letting children change them freely.

### Interview questions
**Why does Java not allow multiple class inheritance?** Two parents could supply conflicting versions of the same method.

**What does `final` on a class do?** It cannot be extended.

**Are constructors inherited?** No. A child calls one with `super`.

=== oop-polymorphism
**In one line:** the same call can do different things, depending on which object receives it.

### What is it?
The word means "many forms". You hold a variable of a general type, call a method, and the version that runs belongs to the actual object behind it.

Think of a "play" button. It plays a song, a video or a podcast. You press the same button; each kind of media knows what playing means for itself.

### The problem it solves
```java
if (shape.type.equals("circle")) area = ...;
else if (shape.type.equals("square")) area = ...;
```

A chain like this tends to be copied into drawing, saving and printing. A new shape means finding every copy.

```java
interface Shape { double area(); }

record Circle(double r) implements Shape {
    public double area() { return Math.PI * r * r; }
}
record Square(double side) implements Shape {
    public double area() { return side * side; }
}

double total = 0;
for (Shape s : shapes) total += s.area();
```

The loop never changes. Add a triangle and it just works.

### Two kinds
**Overriding** happens when a child replaces a parent's or interface's method. Which one runs is decided **while the program runs**, from the object's real type.

**Overloading** means several methods share a name but take different parameters. Which one runs is decided **when the code is compiled**, from the declared types. People often confuse the two.

### Where it powers design
Most patterns are polymorphism put to work. In Strategy, the object you plug in decides the algorithm. In State, the current state decides the behaviour. In Observer, each listener reacts in its own way.

### Common mistakes
- Using `instanceof` to choose behaviour that the object should provide.
- Forgetting `@Override`, so a misspelled method silently becomes a new one.
- Expecting static methods or fields to be overridden.

### Interview questions
**What is dynamic dispatch?** Choosing the method to run from the object's real type at run time.

**Can you overload by return type only?** No. The parameters must differ.

**When is a `switch` acceptable?** When the set of cases is fixed and the logic belongs outside the objects. Sealed types let the compiler check that every case is handled.

=== oop-association
**In one line:** two objects know about each other and work together, but neither owns the other.

### What is it?
Objects rarely work alone. Association is the general word for "this one has a link to that one". Each has its own life: either can be created or removed without destroying the other.

Think of a doctor and a patient. The doctor treats the patient. If the patient moves away, the doctor carries on, and the other way round.

### In code
```java
class Doctor {
    private final List<Patient> patients = new ArrayList<>();
    void accept(Patient p) { patients.add(p); }
}
```

The patient is created elsewhere and merely referenced.

### How many?
- **One to one:** a person and a passport.
- **One to many:** a teacher and the classes they teach.
- **Many to many:** students and courses.

Writing this down early prevents wrong fields. If a student can take many courses, a single `Course course` field will not do.

### One way or both ways?
A **one-way** link is simpler: an order knows its customer, and the customer need not hold orders. A **two-way** link is convenient but must be kept in step. Put the update in one method so both sides change together:

```java
void enrol(Student s) {
    students.add(s);
    s.addCourse(this);
}
```

### When the link has its own data
A grade belongs neither to the student nor to the course. It belongs to the pairing. Make the pairing a class, `Enrollment`, holding the student, the course and the grade. This happens often: a booking, a loan and a ticket are all relationships turned into objects.

### Common mistakes
- Two-way links "just in case".
- Updating only one side.
- Treating a simple reference as ownership and deleting the other object.

### Interview questions
**How is association different from dependency?** In an association the link is stored. A dependency is brief, such as a parameter used inside one method.

**How is it drawn in UML?** A solid line, with an arrow if it goes one way.

**What are aggregation and composition?** Two stronger, more specific forms of association.

=== oop-aggregation
**In one line:** one object gathers others, but the parts can live perfectly well without it.

### What is it?
Aggregation is a "has a" relationship between a **whole** and its **parts**, where the whole does not control the parts' existence. The whole is a collector, not a creator.

Think of a football team. The team has players. If the club folds, the players are still people and can join another team.

### In code
```java
class Team {
    private final List<Player> players;

    Team(List<Player> players) {          // players arrive from outside
        this.players = new ArrayList<>(players);
    }

    void release(Player p) { players.remove(p); }
}

Player asha = new Player("Asha");
Team team = new Team(List.of(asha));
// the team can disappear; asha still exists
```

The clues are that the player is created **outside** the team and may be referenced from elsewhere too.

### Why the distinction helps
It tells you what should happen on deletion. Removing a playlist must not delete the songs, because other playlists use them. Closing a department should not erase its employees. Getting this wrong in a database means losing data.

### Sharing
A part may belong to several wholes at once, like one song in many playlists. Because it is shared, one whole should not change the part in ways that surprise the others.

### Examples
- A library and its members.
- A playlist and its songs.
- A parking lot and the vehicles currently parked.

### Common mistakes
- Creating the parts inside the whole when they are supposed to be shared.
- Deleting parts together with the container.
- Copying parts into each whole, so updates are no longer seen everywhere.

### Interview questions
**What is the UML symbol?** A line with a hollow diamond at the whole's end.

**Is it enforced by Java?** No. It is a design intention shown by who creates and keeps the references.

**How does it differ from plain association?** It adds the idea of a whole and its parts.

=== oop-composition
**In one line:** the whole owns its parts, and the parts make no sense once it is gone.

### What is it?
Composition is the strongest "has a". The parts are created for one whole, belong to it alone, and disappear with it.

Think of a house and its rooms. Demolish the house and there is no spare kitchen waiting somewhere. The room existed only as part of that house.

### In code
```java
class Order {
    private final List<OrderLine> lines = new ArrayList<>();

    void add(String product, int quantity, int price) {
        lines.add(new OrderLine(product, quantity, price));  // created here
    }

    int total() {
        return lines.stream().mapToInt(l -> l.quantity() * l.price()).sum();
    }

    private record OrderLine(String product, int quantity, int price) {}
}
```

Outside code never creates or holds an `OrderLine`. All changes go through the order, so it can keep itself consistent.

### Composition as a way to reuse
The word is also used more broadly: build an object's behaviour out of other objects instead of inheriting it.

```java
class Car {
    private final Engine engine;
    Car(Engine engine) { this.engine = engine; }
    void start() { engine.start(); }
}
```

You can give the car a petrol or an electric engine without any subclass. Strictly, since the engine is passed in, this is not about lifetime; it is about **delegating** work to a part. Interviewers use "composition" in both senses, so say which one you mean.

### Why favour it over inheritance
- Parts can be swapped, even while the program runs.
- You avoid a subclass for every combination.
- You rely only on a part's public methods, not its insides.

### Common mistakes
- Returning the internal parts so others can modify them.
- Sharing one part between two owners.
- Long chains of methods that only forward calls.

### Interview questions
**UML symbol?** A line with a filled diamond at the whole's end.

**What happens to parts when the whole is deleted?** They go too, for example through a cascading delete in a database.

**Which patterns use it?** Strategy, Decorator, Composite and State all delegate to held objects.

=== oop-aggregation-vs-composition
**In one line:** both mean "has a"; the difference is whether the part can live without the whole.

### The question to ask
**If the whole is destroyed, does the part still make sense?** If yes, it is aggregation. If no, it is composition.

A university has professors and departments. Close the university and the professors still exist, so that is aggregation. The "Department of Physics at this university" does not exist without it, so that is composition.

### Side by side
| | Aggregation | Composition |
|---|---|---|
| Ownership | loose | exclusive |
| Part's lifetime | independent | tied to the whole |
| Who creates the part | usually outside | usually the whole |
| Can the part be shared | yes | no |
| UML | hollow diamond | filled diamond |
| Example | team and players | order and order lines |

### In code
```java
class Playlist {                       // aggregation
    private final List<Song> songs = new ArrayList<>();
    void add(Song existing) { songs.add(existing); }
}

class Book {                           // composition
    private final List<Page> pages = new ArrayList<>();
    void write(String text) { pages.add(new Page(text)); }
}
```

The code looks similar. What differs is where the object comes from and who else may hold it.

### It depends on the system
A car and its engine can be composition in a driving game, where an engine is never separate. In a repair workshop, engines are removed, stocked and fitted to other cars, so it is aggregation. There is no universal answer, which is why interviewers care about your **reason** more than your label.

### Why it matters
The choice decides deletion rules, who validates changes, and whether sharing is safe. A wrong choice shows up later as data that vanishes unexpectedly, or as orphaned records nobody cleans up.

### Interview questions
**Classify: hotel and rooms, hotel and guests.** Rooms are composition; guests are aggregation, or simply association.

**Does garbage collection make them the same in Java?** An object is collected when nothing references it. If a composed part never leaves its owner, it is collected with it. The difference is in your discipline about references.

**Is aggregation worth drawing?** Many people just use association. Draw composition when ownership matters.
