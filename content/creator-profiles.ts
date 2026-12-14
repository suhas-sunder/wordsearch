interface ProfileLink {
  name: string;
  href: `https://${string}`;
  icon?: `/discovery/${string}`;
}

export const creatorProfiles = [
  { name: "Portfolio", href: "https://www.suhassunder.com/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/s-sunder/", icon: "/discovery/linkedin.webp" },
  { name: "GitHub", href: "https://github.com/suhas-sunder", icon: "/discovery/github.webp" },
  { name: "DEV Community", href: "https://dev.to/suhassunder", icon: "/discovery/dev.webp" }
] as const satisfies readonly ProfileLink[];

export const morseCommunityProfiles = [
  { name: "Pinterest", href: "https://ca.pinterest.com/Morsewords/", icon: "/discovery/pinterest.webp" },
  { name: "YouTube", href: "https://www.youtube.com/@morsecodewords", icon: "/discovery/youtube.webp" }
] as const satisfies readonly ProfileLink[];
