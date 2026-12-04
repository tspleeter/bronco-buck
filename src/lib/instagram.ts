import { INSTAGRAM_URL } from "@/lib/seo";

export { INSTAGRAM_URL };

/**
 * Instagram posts shown in the home-page "On Instagram" section, newest first.
 * To add a post: copy its link from Instagram (… → Copy link) and paste the
 * permalink here. Reels and photo posts both work. Rendered with Instagram's
 * official embed.js — no API token needed.
 */
export const INSTAGRAM_POSTS: string[] = [
  "https://www.instagram.com/p/DgiL0xzzSDk/", // Cyber Orange Buck in the box (Dec 4 2026)
  "https://www.instagram.com/reel/Desl8P6TE9q/", // print timelapse
  "https://www.instagram.com/reel/DeiZMSDzuLQ/", // duck bite
];
