import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://giacomolm.com/",
    title: "GiacomoLM",
    description: "It is the right time to discuss working ideas",
    author: "Giacomo Lamonaco",
    profile: "https://giacomolm.com/",
    // No static image in public/: pages without their own image share the
    // generated /og.png card (profile photo, title and description).
    lang: "en",
    timezone: "Europe/Rome",
    dir: "ltr",
  },
  posts: {
    perPage: 4,
    perIndex: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: false,
    showBackButton: true,
    editPost: {
      enabled: true,
      url: "https://github.com/giacomolm/giacomolm/edit/main/",
    },
    search: false,
    toc: true,
  },
  socials: [
    { name: "github",   url: "https://github.com/giacomolm" },
    { name: "x",        url: "https://x.com/giacomolamo" },
    { name: "linkedin", url: "https://www.linkedin.com/in/giacomolm/" },
    { name: "mail",     url: "mailto:info@giacomolm.com" },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "pinterest", url: "https://pinterest.com/pin/create/button/?url=" },
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
