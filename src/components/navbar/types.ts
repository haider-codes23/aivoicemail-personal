
import { ReactNode } from "react";

export interface MenuItem {
  title: string;
  url: string;
  target?: string;
  items?: {
    title: string;
    description?: string;
    url: string;
    icon?: ReactNode;
  }[];
}

export interface MenuItemProps {
  item: MenuItem;
}
