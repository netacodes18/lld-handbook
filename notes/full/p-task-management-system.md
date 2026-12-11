A task manager is the to-do board many teams use every day. It is a good design exercise because a task collects a lot of information, moves through stages, and other parts of the system want to know when it changes.

### What are we building?
Users create tasks with a title, description, due date and priority. Tasks can be assigned, tagged, commented on and split into subtasks. They move between to do, in progress and done. Users can search and sort, and every change is logged.

Think of sticky notes on a wall, where each note remembers its own history.

### Questions to ask first
- Which status changes are allowed?
- Can a task have more than one assignee?
- Can subtasks have subtasks?
- What should deleting a task do to its subtasks?

### Finding the classes
**`Task`** is the centre. **`TaskList`** groups tasks. **`User`**, **`Comment`**, **`Tag`** and **`ActivityLog`** hold related information. **`TaskManagementSystem`** is the entry point.

### Problem 1: too many fields to pass in
A task has many values and most are optional. A constructor call like `new Task("Fix bug", "", null, HIGH, asha, null, null)` is unreadable, and swapping two arguments is an easy mistake.

A **Builder** names each value:

```java
Task task = new Task.TaskBuilder("Fix login bug")
        .priority(TaskPriority.HIGH)
        .createdBy(user)
        .build();
```

Only the title is required; the rest have defaults or stay empty.

### Problem 2: not every status change makes sense
Instead of letting anyone set the status, the task has actions: `startProgress`, `completeTask` and `reopenTask`. The current **State** object decides what each does.

| Current | Start | Complete | Reopen |
|---|---|---|---|
| To do | goes to in progress | ignored | ignored |
| In progress | ignored | goes to done | goes back to to do |

So a task cannot jump from "to do" straight to "done". The rule lives in the states, not in every screen that has a button.

### Problem 3: others want to hear about changes
When the assignee, priority, status or comments change, the task notifies its **observers**. `ActivityLogger` records the change. Email alerts would be one more observer.

### Subtasks
A task holds a list of tasks. Showing a task shows its children, and their children, using the same method each time. This is the **Composite pattern**: one item and a group are handled alike.

### Sorting and searching
`searchTasks` finds tasks whose title or description contains the keyword, then sorts using a `TaskSortStrategy`: by due date or by priority. A new order is a new strategy.

### Things this code does not handle
- Deleting a task removes it from the main map, but not from any task list that holds it.
- Nothing stops a task being added as its own subtask, which would loop forever when displayed.
- A parent can be completed while subtasks are unfinished.
- Tags are empty (`null`) unless provided, so code using them must be careful. Starting with an empty set is safer.

These are realistic things to point out and fix.

### Common mistakes
- A public status setter that skips the rules.
- Putting logging calls in every caller instead of one observer.
- A `Subtask` class separate from `Task`, which then needs all the same features.

### Extending it
**Dependencies.** Let a task wait for others, and reject links that create a cycle.

**Recurring tasks.** Create the next copy when one is completed.

**Permissions.** Check who is performing an action before the state handles it.

### Interview questions
**Why is `getInstance` synchronized?** It creates the object on first use, and two threads must not create two.

**Is State too much for three statuses?** Possibly. An enum with a table of allowed moves would also work. State helps once each status has its own behaviour.

**How would search scale?** Keep indexes by assignee and status, and use a search engine for text.
