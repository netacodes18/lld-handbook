A coffee machine looks like a vending machine with one important difference: it does not hand out finished items. It **makes** each drink from shared ingredients, and customers can customise it. That brings in several patterns, each solving a clear problem.

### What are we building?
A customer picks a coffee (espresso, latte or cappuccino), optionally adds toppings (extra sugar, caramel syrup), pays, and receives the drink. The machine tracks beans, milk, sugar, water and syrup, and refuses drinks it cannot make.

### Questions to ask first
- Can toppings be combined, or repeated?
- What happens when an ingredient runs out?
- Is payment before or after selection?
- Can the customer cancel?

### Finding the classes
**`CoffeeVendingMachine`** holds the current state, the chosen drink and the money inserted.

**`Coffee`** knows its price, its recipe (how much of each ingredient) and how it is prepared.

**`CoffeeFactory`** turns a `CoffeeType` into the right object, so no other class needs to know the concrete classes.

**`Inventory`** holds the stock of every ingredient.

### Problem 1: toppings multiply
With three coffees and two toppings you could write `LatteWithSugar`, `LatteWithCaramel`, `LatteWithSugarAndCaramel` and so on. Every new topping roughly doubles the list.

A **Decorator** is a wrapper that is itself a coffee. It holds another coffee, adds its own price and ingredients, and passes everything else through.

```java
Coffee coffee = CoffeeFactory.createCoffee(CoffeeType.LATTE);
coffee = new ExtraSugarDecorator(coffee);
coffee = new CaramelSyrupDecorator(coffee);
```

Ask the outer object for its price and it asks the one inside, all the way down to the latte, adding on the way back. A new topping is one new class.

### Problem 2: every coffee is prepared almost the same way
Grind, brew, add extras, pour. `Coffee.prepare()` fixes that order, and each drink fills in only the extras step. This is the **Template Method pattern**: the parent owns the steps, children fill the gaps.

### Problem 3: actions depend on the stage
You cannot dispense before paying. **State** classes handle this: ready, selecting, paid and out of ingredients. Each decides what `selectCoffee`, `insertMoney`, `dispenseCoffee` and `cancel` mean at that point.

### Following one order
1. In the ready state, you choose a latte with caramel.
2. The machine builds it with the factory and wraps it.
3. You insert money until the price is covered, and the state becomes paid.
4. On dispense, the machine checks the full recipe against stock.
5. If anything is short, it cancels and refunds. Otherwise it deducts the ingredients, prepares the drink and gives change.

Because the recipe comes from the wrapped object, topping ingredients are checked too.

### Things to consider
Stock is checked **after** payment. Checking at selection time as well would be kinder, since a customer would not pay for something unavailable. The inventory's `deductIngredients` is `synchronized` and re-checks stock inside, which protects against going negative, but it returns nothing, so the caller cannot tell if it failed.

### Common mistakes
- A subclass for every combination.
- Deducting milk, then discovering there are no beans.
- Letting each drink class manage stock.

### Extending it
**A new drink.** One class and one line in the factory.

**Low stock alerts.** Have the inventory notify an observer below a threshold.

**Sizes.** Treat size as a field that scales the recipe, not as a new class per size.

### Interview questions
**Decorator or a list of toppings?** A list is simpler if toppings only add a price and ingredients. Decorator earns its place when a topping also changes behaviour.

**Why a factory?** Selection arrives as a value such as `LATTE`; the factory is the one place that maps it to a class.

**Why is `Inventory` shared?** All drinks draw from the same physical containers.
