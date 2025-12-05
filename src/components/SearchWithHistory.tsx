import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

// tipe data (interface) untuk properti yang akan diterima komponen
interface SearchWithHistoryProps {
    placeholder: string;
    value: string;
    onChangeText: (text: string) => void;
    storageKey: string; 
    isDark?: boolean;
}

const SearchWithHistory: React.FC<SearchWithHistoryProps> = ({
    placeholder,
    value,
    onChangeText,
    storageKey,
    isDark = false, 
}) => {
    // Ambil info tema global (warna)
    const { theme, COLORS } = useTheme();
    
    // State untuk menyimpan daftar riwayat pencarian (array of string)
    const [searchHistory, setSearchHistory] = useState<string[]>([]);
    // State untuk mengontrol apakah riwayat pencarian muncul
    const [showHistory, setShowHistory] = useState(false);
    
    // ASYNSTORAGE

    // Muat riwayat pencarian saat komponen pertama kali muncul
    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            // Ambil data riwayat dari penyimpanan lokal (AsyncStorage)
            const history = await AsyncStorage.getItem(storageKey);
            if (history) {
                // Jika ada, ubah dari string JSON kembali ke array
                setSearchHistory(JSON.parse(history));
            }
        } catch (error) {
            console.error('Error loading search history:', error);
        }
    };

    // Simpan kata kunci pencarian ke riwayat
    const saveToHistory = async (query: string) => {
        if (!query.trim()) return; // Jangan simpan jika kosong
        try {
            // Tambahkan query baru ke awal, hapus duplikat, dan batasi 10 item
            const updatedHistory = [
                query,
                ...searchHistory.filter(item => item !== query)
            ].slice(0, 10); 
            
            setSearchHistory(updatedHistory);
            // Simpan array yang sudah diupdate kembali ke AsyncStorage
            await AsyncStorage.setItem(storageKey, JSON.stringify(updatedHistory));
        } catch (error) {
            console.error('Error saving search history:', error);
        }
    };

    // Hapus satu item dari riwayat
    const removeHistoryItem = async (item: string) => {
        try {
            // Buat array baru tanpa item yang dihapus
            const updatedHistory = searchHistory.filter(h => h !== item);
            setSearchHistory(updatedHistory);
            // Simpan perubahan ke AsyncStorage
            await AsyncStorage.setItem(storageKey, JSON.stringify(updatedHistory));
        } catch (error) {
            console.error('Error removing history item:', error);
        }
    };

    // Hapus semua riwayat
    const clearAllHistory = async () => {
        try {
            setSearchHistory([]);
            // Hapus sepenuhnya dari AsyncStorage
            await AsyncStorage.removeItem(storageKey);
        } catch (error) {
            console.error('Error clearing history:', error);
        }
    };
    
    // Logika Search Bar

    // Dipanggil setiap kali teks di input berubah
    const handleChangeText = (text: string) => {
        onChangeText(text); 
        
        // Tampilkan riwayat jika input kosong, sembunyikan jika mulai mengetik
        if (text.length === 0 && searchHistory.length > 0) {
            setShowHistory(true);
        } else {
            setShowHistory(false);
        }
    };

    // Dipanggil saat tombol 'Search' (Enter) ditekan di keyboard
    const handleSearchSubmit = () => {
        if (value.trim()) {
            saveToHistory(value);
            setShowHistory(false);
        }
    };

    // Dipanggil saat user mengklik item di riwayat
    const handleHistoryItemClick = (item: string) => {
        onChangeText(item); 
        setShowHistory(false); 
    };

    // Read

    // Komponen untuk menampilkan setiap item riwayat
    const renderHistoryItem = ({ item }: { item: string }) => (
        <View style={styles.historyItem}>
            <TouchableOpacity
                style={styles.historyItemContent}
                onPress={() => handleHistoryItemClick(item)}
            >
                <Ionicons name="search" size={16} color={theme.accent} />
                <Text style={[styles.historyItemText, { color: theme.text }]} numberOfLines={1}>
                    {item}
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                onPress={() => removeHistoryItem(item)}
                style={styles.deleteButton}
            >
                {/* Ikon silang (merah) untuk menghapus item */}
                <Ionicons name="close" size={18} color="#FF3B30" /> 
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Bagian Input Pencarian Utama */}
            <View style={[
                styles.searchContainer,
                {
                    // Warna background dan border sesuai tema
                    backgroundColor: isDark ? COLORS.dark : '#FFEEF3',
                    borderColor: COLORS.primary
                }
            ]}>
                {/* Tombol Riwayat (Ikon Jam) */}
                <TouchableOpacity onPress={() => setShowHistory(!showHistory && searchHistory.length > 0)}>
                    <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                
                {/* Kolom Input Teks */}
                <TextInput
                    style={[styles.searchInput, { color: theme.text }]}
                    placeholder={placeholder}
                    placeholderTextColor={isDark ? COLORS.light : '#999'}
                    value={value}
                    onChangeText={handleChangeText}
                    onFocus={() => {
                        // Tampilkan riwayat jika input kosong saat user klik input
                        if (value.length === 0 && searchHistory.length > 0) {
                            setShowHistory(true);
                        }
                    }}
                    onSubmitEditing={handleSearchSubmit} 
                    returnKeyType="search"
                />
                
                {/* Tombol Hapus Input (Ikon X) */}
                {value.length > 0 && (
                    <TouchableOpacity onPress={() => {
                        onChangeText('');
                        setShowHistory(false);
                    }}>
                        {/* Ikon close-circle (pink) */}
                        <Ionicons name="close-circle" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Bagian Dropdown Riwayat Pencarian */}
            {showHistory && searchHistory.length > 0 && (
                <View style={[
                    styles.historyContainer,
                    {
                        backgroundColor: isDark ? COLORS.dark : '#FFF',
                        borderColor: COLORS.primary
                    }
                ]}>
                    <View style={styles.historyHeader}>
                        <Text style={[styles.historyTitle, { color: theme.text }]}>
                            📜 Riwayat Pencarian
                        </Text>
                        {/* Tombol Hapus Semua Riwayat */}
                        <TouchableOpacity onPress={clearAllHistory}>
                            <Text style={[styles.clearAllText, { color: COLORS.primary }]}>
                                Hapus Semua
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={searchHistory}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        renderItem={renderHistoryItem} 
                        style={styles.historyList}
                        scrollEnabled={searchHistory.length > 5} 
                        nestedScrollEnabled={true}
                    />
                </View>
            )}
        </View>
    );
};

// CSS
const styles = StyleSheet.create({
    container: {
        marginBottom: 8,
        zIndex: 1000, // Riwayat diatas konten 
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 2,
        borderRadius: 12,
        borderWidth: 1.5,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        paddingVertical: 8,
    },
    historyContainer: {
        marginTop: 8,
        borderRadius: 12,
        borderWidth: 1,
        maxHeight: 250,
        elevation: 3,
        position: 'absolute', // Mengapung di atas konten
        top: 50,
        left: 0,
        right: 0,
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(165, 56, 96, 0.2)',
    },
    historyTitle: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    clearAllText: {
        fontSize: 12,
        fontWeight: '600',
    },
    historyList: {
        maxHeight: 200,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(0, 0, 0, 0.1)',
    },
    historyItemContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    historyItemText: {
        marginLeft: 10,
        fontSize: 14,
        flex: 1,
    },
    deleteButton: {
        padding: 4,
    },
});
export default SearchWithHistory;