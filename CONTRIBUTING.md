# Contributing to Number Blitz

Use a short-lived feature branch for each change. Keep commits focused and descriptive.

Example workflow:

```bash
git checkout -b feature/game-ui
git add .
git commit -m "Improve live puzzle game UI"
git checkout main
git merge --no-ff feature/game-ui -m "Merge feature/game-ui"
```

The repository intentionally uses merge commits for its local contribution history so reviewers can see feature branches merged into the main line.
