const photoGrid = document.getElementById("photoGrid");
const saveNotice = document.getElementById("saveNotice");
const galleryStatus = document.getElementById("galleryStatus");

function showGalleryStatus(message, state) {
  galleryStatus.textContent = message;
  galleryStatus.hidden = false;
  if (state) galleryStatus.dataset.state = state;
  else delete galleryStatus.dataset.state;
}

function makePhotoTile(record, index) {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "gallery-tile";
  tile.setAttribute("aria-label", "切り抜き画像 " + (index + 1) + " を拡大表示");
  tile.style.backgroundImage = 'url("' + record.cutoutImage + '")';
  tile.addEventListener("click", function () {
    window.location.href = "./detail.html?id=" + encodeURIComponent(record.id);
  });
  return tile;
}

async function loadPhotoTiles() {
  if (new URLSearchParams(window.location.search).get("saved") === "1") {
    saveNotice.hidden = false;
    window.setTimeout(function () {
      saveNotice.hidden = true;
    }, 2200);
  }

  try {
    const records = await window.PhotoStore.getAll();
    if (!records.length) {
      showGalleryStatus("保存した写真はありません。カメラで撮影してください。");
      return;
    }
    records.forEach(function (record, index) {
      photoGrid.appendChild(makePhotoTile(record, index));
    });
  } catch (error) {
    console.error("Could not load saved photos from IndexedDB.", error);
    showGalleryStatus("保存した写真を読み込めませんでした。", "error");
  }
}

loadPhotoTiles();
