import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent, deleteContent, updateContent } from '../../services/dataService';
import { supabase } from '../../services/supabase';
import SearchWithHistory from '../../components/SearchWithHistory';

// Definisikan opsi kategori untuk warna pastel soft & harmonis
const CATEGORIES = [
    { name: 'Semua', color: '#FFF0F5' }, // Lavender Blush - Soft Pink
    { name: 'Novel', color: '#FFE4E1' }, // Misty Rose - Soft Peachy Pink
    { name: 'Cerpen', color: '#E6F3FF' }, // Alice Blue - Soft Sky Blue
    { name: 'Prosa', color: '#F0E6FF' }, // Lavender Mist - Soft Purple
    { name: 'Puisi', color: '#FFE6F0' }, // Soft Rose - Light Pink
    { name: 'Pantun', color: '#E6FFF5' }, // Mint Cream - Soft Mint
    { name: 'Syair', color: '#FFF9E6' }, // Cream - Soft Yellow
    { name: 'Umum', color: '#F5F0FF' }, // Magnolia - Soft Violet
];

const ArchiveScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;

    // Helper function untuk get warna kategori
    const getCategoryColor = (category) => {
        const cat = CATEGORIES.find(c => c.name === category);
        return cat ? cat.color : '#FFB6C1';
    };

    const [archivedWorks, setArchivedWorks] = useState([]);
    const [filteredArchived, setFilteredArchived] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    // Load archived content
    useEffect(() => {
        const loadArchived = async () => {
            setLoading(true);
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const author_id = session?.user?.id;

                if (author_id) {
                    const allContent = await fetchAuthorContent(author_id);
                    const archived = allContent.filter(work => work.status === 'archived');
                    setArchivedWorks(archived);
                    setFilteredArchived(archived);
                }
            } catch (error) {
                console.error("Fetch Archived Error:", error.message);
            } finally {
                setLoading(false);
            }
        };
        loadArchived();

        // Refresh saat screen di-focus
        const unsubscribe = navigation.addListener('focus', loadArchived);
        return unsubscribe;
    }, [navigation]);

    // Filter search
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredArchived(archivedWorks);
        } else {
            const filtered = archivedWorks.filter(work =>
                work.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                work.category.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredArchived(filtered);
        }
    }, [searchQuery, archivedWorks]);

    // Fungsi Unarchive (kembali ke published)
    const handleUnarchive = async (item) => {
        Alert.alert(
            "Pulihkan Karya",
            `Pulihkan "${item.title}" kembali ke Karya Rilis?`,
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Pulihkan",
                    onPress: async () => {
                        try {
                            await updateContent(item.id_content, { status: 'published' });
                            Alert.alert("Berhasil", "Karya berhasil dipulihkan!");
                            // Reload data
                            const { data: { session } } = await supabase.auth.getSession();
                            const allContent = await fetchAuthorContent(session?.user?.id);
                            const archived = allContent.filter(work => work.status === 'archived');
                            setArchivedWorks(archived);
                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    // Fungsi Edit - Navigate ke EditScreen
    const handleEdit = (item) => {
        navigation.navigate('EditScreen', { content: item });
    };

    // Fungsi Hapus Permanen
    const handleDelete = async (item) => {
        Alert.alert(
            "Hapus Permanen",
            `Hapus "${item.title}" secara permanen?\n\nTindakan ini tidak dapat dibatalkan.`,
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Hapus",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteContent(item.id_content);
                            Alert.alert("Berhasil", "Karya berhasil dihapus!");
                            // Reload data
                            const { data: { session } } = await supabase.auth.getSession();
                            const allContent = await fetchAuthorContent(session?.user?.id);
                            const archived = allContent.filter(work => work.status === 'archived');
                            setArchivedWorks(archived);
                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    // Render Item dengan Background Pastel
    const renderItem = (item) => {
        return (
            <TouchableOpacity
                key={item.id_content}
                style={[styles.workItem, {
                    backgroundColor: isDark ? COLORS.dark : getCategoryColor(item.category),
                }]}
                activeOpacity={0.7}
            >
                {/* Thumbnail */}
                <View>
                    {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.thumbnail} />
                    ) : (
                        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                            <Ionicons name="image-outline" size={30} color="#ccc" />
                        </View>
                    )}
                </View>

                {/* Info */}
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.workTitle, { color: isDark ? theme.text : '#333' }]} numberOfLines={2}>
                        {item.title}
                    </Text>
                    {item.pen_name && (
                        <Text style={[styles.workAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
                            ✍️ {item.pen_name}
                        </Text>
                    )}
                    <Text style={[styles.workStatus, { color: isDark ? theme.accent : '#666' }]}>
                        📚 {item.category}
                    </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        onPress={() => handleEdit(item)}
                        style={styles.actionBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="create-outline" size={22} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleUnarchive(item)}
                        style={styles.actionBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="arrow-undo-outline" size={22} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleDelete(item)}
                        style={styles.actionBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="trash-outline" size={22} color="#FF3B30" />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                    Arsip Karya ({archivedWorks.length})
                </Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Search Bar dengan History */}
            <View style={{ paddingHorizontal: 20 }}>
                <SearchWithHistory
                    placeholder="Cari arsip karya rilis..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    storageKey="@archive_search_history"
                    isDark={isDark}
                />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 50 }} />
            ) : (
                <ScrollView
                    style={styles.list}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={true}
                >
                    {filteredArchived.length > 0 ? (
                        filteredArchived.map(item => renderItem(item))
                    ) : (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="archive-outline" size={80} color="#ccc" />
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                {searchQuery.trim() === '' ? 'Tidak ada karya yang diarsipkan' : 'Tidak ada hasil pencarian'}
                            </Text>
                            <Text style={[styles.emptySubtext, { color: theme.accent }]}>
                                {searchQuery.trim() === '' ? 'Karya yang diarsipkan akan muncul di sini' : 'Coba kata kunci lain'}
                            </Text>
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 15,
        paddingHorizontal: 15,
        paddingVertical: 2,
        borderRadius: 8,
        borderWidth: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
    },
    list: {
        flex: 1,
        paddingHorizontal: 20,
    },
    scrollContent: {
        paddingVertical: 20,
    },
    workItem: {
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        elevation: 2,
        borderLeftWidth: 5,
        borderLeftColor: '#888',
    },
    thumbnail: {
        width: 60,
        height: 80,
        borderRadius: 6,
        backgroundColor: '#f0f0f0',
    },
    thumbnailPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e0e0e0',
    },
    workTitle: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
    workAuthor: {
        fontSize: 12,
        marginTop: 2,
        fontStyle: 'italic',
    },
    workStatus: {
        fontSize: 13,
        marginTop: 4,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 8,
        marginLeft: 8,
    },
    actionBtn: {
        padding: 8,
        borderRadius: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 20,
    },
    emptySubtext: {
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
});

export default ArchiveScreen;
