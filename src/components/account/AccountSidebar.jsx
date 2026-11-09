import React from "react";
import { User, Lock, ShoppingBag, Bell, MapPin } from "lucide-react";
import SettingsMenuButton from "./SettingsMenuButton";


const MENU_ITEMS = [
  { key: "General Profile", icon: User },
  { key: "Saved Addresses", icon: MapPin },
  { key: "Security & Password", icon: Lock },
  { key: "Order History", icon: ShoppingBag },
  { key: "Notifications", icon: Bell },
];

const AccountSidebar = ({ activeTab, onSelect }) => (
  <div className="w-full lg:w-1/4 space-y-3">
    {MENU_ITEMS.map(({ key, icon: Icon }) => (
      <SettingsMenuButton
        key={key}
        icon={<Icon size={20} />}
        label={key}
        active={activeTab === key}
        onClick={() => onSelect(key)}
      />
    ))}
  </div>
);

export default AccountSidebar;