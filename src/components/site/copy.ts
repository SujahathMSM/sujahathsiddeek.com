import { toast } from "./toast";

export async function copyText(text: string, success = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast(success);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    toast(ok ? success : `Couldn't copy. It's ${text}`);
    return ok;
  }
}
