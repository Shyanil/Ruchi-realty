export const HERO_MOBILE_MEDIA_QUERY = "(max-width: 720px)";

export function selectHeroShowreelSrc(isMobile, { desktop = "", mobile = "" } = {}) {
  return isMobile ? (mobile || desktop) : (desktop || mobile);
}

export function shouldRecoverHeroPlayback({
  paused = false,
  ended = false,
  visible = true,
  inView = true,
  failed = false,
  autoplayBlocked = false,
} = {}) {
  if (failed || !visible || !inView || autoplayBlocked) return false;
  return Boolean(paused || ended);
}

export function heroYouTubeId(value) {
  const text = String(value || "").trim();
  if (/^[\w-]{11}$/.test(text)) return text;

  try {
    const url = new URL(text);
    if (!['https:', 'http:'].includes(url.protocol)) return "";
    const host = url.hostname.replace(/^(www|m)\./, "");
    const [, section, video] = url.pathname.split("/");
    let id = "";
    if (host === "youtu.be") id = section;
    if (host === "youtube.com" && section === "watch") id = url.searchParams.get("v");
    if (["youtube.com", "youtube-nocookie.com"].includes(host) && ["embed", "shorts", "live"].includes(section)) id = video;
    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch {
    return "";
  }
}

export function heroVideoEmbedUrl(value) {
  const id = heroYouTubeId(value);
  if (!id) return "";
  const params = new URLSearchParams({ autoplay: "1", mute: "1", playsinline: "1", controls: "0", loop: "1", playlist: id });
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}
