# Code Questions I Should Be Able to Answer

1. What does `v-for` do? — Repeats a template for each item in an array.
2. What does `v-model` do? — Creates two-way binding between form input and Vue state.
3. What is a computed property? — A value Vue derives automatically from reactive state.
4. What does `mounted()` do? — Runs after the Vue app is attached to the page.
5. Why use `fetch()`? — It sends HTTP requests from the browser to the backend.
6. What is a Promise? — An object representing a future async result.
7. What does `async` mean? — The function can use `await` and returns a Promise.
8. What does `await` do? — Pauses that async function until a Promise settles.
9. What is Express? — A Node.js framework for HTTP routes and middleware.
10. What is middleware? — Code that runs between the incoming request and final route/response.
11. What does `next()` do? — Passes control to the next middleware or route.
12. What is `req`? — The incoming HTTP request object.
13. What is `res`? — The HTTP response object.
14. What does GET mean? — Read/retrieve data.
15. What does POST mean? — Create/send new data.
16. What does PUT mean? — Update a resource to supplied values.
17. What does DELETE mean? — Remove/change a resource by deleting an association or record.
18. What is REST? — A resource-oriented HTTP API style.
19. What is JSON? — A text format used to exchange structured data.
20. What is CORS? — Browser security rules controlling cross-origin requests.
21. Why is OPTIONS used? — For CORS preflight requests.
22. What does `express.json()` do? — Parses JSON request bodies.
23. What does `express.static()` do? — Serves static files such as lesson images.
24. What is MongoDB? — A document-oriented NoSQL database.
25. What is MongoDB Atlas? — MongoDB's managed cloud database service.
26. What is a collection? — A group of MongoDB documents.
27. What is a document? — A MongoDB record.
28. What is ObjectId? — MongoDB's common unique ID type.
29. What does `find()` do? — Finds multiple matching documents.
30. What does `findOne()` do? — Finds one matching document.
31. What does `insertOne()` do? — Inserts one document.
32. What does `updateOne()` do? — Updates one matching document.
33. What does `findOneAndUpdate()` do? — Updates and returns a matching document.
34. Why use the native MongoDB driver? — It is required by the coursework and directly connects Node.js to Atlas.
35. Why not Mongoose? — The coursework forbids it.
36. What does `npm start` do? — Runs the configured start script, currently `node server.js`.
37. What is `package.json`? — Project metadata, scripts and dependencies.
38. Why ignore `node_modules`? — It is large and can be recreated with `npm install`.
39. What does `.env` do? — Stores local environment configuration/secrets.
40. Why not commit `.env`? — It can contain secrets.
41. What does Render do? — Hosts and runs the Express backend.
42. What does GitHub Pages do? — Hosts the static Vue frontend.
43. How does the frontend talk to the backend? — With native `fetch()` over HTTPS.
44. How does checkout update MongoDB? — It posts an order and updates lesson availability.
45. How does teacher lookup work? — A teacher stores lesson IDs, then the backend queries matching lessons.
46. How does enrolment work? — The backend totals purchased quantities for a lesson from orders.
47. How does search work? — Vue sends a query to Express, which searches MongoDB.
48. How does the logger work? — Middleware assigns request IDs and writes request/route/database/response steps.
49. What is Server-Sent Events? — A one-way live stream from server to browser.
50. What is Postman? — A tool for preparing and testing API requests.
