// The site is served as plain files: pages in folders need one step up,
// pages at the root do not. Keeping this in one place avoids broken links
// whichever folder Craft Anything serves the build from.
export function siteRoot() {
  const path = location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '');
  return /\/(study|play|analysis|verify|home)$/.test(path) ? '../' : './';
}

export function href(path) {
  return `${siteRoot()}${path}`;
}
