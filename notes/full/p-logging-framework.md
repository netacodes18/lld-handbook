A logging framework records what a program is doing, so that when something goes wrong you can find out why. You have probably used one. Designing it shows how to build something that is **flexible** (many places to write, many formats) and **out of the way** (it must not slow your program down).

### What are we building?
Code calls `logger.info("Order placed")`. The framework decides whether that message is important enough to keep, formats it, and writes it to one or more places such as the console and a file.

Think of a ship's logbook with a clerk. Officers call out what happened and carry on working; the clerk writes it down.

### Questions to ask first
- Which levels? Here: `DEBUG`, `INFO`, `WARN`, `ERROR`, `FATAL`, from least to most serious.
- Where can messages go?
- Should different parts of the app have different settings?
- Is it acceptable to lose a few messages if the program crashes?

### Finding the classes
Each class answers one question.

| Class | Question it answers |
|---|---|
| `Logger` | Is this message important enough? |
| `LogMessage` | What happened, where and how serious? |
| `LogAppender` | Where should it be written? |
| `LogFormatter` | What should the line look like? |
| `AsyncLogProcessor` | Who does the slow writing? |
| `LogManager` | Where do I get a logger? |

Keeping "where" apart from "how it looks" means any format works with any destination. Both are interfaces, so you can add your own. This is the **Strategy pattern** twice.

### Levels filter the noise
A logger ignores anything below its level. In production you might set `INFO`, and every debug message is dropped before any work is done on it.

### Loggers form a family tree
Loggers are named like packages: `app.payment` is a child of `app`, which is a child of `root`. Two useful things follow.

- A logger with no level of its own **uses its parent's**.
- A message is also passed up to the parent's appenders, unless you switch this off (called **additivity**).

So you can write everything to a file at the root, and turn on detailed debugging for the payment code only.

### Writing without making callers wait
Writing to disk is slow compared with running code. `AsyncLogProcessor` hands each message to a **single background thread**. The caller returns at once.

Using exactly one thread has a nice effect: messages are written in the order they were submitted.

### The price of being asynchronous
Messages wait in a queue before reaching the file. So you must call `shutdown()` before the program ends. It stops accepting new messages, waits up to two seconds for the queue to drain, then closes the appenders. The worker is a daemon thread, which means it will not keep your program alive, and anything still queued would be lost.

The queue also has **no size limit**. If messages arrive faster than the disk can take them, memory keeps growing. A real system would cap it and choose between making callers wait or dropping low-level messages.

### Following one message
1. `logger.error("Payment failed")` is called.
2. The logger checks that `ERROR` meets its level.
3. It builds a `LogMessage`.
4. The processor queues it for the logger's appenders, and the parents' too.
5. In the background, each appender formats and writes it.

### Common mistakes
- Writing directly from the calling thread.
- Mixing formatting into the destination class.
- Building an expensive message that will be thrown away.
- Letting a logging error crash the application.

### Extending it
**Rotating files.** An appender that starts a new file past a size or at midnight.

**JSON output.** A new formatter; nothing else changes.

**Sending to a server.** A new appender that collects messages and sends them in batches.

### Interview questions
**Why is `LogManager` a Singleton?** All code should share the same loggers and the same background writer.

**Why is the file appender `synchronized`?** If more than one thread writes, lines must not mix.

**What happens on a crash?** Queued messages can be lost. If a message must survive, write it synchronously.
