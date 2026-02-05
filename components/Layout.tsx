import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { SkipLink } from './SkipLink';

/**
 * Layout Component
 *
 * Main application layout with sidebar, header, and content area.
 * Includes accessibility features like skip link for keyboard navigation.
 */
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* Skip link for keyboard navigation - appears on Tab */}
      <SkipLink targetId="main-content" />

      <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
        {/* Sidebar navigation */}
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header with search and user menu */}
          <Header setSidebarOpen={setSidebarOpen} />

          {/* Main content area */}
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 lg:p-8 print:p-0 print:bg-white print:overflow-visible focus:outline-none"
            role="main"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
};

export default Layout;
