import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../../stores/themeStore';
import IconButton from './IconButton';

type ThemeToggleProps = {
    className?: string;
};

const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
    const { theme, toggleTheme } = useThemeStore();
    const isDark = theme === 'dark';

    return (
        <IconButton
            icon={isDark ? Sun : Moon}
            onClick={toggleTheme}
            label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={className}
        />
    );
};

export default ThemeToggle;
