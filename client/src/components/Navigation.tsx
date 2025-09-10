import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "./ThemeProvider";
import { Button } from "@/components/ui/button";
import { Bell, Brain, Menu, Moon, Sun, AlertTriangle, Calendar, MessageCircle, Check } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function Navigation() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();
  
  // Mock notifications - in a real app, this would come from an API
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "session",
      title: "Session Reminder",
      message: "Your counseling session with Prachi Sharma is in 30 minutes",
      time: "30 min ago",
      read: false,
      icon: Calendar
    },
    {
      id: 2,
      type: "forum",
      title: "New Forum Reply",
      message: "Someone replied to your post about managing study stress",
      time: "2 hours ago",
      read: false,
      icon: MessageCircle
    },
    {
      id: 3,
      type: "alert",
      title: "Wellness Check",
      message: "Don't forget to log your mood for today",
      time: "4 hours ago",
      read: true,
      icon: AlertTriangle
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (notificationId: number) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  if (!user) return null;

  const getNavLinks = () => {
    switch (user.role) {
      case "student":
        return [
          { href: "/dashboard", label: "Dashboard" },
          { href: "/journal", label: "Journal" },
          { href: "/community", label: "Community" },
          { href: "/sessions", label: "Sessions" },
          { href: "/resources", label: "Resources" },
        ];
      case "counselor":
        return [
          { href: "/counselor", label: "Dashboard" },
          { href: "/sessions", label: "Sessions" },
          { href: "/alerts", label: "Alerts" },
          { href: "/resources", label: "Resources" },
        ];
      case "administrator":
        return [
          { href: "/admin", label: "Dashboard" },
          { href: "/analytics", label: "Analytics" },
          { href: "/users", label: "Users" },
          { href: "/content", label: "Content" },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 card-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <Link href="/dashboard" className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Brain className="text-primary-foreground text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">NeuroNova</h1>
              <p className="text-xs text-muted-foreground">Mental Wellness Platform</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`font-medium transition-colors pb-4 ${
                  location === link.href
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`nav-link-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Controls */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="theme-toggle"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" data-testid="notifications-button">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between px-3 py-2">
                  <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
                  {unreadCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                      onClick={markAllAsRead}
                      data-testid="mark-all-read"
                    >
                      Mark all read
                    </Button>
                  )}
                </div>
                <DropdownMenuSeparator />
                {notifications.length > 0 ? (
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map((notification) => {
                      const IconComponent = notification.icon;
                      return (
                        <DropdownMenuItem 
                          key={notification.id}
                          className={`flex items-start space-x-3 p-3 cursor-pointer ${
                            !notification.read ? 'bg-muted/30' : ''
                          }`}
                          onClick={() => markAsRead(notification.id)}
                          data-testid={`notification-${notification.id}`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            notification.type === 'session' ? 'bg-blue-100 dark:bg-blue-900/20' :
                            notification.type === 'forum' ? 'bg-green-100 dark:bg-green-900/20' :
                            'bg-orange-100 dark:bg-orange-900/20'
                          }`}>
                            <IconComponent className={`h-4 w-4 ${
                              notification.type === 'session' ? 'text-blue-600 dark:text-blue-400' :
                              notification.type === 'forum' ? 'text-green-600 dark:text-green-400' :
                              'text-orange-600 dark:text-orange-400'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-sm text-foreground truncate">
                                {notification.title}
                              </p>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-primary rounded-full ml-2 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {notification.time}
                            </p>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-3 py-8 text-center">
                    <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications</p>
                  </div>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="justify-center text-center text-primary" data-testid="view-all-notifications">
                  View all notifications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Profile */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2" data-testid="user-menu">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src="" />
                    <AvatarFallback>
                      {user.firstName[0]}{user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium hidden sm:block">
                    {user.firstName} {user.lastName}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={logout} data-testid="logout-button">
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
