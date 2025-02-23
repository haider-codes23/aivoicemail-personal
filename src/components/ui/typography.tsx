
import { cn } from "@/lib/utils"

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: "h1" | "h2" | "h3" | "h4" | "p" | "blockquote" | "list" | "inline" | "lead" | "large" | "small" | "muted";
  as?: keyof JSX.IntrinsicElements;
}

export function Typography({
  variant = "p",
  as,
  className,
  ...props
}: TypographyProps) {
  const Component = as || variant;

  return (
    <Component
      className={cn(
        // Base styles
        "text-foreground",
        // Variant styles
        {
          "scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl": variant === "h1",
          "scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0": variant === "h2",
          "scroll-m-20 text-2xl font-semibold tracking-tight": variant === "h3",
          "scroll-m-20 text-xl font-semibold tracking-tight": variant === "h4",
          "leading-7": variant === "p",
          "mt-6 border-l-2 pl-6 italic": variant === "blockquote",
          "my-6 ml-6 list-disc [&>li]:mt-2": variant === "list",
          "text-sm font-medium leading-none": variant === "inline",
          "text-xl text-muted-foreground": variant === "lead",
          "text-lg font-semibold": variant === "large",
          "text-sm font-medium leading-none": variant === "small",
          "text-sm text-muted-foreground": variant === "muted",
        },
        className
      )}
      {...props}
    />
  )
}
