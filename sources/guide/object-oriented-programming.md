# Object Oriented Programming

**OOPS (Object Oriented Programming)** is a way of organizing programs around objects. An object holds data and the actions that work on that data. The four main concepts are [Encapsulation](#3-encapsulation), [Inheritance](#4-inheritance), [Polymorphism](#5-polymorphism) and [Abstraction](#6-abstraction).

A reading order:

```text
Class → Object → Constructor → Encapsulation → Inheritance
      → Polymorphism → Abstraction → Interface
```

<div style="break-inside: avoid">

## 1. Class and object

A **class** is a blueprint, which means it describes what data something has and what it can do. An **object** is an actual thing that is created from that blueprint.

For example, we have many cars, and each car has a brand and a speed. We describe a car once in a `Car` class, and then we create one object for each real car.

**Why we need it.** A program works with many things of the same kind.

```java
class Car {
    String brand;
    int speed;

    void drive() {
        System.out.println(brand + " is driving");
    }
}

public class Main {
    public static void main(String[] args) {
        Car car1 = new Car();
        car1.brand = "Toyota";
        car1.speed = 100;

        car1.drive();
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Toyota is driving
```

</div>

**`Car` is the class, and `car1` is an object of `Car`.** The variables `brand` and `speed` are called fields, and they hold the data of the object. The function `drive()` is called a method, and it is an action of the object. The line `new Car()` creates the object.

<div style="break-inside: avoid">

We can think of it as:

```text
Class  = blueprint of a house
Object = the actual house
```

</div>

**We can create many objects from one class.** Each object keeps its own copy of the fields, so changing the brand of one car does not change the brand of another car.

<div style="break-inside: avoid">

## 2. Constructor

A **constructor** is a special block of code that initializes an object when we create it. It has the same name as the class, and it has no return type. A return type is the type of value that a method gives back.

For example, with a constructor, we pass `"Toyota"` while we create the car, and the object is ready to use immediately.

**Why we need it.** In the first example, we created a car and then set its brand on a separate line, so it was easy to forget.

```java
class Car {
    String brand;

    Car(String brand) {
        this.brand = brand;
    }
}

public class Main {
    public static void main(String[] args) {
        Car car1 = new Car("Toyota");
        Car car2 = new Car("BMW");

        System.out.println(car1.brand);
        System.out.println(car2.brand);
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Toyota
BMW
```

</div>

**`this.brand` means the field of the current object.** A field is also called an instance variable, because each instance, or object, has its own. The plain `brand` on the right side is the parameter, which is the value that we pass to the constructor.

**Java gives us a default constructor only when we write none.** The default constructor takes no arguments. However, as soon as we write our own constructor, the default one is no longer created. So `new Car()` does not compile for the `Car` class in this example.

<div style="break-inside: avoid">

## 3. Encapsulation

**Encapsulation** means hiding the internal data of an object and controlling how that data is accessed. We make the variables private, and we provide methods that give controlled access to them.

For example, the balance of a bank account must not be set to a negative number from outside, so we make `balance` private and allow changes only through `deposit`.

**Why we need it.** If any code can write to a field, any code can put a wrong value in it.

```java
class BankAccount {
    private double balance;

    public void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    public double getBalance() {
        return balance;
    }
}
```

</div>

<div style="break-inside: avoid">

Writing to the field from outside the class is not allowed:

```java
account.balance = -5000;   // Error: balance is private
```

We use the method instead:

```java
account.deposit(1000);
```

</div>

**The check inside `deposit` cannot be skipped.** Every deposit goes through this method, and the method ignores an amount that is zero or negative. So the balance cannot be set to a wrong value from outside the class. The method `getBalance()` lets other code read the balance without changing it.

<div style="break-inside: avoid">

In short:

```text
Encapsulation = data hiding + controlled access
```

</div>

<div style="break-inside: avoid">

## 4. Inheritance

**Inheritance** allows one class to reuse and extend another class. The class that gives its code is called the parent class or superclass, and the class that receives it is called the child class or subclass.

For example, every animal can eat, but only a dog barks. So we write `eat()` once in `Animal`, and `Dog` gets it by using the word `extends`.

**Why we need it.** Without inheritance, we would copy the same code into several classes.

```java
class Animal {
    void eat() {
        System.out.println("Eating...");
    }
}

class Dog extends Animal {
    void bark() {
        System.out.println("Barking...");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog();

        dog.eat();    // inherited from Animal
        dog.bark();   // its own
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Eating...
Barking...
```

</div>

<div style="break-inside: avoid">

The relationship is:

```text
    Animal
      ↑
     Dog
```

</div>

**Inheritance is called an IS-A relationship.** A `Dog` is an `Animal`, so a dog can do everything that an animal can do, and it can also do more. We use inheritance only when this sentence is true for the two classes.

**A class can extend only one class.** However, a class can implement many [interfaces](#7-interface). An interface is a list of methods that a class promises to provide.

<div style="break-inside: avoid">

## 5. Polymorphism

**Polymorphism** means that one method name can behave differently depending on the object that is involved. The most important case is method overriding, where a child class writes its own version of a method from the parent class.

For example, we ask a dog and a cat to make a sound with the same call, `sound()`, and each one answers in its own way.

**Why we need it.** We often want to treat different objects in the same way.

```java
class Animal {
    void sound() {
        System.out.println("Animal sound");
    }
}

class Dog extends Animal {
    @Override
    void sound() {
        System.out.println("Woof!");
    }
}

class Cat extends Animal {
    @Override
    void sound() {
        System.out.println("Meow!");
    }
}

public class Main {
    public static void main(String[] args) {
        Animal a1 = new Dog();
        Animal a2 = new Cat();

        a1.sound();
        a2.sound();
    }
}
```

</div>

<div style="break-inside: avoid">

Output:

```text
Woof!
Meow!
```

</div>

**Java calls the method of the actual object, not of the variable type.** Both variables have the type `Animal`, but one holds a `Dog` and the other holds a `Cat`. Java decides which `sound()` to run while the program is running, so this is called runtime polymorphism.

<div style="break-inside: avoid">

**Java also supports method overloading.** Overloading means that we use the same method name with different parameters. The parameters can differ in their number or in their types.

```java
void add(int a, int b) { }

void add(int a, int b, int c) { }

void add(double a, double b) { }
```

</div>

**The compiler chooses the overloaded method.** It looks at the arguments that we pass, and it decides which method to call before the program runs. So overloading is called compile-time polymorphism.

<div style="break-inside: avoid">

A useful distinction:

```text
Overloading → compile-time polymorphism
Overriding  → runtime polymorphism
```

</div>

<div style="break-inside: avoid">

## 6. Abstraction

**Abstraction** means showing what something does while hiding the implementation details. The implementation is the code that does the work.

For example, we drive a car with the steering wheel and the pedals, and we do not need to know how the engine works. In code, we call `start()` without knowing how a car starts.

**Why we need it.** We want to use a thing without knowing everything inside it.

Java supports abstraction with [abstract classes](#abstract-class-in-depth) and [interfaces](#interface-in-depth).

```java
abstract class Vehicle {
    abstract void start();

    void stop() {
        System.out.println("Vehicle stopped");
    }
}

class Car extends Vehicle {
    @Override
    void start() {
        System.out.println("Car started");
    }
}
```

</div>

<div style="break-inside: avoid">

We cannot create an object directly from an abstract class:

```java
Vehicle v = new Vehicle();   // Error
```

However, a variable of the abstract type can hold an object of a child class:

```java
Vehicle v = new Car();
v.start();
```

Output:

```text
Car started
```

</div>

**The caller sees only what a `Vehicle` can do.** An abstract method, such as `start()`, has no body, so each concrete child class must write it. A normal method, such as `stop()`, already has a body, so every child class can use it as it is.

<div style="break-inside: avoid">

## 7. Interface

An **interface** defines a contract that implementing classes agree to follow. A contract means a list of methods that a class promises to provide.

For example, we can pay by credit card or by PayPal, so we define one `Payment` interface, and each payment type writes its own `pay` method.

**Why we need it.** An application often needs several ways to do the same job.

```java
interface Payment {
    void pay(double amount);
}

class CreditCardPayment implements Payment {
    @Override
    public void pay(double amount) {
        System.out.println("Paid " + amount + " by card");
    }
}
```

</div>

<div style="break-inside: avoid">

Using it:

```java
Payment payment = new CreditCardPayment();
payment.pay(500);
```

Output:

```text
Paid 500.0 by card
```

</div>

<div style="break-inside: avoid">

This becomes useful in larger applications, because we can create several implementations:

```text
          Payment
         /       \
        /         \
  CreditCard     PayPal
```

</div>

**The application works with `Payment`, not with one payment type.** The calling code does not depend on which implementation it receives. So when we add a third payment type, we add a new class, and the code that calls `pay` stays the same.

<div style="break-inside: avoid">

## The four pillars together

| Concept | Simple meaning | Java feature |
| --- | --- | --- |
| Encapsulation | Protect data | `private`, getters and methods |
| Inheritance | Reuse and extend behavior | `extends` |
| Polymorphism | Same name, different behavior | overriding, overloading |
| Abstraction | Hide implementation details | `abstract`, `interface` |

</div>

For example, in a food delivery application, `Restaurant`, `Customer`, `Order` and `DeliveryPartner` are classes, and each individual customer is an object. The customer details are protected through encapsulation.

Different payment methods use polymorphism. A `Payment` interface provides abstraction, and specialized classes use inheritance.

As practice, we can build a small Java program that uses all four concepts.

<div style="break-inside: avoid">

## Abstract class in depth

An **abstract class** is a class that is declared with the `abstract` keyword. We cannot create an object from it directly. It can hold both abstract methods, which have no body, and concrete methods, which have a body.

For example, every animal eats in the same way, but each animal makes a different sound. So `Animal` writes `eat()` and only declares `makeSound()`.

**Why we need it.** Some classes share a part of their behavior but differ in the rest.

```java
abstract class Animal {
    abstract void makeSound();   // no implementation

    void eat() {                 // has implementation
        System.out.println("Eating...");
    }
}
```

</div>

<div style="break-inside: avoid">

This line declares an abstract method:

```java
abstract void makeSound();
```

</div>

**Every concrete subclass of `Animal` must provide its own `makeSound()`.** A concrete class is a class that we can create objects from. If such a subclass does not write the method, the code does not compile.

<div style="break-inside: avoid">

```java
class Dog extends Animal {
    @Override
    void makeSound() {
        System.out.println("Woof!");
    }
}

class Cat extends Animal {
    @Override
    void makeSound() {
        System.out.println("Meow!");
    }
}
```

</div>

<div style="break-inside: avoid">

Using them:

```java
Dog dog = new Dog();
dog.makeSound();
dog.eat();

Cat cat = new Cat();
cat.makeSound();
cat.eat();
```

Output:

```text
Woof!
Eating...
Meow!
Eating...
```

</div>

**The common behavior goes in the abstract class.** Both `Dog` and `Cat` use the same `eat()` method, so it is written only once. The behavior that differs, `makeSound()`, is required from each subclass.

<div style="break-inside: avoid">

```text
Animal
 ├── common behavior   → eat()
 │
 └── required behavior → makeSound()
                             ↓
                          Dog → Woof
                          Cat → Meow
```

</div>

<div style="break-inside: avoid">

## Interface in depth

An **interface** is a contract that tells a class what it must do, but usually not how to do it.

For example, a shop accepts credit cards and UPI (Unified Payments Interface), which is a payment system in India. The two work in different ways inside, but the shop only needs to ask each one to pay an amount. So the interface declares only that.

**Why we need it.** Different classes can do the same job in different ways inside.

```java
interface Payment {
    void pay(double amount);
}
```

</div>

**Any class that implements `Payment` must provide a `pay()` method.** The word `implements` says that a class accepts the contract of the interface. The method must be `public` in the class, because the methods of an interface are public.

<div style="break-inside: avoid">

```java
class CreditCardPayment implements Payment {
    @Override
    public void pay(double amount) {
        System.out.println("Paid using credit card");
    }
}

class UpiPayment implements Payment {
    @Override
    public void pay(double amount) {
        System.out.println("Paid using UPI");
    }
}
```

</div>

<div style="break-inside: avoid">

Using them:

```java
Payment payment1 = new CreditCardPayment();
Payment payment2 = new UpiPayment();

payment1.pay(1000);
payment2.pay(1000);
```

Output:

```text
Paid using credit card
Paid using UPI
```

</div>

**The application only needs to know about `Payment`.** It does not need to know whether the real implementation is `CreditCardPayment`, `UpiPayment`, `PayPalPayment` or a class that we add later.

**An interface can also contain code.** Since Java 8, a `default` method in an interface has a body, and the implementing classes get that method without writing it.

<div style="break-inside: avoid">

## Abstract class vs interface

Both of them let us describe methods that other classes must write, so we often have to choose between them.

| Abstract class | Interface |
| --- | --- |
| Represents a common base or type | Represents a contract or capability |
| Declared with `abstract class` | Declared with `interface` |
| A class uses `extends` | A class uses `implements` |
| Can have instance variables | Fields are implicitly `public static final` |
| Can have constructors | Cannot have constructors |
| Can have abstract methods | Can have abstract methods |
| Can have concrete methods | Can have `default` and `static` methods with bodies |
| A class can extend only one | A class can implement many |

</div>

**Interface fields are constants.** The words `public static final` mean that the field is visible everywhere, belongs to the interface itself and cannot change. Java adds these words even when we do not write them.

<div style="break-inside: avoid">

For example, a class extends an abstract class:

```java
abstract class Animal {
    abstract void makeSound();

    void eat() {
        System.out.println("Eating");
    }
}

class Dog extends Animal {
    @Override
    void makeSound() {
        System.out.println("Woof");
    }
}
```

</div>

<div style="break-inside: avoid">

On the other hand, a class implements an interface:

```java
interface Flyable {
    void fly();
}

class Bird implements Flyable {
    @Override
    public void fly() {
        System.out.println("Flying");
    }
}
```

</div>

<div style="break-inside: avoid">

The key difference in the idea:

```text
Abstract class → what is it?
Interface      → what can it do?
```

</div>

For example, a `Bird` is an `Animal`, and it can fly. So `Animal` is an abstract class that says what the bird is, and `Flyable` is an interface that says what the bird can do. This question is usually enough to decide which one a new type needs.
