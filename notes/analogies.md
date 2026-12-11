## singleton
> **💡 Picture it like this**
>
> Think of a **country's president**. Everyone who says "the president" means the same person, and nobody can simply create a second one.
>
> Anyone asking for the object gets the one that already exists.
>
> **Remember:** one instance, one way to reach it.

## factory-method
> **💡 Picture it like this**
>
> Think of ordering **"a ride"** in an app. You say where you want to go. Whether a bike, an auto or a car turns up depends on what is nearby.
>
> You ask for the result and let a method decide which class to create.
>
> **Remember:** ask for the thing, not for a specific class.

## abstract-factory
> **💡 Picture it like this**
>
> Think of an **interior designer's collection**. Choose "Scandinavian" and the sofa, table and lamp all arrive in matching style. You can never end up with a baroque lamp beside a minimalist sofa.
>
> One factory produces a whole matching family.
>
> **Remember:** pick the family once and everything matches.

## builder
> **💡 Picture it like this**
>
> Think of ordering a **custom burger**. You say bun, patty, cheese, no onions, extra sauce. The kitchen assembles it and hands over one finished burger.
>
> Each call sets one option, and `build()` produces the final object.
>
> **Remember:** assemble step by step, then finish.

## prototype
> **💡 Picture it like this**
>
> Think of a **photocopier**. Writing out a form by hand every time is slow. You fill one in, copy it and change two lines.
>
> New objects start as copies of an existing one.
>
> **Remember:** copy something that is already set up.

## adapter
> **💡 Picture it like this**
>
> Think of a **travel plug adapter**. Your charger does not change, and neither does the foreign wall socket. The adapter sits between them.
>
> It translates one interface into the one you expect.
>
> **Remember:** make something fit without changing it.

## bridge
> **💡 Picture it like this**
>
> Think of **remote controls and TVs**. Any remote with the usual buttons can work with any brand of TV, because they agree on a small set of signals.
>
> Two things that vary independently are joined by a thin connection.
>
> **Remember:** keep two growing families apart and link them.

## composite
> **💡 Picture it like this**
>
> Think of **boxes inside boxes**. A shipping box can hold items or smaller boxes. Asking "what is the total weight?" works the same way for a box or an item.
>
> Single things and groups answer the same question.
>
> **Remember:** treat one and many alike.

## decorator
> **💡 Picture it like this**
>
> Think of **adding toppings to a pizza**. It is still a pizza, but each topping adds flavour and cost. You can add them in any combination.
>
> Each wrapper adds something and still looks like the original.
>
> **Remember:** add features by wrapping, not by subclassing.

## facade
> **💡 Picture it like this**
>
> Think of a **hotel concierge**. You say "I need a taxi and a table for two at eight". They deal with the taxi firm and the restaurant for you.
>
> One simple method hides many steps behind it.
>
> **Remember:** one easy front door to a complicated place.

## flyweight
> **💡 Picture it like this**
>
> Think of a **printing press with metal letters**. It has one letter "e" and stamps it thousands of times. Only the position changes each time.
>
> Share the identical parts; keep only the differing details per use.
>
> **Remember:** share what is the same.

## proxy
> **💡 Picture it like this**
>
> Think of a **receptionist guarding a manager**. You talk to the receptionist, who decides whether the manager is free, and passes on your request.
>
> A stand-in with the same interface controls access to the real thing.
>
> **Remember:** a gatekeeper that looks like the real object.

## iterator
> **💡 Picture it like this**
>
> Think of a **bookmark**. It remembers where you are, and you just say "next page" without knowing how the book is bound.
>
> A small object remembers a position and moves along.
>
> **Remember:** walk through something without knowing how it is stored.

## observer
> **💡 Picture it like this**
>
> Think of **subscribing to a YouTube channel**. The creator uploads once and everyone who subscribed is notified. You can unsubscribe whenever you like.
>
> The subject keeps a list of listeners and tells them all.
>
> **Remember:** one event, many listeners.

## strategy
> **💡 Picture it like this**
>
> Think of **choosing a route in a map app**. Fastest, shortest or avoiding tolls are different ways to reach the same place, and you switch between them with one tap.
>
> Each way of doing the job is its own class, and you plug one in.
>
> **Remember:** swap the method without changing the user.

## command
> **💡 Picture it like this**
>
> Think of **ordering food on a slip of paper**. The slip can be queued, passed around, cancelled or kept as a record. The waiter does not need to cook it.
>
> A request becomes an object with an `execute` method.
>
> **Remember:** turn an action into something you can store and undo.

## state
> **💡 Picture it like this**
>
> Think of a **traffic light**. The same clock tick means "go to yellow" when it is green, and "go to green" when it is red. The light behaves according to its current colour.
>
> Each stage is a class that decides what happens next.
>
> **Remember:** behaviour changes with the stage.

## template-method
> **💡 Picture it like this**
>
> Think of a **recipe card for making a sandwich**. The steps are fixed: bread, spread, filling, close. You decide only what the filling is.
>
> The parent fixes the order, and children fill in the gaps.
>
> **Remember:** a fixed routine with replaceable steps.

## visitor
> **💡 Picture it like this**
>
> Think of a **tax inspector, a fire inspector and a health inspector** visiting the same restaurant. The restaurant does not change, but each visitor does a different job there.
>
> New operations arrive without editing the classes they work on.
>
> **Remember:** add new jobs without rebuilding the building.

## mediator
> **💡 Picture it like this**
>
> Think of an **air traffic controller**. Pilots do not negotiate with each other. Everyone talks to the tower, and the tower decides who lands first.
>
> Objects talk to one coordinator instead of to each other.
>
> **Remember:** one hub instead of many cross-connections.

## memento
> **💡 Picture it like this**
>
> Think of **saving a video game**. You save before the boss fight, and if you lose you load. You never need to know how the save file is arranged.
>
> A snapshot is stored and later used to restore the object.
>
> **Remember:** save now, return later.

## chain-of-responsibility
> **💡 Picture it like this**
>
> Think of **customer support levels**. The first agent tries, then a specialist, then a manager. You only talk to the first, and each passes you on if they cannot help.
>
> A request passes along a line of handlers until one deals with it.
>
> **Remember:** pass it along until someone can handle it.

