"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SidebarContextProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isMobileOpen: boolean;
  setIsMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SidebarContext = React.createContext<SidebarContextProps | undefined>(undefined);

const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = React.useState(true);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  return (
    <SidebarContext.Provider value={{ isOpen, setIsOpen, isMobileOpen, setIsMobileOpen }}>
      <TooltipProvider>{children}</TooltipProvider>
    </SidebarContext.Provider>
  );
};

const useSidebar = () => {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

const sidebarVariants = cva(
  "hidden lg:flex h-full flex-col border-r border-border bg-card text-card-foreground transition-all duration-200 ease-in-out shrink-0",
  {
    variants: {
      state: {
        open: "w-72",
        closed: "w-[72px]",
      },
    },
    defaultVariants: {
      state: "open",
    },
  }
);

interface SidebarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof sidebarVariants> {}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  ({ className, children, ...props }, ref) => {
    const { isOpen, isMobileOpen, setIsMobileOpen } = useSidebar();

    return (
      <>
        {/* Escritorio */}
        <aside
          ref={ref}
          data-tour="sidebar"
          className={cn(sidebarVariants({ state: isOpen ? "open" : "closed" }), className)}
          {...props}
        >
          <div className="flex h-full flex-col">{children}</div>
        </aside>

        {/* Móvil y Tablet (Drawer) */}
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetContent side="left" className="w-72 p-0 bg-card text-card-foreground">
            <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
            <SidebarContext.Provider
              value={{ isOpen: true, setIsOpen: () => {}, isMobileOpen, setIsMobileOpen }}
            >
              <div className="flex h-full flex-col">{children}</div>
            </SidebarContext.Provider>
          </SheetContent>
        </Sheet>
      </>
    );
  }
);
Sidebar.displayName = "Sidebar";

const SidebarToggle = ({ className }: { className?: string }) => {
  const { isOpen, setIsOpen } = useSidebar();

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "hidden lg:inline-flex h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground",
            className
          )}
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Colapsar barra lateral" : "Expandir barra lateral"}
        >
          {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={5}>
        {isOpen ? "Colapsar menú" : "Expandir menú"}
      </TooltipContent>
    </Tooltip>
  );
};
SidebarToggle.displayName = "SidebarToggle";

const SidebarHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { isOpen } = useSidebar();
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col border-b border-border px-4 py-3.5",
          !isOpen && "items-center px-2",
          className
        )}
        {...props}
      />
    );
  }
);
SidebarHeader.displayName = "SidebarHeader";

const SidebarNavHeaderTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen } = useSidebar();
  if (!isOpen) return null;
  return (
    <p ref={ref} className={cn(className)} {...props}>
      {children}
    </p>
  );
});
SidebarNavHeaderTitle.displayName = "SidebarNavHeaderTitle";

const SidebarBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex-1 overflow-y-auto overflow-x-hidden px-3 py-3", className)}
      {...props}
    />
  )
);
SidebarBody.displayName = "SidebarBody";

const SidebarFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("border-t border-border p-3", className)} {...props} />
  )
);
SidebarFooter.displayName = "SidebarFooter";

const SidebarNav = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <nav ref={ref} aria-label="Navegación principal" className={cn("flex flex-col gap-4", className)} {...props} />
  )
);
SidebarNav.displayName = "SidebarNav";

const SidebarNavMain = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-0.5", className)} {...props} />
  )
);
SidebarNavMain.displayName = "SidebarNavMain";

const SidebarSectionLabel = ({ children }: { children: React.ReactNode }) => {
  const { isOpen } = useSidebar();
  if (!isOpen) {
    return <div className="my-1.5 mx-auto h-px w-6 bg-border" />;
  }
  return (
    <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
      {children}
    </div>
  );
};

interface SidebarNavLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  active?: boolean;
  icon?: React.ElementType | React.ReactNode;
  label?: string;
  children?: React.ReactNode;
  legacyBehavior?: boolean;
}

const SidebarNavLink = React.forwardRef<HTMLAnchorElement, SidebarNavLinkProps>(
  ({ className, children, href, active, icon, label, onClick, ...props }, ref) => {
    const { isOpen, setIsMobileOpen } = useSidebar();

    const linkClasses = cn(
      "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150",
      active
        ? "bg-primary/10 text-primary font-semibold"
        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
      !isOpen && "justify-center w-10 h-10 p-0 mx-auto",
      className
    );

    let iconContent: React.ReactNode = null;
    if (icon) {
      if (React.isValidElement(icon)) {
        iconContent = icon;
      } else {
        const IconComponent = icon as React.ElementType;
        iconContent = (
          <IconComponent
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
            )}
          />
        );
      }
    }

    const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
      setIsMobileOpen(false);
      onClick?.(e);
    };

    const inner = (
      <>
        {active && isOpen && (
          <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-primary" />
        )}
        {iconContent}
        {isOpen && <span className="flex-1 truncate">{children || label}</span>}
      </>
    );

    if (!isOpen && (label || children)) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <Link ref={ref} href={href} className={linkClasses} onClick={handleClick} {...props}>
              {inner}
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>
            {label || children}
          </TooltipContent>
        </Tooltip>
      );
    }

    return (
      <Link ref={ref} href={href} className={linkClasses} onClick={handleClick} {...props}>
        {inner}
      </Link>
    );
  }
);
SidebarNavLink.displayName = "SidebarNavLink";

interface SidebarGroupContextProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const SidebarGroupContext = React.createContext<SidebarGroupContextProps | undefined>(undefined);

const useSidebarGroup = () => {
  const context = React.useContext(SidebarGroupContext);
  if (!context) {
    throw new Error("useSidebarGroup must be used within a SidebarGroup");
  }
  return context;
};

interface SidebarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  items: Omit<SidebarNavLinkProps, "children">[];
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ className, children, items, defaultOpen = false, ...props }, ref) => {
    const [isGroupOpen, setIsGroupOpen] = React.useState(defaultOpen);
    const { isOpen: isSidebarOpen, setIsMobileOpen } = useSidebar();

    React.useEffect(() => {
      if (defaultOpen) setIsGroupOpen(true);
    }, [defaultOpen]);

    if (!isSidebarOpen) {
      return (
        <div ref={ref} className={cn("flex flex-col items-center gap-0.5", className)} {...props}>
          {items.map((item, index) => {
            let itemIconContent: React.ReactNode = null;
            if (item.icon) {
              if (React.isValidElement(item.icon)) {
                itemIconContent = item.icon;
              } else {
                const IconComponent = item.icon as React.ElementType;
                itemIconContent = <IconComponent className="h-4 w-4" />;
              }
            }
            return (
              <Tooltip key={index} delayDuration={0}>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={cn(
                      buttonVariants({ variant: item.active ? "secondary" : "ghost", size: "icon" }),
                      "w-10 h-10 rounded-lg",
                      item.active && "bg-primary/10 text-primary"
                    )}
                  >
                    {itemIconContent}
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      );
    }

    return (
      <SidebarGroupContext.Provider value={{ isOpen: isGroupOpen, onOpenChange: setIsGroupOpen }}>
        <Collapsible open={isGroupOpen} onOpenChange={setIsGroupOpen} className={cn("space-y-0.5", className)} {...props}>
          <div ref={ref}>
            {children}
            <CollapsibleContent className="ml-3.5 pl-2.5 border-l border-border/80">
              {isGroupOpen && (
                <SidebarNavMain className="gap-0.5 py-1">
                  {items.map((item, index) => (
                    <SidebarNavLink key={index} {...item}>
                      {item.label}
                    </SidebarNavLink>
                  ))}
                </SidebarNavMain>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>
      </SidebarGroupContext.Provider>
    );
  }
);
SidebarGroup.displayName = "SidebarGroup";

const SidebarGroupHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { isOpen: isGroupOpen } = useSidebarGroup();
    return (
      <CollapsibleTrigger asChild>
        <div
          ref={ref}
          className={cn(
            "flex h-9 w-full cursor-pointer items-center justify-between rounded-lg px-3 text-[13px] font-medium transition-colors duration-150",
            isGroupOpen
              ? "bg-muted/80 text-foreground font-semibold"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            className
          )}
          {...props}
        >
          {children}
          <SidebarGroupChevron />
        </div>
      </CollapsibleTrigger>
    );
  }
);
SidebarGroupHeader.displayName = "SidebarGroupHeader";

interface SidebarGroupTitleProps extends React.HTMLAttributes<HTMLSpanElement> {
  icon?: React.ElementType | React.ReactNode;
}

const SidebarGroupTitle = React.forwardRef<HTMLSpanElement, SidebarGroupTitleProps>(
  ({ className, children, icon, ...props }, ref) => {
    let iconContent: React.ReactNode = null;
    if (icon) {
      if (React.isValidElement(icon)) {
        iconContent = icon;
      } else {
        const IconComponent = icon as React.ElementType;
        iconContent = <IconComponent className="h-4 w-4 shrink-0" />;
      }
    }
    return (
      <span ref={ref} className={cn("flex items-center gap-2.5 min-w-0", className)} {...props}>
        {iconContent}
        <span className="flex-1 truncate">{children}</span>
      </span>
    );
  }
);
SidebarGroupTitle.displayName = "SidebarGroupTitle";

const SidebarGroupChevron = () => {
  const { isOpen } = useSidebarGroup();
  return (
    <ChevronRight
      className={cn(
        "h-3.5 w-3.5 shrink-0 transform transition-transform duration-150 text-muted-foreground",
        isOpen && "rotate-90"
      )}
    />
  );
};
SidebarGroupChevron.displayName = "SidebarGroupChevron";

const SidebarGroupAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => (
  <Button ref={ref} variant="ghost" size="icon" className={cn("h-6 w-6", className)} {...props}>
    <MoreHorizontal className="h-4 w-4" />
  </Button>
));
SidebarGroupAction.displayName = "SidebarGroupAction";

export {
  SidebarProvider,
  useSidebar,
  Sidebar,
  SidebarHeader,
  SidebarBody,
  SidebarFooter,
  SidebarToggle,
  SidebarNav,
  SidebarNavHeaderTitle,
  SidebarNavMain,
  SidebarNavLink,
  SidebarSectionLabel,
  SidebarGroup,
  SidebarGroupHeader,
  SidebarGroupTitle,
  SidebarGroupAction,
};
