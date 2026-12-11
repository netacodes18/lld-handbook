A traffic signal system controls the lights at road crossings. The behaviour looks simple, but it has a strict safety rule and everything happens **over time**, which makes it a good exercise in states and coordination.

### What are we building?
Each crossing has lights facing north, south, east and west. North and south get green together, then yellow, then red. Then east and west take their turn. The cycle repeats. A system manages several crossings, and a monitor is told about every change.

### The rule that must never break
**Crossing roads must not be green at the same time.** Keep this in front of you while designing. If every light had its own timer, small delays could push them out of step until two conflicting lights were green. So one controller drives all four lights of a crossing, in a fixed order.

### Questions to ask first
- How many directions, and are there turning arrows?
- Are the durations fixed or adjustable?
- Is emergency vehicle priority needed?
- Do crossings need to be coordinated with each other?

### Finding the classes
**`TrafficLight`** is one signal facing one direction.

**`IntersectionController`** owns the four lights of a crossing and runs the cycle on its own thread.

**`TrafficControlSystem`** starts and stops all the controllers.

**`TrafficObserver`** and **`CentralMonitor`** receive every colour change.

### Two levels of state
The design uses the **State pattern** twice, at different levels.

**For one light** there are `GreenState`, `YellowState` and `RedState`. Each sets the colour and says what comes next. Yellow always leads to red.

**For the whole crossing** there are `NorthSouthGreenState` and `EastWestGreenState`. Each runs one half of the cycle and then hands over to the other.

Separating the two keeps each simple. A light knows the order of colours; the crossing knows who goes when.

### One half of the cycle
1. North and south turn green; east and west are set to red.
2. Wait for the green duration.
3. North and south turn yellow.
4. Wait for the yellow duration.
5. North and south turn red.
6. Switch the crossing to the east-west state.

By default green lasts 5 seconds and yellow 2.

### Building a crossing
Crossings differ in their timings and listeners, so a **Builder** creates them:

```java
IntersectionController c = new IntersectionController.Builder(1)
        .withDurations(6000, 2000)
        .addObserver(new CentralMonitor())
        .build();
```

Anything you leave out keeps its default.

### Things this code does not handle
- There is no **all red** pause between the two directions. Real junctions use one so that late vehicles can clear.
- There is no emergency override.
- `stop()` sets a flag that is checked between half cycles, so stopping is not immediate.
- There is no safe mode, such as flashing yellow, if the controller fails.

### Common mistakes
- One independent timer per light.
- Jumping from green to red.
- Hard-coding durations inside the states.
- Mixing display or logging code into the light.

### Extending it
**Emergency priority.** Add a crossing state that moves the other road safely to red, gives the ambulance green, then resumes.

**Traffic-aware timing.** Ask a timing strategy for the duration, using sensor counts, within a minimum and maximum.

**Pedestrians.** Add a walk phase while all vehicle lights are red.

### Interview questions
**How do you guarantee safety?** A single thread controls all lights of a crossing and turns one pair red before the other turns green.

**Why observers?** The monitor can be added or removed without touching the light.

**How would you test it without waiting?** Pass in very short durations, or replace `Thread.sleep` with a clock you control.
