# Workflows de GitHub Actions

Estos workflows están aquí, y no en `.github/workflows/`, porque el token OAuth con el que se creó el repositorio no tenía el scope `workflow`. GitHub rechaza subir archivos de workflow con ese token.

## Activarlos

1. Amplía el token:

```bash
gh auth refresh -h github.com -s workflow
```

2. Cópialos a su sitio:

```bash
mkdir -p .github/workflows
cp docs/github-workflows/ci.yml .github/workflows/ci.yml
cp docs/github-workflows/pages.yml .github/workflows/pages.yml
```

3. Commit y push:

```bash
git add .github/workflows
git commit -m "ci: activar workflows de CI y Pages"
git push
```

## Qué hace cada uno

- `ci.yml`: instala dependencias, ejecuta lint, typecheck, tests, build y el smoke test de Supabase en Docker.
- `pages.yml`: publica `prototipo/` y `propuesta/` en GitHub Pages desde GitHub Actions.

Si activas `pages.yml`, cambia la fuente de Pages a **GitHub Actions** en Settings → Pages. La rama `gh-pages` dejará de ser necesaria.
