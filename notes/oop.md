## classes-and-objects
**In one line:** a class is the blueprint, an object is the thing built from it.

### Think of it like
One house plan, many houses. Each house has its own paint colour.

### Key ideas
- **Fields** are what an object knows.
- **Methods** are what it can do.
- A **constructor** sets it up when you write `new`.

### Example
```java
class Dog {
    private final String name;
    Dog(String name) { this.name = name; }
    String bark() { return name + " says woof"; }
}
// Use it
System.out.println(new Dog("Bruno").bark());
System.out.println(new Dog("Milo").bark());
```

### Common mistake
Making fields `static`, so all objects share one value by accident.

### Check yourself
What would be the fields and methods of a `Book`?

## interfaces
**In one line:** a list of things a class promises it can do.

### Think of it like
A wall socket. Any device with the right plug works.

### Key ideas
- It says **what**, not **how**.
- A class can implement several interfaces.
- Code that uses the interface accepts any implementation.

### Example
```java
interface Payment { void pay(int amount); }
class Card implements Payment { public void pay(int a) { System.out.println("Card " + a); } }
class Cash implements Payment { public void pay(int a) { System.out.println("Cash " + a); } }
// Use it
Payment p = new Cash();
p.pay(100);
```

### Common mistake
One giant interface that forces classes to write methods they don't need.

### Check yourself
Could you add a UPI payment without changing existing code?

## encapsulation
**In one line:** keep data private, and change it only through safe methods.

### Think of it like
An ATM. You can withdraw, but you can't reach into the cash box.

### Key ideas
- Fields are `private`.
- Methods enforce the rules.
- Outside code can't create impossible values.

### Example
```java
class Account {
    private int balance = 100;
    boolean withdraw(int amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
    int balance() { return balance; }
}
// Use it
Account a = new Account();
System.out.println(a.withdraw(500)); // false
System.out.println(a.balance());     // 100
```

### Common mistake
Adding a setter for every field, which removes the protection.

### Check yourself
Can anyone make your object's data invalid?

## abstraction
**In one line:** show what something does, hide how it does it.

### Think of it like
Driving: you press the pedal without knowing how the engine works.

### Key ideas
- Callers see a few clear methods.
- Details can change without breaking callers.
- Use abstract classes or interfaces.

### Example
```java
abstract class Car {
    void start() { ignite(); System.out.println("Ready to drive"); }
    protected abstract void ignite();
}
class Petrol extends Car { protected void ignite() { System.out.println("Spark plug fires"); } }
// Use it
new Petrol().start();
```

### Common mistake
Confusing it with encapsulation. Abstraction hides **complexity**, encapsulation protects **data**.

### Check yourself
What would a caller need to know about a `sendEmail` method?

## inheritance
**In one line:** a new class takes what another has and adds or changes things.

### Think of it like
A smartphone is a phone, with extra abilities.

### Key ideas
- Use it only for a true "is a" relationship.
- The child can **override** methods.
- `super` calls the parent's version.

### Example
```java
class Animal {
    String eat() { return "eating"; }
    String sound() { return "..."; }
}
class Cat extends Animal {
    @Override String sound() { return "meow"; }
}
// Use it
Cat c = new Cat();
System.out.println(c.eat() + " " + c.sound());
```

### Common mistake
Inheriting just to reuse code. Holding the other object as a field is often better.

### Check yourself
Is a `Stack` really a kind of `List`?

## polymorphism
**In one line:** the same call does different things for different objects.

### Think of it like
Say "speak" to a dog and a cat and you get different sounds.

### Key ideas
- **Overriding:** child changes a parent method, chosen while running.
- **Overloading:** same name with different parameters, chosen when compiling.

### Example
```java
interface Shape { double area(); }
class Square implements Shape { public double area() { return 4; } }
class Circle implements Shape { public double area() { return 3.14; } }
// Use it
for (Shape s : new Shape[] { new Square(), new Circle() }) System.out.println(s.area());
```

### Common mistake
Writing `if (shape instanceof ...)` instead of letting each class answer.

### Check yourself
How would you add a triangle?

## association
**In one line:** two objects know each other but neither owns the other.

### Think of it like
A doctor and a patient. Each exists without the other.

### Key ideas
- It can go one way or both ways.
- It can be one-to-one, one-to-many or many-to-many.

### Example
```java
record Teacher(String name) {}
record Student(String name, Teacher mentor) {}
// Use it
Teacher t = new Teacher("Ms Rao");
Student s = new Student("Ali", t);
System.out.println(s.mentor().name());
```

### Common mistake
Linking both directions when one is enough, then forgetting to update one side.

### Check yourself
Does the teacher need a list of students in your design?

## aggregation
**In one line:** a whole has parts, and the parts can live without it.

### Think of it like
A team and its players. Close the team, the players remain.

### Key ideas
- It is a loose "has a".
- Parts are made outside and passed in.

### Example
```java
record Player(String name) {}
record Team(java.util.List<Player> players) {}
// Use it
Player p = new Player("Sam");
Team team = new Team(java.util.List.of(p));
team = null;
System.out.println(p.name()); // Sam still exists
```

### Common mistake
Deleting the parts when the whole is deleted.

### Check yourself
Can a player move to another team?

## composition
**In one line:** a whole owns its parts, and they go when it goes.

### Think of it like
A house and its rooms. Demolish the house and the rooms are gone.

### Key ideas
- It is a strong "has a".
- The whole creates its own parts.
- Outsiders don't keep the parts.

### Example
```java
class Order {
    private final java.util.List<String> lines = new java.util.ArrayList<>();
    void addLine(String item) { lines.add(item); }
    int size() { return lines.size(); }
}
// Use it
Order o = new Order();
o.addLine("Pen");
System.out.println(o.size());
```

### Common mistake
Returning the internal list so others can change it.

### Check yourself
Does an order line make sense without its order?

## aggregation-vs-composition
**In one line:** both are "has a". The difference is how long the part lives.

### Side by side
| | Aggregation | Composition |
|---|---|---|
| Part survives the whole | Yes | No |
| Who creates the part | Usually outside | Usually the whole |
| Example | Playlist and songs | House and rooms |

### Example
```java
class Engine {}
class Driver {}
class Car {
    private final Engine engine = new Engine(); // composition
    private Driver driver;                      // aggregation
    void seat(Driver d) { driver = d; }
}
// Use it
Driver d = new Driver();
new Car().seat(d);
```

### Check yourself
When you delete the owner, what should happen to the part?
