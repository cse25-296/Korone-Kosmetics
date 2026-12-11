const photoViewer = document.querySelector("#photoViewer");
const photoViewerImage = document.querySelector("#photoViewerImage");
const photoViewerCaption = document.querySelector("#photoViewerCaption");
const photoViewerClose = document.querySelector(".photo-viewer-close");
let photoReturnTarget = null;

document.querySelectorAll(".journey-photo-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!photoViewer || typeof photoViewer.showModal !== "function") return;

    event.preventDefault();
    const thumbnail = link.querySelector("img");
    photoReturnTarget = link;
    photoViewerImage.src = link.href;
    photoViewerImage.alt = thumbnail.alt;
    photoViewerCaption.textContent = link.dataset.photoCaption;
    document.body.classList.add("photo-viewer-open");
    photoViewer.showModal();
    photoViewerClose.focus();
  });
});

photoViewerClose.addEventListener("click", () => photoViewer.close());

photoViewer.addEventListener("click", (event) => {
  if (event.target === photoViewer) photoViewer.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && photoViewer.open) {
    event.preventDefault();
    photoViewer.close();
  }
});

photoViewer.addEventListener("close", () => {
  document.body.classList.remove("photo-viewer-open");
  if (photoReturnTarget && photoReturnTarget.isConnected) photoReturnTarget.focus();
  photoReturnTarget = null;
});
