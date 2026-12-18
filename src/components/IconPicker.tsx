import {
  BookOpen,
  Briefcase,
  Camera,
  Code2,
  Coffee,
  Compass,
  Cpu,
  Film,
  Globe,
  Heart,
  Link2,
  Linkedin,
  Mail,
  Mountain,
  Music,
  Palette,
  PenTool,
  Phone,
  Plane,
  Share2,
  Star,
  Video,
  Youtube,
  Facebook,
  Github,
} from 'lucide-react';
import { BrandGlyph } from './BrandIcons';

export const SOCIAL_PLATFORM_PRESETS = [
  { key: 'instagram', name: 'Instagram', icon: 'instagram', color: '#E1306C' },
  { key: 'facebook', name: 'Facebook', icon: 'facebook', color: '#1877F2' },
  { key: 'snapchat', name: 'Snapchat', icon: 'snapchat', color: '#FFFC00' },
  { key: 'tiktok', name: 'TikTok', icon: 'tiktok', color: '#25F4EE' },
  { key: 'youtube', name: 'YouTube', icon: 'youtube', color: '#FF0000' },
  { key: 'x', name: 'X', icon: 'x', color: '#E7E7E7' },
  { key: 'telegram', name: 'Telegram', icon: 'telegram', color: '#26A5E4' },
  { key: 'whatsapp', name: 'WhatsApp', icon: 'whatsapp', color: '#25D366' },
  { key: 'linkedin', name: 'LinkedIn', icon: 'linkedin', color: '#0A66C2' },
  { key: 'github', name: 'GitHub', icon: 'github', color: '#A69C8A' },
  { key: 'custom', name: 'منصة مخصصة', icon: 'globe', color: '#C9A45C' },
];

export const INTEREST_ICON_KEYS = [
  'compass', 'book', 'camera', 'code', 'music', 'palette',
  'coffee', 'plane', 'film', 'pen', 'heart', 'globe',
  'star', 'briefcase', 'cpu', 'mountain',
];

export function renderPlatformIcon(key: string, className = 'w-5 h-5') {
  switch (key.toLowerCase()) {
    case 'instagram':
      return <BrandGlyph name="instagram" className={className} />;
    case 'snapchat':
      return <BrandGlyph name="snapchat" className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'x':
    case 'twitter':
      return <BrandGlyph name="x" className={className} />;
    case 'telegram':
      return <BrandGlyph name="telegram" className={className} />;
    case 'whatsapp':
      return <BrandGlyph name="whatsapp" className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'github':
      return <Github className={className} />;
    case 'tiktok':
      return <BrandGlyph name="tiktok" className={className} />;
    case 'video':
      return <Video className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'link':
      return <Link2 className={className} />;
    case 'share':
      return <Share2 className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export function renderInterestIcon(key: string, className = 'w-5 h-5') {
  switch (key.toLowerCase()) {
    case 'book':
      return <BookOpen className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'pen':
      return <PenTool className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    default:
      return <Compass className={className} />;
  }
}
