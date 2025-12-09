// Dark mode utility functions
export const getDarkMode = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('darkMode') === 'true';
  }
  return false;
};

export const setDarkMode = (enabled) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('darkMode', enabled.toString());
    if (enabled) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
};

export const initDarkMode = () => {
  if (typeof window !== 'undefined') {
    const isDark = getDarkMode();
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }
};

