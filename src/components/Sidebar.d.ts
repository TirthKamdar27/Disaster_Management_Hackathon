import React from 'react';
interface SidebarProps {
    activeSection: string;
    onSectionChange: (section: string) => void;
}
declare const Sidebar: React.FC<SidebarProps>;
export default Sidebar;
