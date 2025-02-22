
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const LampContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-start overflow-hidden bg-slate-950 w-full rounded-md",
        className
      )}
    >
      {/* Decorative lamp elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 overflow-hidden">
          <div className="relative h-full w-full">
            <motion.div
              initial={{ opacity: 0.5, width: "8rem" }}
              whileInView={{ opacity: 1, width: "16rem" }}
              transition={{
                delay: 0.3,
                duration: 0.8,
                ease: "easeInOut",
              }}
              style={{
                backgroundImage: `conic-gradient(var(--conic-position), var(--tw-gradient-stops))`,
              }}
              className="absolute top-[12rem] right-1/2 h-28 overflow-visible w-[16rem] bg-gradient-conic from-primary via-transparent to-transparent text-white [--conic-position:from_70deg_at_center_top]"
            >
              <div className="absolute w-[100%] left-0 bg-slate-950 h-20 bottom-0 [mask-image:linear-gradient(to_top,white,transparent)]" />
              <div className="absolute w-20 h-[100%] left-0 bg-slate-950 bottom-0 [mask-image:linear-gradient(to_right,white,transparent)]" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0.5, width: "8rem" }}
              whileInView={{ opacity: 1, width: "16rem" }}
              transition={{
                delay: 0.3,
                duration: 0.8,
                ease: "easeInOut",
              }}
              style={{
                backgroundImage: `conic-gradient(var(--conic-position), var(--tw-gradient-stops))`,
              }}
              className="absolute top-[12rem] left-1/2 h-28 w-[16rem] bg-gradient-conic from-transparent via-transparent to-primary text-white [--conic-position:from_290deg_at_center_top]"
            >
              <div className="absolute w-20 h-[100%] right-0 bg-slate-950 bottom-0 [mask-image:linear-gradient(to_left,white,transparent)]" />
              <div className="absolute w-[100%] right-0 bg-slate-950 h-20 bottom-0 [mask-image:linear-gradient(to_top,white,transparent)]" />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content layer */}
      <div className="relative w-full">
        {children}
      </div>
    </div>
  );
};
