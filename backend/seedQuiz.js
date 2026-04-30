/**
 * seedQuiz.js  –  Run once to populate the QuizQuestion collection.
 * Usage:  node seedQuiz.js
 *
 * Seeds 5 questions per level (1-5) per topic (react, javascript, css, backend)
 * = 100 questions total.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const QuizQuestion = require("./models/QuizQuestion");

const questions = [

    // ══════════════════════ REACT ══════════════════════════════════════════════

    // --- Level 1 (Beginner) ---
    { topicId: "react", level: 1, questionText: "What is JSX in React?", options: ["A JavaScript library", "A syntax extension that allows HTML in JavaScript", "A state management tool", "A testing framework"], correctAnswer: 1 },
    { topicId: "react", level: 1, questionText: "Which command creates a new React app?", options: ["npm start react-app", "npx create-react-app my-app", "npm install react", "react new my-app"], correctAnswer: 1 },
    { topicId: "react", level: 1, questionText: "What does a React component return?", options: ["A string", "A DOM element", "JSX (React elements)", "A function"], correctAnswer: 2 },
    { topicId: "react", level: 1, questionText: "How do you render a React app into the DOM?", options: ["React.render()", "ReactDOM.render() / createRoot().render()", "document.render()", "app.render()"], correctAnswer: 1 },
    { topicId: "react", level: 1, questionText: "What is props in React?", options: ["Internal state of a component", "Read-only data passed from parent to child", "A lifecycle method", "A built-in React hook"], correctAnswer: 1 },

    // --- Level 2 ---
    { topicId: "react", level: 2, questionText: "Which hook is used to add state to a functional component?", options: ["useEffect", "useContext", "useState", "useReducer"], correctAnswer: 2 },
    { topicId: "react", level: 2, questionText: "What is the primary purpose of useEffect?", options: ["To manage state", "To perform side effects after rendering", "To create context", "To memoize values"], correctAnswer: 1 },
    { topicId: "react", level: 2, questionText: "When does a useEffect with an empty dependency array run?", options: ["On every render", "Only on the first render (mount)", "Never", "On every state change"], correctAnswer: 1 },
    { topicId: "react", level: 2, questionText: "What is the key prop used for in lists?", options: ["Styling list items", "Helping React identify which items changed", "Sorting the list", "Enabling animation"], correctAnswer: 1 },
    { topicId: "react", level: 2, questionText: "How do you prevent a component from re-rendering unnecessarily?", options: ["Use React.memo or PureComponent", "Use setState more often", "Use multiple useEffect calls", "Use inline styles"], correctAnswer: 0 },

    // --- Level 3 ---
    { topicId: "react", level: 3, questionText: "What does useCallback return?", options: ["A memoized value", "A memoized callback function", "A ref object", "A side effect"], correctAnswer: 1 },
    { topicId: "react", level: 3, questionText: "What is the Context API used for?", options: ["Managing server state", "Sharing state across components without prop drilling", "Handling async operations", "Styling components"], correctAnswer: 1 },
    { topicId: "react", level: 3, questionText: "What is the difference between useMemo and useCallback?", options: ["They are identical", "useMemo memoizes a value; useCallback memoizes a function", "useMemo is for effects; useCallback is for state", "useCallback is deprecated"], correctAnswer: 1 },
    { topicId: "react", level: 3, questionText: "By default what happens when a parent re-renders?", options: ["Only the parent re-renders", "All child components also re-render", "Nothing happens", "Custom hooks re-run only"], correctAnswer: 1 },
    { topicId: "react", level: 3, questionText: "What does React.StrictMode do?", options: ["Enforces strict CSS rules", "Highlights potential problems by double-invoking certain functions in development", "Prevents all re-renders", "Enables server-side rendering"], correctAnswer: 1 },

    // --- Level 4 ---
    { topicId: "react", level: 4, questionText: "What is the reconciliation algorithm in React called?", options: ["Virtual DOM sync", "Diffing algorithm / Fiber reconciler", "Shadow DOM patching", "Event delegation"], correctAnswer: 1 },
    { topicId: "react", level: 4, questionText: "What problem does useReducer solve over useState?", options: ["It is faster for all cases", "It handles complex state logic with multiple sub-values or transitions", "It replaces all side effects", "It works only with class components"], correctAnswer: 1 },
    { topicId: "react", level: 4, questionText: "What is the purpose of forwardRef?", options: ["Passing data forward to parent", "Forwarding a ref through a component to a child DOM node", "Creating global refs", "Memoizing refs"], correctAnswer: 1 },
    { topicId: "react", level: 4, questionText: "Which lifecycle phase does useLayoutEffect run in?", options: ["Before the DOM is painted (synchronously after DOM mutations)", "After the DOM is painted (like useEffect)", "Before the component mounts", "During server-side rendering"], correctAnswer: 0 },
    { topicId: "react", level: 4, questionText: "What is code splitting in React and which API enables it?", options: ["Splitting CSS; CSS Modules", "Splitting JS bundles; React.lazy + Suspense", "Splitting state; useReducer", "Splitting renders; memo"], correctAnswer: 1 },

    // --- Level 5 (Advanced) ---
    { topicId: "react", level: 5, questionText: "What is the React Fiber architecture's primary goal?", options: ["Improve CSS-in-JS performance", "Enable incremental rendering to split rendering work into chunks", "Replace the virtual DOM entirely", "Speed up network requests"], correctAnswer: 1 },
    { topicId: "react", level: 5, questionText: "What are render props?", options: ["Props that contain DOM nodes", "A pattern where a component's prop is a function that returns JSX", "Props optimized for rendering", "Server-rendered props"], correctAnswer: 1 },
    { topicId: "react", level: 5, questionText: "What does the startTransition API do in React 18?", options: ["Starts a CSS animation", "Marks updates as non-urgent so urgent updates can interrupt them", "Begins a server-side render transition", "Triggers a lazy import"], correctAnswer: 1 },
    { topicId: "react", level: 5, questionText: "How does React's Concurrent Mode improve user experience?", options: ["By removing re-renders", "By allowing React to interrupt and resume rendering, keeping the UI responsive", "By handling HTTP requests concurrently", "By enabling multi-threading in JavaScript"], correctAnswer: 1 },
    { topicId: "react", level: 5, questionText: "What is the purpose of the useImperativeHandle hook?", options: ["To imperatively update the DOM", "To customise the instance value exposed when using forwardRef", "To force a component to re-render", "To manage imperative animations"], correctAnswer: 1 },

    // ══════════════════════ JAVASCRIPT ═════════════════════════════════════════

    // --- Level 1 ---
    { topicId: "javascript", level: 1, questionText: "What is the output of typeof null?", options: ['"null"', '"undefined"', '"object"', '"number"'], correctAnswer: 2 },
    { topicId: "javascript", level: 1, questionText: "Which keyword declares a block-scoped variable that cannot be reassigned?", options: ["var", "let", "const", "static"], correctAnswer: 2 },
    { topicId: "javascript", level: 1, questionText: "What does the === operator check?", options: ["Value only", "Type only", "Both value and type", "Reference only"], correctAnswer: 2 },
    { topicId: "javascript", level: 1, questionText: "Which of the following is NOT a primitive type in JavaScript?", options: ["String", "Number", "Array", "Boolean"], correctAnswer: 2 },
    { topicId: "javascript", level: 1, questionText: "How do you write a single-line comment in JavaScript?", options: ["<!-- comment -->", "/* comment */", "// comment", "# comment"], correctAnswer: 2 },

    // --- Level 2 ---
    { topicId: "javascript", level: 2, questionText: "What is a closure?", options: ["A way to close the browser tab", "A function that retains access to its outer scope after the outer function returns", "A method to seal objects", "A loop construct"], correctAnswer: 1 },
    { topicId: "javascript", level: 2, questionText: "What does Array.prototype.map() return?", options: ["The original array", "A new array with the results of calling a function on every element", "undefined", "A filtered array"], correctAnswer: 1 },
    { topicId: "javascript", level: 2, questionText: "What is hoisting in JavaScript?", options: ["Moving heavy functions to the top of the file", "Moving declarations to the top of their scope during compilation", "Executing code from bottom to top", "Removing unused variables"], correctAnswer: 1 },
    { topicId: "javascript", level: 2, questionText: "Which array method removes and returns the last element?", options: ["shift()", "pop()", "splice()", "slice()"], correctAnswer: 1 },
    { topicId: "javascript", level: 2, questionText: "What is the purpose of the spread operator (...)?", options: ["Multiply arrays", "Expand iterable elements into individual elements", "Delete array items", "Merge two objects by reference"], correctAnswer: 1 },

    // --- Level 3 ---
    { topicId: "javascript", level: 3, questionText: "What is the event loop in JavaScript?", options: ["A loop that handles DOM events", "A mechanism that offloads tasks to the call stack from the callback queue", "A loop that listens for network events", "A built-in timer function"], correctAnswer: 1 },
    { topicId: "javascript", level: 3, questionText: "What is the difference between Promise.all and Promise.allSettled?", options: ["They are identical", "Promise.all rejects on first failure; allSettled waits for all and reports each outcome", "Promise.allSettled rejects faster", "Promise.all is deprecated"], correctAnswer: 1 },
    { topicId: "javascript", level: 3, questionText: "What does Object.freeze() do?", options: ["Deletes all properties", "Prevents new properties from being added and existing ones from being modified", "Creates a deep clone", "Converts the object to JSON"], correctAnswer: 1 },
    { topicId: "javascript", level: 3, questionText: "What is the prototype chain?", options: ["A chain of promises", "The mechanism by which objects inherit properties from other objects", "A linked list of functions", "A debugging tool"], correctAnswer: 1 },
    { topicId: "javascript", level: 3, questionText: "How does async/await differ from then/catch chains?", options: ["async/await is always faster", "async/await provides synchronous-looking syntax over Promises", "async/await does not use Promises internally", "then/catch is deprecated"], correctAnswer: 1 },

    // --- Level 4 ---
    { topicId: "javascript", level: 4, questionText: "What is a WeakMap and when should you use it?", options: ["A regular Map with fewer features", "A Map whose keys are weakly referenced and eligible for garbage collection — good for private data", "A synchronized Map", "A Map that only accepts numbers as keys"], correctAnswer: 1 },
    { topicId: "javascript", level: 4, questionText: "What is the Temporal Dead Zone (TDZ)?", options: ["A time delay in setTimeout", "The period between entering a scope and initialisation of a let/const variable during which it cannot be accessed", "A deprecated JavaScript feature", "A zone where async code runs"], correctAnswer: 1 },
    { topicId: "javascript", level: 4, questionText: "What does Symbol.iterator enable?", options: ["Symbol comparison", "Custom iteration protocol making objects compatible with for...of loops and spread", "Symbol-keyed properties", "Asynchronous symbols"], correctAnswer: 1 },
    { topicId: "javascript", level: 4, questionText: "What is currying in JavaScript?", options: ["Applying multiple arguments at once", "Transforming a function with n arguments into n functions each with 1 argument", "Converting functions to strings", "Memoizing function results"], correctAnswer: 1 },
    { topicId: "javascript", level: 4, questionText: "What is the difference between call, apply, and bind?", options: ["They are identical", "call/apply invoke immediately (call passes args individually, apply as array); bind returns a new bound function", "bind is synchronous; the others are async", "apply is deprecated"], correctAnswer: 1 },

    // --- Level 5 ---
    { topicId: "javascript", level: 5, questionText: "What is a Proxy object and what use cases does it enable?", options: ["A network proxy for HTTP requests", "An object that intercepts fundamental operations (get, set, delete) enabling validation, logging, and reactive systems", "A caching wrapper", "A way to freeze objects"], correctAnswer: 1 },
    { topicId: "javascript", level: 5, questionText: "How does the V8 JIT compiler optimise JavaScript execution?", options: ["By converting JS to Python", "By profiling hot functions and compiling them to optimised machine code", "By removing closures", "By executing all code asynchronously"], correctAnswer: 1 },
    { topicId: "javascript", level: 5, questionText: "What is tail call optimisation (TCO) and when is it relevant?", options: ["Optimising the last CSS selector", "Reusing the current stack frame for a function called in tail position, preventing stack overflow in recursion", "Optimising the last Promise in a chain", "Removing trailing whitespace at compile time"], correctAnswer: 1 },
    { topicId: "javascript", level: 5, questionText: "What is the difference between microtasks and macrotasks in the event loop?", options: ["Microtasks are smaller in file size", "Microtasks (Promises, queueMicrotask) are processed before the next macrotask (setTimeout, setInterval)", "Macrotasks always execute first", "They are identical concepts"], correctAnswer: 1 },
    { topicId: "javascript", level: 5, questionText: "What problem do generators solve that regular functions cannot?", options: ["Generators are faster", "Generators can pause execution and resume, enabling lazy sequences and cooperative multitasking", "Generators handle exceptions better", "Generators replace Promises"], correctAnswer: 1 },

    // ══════════════════════ CSS ═════════════════════════════════════════════════

    // --- Level 1 ---
    { topicId: "css", level: 1, questionText: "Which property changes the text color of an element?", options: ["font-color", "text-color", "color", "background-color"], correctAnswer: 2 },
    { topicId: "css", level: 1, questionText: "What is the default value of the position property?", options: ["relative", "absolute", "fixed", "static"], correctAnswer: 3 },
    { topicId: "css", level: 1, questionText: "How do you select an element with the id 'header'?", options: [".header", "#header", "header", "*header"], correctAnswer: 1 },
    { topicId: "css", level: 1, questionText: "Which CSS unit is relative to the font-size of the root element?", options: ["em", "rem", "vh", "px"], correctAnswer: 1 },
    { topicId: "css", level: 1, questionText: "How do you make text bold in CSS?", options: ["font-style: bold", "text-weight: bold", "font-weight: bold", "text-bold: true"], correctAnswer: 2 },

    // --- Level 2 ---
    { topicId: "css", level: 2, questionText: "What does display: flex do?", options: ["Creates a block element", "Makes the element and its children use flexbox layout", "Hides the element", "Enables grid layout"], correctAnswer: 1 },
    { topicId: "css", level: 2, questionText: "Which flexbox property aligns items along the main axis?", options: ["align-items", "justify-content", "align-content", "flex-direction"], correctAnswer: 1 },
    { topicId: "css", level: 2, questionText: "What is the box model in CSS?", options: ["A 3D model for elements", "The concept that every element is a box composed of content, padding, border, and margin", "A grid system", "A flexbox variant"], correctAnswer: 1 },
    { topicId: "css", level: 2, questionText: "What does box-sizing: border-box do?", options: ["Removes all borders", "Makes width/height include padding and border, not just content", "Adds a border to all elements", "Resets the box model to browser default"], correctAnswer: 1 },
    { topicId: "css", level: 2, questionText: "Which property controls the space between lines of text?", options: ["word-spacing", "letter-spacing", "line-height", "text-spacing"], correctAnswer: 2 },

    // --- Level 3 ---
    { topicId: "css", level: 3, questionText: "What is CSS specificity?", options: ["The speed of rendering CSS", "A weight assigned to CSS selectors that determines which rules apply when there is a conflict", "The order of CSS properties", "The file size of a stylesheet"], correctAnswer: 1 },
    { topicId: "css", level: 3, questionText: "Which has the highest specificity?", options: ["A class selector", "An element selector", "An inline style", "An ID selector"], correctAnswer: 2 },
    { topicId: "css", level: 3, questionText: "What is the difference between relative and absolute positioning?", options: ["They are identical", "relative offsets from its normal position; absolute is positioned relative to its nearest positioned ancestor", "absolute is always fixed to the viewport", "relative removes the element from flow"], correctAnswer: 1 },
    { topicId: "css", level: 3, questionText: "What does the z-index property control?", options: ["The zoom level", "The stacking order of positioned elements", "The height of an element", "The opacity of overlapping elements"], correctAnswer: 1 },
    { topicId: "css", level: 3, questionText: "What is a CSS pseudo-class?", options: ["A fake CSS class", "A keyword added to a selector that specifies a special state of the element (e.g. :hover)", "A class applied by JavaScript", "A deprecated feature"], correctAnswer: 1 },

    // --- Level 4 ---
    { topicId: "css", level: 4, questionText: "What is a CSS custom property (CSS variable)?", options: ["A Sass feature only", "A property defined with -- prefix that can be reused throughout a stylesheet via var()", "A browser-specific extension", "A JavaScript-only concept"], correctAnswer: 1 },
    { topicId: "css", level: 4, questionText: "How does CSS Grid differ from Flexbox?", options: ["They are identical", "Grid is 2-dimensional (rows and columns); Flexbox is 1-dimensional (row or column)", "Flexbox is always faster", "Grid does not support responsive design"], correctAnswer: 1 },
    { topicId: "css", level: 4, questionText: "What does will-change hint to the browser?", options: ["That an element will change its tag", "That an element is expected to change, allowing the browser to prepare optimisations like creating a new compositor layer", "That an image will reload", "That a font will swap"], correctAnswer: 1 },
    { topicId: "css", level: 4, questionText: "What is a CSS stacking context?", options: ["The order CSS files are loaded", "A self-contained layer in which z-index values are local — created by opacity < 1, transform, filter, etc.", "The context menu of the browser", "A Sass concept"], correctAnswer: 1 },
    { topicId: "css", level: 4, questionText: "What is the purpose of the @media rule?", options: ["To import media files", "To apply styles conditionally based on device characteristics (e.g. screen width)", "To animate elements", "To embed video in CSS"], correctAnswer: 1 },

    // --- Level 5 ---
    { topicId: "css", level: 5, questionText: "What is Critical CSS and why does it improve performance?", options: ["CSS that must never be changed", "The minimum CSS needed to render above-the-fold content — inlined in <head> to eliminate render-blocking", "CSS for critical errors", "A PostCSS plugin"], correctAnswer: 1 },
    { topicId: "css", level: 5, questionText: "How does contain: layout affect rendering?", options: ["It limits layout to grid only", "It tells the browser the element's layout is independent of the rest of the page, enabling rendering optimisations", "It prevents animations", "It resets all CSS properties"], correctAnswer: 1 },
    { topicId: "css", level: 5, questionText: "What is the CSS Houdini API?", options: ["A CSS minifier", "A set of low-level browser APIs that expose the CSS engine, allowing custom paint worklets and animation", "A responsive CSS framework", "A CSS debugging tool"], correctAnswer: 1 },
    { topicId: "css", level: 5, questionText: "What is CSS logical properties and why are they useful?", options: ["Properties that evaluate boolean conditions", "Flow-relative alternatives (inline-start, block-end) to physical properties (left, top), enabling better RTL/LTR support", "Properties generated at runtime", "Properties from the CSS Level 1 spec"], correctAnswer: 1 },
    { topicId: "css", level: 5, questionText: "What does the :has() pseudo-class enable that was not previously possible in pure CSS?", options: ["Selecting SVG elements", "Selecting a parent element based on its children or descendants — a 'parent selector'", "Selecting shadow DOM nodes", "Selecting elements by attribute type"], correctAnswer: 1 },

    // ══════════════════════ BACKEND (Node.js) ══════════════════════════════════

    // --- Level 1 ---
    { topicId: "backend", level: 1, questionText: "Which core Node.js module provides file system access?", options: ["http", "fs", "os", "path"], correctAnswer: 1 },
    { topicId: "backend", level: 1, questionText: "What does REST stand for?", options: ["Remote Execution State Transfer", "Representational State Transfer", "Real State Transmission", "Remote State Transfer"], correctAnswer: 1 },
    { topicId: "backend", level: 1, questionText: "What is middleware in Express.js?", options: ["A database driver", "A function that accesses the request and response objects in the cycle", "A frontend framework", "A testing tool"], correctAnswer: 1 },
    { topicId: "backend", level: 1, questionText: "Which HTTP status code means 'Not Found'?", options: ["200", "401", "404", "500"], correctAnswer: 2 },
    { topicId: "backend", level: 1, questionText: "Which HTTP method is typically used to create a resource?", options: ["GET", "POST", "PUT", "DELETE"], correctAnswer: 1 },

    // --- Level 2 ---
    { topicId: "backend", level: 2, questionText: "What is JWT used for?", options: ["Styling web pages", "Securely transmitting information as a JSON object for authentication", "Querying databases", "Server-side rendering"], correctAnswer: 1 },
    { topicId: "backend", level: 2, questionText: "What does npm install do?", options: ["Starts the Node server", "Installs all dependencies listed in package.json", "Runs tests", "Lints the code"], correctAnswer: 1 },
    { topicId: "backend", level: 2, questionText: "What is the purpose of .env files?", options: ["Store HTML templates", "Store environment-specific configuration (API keys, DB URLs) outside source code", "Store log files", "Store user session data"], correctAnswer: 1 },
    { topicId: "backend", level: 2, questionText: "Which method in Mongoose is used to find a single document by its _id?", options: ["findOne()", "findById()", "find()", "findAll()"], correctAnswer: 1 },
    { topicId: "backend", level: 2, questionText: "What does CORS stand for?", options: ["Cross-Origin Resource Sharing", "Cross-Object Request Standard", "Client-Origin Resource Syntax", "Central Object Routing System"], correctAnswer: 0 },

    // --- Level 3 ---
    { topicId: "backend", level: 3, questionText: "What is the difference between authentication and authorisation?", options: ["They are identical", "Authentication verifies identity; authorisation determines what the identity can access", "Authorisation verifies identity; authentication grants access", "Authentication is client-side; authorisation is server-side"], correctAnswer: 1 },
    { topicId: "backend", level: 3, questionText: "What is Mongoose's populate method used for?", options: ["Filling arrays with default values", "Replacing ObjectId references with the actual referenced documents", "Seeding a database", "Creating indexes"], correctAnswer: 1 },
    { topicId: "backend", level: 3, questionText: "What does async/await do in Node.js route handlers?", options: ["Makes the route synchronous", "Allows writing asynchronous code in a synchronous style, pausing execution until a Promise resolves", "Prevents errors", "Doubles request throughput"], correctAnswer: 1 },
    { topicId: "backend", level: 3, questionText: "Which HTTP method is typically used to partially update a resource?", options: ["GET", "POST", "PUT", "PATCH"], correctAnswer: 3 },
    { topicId: "backend", level: 3, questionText: "What is the purpose of bcrypt in authentication?", options: ["Encrypting network traffic", "Hashing passwords with a salt to securely store them", "Generating JWT tokens", "Compressing API responses"], correctAnswer: 1 },

    // --- Level 4 ---
    { topicId: "backend", level: 4, questionText: "What is a MongoDB index and why is it important?", options: ["A file that lists all documents", "A data structure that improves query speed by allowing MongoDB to quickly locate documents", "A backup mechanism", "A sharding key"], correctAnswer: 1 },
    { topicId: "backend", level: 4, questionText: "What is connection pooling in databases?", options: ["Maintaining multiple DB servers", "Reusing a set of established DB connections to reduce the overhead of repeatedly creating new ones", "Caching query results", "Load balancing across databases"], correctAnswer: 1 },
    { topicId: "backend", level: 4, questionText: "What is the N+1 query problem?", options: ["Running a query N+1 times faster", "Fetching a list of N items and then issuing 1 additional query per item, leading to N+1 total queries", "An SQL syntax error with 1 extra character", "Querying N+1 collections simultaneously"], correctAnswer: 1 },
    { topicId: "backend", level: 4, questionText: "What is rate limiting and why is it important on APIs?", options: ["Limiting the size of API responses", "Restricting the number of requests a client can make in a time window to prevent abuse and DoS attacks", "Limiting the number of API routes", "A billing mechanism"], correctAnswer: 1 },
    { topicId: "backend", level: 4, questionText: "What is the purpose of socket.io in a Node.js app?", options: ["To serve static files", "To enable real-time, bidirectional, event-driven communication between client and server", "To compress API payloads", "To manage MongoDB connections"], correctAnswer: 1 },

    // --- Level 5 ---
    { topicId: "backend", level: 5, questionText: "What is the difference between horizontal and vertical scaling?", options: ["They are identical", "Horizontal: add more machines; Vertical: add more resources (CPU/RAM) to existing machines", "Vertical: add more machines; Horizontal: add more RAM", "Horizontal scaling is only for databases"], correctAnswer: 1 },
    { topicId: "backend", level: 5, questionText: "What is a message queue (e.g. RabbitMQ/Kafka) and what problem does it solve?", options: ["A queue of HTTP requests", "An async communication buffer between services, decoupling producers and consumers and handling traffic spikes", "A sorted list of API routes", "A logging aggregator"], correctAnswer: 1 },
    { topicId: "backend", level: 5, questionText: "What is the CAP theorem?", options: ["A theorem about CSS performance", "A distributed systems theorem stating a system can guarantee at most two of: Consistency, Availability, Partition tolerance", "A cryptography protocol", "A Node.js concurrency model"], correctAnswer: 1 },
    { topicId: "backend", level: 5, questionText: "What is an idempotent HTTP method?", options: ["A method that returns HTML", "A method where making the same request multiple times produces the same server state (e.g. GET, PUT, DELETE)", "A method that runs synchronously", "A method that requires authentication"], correctAnswer: 1 },
    { topicId: "backend", level: 5, questionText: "What is CQRS (Command Query Responsibility Segregation)?", options: ["A CSS naming convention", "An architectural pattern that separates read (query) and write (command) operations into different models/services", "A database indexing strategy", "A REST API versioning scheme"], correctAnswer: 1 },
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI.trim());
        console.log("✅ Connected to MongoDB");

        const existing = await QuizQuestion.countDocuments();
        if (existing > 0) {
            console.log(`⚠️  ${existing} questions already exist. Skipping seed. Drop the collection first if you want to re-seed.`);
            process.exit(0);
        }

        await QuizQuestion.insertMany(questions);
        console.log(`🎉 Seeded ${questions.length} quiz questions successfully!`);
        process.exit(0);
    } catch (err) {
        console.error("Seed error:", err);
        process.exit(1);
    }
}

seed();