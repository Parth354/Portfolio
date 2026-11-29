// View mode: "2d" (default, content-first) or "3d" (immersive).
// index.html runs the same logic before first paint, so the 3D loader
// shows only in 3D mode. Keep both in sync.
const KEY = "portfolio-view";

export function getView() {
  try {
    const param = new URLSearchParams(location.search).get("view");
    if (param === "2d" || param === "3d") return param;
    return localStorage.getItem(KEY) === "3d" ? "3d" : "2d";
  } catch {
    return "2d";
  }
}

// Switch views with a reload: each view has its own global styles and
// scroll model, and a clean page load is the simplest way to keep them apart.
export function setView(view) {
  try {
    localStorage.setItem(KEY, view);
  } catch {
    /* storage blocked: the URL param still carries the choice */
  }
  const url = new URL(location.href);
  url.searchParams.set("view", view);
  url.hash = "";
  location.assign(url.toString());
}
