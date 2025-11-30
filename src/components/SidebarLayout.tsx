import { ReactNode } from 'react';
import Navbar from './Navbar';

interface SidebarLayoutProps {
  children: ReactNode;
  sidebarPosition?: 'left' | 'right';
  showNavbar?: boolean;
}

const SidebarLayout = ({ 
  children, 
  sidebarPosition = 'left',
  showNavbar = true 
}: SidebarLayoutProps) => {
  // Dynamic margin for content area - starts collapsed (80px width)
  const marginClass = sidebarPosition === 'left' ? 'md:ml-20' : 'md:mr-20';
  
  return (
    <div className="min-h-screen bg-gray-50">
      {showNavbar && <Navbar position={sidebarPosition} />}
      
      {/* Main content area */}
      <div className={`${showNavbar ? marginClass : ''} transition-all duration-300`}>
        {/* Mobile top padding to account for mobile navbar */}
        <div className={`${showNavbar ? 'pt-16 md:pt-0' : ''}`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default SidebarLayout;
