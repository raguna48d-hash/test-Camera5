const saveNotice = document.getElementById("saveNotice");
const galleryStatus = document.getElementById("galleryStatus");
const viewerStage = document.getElementById("viewerStage");
const togglePhotoButton = document.getElementById("togglePhotoButton");
const viewerPhoto = document.getElementById("viewerPhoto");
const viewerHint = document.getElementById("viewerHint");

let currentRecord = null;
let isShowingOriginal = false;

function showGalleryStatus(message) {
  galleryStatus.textContent = message;
  galleryStatus.hidden = false;
  viewerStage.hidden = true;
  viewerHint.hidden = true;
}

function displayCurrentImage() {
  if (isShowingOriginal) {
    viewerPhoto.src = currentRecord.originalImage;
    viewerPhoto.alt = "切り抜く前の元画像";
    togglePhotoButton.setAttribute("aria-label", "切り抜き後の画像に戻す");
    viewerHint.textContent = "画像をタップすると、切り抜き後の透過PNGに戻ります。";
  } else {
    viewerPhoto.src = currentRecord.cutoutImage;
    viewerPhoto.alt = "切り抜き後の透過PNG画像";
    togglePhotoButton.setAttribute("aria-label", "切り抜く前の元画像を表示");
    viewerHint.textContent = "画像をタップすると、切り抜く前の元画像が表示されます。";
  }
}

togglePhotoButton.addEventListener("click", function () {
  if (!currentRecord) return;
  isShowingOriginal = !isShowingOriginal;
  displayCurrentImage();
});

async function loadPhotoPair() {
  const requestedId = new URLSearchParams(window.location.search).get("id");

  try {
    if (!window.PhotoStore) {
      throw new Error("IndexedDB storage is unavailable.");
    }

    currentRecord = requestedId
      ? await window.PhotoStore.getById(requestedId)
      : await window.PhotoStore.getLatest();

    if (!currentRecord) {
      saveNotice.hidden = true;
      showGalleryStatus("保存した写真がありません。カメラで撮影して保存してください。");
      return;
    }

    saveNotice.hidden = !requestedId;
    viewerStage.hidden = false;
    viewerHint.hidden = false;
    displayCurrentImage();
  } catch (error) {
    console.error("Could not load the saved photo pair from IndexedDB.", error);
    saveNotice.hidden = true;
    showGalleryStatus("保存した写真を読み込めませんでした。");
  }
}

loadPhotoPair();
