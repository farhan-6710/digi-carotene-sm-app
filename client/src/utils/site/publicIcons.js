import {
  Activity,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

export function getServiceIcon(iconName) {
  switch (iconName) {
    case "Users":
      return Users;
    case "Layers":
      return Layers;
    case "Activity":
      return Activity;
    case "Flame":
      return Flame;
    default:
      return Sparkles;
  }
}

export function getPortalFeatureIcon(icon) {
  switch (icon) {
    case "Clock":
      return Clock;
    case "CheckCircle2":
      return CheckCircle2;
    case "Activity":
      return Activity;
    case "Layers":
      return Layers;
    case "UserRound":
      return UserRound;
    case "Flame":
      return Flame;
  }
}

export function getValueIcon(title) {
  if (title.includes("Client")) return Heart;
  if (title.includes("Data")) return Activity;
  return ShieldCheck;
}

export function getSectionIcon(title) {
  if (title.includes("approach")) return Sparkles;
  if (title.includes("Who")) return Users;
  return Layers;
}

export function getDashboardStatIcon(icon) {
  return icon === "UserRound" ? UserRound : Users;
}

export function getContactDetailIcon(icon) {
  switch (icon) {
    case "Mail":
      return Mail;
    case "Phone":
      return Phone;
    case "MessageCircle":
      return MessageCircle;
    case "MapPin":
      return MapPin;
    case "Clock":
      return Clock;
  }
}
