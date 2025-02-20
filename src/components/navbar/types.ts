
import { ReactElement } from "react";

export interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: ReactElement;
  items?: MenuItem[];
}

export interface MenuItemProps {
  item: MenuItem;
}
