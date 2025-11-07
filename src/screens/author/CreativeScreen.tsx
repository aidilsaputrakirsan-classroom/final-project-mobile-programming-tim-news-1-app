import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert, TextInput, FlatList } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent, deleteContent, updateContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';

// Definisikan opsi kategori untuk filter dengan warna pastel soft & harmonis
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

const CreativeScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 
    const isDark = theme.background === COLORS.darkest;

    // Helper function untuk get warna kategori
    const getCategoryColor = (category) => {
        const cat = CATEGORIES.find(c => c.name === category);
        return cat ? cat.color : '#FFB6C1';
    };

    const [allWorks, setAllWorks] = useState([]); // Menyimpan semua karya
    const [publishedWorks, setPublishedWorks] = useState([]); // Karya yang sudah published
    const [draftWorks, setDraftWorks] = useState([]); // Karya yang masih draft
    const [archivedWorks, setArchivedWorks] = useState([]); // Karya yang diarsipkan
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [searchQueryPublished, setSearchQueryPublished] = useState(''); // Search untuk published
    const [searchQueryDraft, setSearchQueryDraft] = useState(''); // Search untuk draft
    const [loading, setLoading] = useState(true);

    // --- FUNGSI MEMUAT DATA KARYA (READ) ---
    // useEffect dengan dependency tambahan untuk refresh otomatis
    useEffect(() => {
        const loadContent = async () => {
            setLoading(true);
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const author_id = session?.user?.id;
                
                if (author_id) {
                    const content = await fetchAuthorContent(author_id);
                    setAllWorks(content);
                }
            } catch (error) {
                console.error("Fetch Works Error:", error.message);
            } finally {
                setLoading(false);
            }
        };
        loadContent();
        
        // Refresh saat screen di-focus (saat kembali dari WritingScreen)
        const unsubscribe = navigation.addListener('focus', loadContent);
        return unsubscribe;
    }, [navigation]);

    // --- FUNGSI FILTER BERDASARKAN KATEGORI DAN PISAHKAN PUBLISHED/DRAFT/ARCHIVED ---
    useEffect(() => {
        // Filter by status
        let published = allWorks.filter(work => work.status === 'published');
        let drafts = allWorks.filter(work => work.status === 'draft');
        let archived = allWorks.filter(work => work.status === 'archived');
        
        // Apply category filter
        if (selectedCategory !== 'Semua') {
            published = published.filter(work => work.category === selectedCategory);
            drafts = drafts.filter(work => work.category === selectedCategory);
            archived = archived.filter(work => work.category === selectedCategory);
        }
        
        // Apply search filter untuk published
        if (searchQueryPublished.trim()) {
            published = published.filter(work => 
                work.title.toLowerCase().includes(searchQueryPublished.toLowerCase())
            );
        }
        
        // Apply search filter untuk draft
        if (searchQueryDraft.trim()) {
            drafts = drafts.filter(work => 
                work.title.toLowerCase().includes(searchQueryDraft.toLowerCase())
            );
        }
        
        setPublishedWorks(published);
        setDraftWorks(drafts);
        setArchivedWorks(archived);
    }, [selectedCategory, allWorks, searchQueryPublished, searchQueryDraft]); 

    // --- FUNGSI HAPUS KARYA ---
    const handleDelete = async (item) => {
        Alert.alert(
            "Konfirmasi Hapus",
            `Apakah Anda yakin ingin menghapus "${item.title}"?\n\nTindakan ini tidak dapat dibatalkan.`,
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
                            const content = await fetchAuthorContent(session?.user?.id);
                            setAllWorks(content);
                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    // --- FUNGSI ARSIP KARYA ---
    const handleArchive = async (item) => {
        Alert.alert(
            "Arsipkan Karya",
            `Arsipkan "${item.title}"?\n\nKarya yang diarsipkan bisa diedit dan dipublikasikan lagi nanti.`,
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Arsipkan",
                    onPress: async () => {
                        try {
                            await updateContent(item.id_content, { status: 'archived' });
                            Alert.alert("Berhasil", "Karya berhasil diarsipkan!");
                            // Reload data
                            const { data: { session } } = await supabase.auth.getSession();
                            const content = await fetchAuthorContent(session?.user?.id);
                            setAllWorks(content);
                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }
                }
            ]
        );
    };

    // --- FUNGSI EDIT KARYA (Untuk Draft dan Arsip) ---
    const handleEdit = (item) => {
        // Navigasi ke EditScreen dengan data item
        navigation.navigate('EditScreen', { content: item });
    };

    // --- FUNGSI VIEW DETAIL (Untuk Published) ---
    const handleView = (item) => {
        Alert.alert("Detail Karya", `Fitur detail untuk "${item.title}" akan segera ditambahkan!`);
    };

    // --- RENDER PUBLISHED CARD HORIZONTAL ---
    const renderPublishedCard = ({ item }) => {
        return (
            <TouchableOpacity 
                style={[styles.publishedCard, { 
                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                }]}
                onPress={() => handleView(item)}
                activeOpacity={0.7}
            >
                {/* Cover Image */}
                {item.cover_image ? (
                    <Image source={{ uri: item.cover_image }} style={styles.publishedCover} />
                ) : (
                    <View style={[styles.publishedCover, styles.publishedCoverPlaceholder]}>
                        <Ionicons name="book-outline" size={40} color="#ccc" />
                    </View>
                )}
                
                {/* Info dengan Background Pastel sesuai Kategori */}
                <View style={[styles.publishedInfo, { 
                    backgroundColor: isDark ? COLORS.dark : getCategoryColor(item.category)
                }]}>
                    <Text style={[styles.publishedTitle, { color: isDark ? theme.text : '#333' }]} numberOfLines={2}>
                        {item.title}
                    </Text>
                    {item.pen_name && (
                        <Text style={[styles.publishedAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
                            ✍️ {item.pen_name}
                        </Text>
                    )}
                    <Text style={[styles.publishedCategory, { color: isDark ? theme.accent : '#666' }]}>
                        {item.category}
                    </Text>
                </View>
                
                {/* Action Buttons */}
                <View style={styles.publishedActions}>
                    <TouchableOpacity 
                        onPress={() => handleView(item)}
                        style={styles.publishedActionBtn}
                    >
                        <Ionicons name="eye-outline" size={18} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => handleArchive(item)}
                        style={styles.publishedActionBtn}
                    >
                        <Ionicons name="archive-outline" size={18} color="#FFA500" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => handleDelete(item)}
                        style={styles.publishedActionBtn}
                    >
                        <Ionicons name="trash-outline" size={18} color="#FF3B30" />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    // --- RENDER DRAFT ITEM VERTICAL ---
    const renderDraftItem = ({ item }) => {
        return (
            <TouchableOpacity 
                style={[styles.workItem, { 
                    backgroundColor: isDark ? COLORS.dark : getCategoryColor(item.category),
                    borderLeftColor: '#FFA500',
                    borderLeftWidth: 5,
                }]}
                onPress={() => handleEdit(item)}
                activeOpacity={0.7}
            >
                {/* THUMBNAIL SAMPUL */}
                <View>
                    {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.thumbnail} />
                    ) : (
                        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                            <Ionicons name="document-text-outline" size={30} color="#ccc" />
                        </View>
                    )}
                </View>
                
                {/* INFO KARYA */}
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                        <Text style={[styles.workTitle, { color: isDark ? theme.text : '#333' }]} numberOfLines={2}>
                            {item.title}
                        </Text>
                        <View style={styles.draftBadge}>
                            <Text style={styles.draftBadgeText}>RANCANGAN</Text>
                        </View>
                    </View>
                    {item.pen_name && (
                        <Text style={[styles.workAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
                            ✍️ {item.pen_name}
                        </Text>
                    )}
                    <Text style={[styles.workStatus, { color: isDark ? theme.accent : '#666' }]}>
                        📚 {item.category}
                    </Text>
                </View>
                
                {/* ACTION BUTTONS */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity 
                        onPress={() => handleEdit(item)}
                        style={styles.actionBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="create-outline" size={22} color={COLORS.primary} />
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

    const pickerStyle = isDark ? { color: COLORS.light, backgroundColor: COLORS.dark } : { color: COLORS.darkest, backgroundColor: COLORS.white };


    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header dengan total RILIS saja dan Arsip Badge */}
            <View style={styles.headerRow}>
                <Text style={[styles.header, { color: theme.text }]}>
                    Karya Saya ({publishedWorks.length})
                </Text>
                
                {/* Badge Arsip seperti Keranjang Shopee */}
                <TouchableOpacity 
                    style={styles.archiveBadge}
                    onPress={() => navigation.navigate('ArchiveScreen')}
                >
                    <Ionicons name="archive" size={24} color={COLORS.primary} />
                    {archivedWorks.length > 0 && (
                        <View style={styles.badgeCount}>
                            <Text style={styles.badgeCountText}>{archivedWorks.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>
            
            {/* SEARCH BAR untuk Published (Merah Primary) */}
            <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 5 }]}>🔍 Cari Karya Rilis</Text>
            <View style={[styles.searchContainer, { 
                backgroundColor: isDark ? COLORS.dark : '#FFEEF3',
                borderColor: COLORS.primary 
            }]}>
                <Ionicons name="search" size={20} color={COLORS.primary} />
                <TextInput
                    style={[styles.searchInput, { color: theme.text }]}
                    placeholder="Cari judul karya rilis..."
                    placeholderTextColor={isDark ? COLORS.light : '#999'}
                    value={searchQueryPublished}
                    onChangeText={setSearchQueryPublished}
                />
                {searchQueryPublished.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQueryPublished('')}>
                        <Ionicons name="close-circle" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                )}
            </View>
            
            {/* CHIPS FILTER KATEGORI */}
            <View style={styles.filterContainer}>
                <Text style={[styles.filterLabel, {color: theme.text}]}>Filter Kategori:</Text>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsContainer}
                >
                    {CATEGORIES.map(cat => (
                        <TouchableOpacity
                            key={cat.name}
                            style={[
                                styles.chip,
                                {
                                    backgroundColor: selectedCategory === cat.name ? cat.color : (isDark ? COLORS.dark : '#F5F5F5'),
                                    borderColor: cat.color,
                                }
                            ]}
                            onPress={() => setSelectedCategory(cat.name)}
                        >
                            <Text style={[
                                styles.chipText,
                                {
                                    color: selectedCategory === cat.name ? '#FFF' : theme.text,
                                    fontWeight: selectedCategory === cat.name ? 'bold' : 'normal',
                                }
                            ]}>
                                {cat.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 50 }} />
            ) : (
                <ScrollView 
                    style={styles.list}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={true}
                >
                    {/* SECTION: KARYA RILIS (HORIZONTAL SCROLL) */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeaderCentered}>
                            <Ionicons name="checkmark-circle" size={32} color={COLORS.primary} />
                            <Text style={[styles.sectionTitleCentered, { color: theme.text }]}>
                                Karya Rilis
                            </Text>
                            <Text style={[styles.sectionCount, { color: COLORS.primary }]}>
                                {publishedWorks.length} Karya
                            </Text>
                        </View>
                        {publishedWorks.length > 0 ? (
                            <FlatList
                                data={publishedWorks}
                                renderItem={renderPublishedCard}
                                keyExtractor={(item, index) => item.id_content || index.toString()}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.publishedList}
                            />
                        ) : (
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                {searchQueryPublished ? 'Tidak ada karya yang sesuai pencarian.' : 'Belum ada karya yang dirilis.'}
                            </Text>
                        )}
                    </View>

                    {/* SEARCH BAR untuk Draft (Merah Primary) */}
                    <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 10 }]}>🔍 Cari Rancangan</Text>
                    <View style={[styles.searchContainer, { 
                        backgroundColor: isDark ? COLORS.dark : '#FFEEF3',
                        borderColor: COLORS.primary
                    }]}>
                        <Ionicons name="search" size={20} color={COLORS.primary} />
                        <TextInput
                            style={[styles.searchInput, { color: theme.text }]}
                            placeholder="Cari judul rancangan..."
                            placeholderTextColor={isDark ? COLORS.light : '#999'}
                            value={searchQueryDraft}
                            onChangeText={setSearchQueryDraft}
                        />
                        {searchQueryDraft.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQueryDraft('')}>
                                <Ionicons name="close-circle" size={20} color={COLORS.primary} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* SECTION: RANCANGAN (VERTICAL LIST) */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeaderCentered}>
                            <Ionicons name="document-text" size={32} color="#FFA500" />
                            <Text style={[styles.sectionTitleCentered, { color: theme.text }]}>
                                Rancangan
                            </Text>
                            <Text style={[styles.sectionCount, { color: '#FFA500' }]}>
                                {draftWorks.length} Draft
                            </Text>
                        </View>
                        {draftWorks.length > 0 ? (
                            draftWorks.map((item, index) => (
                                <View key={item.id_content || index}>
                                    {renderDraftItem({ item })}
                                </View>
                            ))
                        ) : (
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                {searchQueryDraft ? 'Tidak ada rancangan yang sesuai pencarian.' : 'Tidak ada rancangan.'}
                            </Text>
                        )}
                    </View>
                    
                    {/* Extra padding for FAB */}
                    <View style={{ height: 80 }} />
                </ScrollView>
            )}
            
            {/* Tombol Floating untuk CREATE */}
            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('WritingScreen')}>
                <Ionicons name="add" size={30} color={COLORS.white} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    
    // Header with Archive Badge
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    header: { 
        fontSize: 24, 
        fontWeight: 'bold',
    },
    archiveBadge: {
        position: 'relative',
        padding: 8,
    },
    badgeCount: {
        position: 'absolute',
        top: 2,
        right: 2,
        backgroundColor: '#FF3B30',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    badgeCountText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: 'bold',
    },
    
    // Search Bar
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 15,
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
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        opacity: 0.8,
    },
    
    list: { 
        flex: 1, 
        width: '100%' 
    },
    scrollContent: {
        paddingBottom: 20,
        paddingHorizontal: 10,
    },

    // Filter Styles
    filterContainer: { width: '100%', marginBottom: 15 },
    filterLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
    
    // Chips Styles (ganti dari picker)
    chipsContainer: {
        flexDirection: 'row',
        paddingVertical: 5,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 2,
    },
    chipText: {
        fontSize: 14,
    },

    // Section Styles
    sectionContainer: {
        marginBottom: 25,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    // New Centered Section Header
    sectionHeaderCentered: {
        alignItems: 'center',
        marginBottom: 15,
        paddingVertical: 15,
    },
    sectionTitleCentered: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 8,
        letterSpacing: 0.5,
    },
    sectionCount: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 4,
    },

    // Work Item Styles
    workItem: {
        padding: 12, 
        borderRadius: 8, 
        marginBottom: 10,
        flexDirection: 'row', 
        alignItems: 'center',
        shadowColor: '#000', 
        shadowOpacity: 0.05, 
        elevation: 2,
    },
    
    // Thumbnail Styles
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
        marginTop: 4 
    },
    
    // Action Buttons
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
    draftBadge: {
        backgroundColor: '#FFA500',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginLeft: 8,
    },
    draftBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    
    // Published Card Horizontal Styles
    publishedList: {
        paddingVertical: 10,
    },
    publishedCard: {
        width: 160,
        marginRight: 15,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(165, 56, 96, 0.1)',
    },
    publishedCover: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    publishedCoverPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFE8F0',
    },
    publishedInfo: {
        padding: 12,
    },
    publishedTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 5,
    },
    publishedAuthor: {
        fontSize: 11,
        marginBottom: 3,
        fontStyle: 'italic',
    },
    publishedCategory: {
        fontSize: 12,
        marginBottom: 8,
    },
    publishedActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 12,
        paddingBottom: 12,
    },
    publishedActionBtn: {
        padding: 6,
        backgroundColor: 'rgba(165, 56, 96, 0.08)',
        borderRadius: 6,
    },
    
    // Draft Card Horizontal Styles (not used anymore, but keep for backup)
    draftList: {
        paddingVertical: 10,
    },
    draftCard: {
        width: 160,
        marginRight: 15,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    draftCover: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    draftCoverPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e0e0e0',
    },
    draftInfo: {
        padding: 12,
    },
    draftTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 5,
    },
    draftCategory: {
        fontSize: 12,
        marginBottom: 8,
    },
    draftActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 12,
        paddingBottom: 12,
    },
    draftActionBtn: {
        padding: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 6,
    },
    
    emptyText: { 
        textAlign: 'center', 
        marginTop: 50 
    },

    // FAB Button
    fab: {
        position: 'absolute', bottom: 30, right: 30,
        backgroundColor: '#A53860', 
        width: 60, height: 60, borderRadius: 30,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, elevation: 10,
    }
});

export default CreativeScreen;