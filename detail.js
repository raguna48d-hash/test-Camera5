const detailParams = new URLSearchParams(window.location.search);
const photoId = detailParams.get("id");
const detailPhoto = document.getElementById("detailPhoto");
const togglePhotoButton = document.getElementById("togglePhotoButton");
const detailStage = document.getElementById("detailStage");
const detailHint = document.getElementById("detailHint");
const detailStatus = document.getElementById("detailStatus");
const deleteButton = document.getElementById("deleteButton");
const deleteModal = document.getElementById("deleteModal");
const deleteError = document.getElementById("deleteError");
const confirmDeleteButton = document.getElementById("confirmDeleteButton");
const cancelDeleteButton = document.getElementById("cancelDeleteButton");

let currentRecord = null;
let showingOriginal = false;

function setTargetImage(imageDataUrl) {
  detailPhoto.src = imageDataUrl;
  detailPhoto.alt = showingOriginal ? "切り抜く前の元画像" : "切り抜いた透過PNG画像";
  togglePhotoButton.setAttribute(
    "aria-label",
    showingOriginal ? "切り抜いた画像に戻す" : "切り抜く前の元画像を表示"
  );

  // p5.jsと連携するDataURLを公開し、読み込み済みのスケッチへ通知する。
  window.targetImageDataUrl = imageDataUrl;
  window.dispatchEvent(new CustomEvent("targetimagechange", {
    detail: { imageDataUrl: imageDataUrl },
  }));
  if (typeof window.loadImage === "function") {
    window.p5TargetImage = window.loadImage(imageDataUrl);
  }
  if (window.p5Sketch && typeof window.p5Sketch.setTargetImage === "function") {
    window.p5Sketch.setTargetImage(imageDataUrl);
  }
}

window.setTargetImage = setTargetImage;

function showDetailStatus(message, state) {
  detailStatus.textContent = message;
  detailStatus.hidden = false;
  if (state) detailStatus.dataset.state = state;
  else delete detailStatus.dataset.state;
  detailStage.hidden = true;
  detailHint.hidden = true;
}

function displayCurrentImage() {
  if (!currentRecord) return;
  if (showingOriginal) {
    setTargetImage(currentRecord.originalImage);
    detailHint.textContent = "画像をタップすると、切り抜き後の透過PNGに戻ります。";
  } else {
    setTargetImage(currentRecord.cutoutImage);
    detailHint.textContent = "画像をタップすると、切り抜く前の元画像が表示されます。";
  }
}

togglePhotoButton.addEventListener("click", function () {
  if (!currentRecord) return;
  showingOriginal = !showingOriginal;
  displayCurrentImage();
});

async function loadPhoto() {
  try {
    currentRecord = photoId ? await window.PhotoStore.getById(photoId) : null;
    if (!currentRecord) {
      showDetailStatus("この写真は削除されたか、見つかりません。", "error");
      return;
    }

    deleteButton.hidden = false;
    detailStage.hidden = false;
    detailHint.hidden = false;
    displayCurrentImage();
  } catch (error) {
    console.error("Could not load the selected photo from IndexedDB.", error);
    showDetailStatus("写真を読み込めませんでした。", "error");
  }
}

deleteButton.addEventListener("click", function () {
  deleteError.hidden = true;
  deleteModal.hidden = false;
  cancelDeleteButton.focus();
});

cancelDeleteButton.addEventListener("click", function () {
  deleteModal.hidden = true;
  deleteButton.focus();
});

confirmDeleteButton.addEventListener("click", async function () {
  if (!currentRecord || !photoId) return;
  confirmDeleteButton.disabled = true;

  try {
    await window.PhotoStore.deleteById(photoId);
    window.location.href = "./gallery.html";
  } catch (error) {
    console.error("Could not delete the saved photo pair.", error);
    deleteError.hidden = false;
  } finally {
    confirmDeleteButton.disabled = false;
  }
});

deleteModal.addEventListener("click", function (event) {
  if (event.target === deleteModal) deleteModal.hidden = true;
});

window.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !deleteModal.hidden) deleteModal.hidden = true;
});

loadPhoto();
