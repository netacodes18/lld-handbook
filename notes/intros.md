## problems
### What is a design problem?
A design problem asks you to plan the classes behind a familiar system, such as a parking lot or a vending machine. You are not asked to build the whole product. There are no screens or databases to worry about. The task is to decide which objects exist, what each one knows, what each one does, and how they work together.

Interviewers like these problems because they show how you think. Two people can write code that works and yet produce very different designs: one where a new feature slots in neatly, and one where it means rewriting half the program.

### How to practise
Pick a problem and **try it yourself first**, even badly. Spend twenty minutes writing down requirements and drawing classes before you read anything. Then compare. The differences are where you learn.

Start with the easy group, which teaches the basic moves: states, strategies and observers. The medium group adds booking, money and many users acting at once. The hard group combines these across larger systems. Mark a problem as done only when you could explain it to a friend without looking.

## patterns
### What is a design pattern?
A design pattern is a tried and tested way of arranging classes to solve a problem that keeps appearing. It is not a piece of code you copy. It is an idea you adapt, with a name that lets you say a lot in one word. "Let's use an observer here" tells a teammate the whole shape of what you plan.

### The three families
**Creational** patterns deal with making objects. They help when the code should not care exactly which class it is creating, or when creating something is complicated.

**Structural** patterns deal with putting objects together. They help you fit mismatched pieces, add features without editing classes, or hide a tangle behind something simple.

**Behavioral** patterns deal with how objects share work and talk. They help when behaviour must change, or when one event should trigger several reactions.

### How to learn them
Do not memorise all of them at once. For each, learn the **problem** first; the solution is easy to rebuild once the problem is clear. Strategy, Observer, State, Factory Method, Builder, Decorator and Singleton come up most often in design problems, so begin there.

## oop
### What is object-oriented programming?
Object-oriented programming is a way of organising code around **things** rather than around a long list of steps. A banking program has accounts, customers and transactions. Each is an object that holds its own data and the actions that belong to that data.

The benefit shows as programs grow. When rules about withdrawing money live inside the account, there is one place to read, test and fix them.

### The ideas in this section
**Classes and objects** are the starting point. **Encapsulation**, **abstraction**, **inheritance** and **polymorphism** are the four ideas usually called the pillars of OOP, and **interfaces** support several of them. The last group looks at **relationships**: how one object uses, holds or owns another.

Read them in order. Each builds on the ones before, and together they are the vocabulary used by every pattern and design problem on this site.

## resources
Reading explanations only gets you part of the way. Design is a skill, and it improves by doing: sketching a system, writing the core classes, and then changing a requirement to see what breaks.

The links below point to books, courses, articles and videos made by other people. You do not need all of them. Choose one that matches how you like to learn and finish it before collecting more.
