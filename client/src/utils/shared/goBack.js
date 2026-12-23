// Go to the page the user came from. Someone who opened this page directly has none, so they go to fallbackPath
export function goBack(navigate, location, fallbackPath) {
  if (location.key !== "default") {
    navigate(-1);
    return;
  }
  navigate(fallbackPath, { replace: true });
}
