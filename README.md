# Galeria pessoal mobile

Aplicacao React estatica para publicar uma galeria pessoal no Netlify. Nao tem login, likes, comentarios, contador de visualizacoes nem CRUD.

## Rodar localmente

```bash
npm install
npm run dev
```

## Trocar fotos e textos

1. Coloque suas imagens em `public/photos`.
2. Edite `src/data/profile.js`.
3. Use caminhos como `/photos/minha-foto.jpg`.

Os stories passam ao tocar/clicar no lado direito da foto. O lado esquerdo volta.

## Deploy no Netlify

No Netlify, conecte este repositorio/projeto e use:

- Build command: `npm run build`
- Publish directory: `dist`
