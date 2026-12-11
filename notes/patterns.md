## singleton
**In one line:** there is only ever one of this thing, and everyone uses that same one.

### Think of it like
A school has one principal. Whoever asks for "the principal" gets the same person.

### The problem
If every part of your app creates its own settings object, they can disagree with each other.

### How it works
1. Make the constructor private, so nobody else can call `new`.
2. Keep the single instance inside the class.
3. Hand it out through one method.

### Example
```java
class Settings {
    private static final Settings INSTANCE = new Settings();
    private Settings() {}
    static Settings get() { return INSTANCE; }
}
// Use it
Settings a = Settings.get();
Settings b = Settings.get();
System.out.println(a == b); // true
```

### Use it when
A shared thing must not be duplicated, such as configuration or a connection pool.

### Watch out
It is a global variable in disguise and makes testing harder. Often you can create one object and pass it where needed.

## factory-method
**In one line:** ask for an object, and let someone else decide which exact class to build.

### Think of it like
You order "a coffee" at a counter. You don't assemble it yourself.

### The problem
`new EmailSender()` scattered everywhere means editing many places when you add SMS.

### How it works
1. Define a common interface.
2. Put the choice of class in one method.
3. The rest of the code only knows the interface.

### Example
```java
interface Sender { void send(String text); }
class Email implements Sender { public void send(String t) { System.out.println("Email: " + t); } }
class Sms implements Sender { public void send(String t) { System.out.println("SMS: " + t); } }
class Senders {
    static Sender create(String kind) { return kind.equals("sms") ? new Sms() : new Email(); }
}
// Use it
Senders.create("sms").send("Hi");
```

This is the simplest form, often called a simple factory. The textbook Factory Method moves `create` into subclasses that override it.

### Use it when
The exact type depends on input or configuration.

### Watch out
Don't add a factory for a class that will only ever have one version.

## abstract-factory
**In one line:** one factory that builds a whole matching set of objects.

### Think of it like
A furniture range: pick "modern" and the chair and table both come out modern.

### The problem
A dark button next to a light checkbox looks broken.

### How it works
1. Define an interface with one method per product.
2. Write one factory per family.
3. Choose the factory once.

### Example
```java
interface Button { String draw(); }
interface Box { String draw(); }
interface Theme { Button button(); Box box(); }
class Dark implements Theme {
    public Button button() { return () -> "dark button"; }
    public Box box() { return () -> "dark box"; }
}
// Use it
Theme theme = new Dark();
System.out.println(theme.button().draw() + ", " + theme.box().draw());
```

### Use it when
Objects must be used together, such as widgets for one platform.

### Watch out
Adding a new product (say, a slider) means changing every factory.

## builder
**In one line:** build a complicated object one clear step at a time.

### Think of it like
Ordering a sandwich: bread, then filling, then sauce, then "done".

### The problem
`new Pizza("large", true, false, true)` is impossible to read.

### How it works
1. A builder object collects the choices.
2. Each method returns the builder so calls chain.
3. `build()` creates the final object.

### Example
```java
class Pizza {
    final String description;
    private Pizza(String d) { description = d; }
    static class Builder {
        private String text = "pizza";
        Builder size(String s) { text = s + " " + text; return this; }
        Builder topping(String t) { text += " + " + t; return this; }
        Pizza build() { return new Pizza(text); }
    }
}
// Use it
Pizza p = new Pizza.Builder().size("large").topping("olives").build();
System.out.println(p.description);
```

### Use it when
There are many optional settings.

### Watch out
For two or three fields, a normal constructor is simpler.

## prototype
**In one line:** make a new object by copying one you already have.

### Think of it like
Photocopying a filled-in form and changing one line.

### The problem
Setting up an object from scratch is slow or fiddly.

### How it works
1. Give the class a copy method.
2. Copy an existing object.
3. Change only what differs.

### Example
```java
class Enemy {
    String type; int health;
    Enemy(String type, int health) { this.type = type; this.health = health; }
    Enemy copy() { return new Enemy(type, health); }
}
// Use it
Enemy orc = new Enemy("orc", 100);
Enemy weakOrc = orc.copy();
weakOrc.health = 40;
System.out.println(orc.health); // still 100
```

### Use it when
You need many similar objects.

### Watch out
If a field is a list or another object, copy it too, or both copies share it.

## adapter
**In one line:** a translator that makes one interface fit another.

### Think of it like
A travel plug adapter: your charger stays the same, the socket stays the same.

### The problem
A library gives you Fahrenheit, but your app expects Celsius.

### How it works
1. Keep the interface your code wants.
2. Write a class that implements it.
3. Inside, call the other object and convert.

### Example
```java
class UsSensor { double fahrenheit() { return 212; } }
interface Thermometer { double celsius(); }
class SensorAdapter implements Thermometer {
    private final UsSensor sensor = new UsSensor();
    public double celsius() { return (sensor.fahrenheit() - 32) * 5 / 9; }
}
// Use it
Thermometer t = new SensorAdapter();
System.out.println(t.celsius()); // 100.0
```

### Use it when
You can't change the other class, such as third-party code.

### Watch out
If you own both sides, just fix the interface.

## bridge
**In one line:** split two things that change separately, and connect them.

### Think of it like
Any remote can work with any device.

### The problem
BasicTvRemote, SmartTvRemote, BasicRadioRemote... the class count multiplies.

### How it works
1. Make one side an interface (the device).
2. The other side (the remote) holds a reference to it.
3. Add to either side on its own.

### Example
```java
interface Device { void power(); }
class Tv implements Device { public void power() { System.out.println("TV on"); } }
class Radio implements Device { public void power() { System.out.println("Radio on"); } }
class Remote {
    protected final Device device;
    Remote(Device device) { this.device = device; }
    void press() { device.power(); }
}
// Use it
new Remote(new Tv()).press();
new Remote(new Radio()).press();
```

### Use it when
There are two independent kinds of variation.

### Watch out
With only one kind of variation it is an extra layer for nothing.

## composite
**In one line:** treat one item and a group of items the same way.

### Think of it like
A box can hold things or more boxes. Asking its weight works either way.

### The problem
Code keeps asking "is this a file or a folder?"

### How it works
1. Define one interface for both.
2. A leaf does the work itself.
3. A group asks its children and combines the answers.

### Example
```java
interface Node { int size(); }
class FileNode implements Node {
    private final int bytes;
    FileNode(int bytes) { this.bytes = bytes; }
    public int size() { return bytes; }
}
class Folder implements Node {
    private final java.util.List<Node> children = new java.util.ArrayList<>();
    Folder add(Node n) { children.add(n); return this; }
    public int size() { return children.stream().mapToInt(Node::size).sum(); }
}
// Use it
Node root = new Folder().add(new FileNode(10)).add(new Folder().add(new FileNode(5)));
System.out.println(root.size()); // 15
```

### Use it when
Your data is a tree.

### Watch out
Don't force group-only actions like `add` onto single items.

## decorator
**In one line:** add features by wrapping an object, like layers.

### Think of it like
Coffee, then milk on top, then sugar. Each layer adds to the price.

### The problem
A subclass for every combination of extras never ends.

### How it works
1. The wrapper has the same interface as what it wraps.
2. It calls the inner object.
3. It adds its own bit.

### Example
```java
interface Coffee { int cost(); }
class Plain implements Coffee { public int cost() { return 50; } }
class Milk implements Coffee {
    private final Coffee inner;
    Milk(Coffee inner) { this.inner = inner; }
    public int cost() { return inner.cost() + 10; }
}
// Use it
System.out.println(new Milk(new Milk(new Plain())).cost()); // 70
```

### Use it when
Features can be mixed freely.

### Watch out
Many layers can be hard to debug.

## facade
**In one line:** one simple button in front of a complicated machine.

### Think of it like
"Start movie" dims lights, turns on the projector and plays the film.

### The problem
Every caller repeats the same five setup steps.

### How it works
1. Keep the detailed classes.
2. Add one class with simple methods.
3. It calls the details in the right order.

### Example
```java
class Lights { void dim() { System.out.println("Lights dimmed"); } }
class Player { void play() { System.out.println("Movie playing"); } }
class HomeTheatre {
    private final Lights lights = new Lights();
    private final Player player = new Player();
    void watchMovie() { lights.dim(); player.play(); }
}
// Use it
new HomeTheatre().watchMovie();
```

### Use it when
A subsystem is awkward to use directly.

### Watch out
Don't let the facade grow into a class that does everything.

## flyweight
**In one line:** share the common data instead of storing it thousands of times.

### Think of it like
A forest game: a million trees, but only a few tree pictures.

### The problem
Each object repeats the same heavy data and memory runs out.

### How it works
1. Separate shared data from per-object data.
2. Store each shared piece once.
3. Objects point to it.

### Example
```java
record TreeType(String texture) {}
class Types {
    private static final java.util.Map<String, TreeType> cache = new java.util.HashMap<>();
    static TreeType of(String name) { return cache.computeIfAbsent(name, TreeType::new); }
}
record Tree(int x, int y, TreeType type) {}
// Use it
Tree a = new Tree(1, 2, Types.of("oak"));
Tree b = new Tree(5, 9, Types.of("oak"));
System.out.println(a.type() == b.type()); // true
```

### Use it when
You have a huge number of similar objects.

### Watch out
Shared data must never change. Measure memory before bothering.

## proxy
**In one line:** a stand-in that controls access to the real object.

### Think of it like
A receptionist decides whether and when you see the manager.

### The problem
Loading a large image is slow, and it may never be shown.

### How it works
1. The proxy has the same interface as the real object.
2. It does a check, caching or delay.
3. Then it passes the call on.

### Example
```java
interface Image { void show(); }
class RealImage implements Image {
    RealImage() { System.out.println("Loading..."); }
    public void show() { System.out.println("Showing"); }
}
class LazyImage implements Image {
    private RealImage real;
    public void show() {
        if (real == null) real = new RealImage();
        real.show();
    }
}
// Use it
Image img = new LazyImage(); // nothing loaded yet
img.show();
img.show();                  // loads only once
```

### Use it when
You need lazy loading, caching or permission checks.

### Watch out
Callers may not expect a delay behind a normal-looking call.

## iterator
**In one line:** go through items one by one without knowing how they are stored.

### Think of it like
The "next" button on a playlist.

### The problem
Callers depend on whether you used an array, a list or a tree.

### How it works
1. The collection hands out an iterator.
2. The iterator remembers the position.
3. Callers ask "any more?" and "next".

### Example
```java
class Countdown implements Iterable<Integer> {
    public java.util.Iterator<Integer> iterator() {
        return new java.util.Iterator<>() {
            int n = 3;
            public boolean hasNext() { return n > 0; }
            public Integer next() { return n--; }
        };
    }
}
// Use it
for (int n : new Countdown()) System.out.println(n); // 3 2 1
```

### Use it when
You build your own collection.

### Watch out
Your language already has this. Plug into it as above.

## observer
**In one line:** subscribe once, and get told whenever something happens.

### Think of it like
A YouTube channel: subscribers are notified of each new video.

### The problem
The publisher should not need to know every class that cares.

### How it works
1. Listeners register themselves.
2. The publisher keeps a list.
3. On a change it calls each one.

### Example
```java
interface Subscriber { void onVideo(String title); }
class Channel {
    private final java.util.List<Subscriber> subs = new java.util.ArrayList<>();
    void subscribe(Subscriber s) { subs.add(s); }
    void upload(String title) { subs.forEach(s -> s.onVideo(title)); }
}
// Use it
Channel c = new Channel();
c.subscribe(t -> System.out.println("New: " + t));
c.upload("Patterns 101");
```

### Use it when
One change must update several things.

### Watch out
Remove listeners you no longer need, or they stay in memory.

## strategy
**In one line:** keep several ways of doing a job, and swap them freely.

### Think of it like
Getting to work by bus, bike or car. Same goal, different method.

### The problem
A long `if/else` that grows with every new pricing rule.

### How it works
1. Define one interface for the job.
2. Write one class per method.
3. Pass in the one you want.

### Example
```java
interface Discount { int apply(int price); }
class Checkout {
    private final Discount discount;
    Checkout(Discount discount) { this.discount = discount; }
    int total(int price) { return discount.apply(price); }
}
// Use it
Discount none = p -> p;
Discount sale = p -> p * 80 / 100;
System.out.println(new Checkout(sale).total(500)); // 400
```

### Use it when
You choose between algorithms at run time.

### Watch out
For tiny rules a function is enough, no class hierarchy needed.

## command
**In one line:** turn an action into an object you can save, queue or undo.

### Think of it like
A waiter's order slip. It can wait in a queue or be cancelled.

### The problem
You want undo, but actions are just method calls that vanish.

### How it works
1. Each command has `run` and `undo`.
2. Store executed commands in a stack.
3. Undo by popping the last one.

### Example
```java
class Light { boolean on; }
interface Command { void run(); void undo(); }
class TurnOn implements Command {
    private final Light light;
    TurnOn(Light light) { this.light = light; }
    public void run() { light.on = true; }
    public void undo() { light.on = false; }
}
// Use it
Light lamp = new Light();
Command c = new TurnOn(lamp);
c.run();
c.undo();
System.out.println(lamp.on); // false
```

### Use it when
You need undo, job queues or history.

### Watch out
One class per tiny action adds up.

## state
**In one line:** an object behaves differently depending on its current mode.

### Think of it like
Pressing the same button on a phone does different things when locked.

### The problem
Every method starts with `if (status == ...)`.

### How it works
1. Write one class per state.
2. The object holds the current state.
3. Each state decides what happens and what comes next.

### Example
```java
interface State { State push(); String name(); }
class Locked implements State {
    public State push() { return new Open(); }
    public String name() { return "locked"; }
}
class Open implements State {
    public State push() { return new Locked(); }
    public String name() { return "open"; }
}
// Use it
State door = new Locked();
door = door.push();
System.out.println(door.name()); // open
```

### Use it when
Behaviour depends heavily on status, as in a vending machine.

### Watch out
For two simple states, a boolean is fine.

## template-method
**In one line:** the parent fixes the steps, children fill in the details.

### Think of it like
A recipe for hot drinks: boil water, add the ingredient, pour.

### The problem
Two classes share almost the same code with one line different.

### How it works
1. The parent has a method listing the steps.
2. Varying steps are abstract.
3. Subclasses implement only those.

### Example
```java
abstract class Drink {
    final void make() { System.out.println("Boil water"); add(); System.out.println("Pour"); }
    abstract void add();
}
class Tea extends Drink { void add() { System.out.println("Add tea leaves"); } }
// Use it
new Tea().make();
```

### Use it when
The workflow is fixed but some steps differ.

### Watch out
Children are tied to the parent. Strategy is more flexible.

## visitor
**In one line:** add a new operation to a set of classes without editing them.

### Think of it like
A tax inspector visits shops and cafés and treats each type differently.

### The problem
Every new report means editing every class.

### How it works
1. Each class has an `accept(visitor)` method.
2. It calls the visitor method for its own type.
3. A new operation is just a new visitor.

### Example
```java
interface Visitor { int circle(int r); int square(int s); }
interface Shape { int accept(Visitor v); }
class Circle implements Shape { public int accept(Visitor v) { return v.circle(2); } }
class Square implements Shape { public int accept(Visitor v) { return v.square(3); } }
class Area implements Visitor {
    public int circle(int r) { return 3 * r * r; }
    public int square(int s) { return s * s; }
}
// Use it
System.out.println(new Square().accept(new Area())); // 9
```

### Use it when
The classes rarely change but operations keep arriving.

### Watch out
A new class means updating every visitor.

## mediator
**In one line:** objects talk through a middle person instead of to each other.

### Think of it like
Air traffic control: planes don't negotiate directly.

### The problem
Everything holds references to everything else.

### How it works
1. Create one coordinator.
2. Each object knows only the coordinator.
3. The coordinator passes messages on.

### Example
```java
class ChatRoom {
    private final java.util.List<User> users = new java.util.ArrayList<>();
    void join(User u) { users.add(u); }
    void send(User from, String text) {
        users.stream().filter(u -> u != from).forEach(u -> u.receive(text));
    }
}
class User {
    final String name;
    User(String name) { this.name = name; }
    void receive(String text) { System.out.println(name + " got " + text); }
}
// Use it
ChatRoom room = new ChatRoom();
User a = new User("Asha"), b = new User("Ben");
room.join(a);
room.join(b);
room.send(a, "hello");
```

### Use it when
Many objects interact in tangled ways.

### Watch out
The coordinator can become huge.

## memento
**In one line:** save a snapshot so you can go back to it.

### Think of it like
A save point in a video game.

### The problem
You want to restore state without exposing the object's insides.

### How it works
1. The object creates a snapshot of itself.
2. Someone else keeps it.
3. The object can restore from it later.

### Example
```java
class Editor {
    private String text = "";
    record Snapshot(String text) {}
    void type(String s) { text += s; }
    Snapshot save() { return new Snapshot(text); }
    void restore(Snapshot s) { text = s.text(); }
    String text() { return text; }
}
// Use it
Editor e = new Editor();
e.type("Hello");
Editor.Snapshot saved = e.save();
e.type(" oops");
e.restore(saved);
System.out.println(e.text()); // Hello
```

### Use it when
You need undo or checkpoints.

### Watch out
Many large snapshots use a lot of memory.

## chain-of-responsibility
**In one line:** pass a request along a line until someone can handle it.

### Think of it like
Support desk: agent, then manager, then director.

### The problem
The sender shouldn't need to know who will deal with the request.

### How it works
1. Each handler knows the next one.
2. It handles the request if it can.
3. Otherwise it passes it on.

### Example
```java
class Approver {
    private final String name; private final int limit; private final Approver next;
    Approver(String name, int limit, Approver next) { this.name = name; this.limit = limit; this.next = next; }
    String approve(int amount) {
        if (amount <= limit) return name;
        return next == null ? "rejected" : next.approve(amount);
    }
}
// Use it
Approver chain = new Approver("lead", 100, new Approver("manager", 1000, null));
System.out.println(chain.approve(500)); // manager
```

### Use it when
Several handlers might apply, such as log levels or approvals.

### Watch out
Decide what happens when nobody handles it.
