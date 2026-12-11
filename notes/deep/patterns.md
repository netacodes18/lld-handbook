## singleton
### Where you'll see it
App configuration, a logger, a connection pool.
### Common mistakes
Two threads creating two instances; using it as a hiding place for global variables, which makes tests affect each other.
### Interview questions
**How do you make it thread safe?** Create it when the class loads, use a nested holder class, or use an enum.
**Why do some call it an anti-pattern?** Code depends on it secretly and it is hard to replace in tests. Passing it in as a parameter is often better.

## factory-method
### Where you'll see it
Creating notifications (email, SMS), document types, database drivers.
### Common mistakes
Adding a factory when there is only one product and no sign of more.
### Interview questions
**How is it different from a simple factory?** A simple factory is one method with a choice inside. Factory Method lets subclasses make the choice.
**What do you gain?** New products can be added without changing the code that uses them.

## abstract-factory
### Where you'll see it
Light and dark UI kits, or components for different operating systems.
### Common mistakes
Using it for a single product. It is for **families** that must match.
### Interview questions
**Difference from Factory Method?** Factory Method makes one product; Abstract Factory makes a set of related ones.
**What is hard to change?** Adding a new kind of product means editing every factory.

## builder
### Where you'll see it
HTTP requests, `StringBuilder`, objects with many optional settings.
### Common mistakes
Not checking required fields in `build()`; reusing one builder and accidentally sharing data.
### Interview questions
**Why not many constructors?** The number grows quickly and calls like `new User("a", null, null, true)` are unreadable.
**Can the result be immutable?** Yes, and that is a major benefit.

## prototype
### Where you'll see it
Copying a game enemy or a document template.
### Common mistakes
A shallow copy: the copy and original share the same inner list, so changing one changes both.
### Interview questions
**Shallow or deep copy?** Shallow copies references; deep copies the objects behind them too.
**When is cloning better than `new`?** When setting an object up is expensive, or you only know its type at run time.

## adapter
### Where you'll see it
Using a third-party payment library behind your own interface.
### Common mistakes
Putting business logic in the adapter. It should only translate.
### Interview questions
**Difference from Facade?** An adapter makes one interface look like another you expect; a facade offers a simpler one.
**Object or class adapter?** Wrapping the object (composition) is more flexible than inheriting from it.

## bridge
### Where you'll see it
Shapes and renderers, remotes and devices.
### Common mistakes
Using it when only one thing varies.
### Interview questions
**What problem does it solve?** Class explosion: with 3 shapes and 3 renderers you write 6 classes, not 9.
**Difference from Strategy?** The code looks similar. Bridge separates two hierarchies as a structure; Strategy swaps an algorithm.

## composite
### Where you'll see it
Folders and files, menus with submenus, UI components.
### Common mistakes
Giving leaves methods like `add` that can only throw errors; creating loops in the tree.
### Interview questions
**Main benefit?** Callers treat one item and a group the same way.
**How do operations work on a group?** The group asks each child and combines the answers.

## decorator
### Where you'll see it
Java's `BufferedReader` around a `FileReader`; toppings on a drink.
### Common mistakes
Forgetting that order can matter, for example encrypting before or after compressing.
### Interview questions
**Why not subclasses?** Every combination would need its own class.
**Difference from Proxy?** A decorator adds behaviour; a proxy controls access.

## facade
### Where you'll see it
A single `placeOrder()` that talks to stock, payment and shipping.
### Common mistakes
Letting the facade grow into a class that does everything itself.
### Interview questions
**Does it hide the subsystem completely?** No. Advanced users can still use the parts directly.
**Difference from Mediator?** A facade simplifies calls going in; a mediator coordinates objects talking to each other.

## flyweight
### Where you'll see it
Characters in a text editor, trees in a game map.
### Common mistakes
Putting changing data inside the shared object.
### Interview questions
**Intrinsic and extrinsic state?** Intrinsic is shared and never changes (a tree's texture). Extrinsic differs each time (its position) and is passed in.
**When is it worth it?** Only with very many similar objects and a real memory problem.

## proxy
### Where you'll see it
Lazy loading images, access checks, caching, remote calls.
### Common mistakes
A proxy that behaves differently enough to surprise the caller.
### Interview questions
**Types?** Virtual (create late), protection (check permission), caching and remote.
**How is it used in frameworks?** Spring wraps objects in proxies to add transactions and logging.

## iterator
### Where you'll see it
Every for-each loop over a Java collection.
### Common mistakes
Changing a collection while iterating over it.
### Interview questions
**Why not expose the list?** Callers would depend on how data is stored and could change it.
**Several loops at once?** Each iterator keeps its own position.

## observer
### Where you'll see it
Button click listeners, notifications, live score updates.
### Common mistakes
Never unsubscribing, which leaks memory; one slow or failing observer blocking the rest.
### Interview questions
**Push or pull?** Push sends the data with the event; pull sends a signal and the observer asks for what it needs.
**Difference from Pub/Sub?** In Pub/Sub a middle broker sits between them, so they do not know each other at all.

## strategy
### Where you'll see it
Payment methods, sorting rules, pricing.
### Common mistakes
A strategy for something that will never vary.
### Interview questions
**Difference from State?** The caller picks a strategy. A state object changes itself as things happen.
**Do you need classes?** In many languages a function or lambda is enough.

## command
### Where you'll see it
Undo and redo, job queues, remote control buttons.
### Common mistakes
Undo that does not save what is needed to restore the old value.
### Interview questions
**What does it separate?** The one who asks from the one who does.
**How do you build undo?** Keep a stack of executed commands, each knowing how to reverse itself.

## state
### Where you'll see it
Vending machines, order status, media players.
### Common mistakes
Transitions spread so widely that nobody can see the whole flow. Draw a state diagram first.
### Interview questions
**When is an enum enough?** When there are few states and little behaviour in each.
**Who changes the state?** Either the state classes or the main object. Pick one and be consistent.

## template-method
### Where you'll see it
Data importers: open, read, process, close.
### Common mistakes
So many optional hooks that the flow is hard to follow.
### Interview questions
**Difference from Strategy?** Template Method uses inheritance to replace steps; Strategy uses composition to replace the whole algorithm.
**Why make the template method final?** So subclasses cannot change the order.

## visitor
### Where you'll see it
Compilers walking a syntax tree, exporting shapes to different formats.
### Common mistakes
Using it when new element types appear often, since every visitor must then change.
### Interview questions
**What is double dispatch?** The method run depends on both the element type and the visitor type.
**What becomes easy?** Adding new operations without editing the elements.

## mediator
### Where you'll see it
Chat rooms, form fields that affect each other, air traffic control.
### Common mistakes
A mediator that grows into one giant class.
### Interview questions
**What improves?** Objects stop referring to each other, so many links become one each.
**Difference from Observer?** An observer broadcasts; a mediator decides who should react and how.

## memento
### Where you'll see it
Undo in editors, saved games.
### Common mistakes
Saving huge snapshots without limit; storing references instead of copies.
### Interview questions
**Three roles?** The originator creates the snapshot, the memento holds it, the caretaker keeps it.
**Why not let others read it?** To keep the object's internals private.

## chain-of-responsibility
### Where you'll see it
Web request filters, approval levels, log levels, cash dispensing.
### Common mistakes
A request that falls off the end unnoticed.
### Interview questions
**Must only one handler act?** No. Filters often let every link do something.
**Benefit?** Handlers can be added or reordered without changing the sender.
