# CST3144 AfterClass - Vue 3 Frontend

This is the Vue 3 frontend for my CST3144 AfterClass coursework.

## Live links
- Frontend: https://lvish10.github.io/CST3144/
- Frontend repository: https://github.com/Lvish10/CST3144
- Backend repository: https://github.com/Lvish10/CST3144-Backend
- Lessons API: https://m01016510-after-school.onrender.com/lessons

## Complete technical guide

- [CST3144-AFTERCLASS-COMPLETE-GUIDE.md](guides/CST3144-AFTERCLASS-COMPLETE-GUIDE.md) - complete technical guide covering the frontend, backend, MongoDB, Render, Postman, local setup, demo flow and submission requirements.

## Files
- `index.html` - the page structure and all Vue 3 code
- `style.css` - styling
- `.vscode/launch.json` - browser debugging
- `.nojekyll` - keeps the GitHub Pages site simple/static

I intentionally keep the Vue code inside `index.html`. For this coursework it makes it easier for me to follow the HTML, Vue directives and JavaScript in one place.

## Main features
- lesson list from the backend
- sorting by subject, location, price and spaces
- ascending / descending order
- Add to Cart and remove from cart
- checkout validation
- GET / POST / PUT using native `fetch()`
- backend search
- teachers and teacher lessons
- enrolment count
- My Enrolments (extra)
- de-enrol (extra)

## How I find code quickly in VS Code
Open `index.html`, press **Ctrl+F**, then search for a feature name such as:

- `SECTION`
- `SEARCH`
- `CART`
- `TEACHERS`
- `ENROLMENT`
- `CHECKOUT`
- `MY ENROLMENTS`
- `DE-ENROL`

The comments are mainly there to remind me what each section is responsible for and how it connects to the backend.

## Local use
Start the backend locally first, then open `index.html` with Live Server.

The page automatically uses:
- `http://localhost:3000` when running locally
- the Render backend when running on GitHub Pages
