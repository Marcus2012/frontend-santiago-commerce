import {
  Award,
  BookOpen,
  Church,
  CreditCard,
  Cross,
  HandHeart,
  Headset,
  Medal,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import type { BrandIconName } from "@/config/brands/garpe";

function RosaryIcon({ size, strokeWidth }: { size: number; strokeWidth: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.5" r="5.8" strokeDasharray="0.1 2.6" strokeWidth={strokeWidth * 2.2} />
      <path d="M12 14.6v7.4M9.4 17.6h5.2" />
    </svg>
  );
}

export function BrandIcon({
  name,
  size = 22,
  strokeWidth = 1.5,
}: {
  name: BrandIconName;
  size?: number;
  strokeWidth?: number;
}) {
  const props = { size, strokeWidth, "aria-hidden": true as const };
  switch (name) {
    case "shield":
      return <ShieldCheck {...props} />;
    case "truck":
      return <Truck {...props} />;
    case "award":
      return <Award {...props} />;
    case "card":
      return <CreditCard {...props} />;
    case "headset":
      return <Headset {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "book":
      return <BookOpen {...props} />;
    case "heart-hand":
      return <HandHeart {...props} />;
    case "medal":
      return <Medal {...props} />;
    case "statue":
      return <Church {...props} />;
    case "rosary":
      return <RosaryIcon size={size} strokeWidth={strokeWidth} />;
    case "cross":
    default:
      return <Cross {...props} />;
  }
}
