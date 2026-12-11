=== dp-state
**In one line:** an object behaves differently depending on its current stage, with one class per stage.

### What is it?
Each stage becomes a class. The main object holds the current one and passes actions to it. Moving to another stage means swapping that object.

Think of a phone. The side button does one thing when the phone is locked, another during a call, and another while playing music.

### The problem
A document is a draft, in review or published. Every method begins with a `switch` on the status. Adding "rejected" means finding and editing every one of them.

### The solution
```java
interface State { State publish(boolean isAdmin); }

class Draft implements State {
    public State publish(boolean isAdmin) { return new Review(); }
}
class Review implements State {
    public State publish(boolean isAdmin) {
        return isAdmin ? new Published() : this;
    }
}
class Published implements State {
    public State publish(boolean isAdmin) { return this; }
}

class Document {
    private State state = new Draft();
    void publish(boolean isAdmin) { state = state.publish(isAdmin); }
}
```

All rules about "review" are in `Review`. A new stage is a new class.

### Draw it first
List the stages and the arrows between them before coding. The diagram shows missing cases, such as what "cancel" does while dispensing, that are easy to overlook in code.

### Who changes the state?
Either the state classes return or set the next one, which keeps rules local, or the main object decides, which keeps the whole flow visible. Choose one style.

### Use it when
Behaviour differs a lot between stages and there are several actions.

### Do not use it when
There are two or three states with little logic. An enum is enough.

### Where you'll see it
Vending machines, ATMs, orders, trips, media players.

### Interview questions
**State or Strategy?** Same structure. States know about each other and switch; strategies are chosen from outside and do not.

**Can states be shared?** Yes, if they hold no data of their own.

=== dp-template-method
**In one line:** the parent class fixes the order of steps, and children fill in particular ones.

### What is it?
A method in a base class calls a series of steps. Some are written there; others are abstract and supplied by subclasses. The overall recipe cannot be rearranged.

Think of making tea and coffee. Boil water, add the main ingredient, pour, add extras. The order is the same; two of the steps differ.

### The problem
Two report generators both open a file, load data, format it and save. The code is copied, and a fix to one is forgotten in the other.

### The solution
```java
abstract class Report {
    final String create() {                 // the template method
        String data = load();
        return header() + format(data);
    }

    private String load() { return "sales"; }
    String header() { return "Report\n"; }  // optional hook
    abstract String format(String data);    // required step
}

class CsvReport extends Report {
    String format(String data) { return data + ",100"; }
}
```

`final` stops a subclass from changing the order.

### Kinds of step
- **Fixed** steps are the same for everyone.
- **Abstract** steps must be provided.
- **Hooks** have a default that may be overridden.

### The principle behind it
It is sometimes summed up as "don't call us, we'll call you". The parent runs the show and calls into the child at the right moments. Frameworks work this way.

### Use it when
Several classes follow the same procedure with small differences.

### Trade-offs
It relies on inheritance, so a child can only vary what the parent allows, and many hooks make the flow hard to trace. If whole algorithms differ, Strategy is more flexible.

### Where you'll see it
Test frameworks (set up, test, tear down) and the coffee preparation in the coffee machine problem.

### Interview questions
**Template Method or Strategy?** Inheritance changing some steps, versus composition changing the whole algorithm.

**Why keep the template `final`?** To guarantee the sequence.

=== dp-visitor
**In one line:** add new operations to a set of classes without editing those classes.

### What is it?
A Visitor is an object holding one method per element type. Each element accepts a visitor and calls the method that matches itself.

Think of a tax inspector visiting different businesses. The shop and the factory stay as they are; the inspector knows what to do at each. Next week an auditor visits with different rules.

### The problem
You have shapes in a drawing program. You need area, then export to text, then export to JSON. Adding each as a method keeps changing every shape class and fills them with unrelated code.

### The solution
```java
interface Visitor { void visit(Circle c); void visit(Square s); }

interface Shape { void accept(Visitor v); }

class Circle implements Shape {
    final double r = 2;
    public void accept(Visitor v) { v.visit(this); }
}
class Square implements Shape {
    final double side = 3;
    public void accept(Visitor v) { v.visit(this); }
}

class AreaVisitor implements Visitor {
    double total;
    public void visit(Circle c) { total += Math.PI * c.r * c.r; }
    public void visit(Square s) { total += s.side * s.side; }
}
```

### Double dispatch
Why the `accept` method? Calling `shape.accept(v)` first picks the shape's class at run time. Inside it, `this` has an exact type, so the right `visit` is chosen. Two choices in a row: that is double dispatch.

### The trade-off to remember
New **operations** are easy: write a visitor. New **element types** are painful: every visitor must change. Use it when the types are stable and operations keep arriving.

### A modern alternative
In recent Java, sealed interfaces with pattern matching in `switch` often achieve the same with less code, and the compiler still checks that every type is handled.

### Where you'll see it
Compilers walking syntax trees, and document exporters.

### Interview questions
**What does it break?** Elements may need to expose data so visitors can use it, which weakens encapsulation.

=== dp-mediator
**In one line:** objects talk to a coordinator in the middle, not to each other.

### What is it?
Instead of every object holding references to all the others, each knows only the mediator. The mediator decides who should hear what.

Think of air traffic control. Planes do not negotiate among themselves; each talks to the tower.

### The problem
In a form, ticking "same as billing address" disables fields, which changes validation, which enables a button. With each widget calling others, you get a web where nothing can be reused or understood on its own.

### The solution
```java
class ChatRoom {                            // the mediator
    private final List<User> users = new ArrayList<>();

    void join(User u) { users.add(u); }

    void send(String message, User from) {
        for (User u : users) {
            if (u != from) u.receive(message);
        }
    }
}

class User {
    private final ChatRoom room;
    private final String name;

    User(String name, ChatRoom room) {
        this.name = name; this.room = room; room.join(this);
    }

    void say(String m) { room.send(name + ": " + m, this); }
    void receive(String m) { System.out.println(name + " got " + m); }
}
```

Users do not know each other exist. Rules such as muting or private messages go into the room.

### What changes
With five objects all talking to each other there can be ten connections. With a mediator there are five.

### The risk
All the complexity moves into the mediator. If it grows without limit it becomes a "god object". Split it by topic when that happens.

### Use it when
Many objects interact in complicated ways, and the rules of interaction change more than the objects do.

### Interview questions
**Mediator or Observer?** An observer broadcasts without caring who listens. A mediator knows the participants and applies rules. They are often combined.

**Mediator or Facade?** A facade simplifies access from outside; a mediator organises communication inside.

=== dp-memento
**In one line:** save a snapshot of an object so you can return to it later, without exposing its insides.

### What is it?
The object creates a **memento** holding its current state. Someone else keeps it and later hands it back to be restored.

Think of a saved game. You save before the boss fight, lose, and load. You never needed to know what the save file contains.

### The problem
Undo requires old values. If outside code reads every private field to store them, encapsulation is gone, and adding a field silently breaks undo.

### The solution
```java
class Editor {
    private String text = "";

    record Snapshot(String text) {}

    void type(String more) { text += more; }
    Snapshot save() { return new Snapshot(text); }
    void restore(Snapshot s) { text = s.text(); }
    String text() { return text; }
}

Editor editor = new Editor();
Deque<Editor.Snapshot> history = new ArrayDeque<>();

editor.type("Hello");
history.push(editor.save());
editor.type(" world");
editor.restore(history.pop());   // back to "Hello"
```

### Three roles
- **Originator** (the editor) makes and uses snapshots.
- **Memento** (the snapshot) holds state and does not change.
- **Caretaker** (the history) stores snapshots without looking inside.

(The short `record` above does expose its field. For strict privacy, give outsiders only an empty marker interface.)

### Cost
Full snapshots of large objects use a lot of memory. Limit the history, or store only what changed. Copy mutable collections, or the "snapshot" will change along with the original.

### Use it when
You need undo, checkpoints, or rollback after a failed multi-step operation.

### Interview questions
**Memento or Command for undo?** Memento restores a saved state. Command reverses an action. Commands use less memory; mementos are simpler when reversing is hard.

=== dp-chain-of-responsibility
**In one line:** pass a request along a line of handlers until one deals with it.

### What is it?
Each handler knows the next one. It either handles the request, or does its part, and passes it on. The sender talks only to the first.

Think of customer support. The assistant tries first, then a specialist, then a manager.

### The problem
One method checks login, then rate limits, then permissions, then validation. It grows long, steps cannot be reused or reordered, and each new check edits it again.

### The solution
```java
abstract class Approver {
    private Approver next;

    Approver then(Approver n) { next = n; return n; }

    String approve(int amount) {
        if (amount <= limit()) return name() + " approved";
        if (next == null) return "rejected";
        return next.approve(amount);
    }

    abstract int limit();
    abstract String name();
}

class Lead extends Approver {
    int limit() { return 1000; }
    String name() { return "Lead"; }
}
class Manager extends Approver {
    int limit() { return 10000; }
    String name() { return "Manager"; }
}

Approver chain = new Lead();
chain.then(new Manager());
System.out.println(chain.approve(5000));   // Manager approved
```

### Two styles
In one, **exactly one** handler takes the request, as above. In the other, **every** handler does something and passes it on, as with web filters. Say which you mean.

### Decide what happens at the end
A request nobody handles should not vanish silently. Return a clear result or end the chain with a default handler.

### Use it when
Several objects might handle a request, and the set or order changes.

### Trade-offs
Easy to extend, but you cannot see from the sender who will respond, and long chains are harder to debug.

### Where you'll see it
Servlet filters, logging levels, and on this site the ATM note dispenser and course registration rules.

### Interview questions
**How is it different from a list of rules in a loop?** In a chain each link decides whether to continue. A loop over a list is a perfectly good simpler form.
