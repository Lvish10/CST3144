# Git Workflow

The project uses two separate repositories.

- Frontend: `Lvish10/CST3144`
- Backend: `Lvish10/CST3144-Backend`

Never create a Git repository around the parent workspace.

Before editing:
```bash
git status
git pull origin main
```

After testing:
```bash
git add .
git commit -m "Meaningful change description"
git push origin main
```

Do not use `git reset --hard`, `git clean -fd`, or `git push --force` unless you fully understand the impact.
