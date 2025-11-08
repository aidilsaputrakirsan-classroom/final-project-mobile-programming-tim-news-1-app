// src/context/ThemeContext.js (Contoh Revisi)

import React, { createContext, useState, useContext } from 'react';
import { Appearance } from 'react-native'; 

// Definisikan Palet Warna Anda
const COLORS = {
    darkest: '#EF88AD',   // Background Dark Mode
    dark: '#A53860',     // Dark text/icon/button color
    primary: '#3A0519',  // Pink tua (Aksen)
    light: '#3A0519',    // Pink terang (Teks Light Mode)
    white: '#FFFFFF',
    gray: '#CCCCCC',
};

// Objek yang mendefinisikan skema warna Light dan Dark Custom Anda
const themeSchemes = {
    light: {
        background: '#F8F8F8', // Abu-abu terang/Putih
        text: COLORS.darkest,
        accent: COLORS.primary,
        inputBorder: COLORS.light,
    },
    dark: {
        background: COLORS.darkest, // <<< PINK GELAP / #3A0519
        text: COLORS.light,       // Teks menjadi pink terang
        accent: COLORS.primary,
        inputBorder: COLORS.dark,
    },
};

// Default ke Light Mode (bukan mengikuti sistem)
const defaultColorScheme = 'light'; // Fix: Always start with light mode

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeName, setThemeName] = useState(defaultColorScheme);

  const toggleTheme = () => {
    setThemeName(currentName => (currentName === 'light' ? 'dark' : 'light'));
  };

  const theme = themeSchemes[themeName]; // Ambil objek skema warna yang aktif

  // Mengirimkan state, fungsi toggle, dan objek warna
  return (
    <ThemeContext.Provider value={{ themeName, toggleTheme, theme, COLORS }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);