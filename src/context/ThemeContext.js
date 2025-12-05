import React, { createContext, useState, useContext } from 'react';
import { Appearance } from 'react-native'; 

const COLORS = {
    darkest: '#3A0519',   
    dark: '#670D2F',      
    primary: '#A53860',   
    light: '#EF88AD',     
    white: '#FFFFFF',
    gray: '#CCCCCC',
};

const themeSchemes = {
    light: {
        background: '#F8F8F8', 
        text: '#000000',
        accent: COLORS.primary,
        inputBorder: COLORS.light,
    },
    dark: {
        background: '#000000',        
        text: COLORS.light,           
        accent: COLORS.light,         
        inputBorder: COLORS.dark,
    },
};

const defaultColorScheme = 'light'; 
export const ThemeContext = createContext();
export const ThemeProvider = ({ children }) => {
  const [themeName, setThemeName] = useState(defaultColorScheme);
  const toggleTheme = () => {
    setThemeName(currentName => (currentName === 'light' ? 'dark' : 'light'));
  };
  const theme = themeSchemes[themeName]; 
  const isDarkMode = themeName === 'dark'; 
  return (
    <ThemeContext.Provider value={{ themeName, toggleTheme, theme, COLORS, isDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);