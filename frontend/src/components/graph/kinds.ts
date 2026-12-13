import { ArrowLeftRight, Landmark, Mail, MapPin, Phone, Smartphone, Store, UserRound, Wallet, type LucideIcon } from "lucide-react";
import type { NodeKind } from "@/types";

export const KIND: Record<NodeKind, { label: string; icon: LucideIcon }> = {
  account: { label: "Account", icon: Wallet },
  person: { label: "Person", icon: UserRound },
  transaction: { label: "Transaction", icon: ArrowLeftRight },
  device: { label: "Device", icon: Smartphone },
  merchant: { label: "Merchant", icon: Store },
  beneficiary: { label: "Beneficiary", icon: Landmark },
  address: { label: "Address", icon: MapPin },
  email: { label: "Email", icon: Mail },
  phone: { label: "Phone", icon: Phone },
};
