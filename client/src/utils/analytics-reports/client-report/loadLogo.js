// Load a logo as a PNG for the PDF, which can't read every kind of picture. Null when there is none or it does not load
export async function loadLogo(url) {
  if (!url) return null;
  try {
    const image = new Image();
    image.crossOrigin = "anonymous"; // a picture of another site may only be used when that site allows it
    image.src = url;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas.toDataURL("image/png");
  } catch (error) {
    console.error("The logo for the report did not load:", error);
    return null;
  }
}
