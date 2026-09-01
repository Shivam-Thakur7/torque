# JavaScript Codebase Writeup: Torque Academy

This document serves as a comprehensive mapping of the JavaScript syllabus topics to their practical implementations within the current codebase (`script.js` and `port-navigator.js`). It includes code examples, potential interview/exam questions, and an analysis of topics that are currently absent from the code.

---

## 1. Introduction to JavaScript & Role in Web Development
**In Code:** JavaScript acts as the interactive "brain" of the Torque Academy interface. It handles user authentication, generates dynamic SVGs for the port navigator, communicates with external weather APIs, and controls cinematic DOM transitions. 

## 2. Variables & Data Types
**In Code:** The codebase strictly adheres to modern ES6 block-scoped variables.
- **`const`**: Used for DOM elements and immutable configurations (`const PORTS = [...]`, `const landingSection = ...`).
- **`let`**: Used for state variables that change over time (`let activePortIndex = 0;`, `let evalTimeLeft = 15;`).
- **Data Types**: Strings (`"Rotterdam"`), Numbers (`15`, `51.92`), Booleans (`true`/`false`), Arrays (`[...]`), Objects (`{...}`), and null (`let animationFrameId = null;`).

**Questions:**
- *What is the difference between `let` and `const`, and why is `var` avoided in this codebase?*
- *How does JavaScript handle dynamic typing when calculating the score percentage (`evalScore / evalQuestions.length`)?*

## 3. Type Conversion, Operators, & Conditional Statements
**In Code:**
- **Type Conversion**: Explicit conversion is used for keyboard handling (`parseInt(e.key)`). Implicit conversion happens when building strings (template literals).
- **Operators**: Arithmetic (`+`, `-`, `/`, `%` for carousel wrapping), Assignment (`+=`, `=`), Comparison (`===`, `!==`, `<`, `>=`), and Logical (`&&`, `||`, `!`).
- **Conditionals**: Heavy use of `if / else`, and the Ternary operator (`? :`) for inline logic:
  ```javascript
  const imgW = isCenter ? 46 : 32;
  ```

**Questions:**
- *Explain the logic behind the carousel index calculation: `(index + MODULES_DATA.length) % MODULES_DATA.length`.*
- *What is the difference between `==` and `===`, and why is `===` strictly used here?*

## 4. Loops
**In Code:** 
- **`for` loop**: Used in `port-navigator.js` to draw the SVG arc (`for (let i = 0; i <= segments; i++)`).
- **Iteration via Methods**: Heavily relies on `forEach` rather than traditional loops to iterate over DOM elements and arrays.

**Questions:**
- *Write a traditional `for` loop that could replace the `.forEach()` used to attach event listeners to `curriculumCards`.*

## 5. Functions (Declarations, Expressions, Params, Args, Return)
**In Code:**
- **Function Declarations**: `function startEvaluation() { ... }`
- **Function Expressions**: `const enterLandingSimulation = () => { ... }`
- **Parameters & Arguments**: `function loadQuestion(index)` takes `index` as a parameter.
- **Return Values**: `function getPortAngle(portIndex, visualIndex)` calculates and `return`s a Number.

**Questions:**
- *What is function hoisting, and how does it affect function declarations vs. expressions?*
- *Identify a function in the code that relies heavily on side-effects (modifying global state) rather than a return value.*

## 6. Arrow Functions, Scope, Arrays
**In Code:**
- **Arrow Functions**: Used almost exclusively for callbacks (`setTimeout(() => { ... })`) to preserve lexical `this` scope and for concise syntax.
- **Arrays**: `evalQuestions` holds a list of objects. `PORTS` holds location data.

**Questions:**
- *How does block scope (`{}`) interact with the variables declared inside the `if (navProfileBtn)` block?*
- *Why are arrow functions preferred over `function() {}` inside `setTimeout` or `setInterval`?*

## 7. Array Methods & Higher Order Functions
**In Code:**
- **`.forEach()`**: Iterates through buttons (`evalOptions.forEach(...)`).
- **`.includes()`**: Checks hazard strings (`port.hazards.includes("Advisory")`).
- **Missing Methods**: Data manipulation methods like `.map()`, `.filter()`, and `.reduce()` are largely unused because the data arrays are static and don't require transformation.

**Questions:**
- *How could you use `.filter()` to return only the ports in `PORTS` that have a "danger" hazard level?*
- *What is a Higher-Order Function, and how does `forEach` qualify as one?*

## 8. Objects, Properties, Methods, JSON
**In Code:**
- **Object Initialization**: 
  ```javascript
  const cadetData = { name, id: generatedId, designation, photoUrl };
  ```
- **JSON**: Crucial for `localStorage` since Web Storage only accepts strings. 
  ```javascript
  localStorage.setItem("activeCadet", JSON.stringify(cadetData));
  const savedCadet = JSON.parse(savedCadetJson);
  ```

**Questions:**
- *Why is a `try...catch` block used around `JSON.parse(savedCadetJson)`?*
- *Explain what `JSON.stringify` does and why it's necessary before saving to `localStorage`.*

## 9. DOM (Intro, Selection, Manipulation, Traversal)
**In Code:**
- **Selection**: `getElementById` (single element), `querySelectorAll` (NodeList), `querySelector` (single element).
- **Manipulation**: Modifying `innerText`, `style.opacity`, `classList.add/remove`, and creating complex elements dynamically (`document.createElementNS` for SVGs).
- **Traversal**: Minimal traversal used, though `btn.querySelector(".opt-text")` traverses downwards from a specific parent node.

**Questions:**
- *What is the difference between an HTMLCollection and a NodeList (returned by `querySelectorAll`)?*
- *Why is `createElementNS` used instead of `createElement` for the `svg`, `path`, and `circle` tags in `port-navigator.js`?*

## 10. Event Handling & Forms
**In Code:**
- **Mouse & Keyboard**: `click`, `dblclick`, `keydown` (`e.key === "Enter"`), and `wheel` (`e.deltaY`).
- **Form Validation**: Captures `.value` of inputs, trims whitespace, and manually validates:
  ```javascript
  if (!name || !designation) { alert("..."); return; }
  ```
- **`preventDefault()`**: Used to stop default anchor tag behavior (`e.preventDefault()`).

**Questions:**
- *Explain the concept of Event Bubbling and Event Delegation. How could delegation be used on the `evalOptionsStack`?*
- *What does `e.preventDefault()` achieve when listening to the `wheel` event in `port-navigator.js`?*

## 11. Local Storage, Session Storage
**In Code:** 
- Uses `localStorage` to persist cadet data across sessions and page reloads. Session Storage is not used.

**Questions:**
- *What is the difference in lifespan and scope between `localStorage` and `sessionStorage`?*

## 12. ES6 Features
**In Code:**
- **Template Literals**: `` `TRQ_ID_${safeName}.png` ``
- **Default Parameters**: `function selectPort(index, isInitial = false)`
- **Shorthand Property Names**: `{ name, designation }` instead of `{ name: name, designation: designation }`.

**Questions:**
- *Convert the string concatenation `"TRQ-" + Math.floor(...)` into a Template Literal.*
- *How could Object Destructuring be applied when pulling data from the `activeCadet` JSON object?*

## 13. Callbacks, Asynchronous JS, Promises, Async/Await
**In Code:**
- **Callbacks**: Used extensively in animations (`setTimeout` callbacks).
- **Promises (.then)**: Used when generating the ID card image with `html2canvas(...).then(canvas => ...)`.
- **Async/Await & Fetch**: Used to contact the Open-Meteo REST API.
  ```javascript
  async function fetchPortWeather(lat, lon) {
      const res = await fetch(`https://api...`);
      const data = await res.json();
  }
  ```

**Questions:**
- *What is the "Callback Hell" problem, and how do Promises solve it?*
- *Why must a function be declared with the `async` keyword if you want to use `await` inside it?*

---

# Missing Topics: "Is there anything we missed from here?"

Based on the syllabus provided, here are the topics that are **NOT present or heavily underutilized** in the current Torque codebase:

1. **`var` keyword:** We use modern ES6 standards, so `var` is omitted entirely in favor of `let` and `const`.
2. **`while`, `do-while`, `for...of`, `for...in` Loops:** The code relies strictly on `.forEach()` and a standard `for` loop. `for...of` (for arrays/NodeLists) and `for...in` (for objects) are never used.
3. **Advanced Array Methods (`map`, `filter`, `reduce`, `sort`, `push`, `pop`, `splice`, `slice`):** We don't perform heavy data manipulation or sorting arrays dynamically; our arrays are static configuration blocks, so we don't mutate them.
4. **Object Destructuring & Rest/Spread Operators (`...`):** We pull object properties manually (e.g., `cadetData.name`) rather than using ES6 destructuring (`const { name } = cadetData`). Spread arrays/objects are also absent.
5. **Session Storage:** We exclusively use `localStorage` for permanent ledger persistence.
6. **DOM Traversal (`parentNode`, `nextElementSibling`):** We select elements directly via IDs or class names rather than traversing the DOM tree relative to other nodes.
7. **`switch` Statements:** We use `if/else` or arrays for mapping logic (like `degToCompass`). There are no `switch` cases.
