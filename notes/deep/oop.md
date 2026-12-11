## classes-and-objects
### A closer look
A class describes **what** something has (fields) and **what** it does (methods). An object is one real thing made from it. Two objects of the same class can hold different values, and two variables can point to the same object. A **constructor** sets the object up so it starts out valid. A `static` member belongs to the class itself and is shared by all objects.
### Common mistakes
One class doing unrelated jobs; fields left unset after construction; confusing `==` (same object) with `equals` (same value).
### Interview questions
**Class or object, which uses memory for fields?** Each object has its own copy of the fields.
**How do you find classes in a problem?** Look for the nouns, then keep the ones that have data and behaviour.

## interfaces
### A closer look
An interface is a promise: "anything of this type can do these things". Code that depends on the promise keeps working when you swap in a new class. That also makes testing easy, because a fake version can stand in for a database or payment gateway.
### Common mistakes
One huge interface that forces classes to write empty methods; an interface for every class "just in case".
### Interview questions
**Interface or abstract class?** Use an interface for an ability that unrelated classes can have. Use an abstract class to share code and state among closely related ones. A class can implement many interfaces.
**What does "program to an interface" mean?** Declare variables and parameters with the general type, not the specific class.

## encapsulation
### A closer look
Keep fields private and change them only through methods that enforce the rules. A bank balance should change through `deposit` and `withdraw`, never by direct assignment. Then there is only one place to check when something goes wrong.
### Common mistakes
A getter and setter for everything, which protects nothing; returning your internal list so callers can change it.
### Interview questions
**Encapsulation or abstraction?** Encapsulation protects the data inside; abstraction hides complexity from the user.
**What does "tell, don't ask" mean?** Ask the object to do the job instead of pulling out its data and deciding outside.

## abstraction
### A closer look
Show only what the user needs. You drive with a wheel and pedals without knowing how the engine burns fuel. In code, `sendMessage()` can hide connections, retries and formatting.
### Common mistakes
Method names that leak details, such as `saveToMySql`; abstracting before you have seen at least two real cases.
### Interview questions
**How is it achieved?** Through interfaces, abstract classes and well-named methods.
**Can there be too much?** Yes. Layers that add nothing make code harder to follow.

## inheritance
### A closer look
A child class gets the parent's fields and methods and can add or change behaviour. Use it only when "a Dog **is an** Animal" is truly so. The child must work anywhere the parent is expected.
### Common mistakes
Inheriting just to reuse code; deep chains of five or six levels.
### Interview questions
**Why prefer composition?** You can change parts at run time and you are not tied to the parent's internals.
**What is the Liskov principle in one line?** A subclass must not break what callers expect from the parent. A square that changes its height when you set its width does.

## polymorphism
### A closer look
One call, different behaviour. `shape.area()` runs the circle's code for a circle and the rectangle's for a rectangle. **Overriding** is chosen at run time by the object's real type. **Overloading** (same name, different parameters) is chosen when the code is compiled.
### Common mistakes
Checking types with `instanceof` instead of calling a method.
### Interview questions
**Why is it useful?** New types can be added without editing the code that uses them.
**Can static methods be overridden?** No. In Java they are hidden, not overridden.

## association
### A closer look
Two objects know about each other, but neither owns the other. A teacher teaches students; remove one and the other still exists. It can go one way or both ways, and can be one-to-one, one-to-many or many-to-many.
### Common mistakes
Two-way links updated on only one side.
### Interview questions
**How is it written in code?** Usually one object holds a reference, or a list of references, to the other.
**What if the link has data?** Make it a class of its own, such as `Enrollment` with a grade.

## aggregation
### A closer look
A "has a" relationship where the part can live on its own. A team has players. If the team breaks up, the players remain. The parts are usually created elsewhere and passed in.
### Common mistakes
Destroying shared parts when the container goes away.
### Interview questions
**UML symbol?** A hollow diamond at the container's end.
**Give an example.** A playlist and its songs.

## composition
### A closer look
A strong "has a": the part belongs to one whole and goes away with it. A house and its rooms, or an order and its order lines. The whole usually creates its parts and does not hand them out for others to keep.
### Common mistakes
Exposing the parts so outside code can move them to another owner.
### Interview questions
**UML symbol?** A filled diamond.
**What does "favour composition over inheritance" mean?** Build behaviour by holding objects that provide it, rather than by extending classes.

## aggregation-vs-composition
### A closer look
Ask one question: **if the whole is deleted, does the part still make sense?** Yes means aggregation (library and members). No means composition (book and its pages). The same pair can differ between systems, so explain your choice.
### Common mistakes
Deciding from the words alone instead of the lifetime rules of the system.
### Interview questions
**Does Java enforce the difference?** No. It shows in who creates the parts and who may hold references to them.
**Why does it matter?** It decides deletion rules, for example whether a database delete should cascade.
