# Object Oriented in Typescript

Best practices in object-oriented programming (OOP) are crucial for writing clean, maintainable, and efficient code. Here are some key best practices to follow:

## 1. Encapsulation

Definition: Encapsulation is the practice of keeping the internal state and behavior of an object hidden from the outside world and only exposing a public interface.

Implementation: Use `#` private members and `protected` members to restrict access to internal state. Provide public getter and setter methods if necessary.

### Implementation restrictions

- Private properties **and methods** are declared by preceding the name with `#` (ECMAScript private members). The TypeScript `private` keyword is not used.
- Use `protected` for members that subclasses must reach. Base classes often expose `protected` template methods that subclasses implement — for example, `AbstractBaseGVLayer` declares `protected abstract onRefresh(...)` and `onWaitForLoadedOnce()`, which its public `refresh()` and `waitForLoadedOnce()` methods call.
- Getters and setters are declared using functions (`getX()` / `setX()`). Prefer this over the JavaScript `get` / `set` accessor syntax, because it makes it easier to differentiate between public properties and computed or private values. Existing exceptions are read-only `get` accessors for simple identifiers and state flags: `ConfigBaseClass.layerPath` / `layerStatus` and `MapViewer.mapInit` / `mapReady` / `mapLayersProcessed` / `mapLayersLoaded`.

  **Example of a getter implemented using a function to get the value of a private variable** (from `AbstractGeoViewLayer`; subclasses such as `EsriDynamic` override it with a more precise return type)

  ```typescript
  /**
   * Overridable method to get the metadata.
   *
   * Override this function to return the more precise type (covariant return).
   *
   * @returns The metadata, if it exists, or undefined if it does not exist
   */
  getMetadata(): unknown | undefined {
    return this.#metadata;
  }
  ```

- Avoid class variables of type Promise. It's preferable to have a method that returns a Promise and centralizes the management of resolution and rejection (see [`waitFor*` methods](development/conventions/best-practices.md#_15-prefer-waitfor-methods-for-awaiting-async-conditions)). Existing exceptions are private coordination fields exposed through methods: `AsyncSemaphore.#completePr` (returned by `awaitTerminate()`) and `Projection.#pendingAdditions` (in-flight projection additions that prevent duplicate fetches).
- When you use the _definite assignment assertion_ (! after a property declaration), include comments explaining why and indicating which code sections will affect the property.

  **Examples of a _definite assignment assertion_**

  ```typescript
  // In MapViewer
  /** The OpenLayers map instance */
  // Note: The '!' is used here, because it's being created just a bit late, but not late enough that we want to keep checking for undefined throughout the code base
  map!: OLMap;

  // In AbstractBaseGVLayer
  /** The OpenLayer layer // '!' is used here, because the children constructors are supposed to create the olLayer. */
  #olLayer!: BaseLayer;
  ```

  When several attributes share the same explanation, group them under one comment block:

  ```typescript
  // GV NOTE START ****************************************************************************************************
  // The following attributes use the 'definite assignment assertion' (! after the property name) to indicate that
  // they will not be null or undefined when used. They are not assigned directly by the constructor: the constructor
  // and #release() call #refreshComplete(), which assigns both. (Pattern shown with the AsyncSemaphore attributes.)

  /** Completion callback function. */
  #completeFn!: () => void;

  /** Promise to await for termination. */
  #completePr!: Promise<void>;

  // GV NOTE END *****************************************************************************************************
  ```

## 2. Abstraction

Definition: Abstraction involves creating simple interfaces for complex systems. It allows you to hide the implementation details and show only the necessary features of an object.

Implementation: Use abstract classes and interfaces to define common methods and properties. Implement these interfaces in concrete classes.

## 3. Inheritance

Definition: Inheritance is a mechanism for creating a new class from an existing class. The new class inherits the properties and methods of the existing class.

Implementation: Use inheritance to promote code reuse. Ensure that the inheritance hierarchy is logical and represents an "is-a" relationship.

GeoView's main hierarchies include `AbstractGeoViewLayer` → `AbstractGeoViewRaster` / `AbstractGeoViewVector` (GeoView layers), `AbstractBaseGVLayer` → `AbstractGVLayer` / `GVGroupLayer` (GV layers), `ConfigBaseClass` → `AbstractBaseLayerEntryConfig` (layer entry configs), `AbstractController` → `AbstractMapViewerController` (controllers), and `AbstractPlugin` → `AppBarPlugin` / `FooterPlugin` / `MapPlugin` / `NavBarPlugin` (plugins). See [Use inheritance whenever possible](development/conventions/best-practices.md#_4-use-inheritance-whenever-possible) for narrowing derived types.

## 4. Polymorphism

Definition: Polymorphism allows objects to be treated as instances of their parent class rather than their actual class. It enables one interface to be used for a general class of actions.

Implementation: Use method overriding and interface implementation to achieve polymorphism. This allows for dynamic method binding and reduces coupling.

## 5. Composition over Inheritance

Definition: Favor composition over inheritance to achieve greater flexibility. Composition involves building complex objects from simpler ones by combining them.

Implementation: Use member variables to hold references to other objects. This allows you to reuse functionality without creating a rigid class hierarchy.

In GeoView, inheritance and composition are complementary: use inheritance for true specializations (the hierarchies listed in [Inheritance](#_3-inheritance)), and composition for collaborators. For example, controllers receive the `MapViewer`, the `ControllerRegistry`, and their domains through their constructors instead of inheriting from them.

## 6. Single Responsibility Principle (SRP)

Definition: A class should have only one reason to change, meaning it should have only one job or responsibility.

Implementation: Ensure that each class is focused on a single task or responsibility. Split large classes into smaller, more focused ones if necessary.

## 7. Open/Closed Principle (OCP)

Definition: Software entities should be open for extension but closed for modification.

Implementation: Use abstract classes and interfaces to allow new functionality to be added without modifying existing code. Rely on polymorphism to extend behaviors.

## 8. Liskov Substitution Principle (LSP)

Definition: Subtypes must be substitutable for their base types without affecting the correctness of the program.

Implementation: Ensure that subclasses override methods in a way that does not break the expected behavior of the base class. Avoid violating the expected behavior of methods.

## 9. Interface Segregation Principle (ISP)

Definition: No client should be forced to depend on methods it does not use. Interface should be small and specific rather than large and general.

Implementation: Split large interfaces into smaller, more specific ones. This prevents implementing classes from having to provide unnecessary methods.

## 10. Dependency Inversion Principle (DIP)

Definition: High-level modules should not depend on low-level modules. Both should depend on abstractions. Abstractions should not depend on details; details should depend on abstractions.

Implementation: Use dependency injection to provide dependencies to classes. Rely on interfaces and abstract classes to define dependencies.

## 11. DRY (Don't Repeat Yourself)

Definition: Avoid code duplication by abstracting common functionality into methods or classes.

Implementation: Refactor common code into reusable methods or classes. Use inheritance and composition to share functionality.

## 12. KISS (Keep It Simple, Stupid)

Definition: Keep your code simple and avoid unnecessary complexity.

Implementation: Write clear, straightforward code. Avoid over-engineering solutions and focus on simplicity and readability.

## 13. YAGNI (You Aren't Gonna Need It)

Definition: Don't add functionality until it is necessary.

Implementation: Implement features as they are needed rather than anticipating future requirements. This prevents unnecessary complexity.

## 14. Code Reviews and Pair Programming

Definition: Regularly review code with peers to identify issues and improve code quality.

Implementation: Conduct code reviews and engage in pair programming sessions to share knowledge and ensure adherence to best practices.

## 15. Testing

Definition: Write tests to verify that your code works as expected.

Implementation: GeoView does not use a unit-testing framework such as Jest or Vitest. Behavior is verified with the in-browser test suite in `packages/geoview-test-suite`; see [GeoView Test Suite](testing/automated/README.md) for how to add and run tests.

Following these best practices in object-oriented programming will help you write code that is clean, maintainable, and scalable.

## See Also

- **[Best Practices](development/conventions/best-practices.md)** — GeoView coding rules, including class member ordering
- **[Event Helper](development/architecture/event-helper.md)** — Private handler arrays and public `on*` / `off*` / `once*` methods
- **[Controller Architecture](development/architecture/controller-architecture.md)** — Controller base classes and the registry
- **[Terminology](programming/terminology.md)** — Shared GeoView terms
