import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent, deleteContent, updateContent } from '../../services/dataService';
import { supabase } from '../../services/supabase';
import SearchWithHistory from '../../components/SearchWithHistory';


// Definisi Warna Jenis
const JENIS_LIST = [
    { name: 'Semua', color: '#A53860' },
    { name: 'Novel', color: '#A53860' },
    { name: 'Cerpen', color: '#FF6B35' },
    { name: 'Prosa', color: '#F7931E' },
    { name: 'Puisi', color: '#FDC830' },
    { name: 'Pantun', color: '#37B7C3' },
    { name: 'Syair', color: '#088395' },
    { name: 'Umum', color: '#71C9CE' },
];

// Tema Dark
const ArchiveScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;

    // Fungsi ambil warna jenis
    const getJenisColor = (jenis) => {
        const item = JENIS_LIST.find(c => c.name === jenis);
        return item ? item.color : '#A53860';
    };

    // State untuk data dan UI
    const [archivedWorks, setArchivedWorks] = useState([]);
    const [filteredArchived, setFilteredArchived] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    // Load arsip saat pertama buka & setiap focus
    useEffect(() => {
        const loadArchived = async () => {
            setLoading(true);
            try {
                // Ambil user ID yang sedang login
                const { data: { session } } = await supabase.auth.getSession();
                const author_id = session?.user?.id;

                if (author_id) {
                    // Ambil semua konten author
                    const allContent = await fetchAuthorContent(author_id);

                    // Filter hanya yang status 'archived'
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

        // Reload saat screen difocus (balik dari screen lain)
        const unsubscribe = navigation.addListener('focus', loadArchived);
        return unsubscribe;
    }, [navigation]);

    // Filter arsip berdasarkan search query
    useEffect(() => {
        if (searchQuery.trim() === '') {
            // Kalau search kosong, tampilkan semua
            setFilteredArchived(archivedWorks);
        } else {
            // Filter berdasarkan judul atau kategori
            const filtered = archivedWorks.filter(work =>
                work.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                work.jenis.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredArchived(filtered);
        }
    }, [searchQuery, archivedWorks]);

    // Restore konten (archived → published)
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
                            // Update status jadi 'published'
                            await updateContent(item.id_content, { status: 'published' });
                            Alert.alert("Berhasil", "Karya berhasil dipulihkan!");

                            // Reload arsip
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

    // Edit konten
    const handleEdit = (item) => {
        navigation.navigate('EditScreen', { content: item });
    };

    // Hapus konten permanen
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
                            // Hapus dari database
                            await deleteContent(item.id_content);
                            Alert.alert("Berhasil", "Karya berhasil dihapus!");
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
    const renderItem = (item) => {
        return (
            <TouchableOpacity
                key={item.id_content}
                style={[styles.workItem, {
                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                    borderColor: 'rgba(165, 56, 96, 0.15)',
                }]}
                activeOpacity={0.7}
            >
                <View>
                    {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.thumbnail} />
                    ) : (
                        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                            <Ionicons name="image-outline" size={30} color="#ccc" />
                        </View>
                    )}
                </View>
                {/* Info karya arsip */}
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.workTitle, { color: theme.text, marginBottom: 8 }]} numberOfLines={2}>
                        {item.title}
                    </Text>
                    
                    {/* Nama pena dengan foto profil */}
                    {item.pen_name && (
                        <View style={styles.authorInfoRow}>
                            {item.author_profile_image ? (
                                <Image 
                                    source={{ uri: item.author_profile_image }} 
                                    style={styles.authorProfileImage} 
                                />
                            ) : (
                                <View style={styles.authorProfilePlaceholder}>
                                    <Ionicons name="person" size={12} color="#999" />
                                </View>
                            )}
                            <Text style={[styles.workAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
                                {item.pen_name}
                            </Text>
                        </View>
                    )}
                    
                    {/* Badge jenis */}
                    <View style={[styles.jenisBadge, { backgroundColor: getJenisColor(item.jenis) }]}>
                        <Text style={[styles.jenisBadgeText, { color: '#fff', fontWeight: 'bold' }]}>
                            {item.jenis}
                        </Text>
                    </View>
                </View>
                {}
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
            {/* Back Button - Floating */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text (top-right) */}
            <Text style={styles.scriptoText}>Scripto</Text>

            {/* Title & Search */}
            <View style={styles.topSection}>
                <Text style={[styles.pageTitle, { color: theme.text }]}>
                    Arsip Karya
                </Text>
                <Text style={[styles.subtitle, { color: theme.accent }]}>
                    {archivedWorks.length} karya diarsipkan
                </Text>
                
                <SearchWithHistory
                    placeholder="Cari arsip karya..."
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
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#A53860',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    scriptoText: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#A53860',
        zIndex: 10,
        letterSpacing: 0.5,
    },
    topSection: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 15,
    },
    pageTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        marginBottom: 15,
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
        borderRadius: 10,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        elevation: 2,
        borderWidth: 1,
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
    authorInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
        gap: 6,
    },
    authorProfileImage: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#f0f0f0',
    },
    authorProfilePlaceholder: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#e0e0e0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    jenisBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
        marginTop: 6,
    },
    jenisBadgeText: {
        fontSize: 11,
        fontWeight: '600',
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
