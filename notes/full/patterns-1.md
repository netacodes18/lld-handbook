=== dp-factory-method
**In one line:** let a method decide which class to create, so the code using the object does not have to.

### What is it?
Writing `new EmailSender()` ties your code to that exact class. Factory Method moves the choice into a method that can be overridden. The surrounding code asks for "a sender" and works with whatever comes back through a shared interface.

Think of a delivery company. The head office defines how a delivery works, but the road branch supplies a truck and the sea branch supplies a ship.

### The problem
A notification service starts with email. Later come SMS and push messages, and `if` statements choosing between them spread through the code. Each new type means editing working code.

### The solution
```java
interface Sender { void send(String text); }
class EmailSender implements Sender { public void send(String t) { /* email */ } }
class SmsSender implements Sender { public void send(String t) { /* sms */ } }

abstract class Notifier {
    abstract Sender createSender();          // the factory method

    void notifyUser(String text) {
        createSender().send("Alert: " + text);
    }
}

class EmailNotifier extends Notifier {
    Sender createSender() { return new EmailSender(); }
}
class SmsNotifier extends Notifier {
    Sender createSender() { return new SmsSender(); }
}
```

`notifyUser` is written once. Adding push messages means a new sender and a new notifier, with no edits to existing classes.

### Simple factory, the lighter cousin
Often people mean one method with a `switch`:

```java
static Sender of(String type) {
    return type.equals("sms") ? new SmsSender() : new EmailSender();
}
```

This is not the formal pattern, but it is frequently enough. It keeps the choice in one place. Move to Factory Method when subclasses already exist or the creator has behaviour that differs.

### Use it when
- You do not know in advance which class is needed.
- You want others to plug in their own types.
- Creation involves setup you do not want repeated.

### Trade-offs
You get new types without touching old code, at the cost of more classes. If there is only one product and no sign of another, plain `new` is clearer.

### Where you'll see it
`Calendar.getInstance()` and `NumberFormat.getInstance()` return a suitable subclass for your locale (these are static factory methods, a close relative). The coffee machine problem on this site uses a `CoffeeFactory`.

### Interview questions
**What principle does it support?** Open for extension, closed for modification.

**Factory Method or Abstract Factory?** One product versus a family of matching products.

=== dp-abstract-factory
**In one line:** create a whole set of objects that belong together, without naming their classes.

### What is it?
Some objects must match. A dark theme needs a dark button and a dark checkbox, never a mix. An Abstract Factory is an object that produces every member of one **family**. Choose the factory once and everything you create matches.

Think of furniture collections. Order from the "modern" catalogue and the chair, table and sofa all suit each other.

### The problem
If each screen picks classes itself, sooner or later one creates a light checkbox on a dark page, and adding a third theme means hunting through every screen.

### The solution
```java
interface Button { void draw(); }
interface Checkbox { void draw(); }

interface ThemeFactory {
    Button button();
    Checkbox checkbox();
}

class DarkTheme implements ThemeFactory {
    public Button button() { return () -> System.out.println("dark button"); }
    public Checkbox checkbox() { return () -> System.out.println("dark box"); }
}

class Screen {
    Screen(ThemeFactory theme) {
        theme.button().draw();
        theme.checkbox().draw();
    }
}
```

`Screen` never mentions "dark". Passing a `LightTheme` changes everything at once.

### What is easy and what is hard
Adding a **new family** is easy: one new factory and its products. Adding a **new kind of product**, such as a slider, is harder: the interface changes, so every factory must be updated. Choose this pattern when the list of products is stable and the list of families may grow.

### Use it when
- Products come in sets that must be used together.
- The whole set is chosen at once, by platform, theme, region or database.

### Do not use it when
There is only one product. That is just a factory, and the extra layer buys nothing.

### Where you'll see it
User interface toolkits that look native on each operating system, and database libraries that hand out matching connections and statements for one vendor.

### Interview questions
**How does it relate to Factory Method?** An abstract factory is often implemented as a group of factory methods.

**Where is the factory chosen?** Once, near program start, from configuration. The rest of the code only sees the interface.

=== dp-builder
**In one line:** assemble a complicated object step by step, naming each part as you go.

### What is it?
A Builder is a helper object that collects settings one at a time and then produces the finished object.

Think of ordering a sandwich at a counter. You name the bread, then the filling, then extras, skipping what you do not want. At the end you receive one sandwich.

### The problem
```java
new Pizza("large", true, false, true, false, null);
```

What does each `true` mean? With optional values you also end up with many constructors, each a little different, and swapping two arguments of the same type compiles happily.

### The solution
```java
class Pizza {
    private final String size;
    private final boolean cheese, olives;

    private Pizza(Builder b) { size = b.size; cheese = b.cheese; olives = b.olives; }

    static class Builder {
        private final String size;          // required
        private boolean cheese, olives;     // optional

        Builder(String size) { this.size = size; }
        Builder cheese() { cheese = true; return this; }
        Builder olives() { olives = true; return this; }
        Pizza build() { return new Pizza(this); }
    }
}

Pizza p = new Pizza.Builder("large").cheese().olives().build();
```

Each method returns the builder, so calls chain and read like a sentence.

### Why it is worth it
- Required values go in the builder's constructor; optional ones are methods.
- `build()` is one place to check that the combination makes sense.
- The finished object can be **immutable**, with all fields `final`, because nothing needs to be set afterwards.

### Use it when
There are many parameters, several optional, or creation needs validation.

### Do not use it when
An object has two or three required fields. A constructor or a `record` is shorter and clearer.

### Where you'll see it
`StringBuilder`, `HttpRequest.newBuilder()` and many configuration objects. On this site, tasks, trips and orders are built this way.

### Interview questions
**How is it different from a factory?** A factory chooses **which** class to make. A builder controls **how** one object is put together.

**Is a builder thread safe?** Usually not, and it should not be shared. The built object can be.

=== dp-prototype
**In one line:** make a new object by copying an existing one.

### What is it?
Instead of building from scratch, you ask a ready object to clone itself and then change what differs.

Think of photocopying a filled form. Copying and correcting two fields is quicker than filling a blank one again.

### The problem
A game spawns hundreds of enemies. Setting one up loads images and calculates values, which is slow to repeat. Or you have an object configured just right and want another like it, but its fields are private, so outside code cannot copy them one by one.

### The solution
The object copies itself, because it can see its own fields.

```java
class Enemy {
    private String kind;
    private int health;
    private List<String> weapons;

    Enemy(String kind, int health, List<String> weapons) {
        this.kind = kind; this.health = health; this.weapons = weapons;
    }

    Enemy copy() {
        return new Enemy(kind, health, new ArrayList<>(weapons));
    }
}
```

### Shallow and deep copies
This is the part that catches people. A **shallow** copy duplicates the fields, but a field holding a list holds only a reference. Both objects would share one list, and giving the clone a sword would arm the original too. A **deep** copy duplicates the inner objects as well, which is why `copy()` makes a new `ArrayList`.

Strings and other immutable values are safe to share.

### A registry of prototypes
Keep ready-made examples in a map and copy them by name:

```java
Enemy e = registry.get("orc").copy();
```

New kinds of enemy can then be added at run time from configuration, with no new classes.

### Use it when
Creating is expensive, objects differ only slightly, or you only know the exact type at run time.

### Trade-offs
Copying complex object graphs, especially ones that refer back to each other, is fiddly. Java's built-in `clone()` is widely considered awkward; a copy method or copy constructor is clearer.

### Interview questions
**Why not just use `new`?** You may not know the concrete class, or setup is costly.

**What goes wrong with a shallow copy?** Changes to shared parts appear in both objects.

=== dp-adapter
**In one line:** a translator that lets two things with different interfaces work together.

### What is it?
You have code expecting one shape and a useful class with another. An Adapter sits between them, implements what you expect, and passes calls on in the form the other class understands.

Think of a travel plug adapter. Neither your charger nor the foreign socket changes.

### The problem
Your app uses a `PaymentGateway` with `pay(int dollars)`. A new provider's library offers `makeCharge(long cents, String currency)`. You cannot edit their library, and you do not want its method names spread through your code.

### The solution
```java
interface PaymentGateway { void pay(int dollars); }

class FastPayLibrary {                       // not yours
    void makeCharge(long cents, String currency) { }
}

class FastPayAdapter implements PaymentGateway {
    private final FastPayLibrary library = new FastPayLibrary();

    public void pay(int dollars) {
        library.makeCharge(dollars * 100L, "USD");
    }
}
```

The rest of your program still sees a `PaymentGateway`. If you drop that provider, you delete one class.

### What belongs in an adapter
Translation only: renaming methods, converting units and types, and turning their errors into yours. Business rules do not belong here, or they will be lost when the provider changes.

### Two styles
An **object adapter** holds the other object, as above. A **class adapter** inherits from it. Holding is more flexible and works even if the class is `final` elsewhere in a hierarchy you cannot use.

### Use it when
- Integrating a third-party or old class.
- Several providers should look the same to your code.

### Where you'll see it
`Arrays.asList` makes an array look like a list, and `InputStreamReader` turns a stream of bytes into a stream of characters.

### Interview questions
**Adapter or Facade?** An adapter matches an expected interface; a facade invents a simpler one.

**Adapter or Decorator?** An adapter changes the interface; a decorator keeps it and adds behaviour.

=== dp-bridge
**In one line:** split two things that vary independently, so they can grow without multiplying classes.

### What is it?
When a class can differ in two separate ways, inheritance forces a subclass for every combination. Bridge keeps one way as a class family and holds the other as an object.

Think of a TV remote and a TV. Basic and advanced remotes work with any brand of television, because they only press agreed buttons.

### The problem
Shapes (circle, square) can be drawn with different renderers (screen, printer). Subclasses give `ScreenCircle`, `PrinterCircle`, `ScreenSquare`, `PrinterSquare`. A third shape and renderer make nine.

### The solution
```java
interface Renderer { void draw(String what); }
class ScreenRenderer implements Renderer {
    public void draw(String w) { System.out.println("pixels: " + w); }
}

abstract class Shape {
    protected final Renderer renderer;       // the bridge
    Shape(Renderer r) { renderer = r; }
    abstract void show();
}

class Circle extends Shape {
    Circle(Renderer r) { super(r); }
    void show() { renderer.draw("circle"); }
}
```

Now three shapes and three renderers are six classes, and any pair can be combined: `new Circle(new ScreenRenderer())`.

### The two sides
The **abstraction** (shape) is what the user works with. The **implementation** (renderer) does the low-level work. Each can gain new members without the other noticing.

### Use it when
You can name **two** independent dimensions that both keep growing: message type and sending channel, device and remote, report and output format.

### Do not use it when
Only one thing varies. A simple interface is enough.

### Interview questions
**How is it different from Strategy?** The code is very similar. Strategy swaps one algorithm inside a class. Bridge is a structural decision to keep two hierarchies apart.

**Why is it called a bridge?** The held reference is the link between the two families.

=== dp-composite
**In one line:** treat a single item and a group of items in exactly the same way.

### What is it?
Composite arranges objects in a tree. A **leaf** is a single item. A **composite** holds children, which may be leaves or more composites. Both share one interface.

Think of folders. A folder contains files and folders. Asking "how big is this?" works for either.

### The problem
Without a shared type, code must keep asking "is this a file or a folder?" and write the loop again wherever it walks the tree.

### The solution
```java
interface Node { long size(); }

record FileNode(long size) implements Node {}

class Folder implements Node {
    private final List<Node> children = new ArrayList<>();
    void add(Node n) { children.add(n); }

    public long size() {
        return children.stream().mapToLong(Node::size).sum();
    }
}
```

A folder answers by asking its children, who ask theirs. The recursion handles any depth, and the caller just writes `root.size()`.

### Where should `add` live?
Putting `add` on the shared interface lets callers treat everything alike, but files must then reject it. Putting it only on `Folder`, as here, is safer: the compiler stops you adding to a file. Interviewers like to hear you weigh this.

### Use it when
Data is naturally a tree: files, menus, organisation charts, screen components, orders containing bundles.

### Trade-offs
Very easy to extend with new node types. Harder to restrict what a particular group may contain. Guard against adding a folder inside itself, which would recurse forever.

### Where you'll see it
Every user interface framework: a panel contains buttons and other panels, and drawing the window draws them all. The file directory and task management problems here use the idea.

### Interview questions
**What makes it powerful?** One call on the root works on the whole tree.

**Which patterns pair with it?** Iterator to walk the tree and Visitor to add operations.

=== dp-decorator
**In one line:** add behaviour to an object by wrapping it, without changing its class.

### What is it?
A Decorator implements the same interface as the thing it wraps. It does something extra and passes the call on. Since the wrapper looks like the original, wrappers can be stacked.

Think of getting dressed. A shirt, then a jumper, then a raincoat. You are still you, with each layer adding something.

### The problem
A notifier sends email. Some users also want SMS, some want logging, some want both. A subclass per combination grows out of control, and inheritance is fixed when you compile.

### The solution
```java
interface Notifier { void send(String msg); }

class Email implements Notifier {
    public void send(String m) { System.out.println("email " + m); }
}

abstract class Extra implements Notifier {
    protected final Notifier inner;
    Extra(Notifier inner) { this.inner = inner; }
}

class WithSms extends Extra {
    WithSms(Notifier n) { super(n); }
    public void send(String m) {
        inner.send(m);
        System.out.println("sms " + m);
    }
}

Notifier n = new WithSms(new Email());
n.send("Order shipped");
```

You choose the combination when the program runs.

### Order matters
Each layer decides whether to act before or after calling the inner object. Compressing then encrypting works well; encrypting then compressing barely compresses. Be deliberate.

### Use it when
Features are optional and combine freely.

### Trade-offs
Many small objects can be hard to debug, since a call passes through several layers. Code that checks the exact class of the object will be fooled by the wrapper.

### Where you'll see it
Java input and output: `new BufferedReader(new InputStreamReader(System.in))`. On this site, coffee toppings, room amenities and bill charges are decorators.

### Interview questions
**Decorator versus inheritance?** Decorating happens at run time and combines without new classes.

**Decorator versus Proxy?** Same shape; a proxy manages access rather than adding features.
