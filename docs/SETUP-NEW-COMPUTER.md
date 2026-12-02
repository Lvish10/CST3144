# Setup on a New Computer

1. Install VS Code, Git and Node.js 20+.
2. Create a folder named `CST3144-Workspace`.
3. Clone the frontend:
```bash
git clone https://github.com/Lvish10/CST3144.git frontend
```
4. Clone the backend:
```bash
git clone https://github.com/Lvish10/CST3144-Backend.git backend
```
5. In backend:
```bash
npm install
```
6. Create `backend/.env` from `.env.example` and add the real Atlas connection string.
7. Run:
```bash
npm start
```
8. Open frontend with VS Code Live Server.

Cloud services are not recreated. GitHub Pages, Render and MongoDB Atlas already exist.
