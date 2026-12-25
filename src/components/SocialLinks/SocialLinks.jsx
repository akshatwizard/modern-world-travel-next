import { FaFacebookF, FaInstagram, FaThreads, FaYoutube } from "react-icons/fa6";
import { SOCIAL } from "@/lib/social";

const ICONS = { Instagram: FaInstagram, Facebook: FaFacebookF, YouTube: FaYoutube, Threads: FaThreads };

/** One icon link per social media page. The parent sets the layout. */
export default function SocialLinks({ className, size = 18, color }) {
  return SOCIAL.map(({ name, url }) => {
    const Icon = ICONS[name];
    return (
      <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Modern World Travel on ${name}`} className={className}>
        <Icon size={size} color={color} aria-hidden="true" />
      </a>
    );
  });
}
