// An old tab may request a route file removed by a new deployment. A manual
// refresh avoids losing unsaved state and cannot create a reload loop.
export function offerChunkRefresh(event: Event) {
  event.preventDefault();
  if (document.getElementById("chunk-refresh")) return;
  const notice = document.createElement("aside");
  notice.id = "chunk-refresh";
  notice.setAttribute("role", "alert");
  notice.className = "fixed inset-x-0 top-0 z-[100] border-b bg-background p-4 text-center text-foreground";
  notice.append("This page couldn’t load. Check your connection or refresh to get the latest version. ");
  const refresh = document.createElement("button");
  refresh.className = "underline font-medium";
  refresh.textContent = "Refresh page";
  refresh.onclick = () => window.location.reload();
  notice.append(refresh);
  document.body.append(notice);
}
