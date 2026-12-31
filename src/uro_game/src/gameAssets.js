const assets = import.meta.glob('./game-assets/**/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function gameAssetUrl(path) {
  const url = assets[`./game-assets/${path}`];
  if (!url) throw new Error(`Missing URO game asset: ${path}`);
  return url;
}
