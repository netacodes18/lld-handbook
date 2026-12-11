A vending machine is the classic example of an object whose behaviour depends on **what has happened so far**. The same action, such as asking it to dispense, should work at one moment and be refused at another. Handling that cleanly is the whole point of the exercise.

### What are we building?
A machine that stocks items with prices. A customer selects an item, inserts coins until the price is covered, and receives the item and any change. They can also cancel and get their money back.

Think of the snack machine at a station: it will not give you anything until you have chosen and paid, and it ignores buttons that make no sense yet.

### Questions to ask first
- Which comes first, choosing or paying? In this solution you **choose first**.
- Which coins and notes are accepted?
- What if the item is sold out, or there is no change?
- Is there a way to restock?

### Finding the classes
**`VendingMachine`** holds the balance, the selected item and the current state.

**`Inventory`** keeps two maps: item code to item, and item code to quantity left.

**`Item`** has a code, a name and a price. **`Coin`** is an enum of accepted values, so an invalid coin cannot exist.

### The idea: one class for each stage
You could write every method with checks such as `if (status == IDLE) ... else if (status == PAID) ...`. With four actions and four stages that is sixteen cases spread through one class, and adding a stage means editing all of them.

The **State pattern** turns it around. Each stage is a class that answers all four actions (`insertCoin`, `selectItem`, `dispense`, `refund`) in its own way. The machine just passes each action to whichever state it is in:

```java
public void insertCoin(Coin coin) {
    currentVendingMachineState.insertCoin(coin);
}
```

| State | What it allows | Moves to |
|---|---|---|
| Idle | choose an item | Item selected |
| Item selected | insert coins, cancel | Has money, once enough is paid |
| Has money | dispense, refund | Dispensing |
| Dispensing | nothing from the user | Idle |

Reading one class tells you everything the machine does at that stage.

### Following one purchase
1. The machine is idle. You choose a drink priced 30.
2. It moves to "item selected". You insert 10, then 25.
3. The balance is now 35, enough, so it moves to "has money".
4. You press dispense. Stock goes down by one and the price is subtracted.
5. The remaining 5 is returned as change, and the machine resets to idle.

Note that money is held as whole numbers (`int`). Never use floating point for money, because values such as 0.1 cannot be stored exactly.

### Things to consider
- The change is a number, not actual coins. A real machine can only give coins it holds, and may have to refuse a sale.
- The methods are not synchronised. One physical machine serves one person, but if several screens or payment callbacks shared this object you would need protection.
- It is a Singleton, yet the constructor is `public`, so another instance can still be created.

### Common mistakes
- Reducing stock before checking the money.
- Forgetting the refund path.
- Letting state classes copy the same data. The data stays in the machine; states hold only behaviour.

### Extending it
**Card or UPI payment.** Put payment behind an interface, and let a successful payment move the machine to "has money".

**Out of service.** Add one more state that refuses everything. No other state needs to change.

**Several of one item.** Store a quantity with the selection and check stock against it.

### Interview questions
**State or a simple enum?** With few rules an enum and a `switch` are fine. State classes pay off when each stage behaves quite differently.

**Who decides the next state?** Here the state classes do. That keeps each rule next to its stage, but the full flow is spread out, so a diagram helps.

**How is State different from Strategy?** You choose a strategy from outside. A state replaces itself as events happen.
