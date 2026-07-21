/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Menu, X, Leaf } from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: 'home' | 'about' | 'journal' | 'reading' | 'contact') => void;
  onBackToHome?: () => void;
}

export default function Header({ currentTab, setCurrentTab, onBackToHome }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const tabs: { id: 'home' | 'about' | 'journal' | 'reading' | 'contact'; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'journal', label: 'Journal' },
    { id: 'reading', label: 'Reading' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleTabClick = (tabId: 'home' | 'about' | 'journal' | 'reading' | 'contact') => {
    setCurrentTab(tabId);
    setIsOpen(false);
    if (tabId === 'home' && onBackToHome) {
      onBackToHome();
    }
    // Scroll to top when changing tabs
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-earth-sand/90 backdrop-blur-md border-b border-earth-beige/50 py-4 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
        {/* Brand/Logo */}
        <button
          onClick={() => handleTabClick('home')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
          id="btn-logo"
        >
          <div className="w-8 h-8 rounded-full bg-sage-light flex items-center justify-center text-sage-dark group-hover:bg-sage-medium group-hover:text-earth-sand transition-all duration-500">
            <Leaf size={16} className="transform group-hover:rotate-12 transition-transform duration-500" />
          </div>
          <div>
            <h1 className="font-serif text-lg sm:text-xl font-semibold tracking-wider text-earth-dark group-hover:text-sage-dark transition-colors duration-300">
              THE NATURE IN US
            </h1>
            <p className="font-mono text-[9px] uppercase tracking-widest text-sage-dark/70 -mt-0.5">
              A Journal of Regenerative Living
            </p>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                id={`nav-${tab.id}`}
                className={`relative py-1 font-sans text-sm tracking-wide font-medium transition-colors duration-300 focus:outline-none ${
                  isActive ? 'text-earth-dark' : 'text-sage-dark/60 hover:text-earth-dark'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-terracotta-medium rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Nav Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          id="btn-mobile-menu"
          className="md:hidden p-1.5 rounded-md hover:bg-earth-beige/30 text-earth-dark transition-colors focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-earth-sand border-b border-earth-beige px-6 py-6 shadow-sm flex flex-col gap-4 animate-fade-in z-50">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                id={`mobile-nav-${tab.id}`}
                className={`py-2 text-left font-sans text-base font-medium tracking-wide border-b border-earth-beige/20 focus:outline-none transition-colors ${
                  isActive ? 'text-terracotta-dark pl-2 border-l-2 border-l-terracotta-medium' : 'text-sage-dark/80 pl-0'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
