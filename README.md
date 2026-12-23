# 5272 Ventura Drive

Single-page listing site for 5272 Ventura Drive, Delray Beach, FL 33484.

## Put it online

1. Create a new GitHub repository and upload everything in this folder, including `.gitignore`.
2. In Vercel, choose **Add New > Project** and import the repository. Leave the settings as they are; `vercel.json` covers them.
3. Deploy. Later pushes to `main` go live automatically.

The build fills in the site's web address so share cards work. It uses the project's production domain. If you add a custom domain, redeploy once. To set the address by hand, add a `SITE_URL` environment variable such as `https://5272ventura.com`.

## Files

```
site/index.html              the page
site/404.html                page-not-found page
site/photos/                 photos (hero/ for the slideshow and gallery)
site/photos/share-card.jpg   link preview image, 1200 x 630
site/fonts/                  Cormorant Garamond and Libre Franklin (Open Font License)
build.mjs                    sizes the photos, strips photo data, fills in the web address
package.json                 build script and its one dependency (sharp)
vercel.json                  build settings and headers
```

## Replace a photo

Save the new photo as a JPG under the same file name in `site/photos/hero/` and push. The build makes the thumbnail and the smaller phone and tablet copies, and strips location data from the published version.

The original file stays in the repository as you uploaded it. If the repository is public, remove location data from phone photos before adding them.

## Preview on your computer

Needs Node 20.9 or newer.

```
npm install
npm run build
npx serve dist
```
