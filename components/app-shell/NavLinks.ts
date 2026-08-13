import {
  Banknote,
  Briefcase,
  Calculator,
  CreditCard,
  LayoutDashboard,
  LineChart,
  PiggyBank,
  Settings,
  Target,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard, primary: true },
  { href: "/accounts", label: "Accounts", icon: Wallet, primary: true },
  { href: "/liabilities", label: "Liabilities & EMIs", icon: CreditCard, primary: true },
  { href: "/goals", label: "Goals", icon: Target, primary: true },
  { href: "/income-sources", label: "Income Sources", icon: Banknote },
  { href: "/career-growth", label: "Salary Growth", icon: Briefcase },
  { href: "/investments", label: "Investments", icon: TrendingUp },
  { href: "/projections", label: "Projections", icon: LineChart, primary: true },
  { href: "/passive-income", label: "Passive Income", icon: PiggyBank },
  { href: "/calculators", label: "Calculators", icon: Calculator },
  { href: "/settings", label: "Settings", icon: Settings },
];
