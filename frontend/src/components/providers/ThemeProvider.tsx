import { useEffect } from 'react';
import { useThemeStore } from '../../stores/themeStore';

const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const theme = useThemeStore((s) => s.theme);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    return <>{children}</>;
};

export default ThemeProvider;
