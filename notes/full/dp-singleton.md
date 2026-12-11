**In one line:** a class that only ever has one object, and gives everyone the same one.

### What is it?
Normally every time you write `new`, you get a fresh object. Create ten `User` objects and you have ten different users. That is usually what you want.

Some things are different. Your app should have **one** set of settings, **one** logger writing to the log file, **one** pool of database connections. A Singleton is a class built so that a second object cannot be made. Whoever asks gets the object that already exists.

So a Singleton promises two things:

1. There is only one instance.
2. There is one well-known way to reach it.

### Think of it like
A school has one principal. A teacher, a student and a parent can each ask for "the principal", and they all reach the same person. Nobody can create their own private principal. And if one of them tells the principal something, the principal still knows it when the next person walks in.

### The problem it solves
Imagine an app where the user can switch to dark mode, and settings are created wherever they are needed:

```java
class Settings {
    String theme = "light";
}

Settings inSettingsScreen = new Settings();
inSettingsScreen.theme = "dark";          // user picks dark mode

Settings inHomeScreen = new Settings();
System.out.println(inHomeScreen.theme);   // light
```

The user chose dark mode, but the home screen still shows light. Nothing is broken in the usual sense. There are simply **two copies of the truth**, and they disagree. Creating extra copies can also be wasteful, for example when each one reads a file or opens connections.

### Building it step by step

**Step 1: stop others from creating it.** A private constructor means `new Settings()` no longer compiles outside the class.

**Step 2: keep the one object inside the class.** A `static` field belongs to the class itself, so there is only one of it.

**Step 3: hand it out through a method.** A `static` method can be called without having an object first.

```java
class Settings {
    private static final Settings INSTANCE = new Settings();  // step 2
    private String theme = "light";

    private Settings() {}                                     // step 1

    static Settings get() { return INSTANCE; }                // step 3

    String theme() { return theme; }
    void setTheme(String t) { theme = t; }
}
```

Now the earlier problem disappears:

```java
Settings.get().setTheme("dark");              // settings screen
System.out.println(Settings.get().theme());   // dark, on the home screen
System.out.println(Settings.get() == Settings.get()); // true
```

### The different ways to write it
The code tabs show several versions. They differ in **when** the object is created and **whether it is safe** when many threads run at once. A thread is one line of work; a program can run many at the same time.

#### 1. Eager: create it straight away
This is the version above. The object is made when Java loads the class. It is short and thread safe. The only downside is that it may be created before you really need it.

#### 2. Lazy: create it on first use

```java
private static Settings instance;

static Settings get() {
    if (instance == null) {
        instance = new Settings();
    }
    return instance;
}
```

This looks fine, and with one thread it is. With two threads it can go wrong:

| Time | Thread A | Thread B |
|---|---|---|
| 1 | checks: instance is null | |
| 2 | | checks: instance is still null |
| 3 | creates an object | |
| 4 | | creates **another** object |

Both passed the check before either had created anything. Now there are two "singletons". This kind of bug is called a **race condition**, and it is hard to catch because it only happens sometimes.

#### 3. Synchronized: one thread at a time

```java
static synchronized Settings get() {
    if (instance == null) instance = new Settings();
    return instance;
}
```

`synchronized` lets only one thread into the method at once, so the race is gone. The cost: every later call also waits its turn, although the object already exists.

#### 4. Double-checked locking: lock only the first time

```java
private static volatile Settings instance;

static Settings get() {
    if (instance == null) {                  // quick check, no lock
        synchronized (Settings.class) {
            if (instance == null) {          // check again inside
                instance = new Settings();
            }
        }
    }
    return instance;
}
```

The first check skips the lock once the object exists. The second is needed because another thread may have created it while you were waiting for the lock. `volatile` makes sure no thread sees a half-built object. Leaving it out is a classic mistake.

#### 5. Holder class: lazy and simple

```java
class Settings {
    private Settings() {}

    private static class Holder {
        static final Settings INSTANCE = new Settings();
    }

    static Settings get() { return Holder.INSTANCE; }
}
```

Java loads `Holder` only when `get()` is first called, and class loading is already thread safe. You get lazy creation with no locks to write. This is often called the Bill Pugh singleton.

#### 6. Enum: the shortest

```java
enum Settings {
    INSTANCE;
    private String theme = "light";
}
```

Java guarantees one instance of each enum value. It also stays single when saved and reloaded (serialization), and reflection cannot create a second one.

#### Which one should you pick?

| Situation | Choose |
|---|---|
| Cheap to create, always used | Eager |
| Expensive and maybe never used | Holder class |
| Needs to survive serialization | Enum |
| Interviewer asks about locking | Double-checked locking |

### Use it when
- Having two of the thing would cause wrong results, such as two settings objects.
- Creating it is expensive and everyone can share it, such as a connection pool.
- It stands for something that really is single, such as the printer queue of one machine.

Do **not** use it just because it is convenient to reach an object from anywhere.

### Watch out
**It is a global variable in disguise.** Any code can use it, and you cannot tell from a method's signature that it does.

**Testing gets harder.** The object lives on between tests, so one test's changes can break the next.

**There is a gentler option.** Create one object when the app starts and pass it to whoever needs it:

```java
class HomeScreen {
    private final Settings settings;
    HomeScreen(Settings settings) { this.settings = settings; }
}
```

You still have one object, but the dependency is visible and a test can pass in a fake. This is called **dependency injection**, and frameworks such as Spring do it for you.

### Where you'll see it
Java's `Runtime.getRuntime()` is a real Singleton. Loggers, configuration objects, caches and connection pools are often written this way. In the design problems on this site, classes such as `ParkingLot` offer `getInstance()` for the same reason.

### Interview questions
**Why is the constructor private?** So that no code outside the class can create another object.

**Is the lazy version thread safe?** No. Two threads can both see `null` and each create an object.

**Why check for null twice?** The first check avoids locking every time. The second stops a waiting thread from creating a second object.

**Why `volatile`?** Without it, a thread may see the reference before the object is fully set up.

**How is it different from a class with only static methods?** A Singleton is a real object. It can implement an interface and be passed around. A static utility class cannot.

**Is one per program or one per server?** One per running Java application (strictly, per class loader). Two servers have two instances.

### Try it yourself
Write a `TicketCounter` Singleton with a `next()` method that returns 1, 2, 3 and so on. Then call it from many threads. If you get repeated numbers, find out why. (Hint: making the object single does not make its methods safe.)
