# CST3144 Commands Cheatsheet

## Frontend repository
```bash
cd frontend
git status
git pull origin main
git add .
git commit -m "Describe the frontend change"
git push origin main
```

## Backend repository
```bash
cd backend
npm install
npm start
npm run export
git status
git pull origin main
git add .
git commit -m "Describe the backend change"
git push origin main
```

## Reset warning
`npm run seed` resets lessons/teachers and removes orders. Run it only when a database reset is intentionally required.

## Useful checks
```bash
node --version
npm --version
git --version
git log --oneline
```
