import React, { createContext, useState, useContext } from 'react';
import { Appearance } from 'react-native'; 
const COLORS = {
    darkest: '#EF88AD',   
    dark: '#A53860',     
    primary: '#000000ff',  
    light: '#3A0519',    
    white: '#FFFFFF',
    gray: '#CCCCCC',
};
const themeSchemes = {
    light: {
        background: '#F8F8F8', 
        text: COLORS.darkest,
        accent: COLORS.primary,
        inputBorder: COLORS.light,
    },
    dark: {
        background: COLORS.darkest, 
        text: COLORS.light,       
        accent: COLORS.primary,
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
  return (
    <ThemeContext.Provider value={{ themeName, toggleTheme, theme, COLORS }}>
      {children}
    </ThemeContext.Provider>
  );
};
export const useTheme = () => useContext(ThemeContext);