import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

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
    const { theme, COLORS } = useTheme();
    const [searchHistory, setSearchHistory] = useState<string[]>([]);
    const [showHistory, setShowHistory] = useState(false);

    // Load search history from AsyncStorage
    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const history = await AsyncStorage.getItem(storageKey);
            if (history) {
                setSearchHistory(JSON.parse(history));
            }
        } catch (error) {
            console.error('Error loading search history:', error);
        }
    };

    // Save search query to history
    const saveToHistory = async (query: string) => {
        if (!query.trim()) return;

        try {
            // Remove duplicates and add to front
            const updatedHistory = [
                query,
                ...searchHistory.filter(item => item !== query)
            ].slice(0, 10); // Keep only last 10 searches

            setSearchHistory(updatedHistory);
            await AsyncStorage.setItem(storageKey, JSON.stringify(updatedHistory));
        } catch (error) {
            console.error('Error saving search history:', error);
        }
    };

    // Remove individual history item
    const removeHistoryItem = async (item: string) => {
        try {
            const updatedHistory = searchHistory.filter(h => h !== item);
            setSearchHistory(updatedHistory);
            await AsyncStorage.setItem(storageKey, JSON.stringify(updatedHistory));
        } catch (error) {
            console.error('Error removing history item:', error);
        }
    };

    // Clear all history
    const clearAllHistory = async () => {
        try {
            setSearchHistory([]);
            await AsyncStorage.removeItem(storageKey);
        } catch (error) {
            console.error('Error clearing history:', error);
        }
    };

    // Handle search input change
    const handleChangeText = (text: string) => {
        onChangeText(text);
        
        // Show history when input is focused and empty
        if (text.length === 0 && searchHistory.length > 0) {
            setShowHistory(true);
        } else {
            setShowHistory(false);
        }
    };

    // Handle search submit
    const handleSearchSubmit = () => {
        if (value.trim()) {
            saveToHistory(value);
            setShowHistory(false);
        }
    };

    // Handle history item click
    const handleHistoryItemClick = (item: string) => {
        onChangeText(item);
        setShowHistory(false);
    };

    return (
        <View style={styles.container}>
            {/* Search Input */}
            <View style={[
                styles.searchContainer,
                {
                    backgroundColor: isDark ? COLORS.dark : '#FFEEF3',
                    borderColor: COLORS.primary
                }
            ]}>
                <TouchableOpacity onPress={() => setShowHistory(!showHistory && searchHistory.length > 0)}>
                    <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                <TextInput
                    style={[styles.searchInput, { color: theme.text }]}
                    placeholder={placeholder}
                    placeholderTextColor={isDark ? COLORS.light : '#999'}
                    value={value}
                    onChangeText={handleChangeText}
                    onFocus={() => {
                        if (value.length === 0 && searchHistory.length > 0) {
                            setShowHistory(true);
                        }
                    }}
                    onSubmitEditing={handleSearchSubmit}
                    returnKeyType="search"
                />
                {value.length > 0 && (
                    <TouchableOpacity onPress={() => {
                        onChangeText('');
                        setShowHistory(false);
                    }}>
                        <Ionicons name="close-circle" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Search History Dropdown */}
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
                        <TouchableOpacity onPress={clearAllHistory}>
                            <Text style={[styles.clearAllText, { color: COLORS.primary }]}>
                                Hapus Semua
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={searchHistory}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        renderItem={({ item }) => (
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
                                    <Ionicons name="close" size={18} color="#FF3B30" />
                                </TouchableOpacity>
                            </View>
                        )}
                        style={styles.historyList}
                        scrollEnabled={searchHistory.length > 5}
                        nestedScrollEnabled={true}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 8,
        zIndex: 1000,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 2,
        borderRadius: 12,
        borderWidth: 1.5,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 3,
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
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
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
