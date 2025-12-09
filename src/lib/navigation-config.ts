import {
  LayoutDashboard,
  Users,
  Building2,
  Wallet,
  Gift,
  ShoppingCart,
  Tag,
  Settings,
  FileText,
  Plus,
  FileDown,
  Trash2,
  Edit,
  Package,
  LucideIcon,
} from "lucide-react";
import { PermissionAction } from "@/types/auth";
import { useParams } from "next/navigation";

export interface NavItem {
  title: string;
  href: string;
  icon?: LucideIcon;
  module: string;
  permission?: PermissionAction;
  children?: NavItem[];
  badge?: string | number;
}

export interface ActionItem {
  title: string;
  icon: LucideIcon;
  permission: PermissionAction;
  variant?: "default" | "destructive" | "outline" | "secondary";
  onClick?: () => void;
}

// Main navigation items - visible if user has ANY permission for the module
export const navConfig: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard/home",
    icon: LayoutDashboard,
    module: "ACCOUNT", // or create DASHBOARD module
  },
  {
    title: "Customers",
    href: "/dashboard/customers",
    icon: Users,
    module: "CUSTOMER",
  },
  {
    title: "Brands",
    href: "#",
    icon: Building2,
    module: "BRAND",
    children: [
      {
        title: "Brands",
        href: "/dashboard/brands",
        module: "BRAND",
      },
      {
        title: "Brand Requests",
        href: "/dashboard/brands/requests",
        module: "BRAND",
      },
      {
        title: "Manage Subcriptions",
        href: "/dashboard/brands/subscriptions",
        module: "BRAND",
      },
    ],
  },
  {
    title: "Branches",
    href: "/dashboard/branches",
    icon: Building2,
    module: "BRANCHES",
  },
  {
    title: "Menu",
    href: "#",
    icon: Building2,
    module: "BRAND",
    children: [
      {
        title: "Menu Category",
        href: "/dashboard/menu/categories",
        module: "BRAND",
      },
      {
        title: "Add-On Groups",
        href: "/dashboard/menu/add-on-groups",
        module: "BRAND",
      },
    ],
  },
  {
    title: "Products",
    href: "/dashboard/products",
    icon: Package,
    module: "BRAND",
  },
  {
    title: "Orders",
    href: "/dashboard/orders",
    icon: ShoppingCart,
    module: "ORDERS",
  },
  {
    title: "Offers",
    href: "/dashboard/offers",
    icon: Tag,
    module: "OFFERS",
  },
  {
    title: "Rewards",
    href: "/dashboard/rewards",
    icon: Gift,
    module: "REWARDS",
  },
  {
    title: "Wallet",
    href: "/dashboard/wallet",
    icon: Wallet,
    module: "WALLET",
  },
  {
    title: "Support Requests",
    href: "/dashboard/support-requests",
    icon: FileText,
    module: "SUPPORT-REQUEST",
  },
  {
    title: "Staff",
    href: "/dashboard/staff",
    icon: Users,
    module: "ACCOUNT",
  },
  {
    title: "CMS",
    href: "#",
    icon: FileText,
    module: "CMS",
    children: [
      {
        title: "Occupation Manager",
        href: "/dashboard/cms/occupations-manager",
        module: "CMS",
      },
      {
        title: "Contact Manager",
        href: "/dashboard/cms/contact-manager",
        module: "CMS",
      },
      {
        title: "Page Manager",
        href: "/dashboard/cms/page-manager",
        module: "CMS",
      },
      {
        title: "Brand Category Manager",
        href: "/dashboard/cms/brand-category-manager",
        module: "CMS",
      },
      {
        title: "Offer Types Manager",
        href: "/dashboard/cms/offer-types-manager",
        module: "CMS",
      },
      {
        title: "Banner Manager",
        href: "/dashboard/cms/banner-manager",
        module: "CMS",
      },
    ],
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    module: "ACCOUNT",
    children: [
      {
        title: "General",
        href: "/dashboard/settings/general",
        module: "ACCOUNT",
        permission: "READ",
      },
      {
        title: "Users",
        href: "/dashboard/settings/users",
        module: "ACCOUNT",
        permission: "EDIT",
      },
      {
        title: "Roles",
        href: "/dashboard/settings/roles",
        module: "ACCOUNT",
        permission: "CREATE",
      },
    ],
  },
];

// Module-specific actions
export const moduleActions: Record<string, ActionItem[]> = {
  CUSTOMER: [
    { title: "Add Customer", icon: Plus, permission: "CREATE" },
    { title: "Export", icon: FileDown, permission: "EXPORT" },
  ],
  ORDERS: [
    { title: "Create Order", icon: Plus, permission: "CREATE" },
    { title: "Export Orders", icon: FileDown, permission: "EXPORT" },
  ],
  BRAND: [
    { title: "Add Brand", icon: Plus, permission: "CREATE" },
    { title: "Export", icon: FileDown, permission: "EXPORT" },
  ],
  BRANCHES: [
    { title: "Add Branch", icon: Plus, permission: "CREATE" },
    { title: "Export", icon: FileDown, permission: "EXPORT" },
  ],
  OFFERS: [{ title: "Create Offer", icon: Plus, permission: "CREATE" }],
  REWARDS: [{ title: "Create Reward", icon: Plus, permission: "CREATE" }],
  CMS: [{ title: "Create Content", icon: Plus, permission: "CREATE" }],
};

// Row-level actions
export const rowActions: ActionItem[] = [
  { title: "Edit", icon: Edit, permission: "EDIT", variant: "outline" },
  {
    title: "Delete",
    icon: Trash2,
    permission: "DELETE",
    variant: "destructive",
  },
];

export const useNavConfig = () => {
  const params = useParams();
  const locale = params.locale || "en";

  // Add locale prefix to all navigation items
  const localizedNavConfig = navConfig.map((item) => ({
    ...item,
    href: `/${locale}${item.href}`,
    children: item.children?.map((child) => ({
      ...child,
      href: `/${locale}${child.href}`,
    })),
  }));

  return localizedNavConfig;
};

// Helper to get a single localized path
export const useLocalizedPath = (path: string) => {
  const params = useParams();
  const locale = params.locale || "en";
  return `/${locale}${path}`;
};
