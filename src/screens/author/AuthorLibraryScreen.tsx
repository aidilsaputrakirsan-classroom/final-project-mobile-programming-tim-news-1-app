import React from 'react';

// Mengimpor navigator tumpukan khusus untuk fitur perpustakaan
import LibraryStackNavigator from '../../navigation/LibraryStackNavigator';

// Komponen layar yang berfungsi sebagai wadah untuk Library Stack Navigator bagi penulis
const AuthorLibraryScreen = () => {
  return <LibraryStackNavigator />;
};

// Mengekspor komponen layar perpustakaan penulis
export default AuthorLibraryScreen;