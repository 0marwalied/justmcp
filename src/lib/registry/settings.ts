import { site } from "../../site.config.ts";

/** VS Code and GitHub Copilot append /v0.1/servers to this origin. */
export const GALLERY_SERVICE_URL = site.url;

export const gallerySettingsSnippet = `{
  "chat.mcp.gallery.serviceUrl": "${GALLERY_SERVICE_URL}"
}`;
