import { garpeBrand, type BrandConfig } from "@/config/brands/garpe";
import { publicEnv } from "@/config/env.public";

const brands: Readonly<Record<string, BrandConfig>> = {
  garpe: garpeBrand,
};

const activeBrand = brands[publicEnv.brandId] ?? garpeBrand;

function formatPhone(digits: string): string {
  if (digits.startsWith("51") && digits.length === 11) {
    return `+51 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return `+${digits}`;
}

export const storefront = {
  ...activeBrand,
  whatsapp: publicEnv.whatsappNumber,
  whatsappLabel: publicEnv.whatsappNumber ? formatPhone(publicEnv.whatsappNumber) : null,
  activeHighlights: activeBrand.highlights.filter((h) => h.enabled),
};
