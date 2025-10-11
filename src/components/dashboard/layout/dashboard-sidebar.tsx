// src/components/layout/app-sidebar.tsx
"use client";

import * as React from "react";
import { ChevronRight, Search, LogOut, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { navConfig } from "@/lib/navigation-config";
import { useAuthStore } from "@/store/auth-store";
import { useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavConfig } from "@/lib/navigation-config";

export function DashboardSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const hasAnyModulePermission = useAuthStore(
    (state) => state.hasAnyModulePermission,
  );
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const { mutate: logout } = useLogout();
  const navConfig = useNavConfig();

  const [searchQuery, setSearchQuery] = React.useState("");

  // Filter navigation items based on permissions
  const visibleNavItems = React.useMemo(() => {
    return navConfig
      .filter((item) => {
        // Check if user has any permission for the module
        if (!hasAnyModulePermission(item.module)) return false;

        // Filter children if they exist
        if (item.children) {
          const visibleChildren = item.children.filter((child) => {
            if (child.permission) {
              return hasPermission(child.module, child.permission);
            }
            return hasAnyModulePermission(child.module);
          });

          // Update children with only visible ones
          item = { ...item, children: visibleChildren };

          // Don't show parent if no children are visible
          if (visibleChildren.length === 0) return false;
        }

        return true;
      })
      .map((item) => ({
        ...item,
        isActive:
          pathname === item.href || pathname.startsWith(`${item.href}/`),
      }));
  }, [pathname, hasAnyModulePermission, hasPermission]);

  // Filter based on search
  const filteredNavItems = React.useMemo(() => {
    if (!searchQuery) return visibleNavItems;

    const query = searchQuery.toLowerCase();
    return visibleNavItems.filter((item) => {
      const itemMatches = item.title.toLowerCase().includes(query);

      if (item.children) {
        const matchingChildren = item.children.filter((child) =>
          child.title.toLowerCase().includes(query),
        );

        if (matchingChildren.length > 0) {
          return true;
        }
      }

      return itemMatches;
    });
  }, [visibleNavItems, searchQuery]);

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        {/* App Logo/Title */}
        <div className="flex items-center gap-2 px-2 py-4">
          <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
            <span className="text-sm font-semibold">D</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">Dashboard</span>
            <span className="text-muted-foreground text-xs">
              {user?.roles.join(", ") || "Loading..."}
            </span>
          </div>
        </div>

        {/* Search */}
        {/* <div className="px-2 pb-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search menu..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div> */}
      </SidebarHeader>

      <SidebarContent>
        {filteredNavItems.map((item, index) => {
          const hasChildren = item.children && item.children.length > 0;
          const Icon = item.icon;

          if (hasChildren) {
            return (
              <Collapsible
                key={`${item.module}-${index}`}
                defaultOpen={item.isActive}
                className="group/collapsible"
              >
                <SidebarGroup>
                  <SidebarGroupLabel
                    asChild
                    className="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <CollapsibleTrigger className="w-full">
                      <div className="flex items-center gap-2">
                        {Icon && <Icon className="h-4 w-4" />}
                        <span>{item.title}</span>
                      </div>
                      <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                    </CollapsibleTrigger>
                  </SidebarGroupLabel>
                  <CollapsibleContent>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {item?.children?.map((child) => (
                          <SidebarMenuItem key={child.href}>
                            <SidebarMenuButton
                              asChild
                              isActive={pathname === child.href}
                            >
                              <Link href={child.href}>{child.title}</Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </CollapsibleContent>
                </SidebarGroup>
              </Collapsible>
            );
          }

          return (
            <SidebarGroup key={`${item.module}-${index}`}>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={item.isActive}>
                      <Link href={item.href}>
                        {Icon && <Icon className="h-4 w-4" />}
                        <span>{item.title}</span>
                        {item.badge && (
                          <span className="bg-primary/10 text-primary ml-auto flex h-5 items-center rounded-full px-2 text-xs font-medium">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={""} alt={user?.name} />
                    <AvatarFallback>
                      {user?.name?.charAt(0).toUpperCase() ||
                        user?.email?.charAt(0).toUpperCase() ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-1 flex-col gap-0.5 text-left">
                    <span className="text-sm font-medium">
                      {user?.name || user?.email || "User"}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {user?.email || user?.id}
                    </span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width]"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => logout()}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
