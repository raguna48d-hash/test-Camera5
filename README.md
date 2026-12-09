# Static Camera Prototype — Reference Mark

A small website made with plain HTML, CSS, and JavaScript. It uses the browser's MediaDevices API and IndexedDB, with no Node.js or backend.

## Project files

- `index.html` — title page with links to the camera and saved-photo viewer
- `camera.html` — camera preview, capture controls, and cutout preview
- `gallery.html` — three-column grid of saved cutout images
- `detail.html` — enlarged view for one saved image pair, with delete confirmation
- `styles.css` — responsive styling
- `app.js` — camera permission, capture, and IndexedDB save flow
- `photo-store.js` — IndexedDB database and record lookup helpers
- `gallery.js` — loads the saved records into the grid
- `detail.js` — toggles between a pair's cutout and original, and deletes the pair

## Capture and storage flow

The camera preview has a translucent gray guide with a transparent exclamation-mark-shaped opening: a smaller circle above a smooth, elongated ellipse. After taking a photo, tap **撮り直し** to retake it or **決定** to save it. The app stores one record containing the transparent cutout PNG DataURL and the original photo DataURL. On success it displays **保存しました！** and opens `gallery.html`. If storage fails, the camera page stays open and displays **容量がいっぱいで保存できません**.

The gallery shows cutout images in three columns, filling each row from left to right before adding the next row. Tap a tile to open its detail page. The detail page initially displays the transparent cutout; tap it to show the original photo, then tap again to return. Use **削除** and confirm with **はい** to remove both images in that pair. The remaining tiles close the gap automatically. Each pair has a unique `id` in the `photoPairs` IndexedDB object store. The detail page retrieves and deletes the selected pair by that `id`.

The detail page exposes `setTargetImage(imageDataUrl)` for JavaScript and p5.js integration. It also dispatches a `targetimagechange` event containing the selected DataURL.

Photos are stored in this browser on this device. They are not uploaded to a server. Clearing the site's browser data also removes the stored photos.

## Publish with GitHub Pages

1. Sign in at [GitHub](https://github.com/) and create a repository, for example `camera-prototype`.
2. Upload `index.html`, `camera.html`, `gallery.html`, `detail.html`, `styles.css`, `app.js`, `photo-store.js`, `gallery.js`, `detail.js`, and this README directly into the repository's top level.
3. Commit the uploaded files to the `main` branch.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**. Set the branch to `main`, choose `/(root)` as the folder, and save.
6. After deployment, open the shown `https://...github.io/...` address. If GitHub shows an **Enforce HTTPS** option under Pages, turn it on.

For a repository named `YOUR-USERNAME.github.io`, the address is `https://YOUR-USERNAME.github.io/`. GitHub's Pages guide explains [publishing from a branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Test on a smartphone

1. Open the published HTTPS address on the phone. Do not use a local `file://` address.
2. On the title page, tap **Open camera**, then tap **カメラを起動する** and allow camera access.
3. Check the live preview and tap **写真を撮る**.
4. Tap **決定** to save the pair and open the three-column gallery.
5. Tap a cutout tile to open it. Tap the enlarged image to switch to the original photo, then tap again to return.
6. Tap **削除**, then **はい**, to delete that pair. Return to the gallery and confirm the remaining tiles have closed the gap.
7. Tap **もう一枚撮影** to save another pair. Each pair is stored as its own record.

If camera permission was denied, allow it in the browser's site settings and reload. Camera access through `getUserMedia()` requires a secure context such as HTTPS; see [MDN's getUserMedia documentation](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).
