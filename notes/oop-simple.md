## classes-and-objects
> **💡 Picture it like this**
>
> Think of a **cookie cutter** and the cookies. The cutter decides the shape, but you cannot eat it. That is the **class**.
>
> Each cookie you press out is an **object**. All have the same shape, yet one can have chocolate chips and another sprinkles. Eating one does nothing to the rest.
>
> **Remember:** a class is the shape; an object is the real thing made from it.

### Explained from zero
Imagine you are making a game with three dogs. Without classes you might write separate variables: `dog1Name`, `dog1Age`, `dog2Name`, `dog2Age`. With thirty dogs this becomes impossible, and nothing in the code says that a name and an age belong to the same dog.

A class bundles them. You say once, "a dog has a name and an age, and it can bark". Then each dog is one object.

```java
class Dog {
    String name;                       // what a dog has
    int age;

    Dog(String name, int age) {        // how a dog is made
        this.name = name;
        this.age = age;
    }

    void bark() {                      // what a dog does
        System.out.println(name + " says woof");
    }
}

Dog max = new Dog("Max", 3);
Dog bella = new Dog("Bella", 5);
max.bark();   // Max says woof
bella.bark();   // Bella says woof
```

Read `new Dog("Max", 3)` as "make one new dog with these values". The same `bark` method prints different names because it uses the data of whichever dog you call it on.

### Try it yourself
Write a `Student` class with a name and three marks, and a method that returns the average. Create two students and check that changing one does not affect the other.

## interfaces
> **💡 Picture it like this**
>
> Think of a **USB port**. It does not care whether you plug in a keyboard, a camera or a memory stick. It only requires that the plug fits and speaks the agreed language.
>
> An interface is that agreement. Each device keeps its promise in its own way, and new devices work without anyone rebuilding the port.
>
> **Remember:** an interface says **what** must be possible; each class decides **how**.

### Explained from zero
Suppose your app has a button "Share". Some users share by WhatsApp, some by email. The button only needs one thing from either: the ability to send.

```java
interface Shareable {
    void send(String message);        // no body: just the promise
}

class WhatsApp implements Shareable {
    public void send(String m) { System.out.println("WhatsApp: " + m); }
}

class Email implements Shareable {
    public void send(String m) { System.out.println("Email: " + m); }
}

static void shareButton(Shareable app) {
    app.send("Check this out!");
}

shareButton(new WhatsApp());
shareButton(new Email());
```

`shareButton` was written once and works with both. Next year you can add Telegram without opening it.

### Try it yourself
Make an interface `Playable` with a `play()` method, and write classes for a song and a video. Put both in one list and play them in a loop.

## encapsulation
> **💡 Picture it like this**
>
> Think of a **gumball machine**. You can see the sweets through the glass, but you cannot reach in and grab them. The only way to get one is to put in a coin and turn the knob.
>
> The glass is your private data. The knob is your method, and it checks the rules before anything changes.
>
> **Remember:** lock the data away and offer safe ways to change it.

### Explained from zero
Here is the same idea with a water bottle that holds at most 1000 ml.

```java
class Bottle {
    private int water = 0;                    // nobody outside can touch this

    void fill(int ml) {
        if (ml > 0) water = Math.min(1000, water + ml);
    }

    void drink(int ml) {
        if (ml > 0) water = Math.max(0, water - ml);
    }

    int level() { return water; }             // look, but don't edit
}

Bottle b = new Bottle();
b.fill(5000);
System.out.println(b.level());   // 1000, it cannot overflow
// b.water = -50;                // does not compile
```

Whatever outside code does, the level stays between 0 and 1000. That guarantee is the point.

### Try it yourself
Write a `MobileData` class that starts with 2 GB. Allow using and recharging, and make it impossible for the remaining data to go below zero.

## abstraction
> **💡 Picture it like this**
>
> Think of a **TV remote**. You press the volume button and the sound gets louder. Signals, circuits and speakers all do their work out of sight.
>
> The manufacturer can redesign everything inside, and you will still press the same button.
>
> **Remember:** show what it does and hide how it does it.

### Explained from zero
Think about making tea by calling one method.

```java
class TeaMaker {
    void makeTea() {          // the only thing you need to know
        boilWater();
        addLeaves();
        addMilk();
    }

    private void boilWater() { System.out.println("Boiling water"); }
    private void addLeaves() { System.out.println("Adding leaves"); }
    private void addMilk()   { System.out.println("Adding milk"); }
}

new TeaMaker().makeTea();
```

The user cannot call `addMilk` before the water has boiled, because those steps are private. Hiding details therefore does two jobs: it makes the class easier to use, and harder to misuse.

### Try it yourself
Write a `WashingMachine` class with a single public `wash()` method that performs filling, spinning and draining in private methods.

## inheritance
> **💡 Picture it like this**
>
> Think of **phones**. Every smartphone can make a call, because it is still a phone. It then adds things of its own, such as a camera and apps.
>
> The newer thing does not reinvent calling. It receives it and builds on top.
>
> **Remember:** use it only when one thing truly **is a** kind of the other.

### Explained from zero
```java
class Animal {
    String name;
    Animal(String name) { this.name = name; }

    void eat()   { System.out.println(name + " is eating"); }
    void sound() { System.out.println("..."); }
}

class Cat extends Animal {
    Cat(String name) { super(name); }

    @Override
    void sound() { System.out.println("Meow"); }    // changed
}

Cat c = new Cat("Mini");
c.eat();     // Mini is eating   (inherited, not rewritten)
c.sound();   // Meow             (overridden)
```

The word `extends` creates the link. The cat gets `eat` for free and replaces only what is different about it.

### Try it yourself
Create a `Shape` class with a name, then `Rectangle` and `Circle` children that each calculate their own area.

## polymorphism
> **💡 Picture it like this**
>
> Think of a music teacher saying **"Play!"** to a band. The drummer hits the drums, the guitarist strums and the pianist presses keys.
>
> One instruction, three different actions. The teacher does not need separate words for each musician.
>
> **Remember:** the same call, and each object answers in its own way.

### Explained from zero
```java
interface Animal { void sound(); }

class Dog implements Animal { public void sound() { System.out.println("Woof"); } }
class Cow implements Animal { public void sound() { System.out.println("Moo"); } }

Animal[] farm = { new Dog(), new Cow() };

for (Animal a : farm) {
    a.sound();        // same line, different result
}
```

The loop prints `Woof` and then `Moo`. The variable `a` only says "some animal". Java looks at the real object at that moment and runs its version.

### Try it yourself
Add a `Duck` to the farm. Notice that you do not change a single line of the loop.

## association
> **💡 Picture it like this**
>
> Think of **pen friends**. They know each other and exchange letters, but neither belongs to the other.
>
> If they stop writing, both carry on with their lives.
>
> **Remember:** they are connected, but nobody owns anybody.

### Explained from zero
```java
class Driver {
    String name;
    Driver(String name) { this.name = name; }
}

class Cab {
    private Driver driver;

    void assign(Driver d) { driver = d; }     // link them
    void endShift()       { driver = null; }  // unlink them
}

Driver ravi = new Driver("Ravi");
Cab cab = new Cab();
cab.assign(ravi);
cab.endShift();
System.out.println(ravi.name);   // Ravi is still here
```

Linking and unlinking does not create or destroy anyone. The two objects simply know each other for a while.

### Try it yourself
Model students and courses, where a student can join many courses and a course has many students. Write one `enrol` method that updates both sides.

## aggregation
> **💡 Picture it like this**
>
> Think of a **book club**. The club brings readers together. If the club closes, the readers do not vanish; they can join another one.
>
> The club gathers its members. It did not create them.
>
> **Remember:** if the group ends and the parts carry on, it is aggregation.

### Explained from zero
```java
class Song {
    String title;
    Song(String title) { this.title = title; }
}

class Playlist {
    private final List<Song> songs = new ArrayList<>();
    void add(Song s) { songs.add(s); }
}

Song song = new Song("Imagine");     // made outside

Playlist gym = new Playlist();
Playlist travel = new Playlist();
gym.add(song);
travel.add(song);                     // same song in both

gym = null;                           // delete one playlist
System.out.println(song.title);       // the song survives
```

Because the song was created outside, deleting a playlist only removes a list of references.

### Try it yourself
Model a department that has teachers. Move one teacher to another department without creating a new teacher object.

## composition
> **💡 Picture it like this**
>
> Think of a **tree and its branches**, as a family: cut down the whole tree and its branches go with it. A branch is not shared between two trees.
>
> The parts exist as parts of that one whole.
>
> **Remember:** if the owner goes and the parts go too, it is composition.

### Explained from zero
```java
class Engine {
    void start() { System.out.println("Vroom"); }
}

class Bike {
    private final Engine engine = new Engine();   // born with the bike

    void ride() {
        engine.start();                           // the bike uses its part
        System.out.println("Riding");
    }
}

new Bike().ride();
```

Nobody outside can get hold of this engine. When the bike is no longer used, the engine goes with it. The bike also **delegates**: it does not know how to start, it asks its engine.

### Try it yourself
Write a `Form` that creates its own `TextField` objects through an `addField(label)` method, and never returns them.

## aggregation-vs-composition
> **💡 Picture it like this**
>
> Think of a **backpack**. The books you put in it survive if the bag is thrown away: **aggregation**.
>
> The pockets stitched into the bag do not. Throw the bag away and the pockets go with it: **composition**.
>
> **Remember:** ask whether the part survives without the whole.

### Explained from zero
Take a phone. The **SIM card** can be removed and put into another phone: aggregation. The **screen's pixels** mean nothing without that screen: composition.

```java
class Phone {
    private final Screen screen = new Screen();  // composition: made inside
    private Sim sim;                             // aggregation: comes from outside

    void insert(Sim s) { sim = s; }

    Sim eject() {
        Sim old = sim;
        sim = null;
        return old;          // the SIM lives on
    }
}
```

Notice the two clues: the screen is created inside and never handed out, while the SIM arrives from outside and can leave.

### Try it yourself
Label each as aggregation or composition, and say why: a train and its passengers, a bill and its line items, a wallet and the cards in it.
