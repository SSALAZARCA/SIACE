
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// Sidebar Context ---
interface SidebarContextProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SidebarContext = React.createContext<SidebarContextProps | undefined>(
  undefined
);

const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = React.useState(true); // Default to open

  return (
    <SidebarContext.Provider value={{ isOpen, setIsOpen }}>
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

// --- Sidebar Component ---
const sidebarVariants = cva(
  "flex h-full flex-col border-r bg-card text-card-foreground transition-all duration-300 ease-in-out shrink-0",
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
    const { isOpen } = useSidebar();

    return (
      <div
        ref={ref}
        className={cn(sidebarVariants({ state: isOpen ? "open" : "closed" }), "bg-card/80 backdrop-blur-2xl border-r border-white/10 shadow-xl", className)}
        {...props}
      >
        <div className="flex h-full flex-col">
          {children}
        </div>
      </div>
    );
  }
);
Sidebar.displayName = "Sidebar";

// --- Sidebar Toggle ---
const SidebarToggle = ({ className }: { className?: string }) => {
    const { isOpen, setIsOpen } = useSidebar();

    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn("h-8 w-8 text-muted-foreground hover:text-foreground", className)}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Colapsar barra lateral" : "Expandir barra lateral"}
          >
            {isOpen ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={5}>
          {isOpen ? "Colapsar" : "Expandir"}
        </TooltipContent>
      </Tooltip>
    );
  };
SidebarToggle.displayName = "SidebarToggle";


// --- Sidebar Header ---
const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen } = useSidebar();
  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center gap-2 border-b p-4",
        !isOpen && "justify-center",
        className
      )}
      {...props}
    />
  );
});
SidebarHeader.displayName = "SidebarHeader";

// --- Sidebar Nav Header Title ---
const SidebarNavHeaderTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen } = useSidebar();
  if (!isOpen) {
    return null;
  }
  return (
    <p
      ref={ref}
      className={cn(
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
});
SidebarNavHeaderTitle.displayName = "SidebarNavHeaderTitle";

// --- Sidebar Body ---
const SidebarBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex-1 overflow-y-auto overflow-x-hidden p-4", className)}
    {...props}
  />
));
SidebarBody.displayName = "SidebarBody";

// --- Sidebar Footer ---
const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("border-t p-4", className)}
    {...props}
  />
));
SidebarFooter.displayName = "SidebarFooter";

// --- Sidebar Nav ---
const SidebarNav = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <nav ref={ref} className={cn("flex flex-col mb-4", className)} {...props} />
));
SidebarNav.displayName = "SidebarNav";

// --- Sidebar Nav Main ---
const SidebarNavMain = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-1", className)} {...props} />
));
SidebarNavMain.displayName = "SidebarNavMain";

// --- Sidebar Nav Link ---
interface SidebarNavLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  active?: boolean;
  icon?: React.ElementType | React.ReactNode;
  label?: string;
  children?: React.ReactNode;
  legacyBehavior?: boolean;
}

const SidebarNavLink = React.forwardRef<
  HTMLAnchorElement,
  SidebarNavLinkProps
>(
  (
    { className, children, href, active, icon, label, legacyBehavior = true, ...props },
    ref
  ) => {
    const { isOpen } = useSidebar();

    const linkClasses = cn(
      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200 ease-in-out",
      "shadow-[0_2px_0_0_hsl(var(--primary)/0.1)] hover:shadow-[0_4px_0_0_hsl(var(--primary)/0.1)] hover:translate-y-[-2px]",
      "active:translate-y-[1px] active:shadow-[0_1px_0_0_hsl(var(--primary)/0.2)]",
      active ? "bg-primary/10 text-primary shadow-[0_1px_0_0_hsl(var(--primary)/0.2)] translate-y-[1px]" : "hover:bg-muted",
      !isOpen && "justify-center w-auto aspect-square p-0",
      className
    );
    

    let iconContent: React.ReactNode = null;
    if (icon) {
      if (React.isValidElement(icon)) {
        iconContent = icon;
      } else {
        const IconComponent = icon as React.ElementType;
        iconContent = <IconComponent className="h-4 w-4" />;
      }
    }

    const linkInnerContent = (
      <>
        {iconContent}
        {isOpen && <span className="flex-1 truncate text-sm">{children || label}</span>}
      </>
    );

    if (!isOpen && label) {
        return (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Link href={href} passHref legacyBehavior={legacyBehavior}>
                <a ref={ref} className={linkClasses} {...props}>
                  {linkInnerContent}
                </a>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={5}>
              {label || children}
            </TooltipContent>
          </Tooltip>
        );
    }

    return (
      <Link href={href} passHref legacyBehavior={legacyBehavior}>
        <a
          ref={ref}
          className={linkClasses}
          {...props}
        >
           {linkInnerContent}
        </a>
      </Link>
     );
  }
);
SidebarNavLink.displayName = "SidebarNavLink";


// --- Sidebar Group ---
interface SidebarGroupContextProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const SidebarGroupContext = React.createContext<
  SidebarGroupContextProps | undefined
>(undefined);

const useSidebarGroup = () => {
  const context = React.useContext(SidebarGroupContext);
  if (!context) {
    throw new Error("useSidebarGroup must be used within a SidebarGroup");
  }
  return context;
};

interface SidebarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  items: Omit<SidebarNavLinkProps, 'children'>[];
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ className, children, items, defaultOpen = false, ...props }, ref) => {
    const [isGroupOpen, setIsGroupOpen] = React.useState(defaultOpen);
    const { isOpen: isSidebarOpen } = useSidebar();

     if (!isSidebarOpen) {
         return (
            <div ref={ref} className={cn("flex flex-col items-center gap-1", className)} {...props}>
               {React.Children.map(children, child => {
                 if (React.isValidElement(child) && child.type === SidebarGroupHeader) {
                   const titleChild = React.Children.toArray(child.props.children).find(
                       (c: any) => React.isValidElement(c) && c.type === SidebarGroupTitle
                    ) as React.ReactElement | undefined;

                     if (titleChild && titleChild.props.icon) {
                        let groupIconContent: React.ReactNode = null;
                        if (React.isValidElement(titleChild.props.icon)) {
                            groupIconContent = titleChild.props.icon;
                        } else {
                            const IconComponent = titleChild.props.icon as React.ElementType;
                            groupIconContent = <IconComponent className="h-4 w-4" />;
                        }
                       return (
                            <Tooltip key="group-header-tooltip" delayDuration={0}>
                              <TooltipTrigger asChild>
                                 <Button variant="ghost" size="icon" className={cn(buttonVariants({ size: "sm" }), "w-9 h-9")}>
                                      {groupIconContent}
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent side="right" sideOffset={5}>
                                  {typeof titleChild.props.children === 'string' || React.isValidElement(titleChild.props.children) ? titleChild.props.children : ''}
                              </TooltipContent>
                            </Tooltip>
                        );
                     }
                 }
                return null;
              })}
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
                           <Link href={item.href} passHref legacyBehavior={item.legacyBehavior ?? true}>
                              <a className={cn(buttonVariants({ variant: item.active ? 'secondary' : 'ghost', size: 'sm' }), "w-9 h-9 px-0 flex items-center justify-center")}>
                                  {itemIconContent}
                              </a>
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent side="right" sideOffset={5}>
                            {item.label}
                          </TooltipContent>
                     </Tooltip>
                  )
                })}
            </div>
          );
      }

    return (
      <SidebarGroupContext.Provider
        value={{ isOpen: isGroupOpen, onOpenChange: setIsGroupOpen }}
      >
        <Collapsible
          open={isGroupOpen}
          onOpenChange={setIsGroupOpen}
          className={cn("space-y-1", className)}
          {...props}
        >
          <div ref={ref}>
            {children}
            <CollapsibleContent className="ml-4 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
              {isGroupOpen && (
                 <SidebarNavMain className="gap-1 py-1 border-l border-muted pl-3">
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


// --- Sidebar Group Header ---
const SidebarGroupHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen: isGroupOpen } = useSidebarGroup();
  return (
    <CollapsibleTrigger asChild>
      <div
        ref={ref}
        className={cn(
          "flex h-9 w-full cursor-pointer items-center justify-between rounded-md px-3 text-sm font-medium transition-all duration-200 ease-in-out",
          "shadow-[0_2px_0_0_hsl(var(--primary)/0.1)] hover:shadow-[0_4px_0_0_hsl(var(--primary)/0.1)] hover:translate-y-[-2px]",
          "active:translate-y-[1px] active:shadow-[0_1px_0_0_hsl(var(--primary)/0.2)]",
           isGroupOpen && "bg-primary/10 text-primary shadow-[0_1px_0_0_hsl(var(--primary)/0.2)] translate-y-[1px]",
          className
        )}
        {...props}
      >
        {children}
        <SidebarGroupChevron />
      </div>
    </CollapsibleTrigger>
  );
});
SidebarGroupHeader.displayName = "SidebarGroupHeader";

// --- Sidebar Group Title ---
interface SidebarGroupTitleProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  icon?: React.ElementType | React.ReactNode;
}

const SidebarGroupTitle = React.forwardRef<
  HTMLSpanElement,
  SidebarGroupTitleProps
>(({ className, children, icon, ...props }, ref) => {
  let iconContent: React.ReactNode = null;
  if (icon) {
    if (React.isValidElement(icon)) {
      iconContent = icon;
    } else {
      const IconComponent = icon as React.ElementType;
      iconContent = <IconComponent className="h-4 w-4" />;
    }
  }
  return (
    <span
      ref={ref}
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      {iconContent && (
        <span className="flex-shrink-0">
          {iconContent}
        </span>
      )}
      <span className="flex-1 truncate">{children}</span>
    </span>
  );
});
SidebarGroupTitle.displayName = "SidebarGroupTitle";


// --- Sidebar Group Chevron ---
const SidebarGroupChevron = () => {
  const { isOpen } = useSidebarGroup();
  return (
    <ChevronRight
      className={cn(
        "h-4 w-4 transform transition-transform duration-200 text-muted-foreground",
        isOpen ? "rotate-90" : ""
      )}
    />
  );
};
SidebarGroupChevron.displayName = "SidebarGroupChevron";

// --- Sidebar Group Action (e.g., for DropdownMenu) ---
const SidebarGroupAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => (
  <Button
    ref={ref}
    variant="ghost"
    size="icon"
    className={cn("h-6 w-6", className)}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" /> {}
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
  SidebarGroup,
  SidebarGroupHeader,
  SidebarGroupTitle,
  SidebarGroupAction,
};
