import { useState, useEffect } from 'react';

type Theme = 'cosmic-purple' | 'celestial-blue' | 'mystic-gold' | 'lunar-silver' | 'solar-orange';

const themes = [
  { id: 'cosmic-purple', name: 'Cosmic Purple', color: '#a855f7' },
  { id: 'celestial-blue', name: 'Celestial Blue', color: '#3b82f6' },
  { id: 'mystic-gold', name: 'Mystic Gold', color: '#f59e0b' },
  { id: 'lunar-silver', name: 'Lunar Silver', color: '#6b7280' },
  { id: 'solar-orange', name: 'Solar Orange', color: '#f97316' },
] as const;

export default function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState<Theme>('cosmic-purple');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setCurrentTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, []);

  const changeTheme = (theme: Theme) => {
    setCurrentTheme(theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
        style={{
          backgroundColor: 'var(--theme-bg-secondary)',
          border: '1px solid var(--theme-border)',
          color: 'var(--theme-text)',
        }}
      >
        <span className="w-5 h-5 rounded-full" style={{ backgroundColor: themes.find(t => t.id === currentTheme)?.color }} />
        <span className="text-sm font-medium">
          {themes.find(t => t.id === currentTheme)?.name}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="absolute top-full mt-2 right-0 rounded-lg shadow-lg overflow-hidden z-50"
          style={{
            backgroundColor: 'var(--theme-bg-secondary)',
            border: '1px solid var(--theme-border)',
            minWidth: '200px',
          }}
        >
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => changeTheme(theme.id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors"
              style={{
                backgroundColor: currentTheme === theme.id ? 'var(--theme-accent)' : 'transparent',
                color: 'var(--theme-text)',
              }}
              onMouseEnter={(e) => {
                if (currentTheme !== theme.id) {
                  e.currentTarget.style.backgroundColor = 'var(--theme-accent-hover)';
                  e.currentTarget.style.opacity = '0.5';
                }
              }}
              onMouseLeave={(e) => {
                if (currentTheme !== theme.id) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.opacity = '1';
                }
              }}
            >
              <span className="w-5 h-5 rounded-full" style={{ backgroundColor: theme.color }} />
              <span className="text-sm font-medium">{theme.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}