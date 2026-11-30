import {
  Globe, BarChart3, Mic, Languages, Wrench, PenTool, Music, Podcast,
  Gamepad2, Palette, TrendingUp, Video, Bot, Plug, Sparkles, Clock, Target,
  Image, Search, Menu, BarChart, Sticker, MessageCircle, ScanLine, Utensils,
  ShoppingCart, Workflow, Smartphone, Cpu, QrCode, Wand2, Layers,
  Rocket, Figma, ClipboardCheck,
  type LucideIcon,
} from 'lucide-react';

const map: Record<string, LucideIcon> = {
  Globe,
  BarChart3,
  Mic,
  Languages,
  Wrench,
  PenTool,
  Music,
  Podcast,
  Gamepad2,
  Palette,
  TrendingUp,
  Video,
  Bot,
  Plug,
  Sparkles,
  Clock,
  Target,
  Image,
  Search,
  Menu,
  BarChart,
  Sticker,
  MessageCircle,
  ScanLine,
  Utensils,
  ShoppingCart,
  Workflow,
  Smartphone,
  Cpu,
  QrCode,
  Wand2,
  Layers,
  Rocket,
  Figma,
  ClipboardCheck,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = map[name] ?? Layers;
  return <Cmp className={className} />;
}
