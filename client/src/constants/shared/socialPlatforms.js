import {
  FacebookIcon,
  GoogleIcon,
  InstagramIcon,
  LinkedinIcon,
  YoutubeIcon,
} from "@/constants/shared/socialIcons";

// The social networks a project can link to. activeClassName: the colour of its button in SocialProfileLinks
export const SOCIAL_PLATFORMS = [
  {
    key: "facebook",
    label: "Facebook",
    Icon: FacebookIcon,
    activeClassName: "border-[#1877F2]/35 bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/20",
  },
  {
    key: "instagram",
    label: "Instagram",
    Icon: InstagramIcon,
    activeClassName: "border-[#E4405F]/35 bg-[#E4405F]/10 text-[#E4405F] hover:bg-[#E4405F]/20",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    Icon: LinkedinIcon,
    activeClassName: "border-[#0A66C2]/35 bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2]/20",
  },
  {
    key: "youtube",
    label: "YouTube",
    Icon: YoutubeIcon,
    activeClassName: "border-[#FF0000]/35 bg-[#FF0000]/10 text-[#FF0000] hover:bg-[#FF0000]/20",
  },
  {
    key: "google",
    label: "Google",
    Icon: GoogleIcon,
    activeClassName: "border-[#4285F4]/35 bg-[#4285F4]/10 text-[#4285F4] hover:bg-[#4285F4]/20",
  },
];
