import { LayoutDashboard, Receipt, CheckSquare, CreditCard, ListTodo, Target, Shield, Dumbbell, LogOut, Briefcase, User, GraduationCap, Trophy, History, CalendarCheck, Flame, TimerIcon, Medal, LayoutGrid, Map as MapIcon, FileSpreadsheet } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const items = [
  { title: "Tableau de bord", url: "/", icon: LayoutDashboard },
  { title: "Dépenses & Revenus", url: "/depenses", icon: Receipt },
  { title: "Crédits", url: "/credits", icon: CreditCard },
  { title: "Objectifs & Tâches", url: "/objectifs", icon: Target },
  { title: "Mission & boutons", url: "/mission-boutons", icon: LayoutGrid },
  { title: "Suivi goals 2027", url: "/goals-2027", icon: Medal },
  { title: "Sunday check", url: "/sunday-check", icon: CalendarCheck },
  { title: "Cabinet", url: "/cabinet", icon: Briefcase },
  { title: "Roadmap cabinet 2027", url: "/roadmap-cabinet", icon: MapIcon },
  { title: "Moi-même", url: "/moi-meme", icon: User },
  { title: "Apprentissage", url: "/apprentissage", icon: GraduationCap },
  { title: "Discipline", url: "/discipline", icon: Shield },
  { title: "Sport & Nutrition", url: "/sport", icon: Dumbbell },
  { title: "Performances Sport", url: "/performances-sport", icon: Trophy },
  { title: "Responsabilités & vie", url: "/responsabilites", icon: CalendarCheck },
  { title: "Historique", url: "/historique", icon: History },
  { title: "Export Excel", url: "/export", icon: FileSpreadsheet },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { signOut, user } = useAuth();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold tracking-wider uppercase">
            {!collapsed && "Précision"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent/50" activeClassName="bg-sidebar-accent text-sidebar-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-2">
        {!collapsed && user && (
          <p className="text-xs text-muted-foreground truncate px-2 mb-1">{user.email}</p>
        )}
        <Button variant="ghost" size="sm" onClick={signOut} className="w-full justify-start text-muted-foreground hover:text-foreground">
          <LogOut className="mr-2 h-4 w-4" />
          {!collapsed && "Déconnexion"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
