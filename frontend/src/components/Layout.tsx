import React from 'react';
import Header from './Header';
import Footer from './Footer';
import ProfileSetupModal from './ProfileSetupModal';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <ProfileSetupModal />
    </div>
  );
}
