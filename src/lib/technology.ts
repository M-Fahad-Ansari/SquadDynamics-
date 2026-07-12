import {
  Activity,
  Apple,
  Bot,
  Boxes,
  Cloud,
  Code2,
  Database,
  Landmark,
  Layers,
  LucideIcon,
  Radio,
  Server,
  Smartphone,
} from 'lucide-react';
import { Technology } from '@/types';

export const technologyIconMap: Record<Technology, LucideIcon> = {
  [Technology.BE]: Server,
  [Technology.AUTOMATION]: Bot,
  [Technology.WEB]: Code2,
  [Technology.IOS]: Apple,
  [Technology.ANDROID]: Smartphone,
  [Technology.DEVOPS]: Cloud,
  [Technology.SITECORE]: Layers,
  [Technology.FINACLE]: Landmark,
  [Technology.TIBCO]: Radio,
  [Technology.EDP]: Database,
  [Technology.RTS]: Activity,
  [Technology.FULL_STACK]: Boxes,
  [Technology.RUST]: Code2,
};

export const technologyLabelMap: Record<Technology, string> = {
  [Technology.BE]: 'Backend',
  [Technology.AUTOMATION]: 'Automation',
  [Technology.WEB]: 'Web',
  [Technology.IOS]: 'iOS',
  [Technology.ANDROID]: 'Android',
  [Technology.DEVOPS]: 'DevOps',
  [Technology.SITECORE]: 'Sitecore',
  [Technology.FINACLE]: 'Finacle',
  [Technology.TIBCO]: 'TIBCO',
  [Technology.EDP]: 'EDP',
  [Technology.RTS]: 'RTS',
  [Technology.FULL_STACK]: 'Full Stack',
  [Technology.RUST]: 'Rust',
};
