import React from 'react';
interface HeaderProps {
    activeSection: string;
    onNavigate: (section: string) => void;
}
declare const Header: React.FC<HeaderProps>;
export default Header;
