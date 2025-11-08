import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert, FlatList } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent, deleteContent, updateContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';
import SearchWithHistory from '../../components/SearchWithHistory';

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
        navigation.navigate('ContentDetailScreen', { content: item });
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
                
                {/* Info dengan Background Putih/Netral */}
                <View style={[styles.publishedInfo, { 
                    backgroundColor: isDark ? COLORS.dark : '#FFFFFF'
                }]}>
                    <Text style={[styles.publishedTitle, { color: isDark ? theme.text : '#333' }]} numberOfLines={2}>
                        {item.title}
                    </Text>
                    {item.pen_name && (
                        <Text style={[styles.publishedAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
                            ✍️ {item.pen_name}
                        </Text>
                    )}
                    {/* Badge Kategori */}
                    <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
                        <Text style={[styles.categoryBadgeText, { color: '#333' }]}>
                            {item.category}
                        </Text>
                    </View>
                    {/* Tampilkan Created At */}
                    {item.created_at && (
                        <Text style={[styles.publishedDate, { color: isDark ? theme.accent : '#999' }]}>
                            📅 {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Text>
                    )}
                    
                    {/* Likes & Saves Stats */}
                    <View style={styles.publishedStats}>
                        <View style={styles.statItem}>
                            <Ionicons name="heart" size={14} color={COLORS.primary} />
                            <Text style={[styles.statText, { color: theme.text }]}>
                                {item.likes_count || 0}
                            </Text>
                        </View>
                        <View style={styles.statItem}>
                            <Ionicons name="bookmark" size={14} color={COLORS.primary} />
                            <Text style={[styles.statText, { color: theme.text }]}>
                                {item.saves_count || 0}
                            </Text>
                        </View>
                    </View>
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
                    backgroundColor: isDark ? COLORS.dark : '#FFFFFF',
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
                        <Text style={[styles.workTitle, { color: isDark ? theme.text : '#333', flex: 1 }]} numberOfLines={2}>
                            {item.title}
                        </Text>
                        {/* HAPUS Badge RANCANGAN */}
                    </View>
                    {item.pen_name && (
                        <Text style={[styles.workAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
                            ✍️ {item.pen_name}
                        </Text>
                    )}
                    <Text style={[styles.workStatus, { color: isDark ? theme.accent : '#666' }]}>
                        📚 {item.category}
                    </Text>
                    {/* Tampilkan Updated At untuk Draft */}
                    {item.updated_at && (
                        <Text style={[styles.draftDate, { color: isDark ? theme.accent : '#999' }]}>
                            ✏️ Terakhir diedit: {new Date(item.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Text>
                    )}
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
            {/* Header Konsisten dengan Beranda */}
            <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
                <View style={{ width: 28 }} />
                <Text style={styles.headerTitle}>Karya Saya</Text>
                {/* Archive Badge */}
                <TouchableOpacity 
                    onPress={() => navigation.navigate('ArchiveScreen')}
                    style={styles.headerIconButton}
                >
                    <Ionicons name="archive" size={24} color="#FFF" />
                    {archivedWorks.length > 0 && (
                        <View style={styles.headerBadgeCount}>
                            <Text style={styles.headerBadgeText}>{archivedWorks.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>
            
            {/* CHIPS FILTER KATEGORI - PINDAH KE ATAS */}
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
                                    color: selectedCategory === cat.name ? '#333' : theme.text,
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
                    {/* SEARCH BAR untuk Published dengan History */}
                    <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 5 }]}>Cari Karya Rilis</Text>
                    <SearchWithHistory
                        placeholder="Cari judul karya rilis..."
                        value={searchQueryPublished}
                        onChangeText={setSearchQueryPublished}
                        storageKey="@creative_published_search_history"
                        isDark={isDark}
                    />
                    
                    {/* SECTION: KARYA RILIS (HORIZONTAL SCROLL) */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeaderCentered}>
                            <Text style={[styles.sectionTitleCentered, { color: theme.text }]}>
                                Karya Rilis
                            </Text>
                            {/* Badge Count Bubble */}
                            <View style={[styles.countBubble, { backgroundColor: COLORS.primary }]}>
                                <Text style={styles.countBubbleText}>{publishedWorks.length}</Text>
                            </View>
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

                    {/* SEARCH BAR untuk Draft dengan History */}
                    <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 10 }]}>Cari Rancangan</Text>
                    <SearchWithHistory
                        placeholder="Cari judul rancangan..."
                        value={searchQueryDraft}
                        onChangeText={setSearchQueryDraft}
                        storageKey="@creative_draft_search_history"
                        isDark={isDark}
                    />

                    {/* SECTION: RANCANGAN (VERTICAL LIST) */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeaderCentered}>
                            <Text style={[styles.sectionTitleCentered, { color: theme.text }]}>
                                Rancangan
                            </Text>
                            {/* Badge Count Bubble */}
                            <View style={[styles.countBubble, { backgroundColor: '#FFA500' }]}>
                                <Text style={styles.countBubbleText}>{draftWorks.length}</Text>
                            </View>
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
    container: { 
        flex: 1,
    },
    
    // Header Konsisten dengan Beranda
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFF',
    },
    headerIconButton: {
        position: 'relative',
        padding: 5,
    },
    headerBadgeCount: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#FF3B30',
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    headerBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    
    // Search Bar
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 2,
        borderRadius: 12,
        marginBottom: 8,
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
        paddingHorizontal: 20, // Full page padding
    },

    // Filter Styles
    filterContainer: { 
        width: '100%', 
        marginBottom: 15,
        paddingHorizontal: 20, // Full page padding
    },
    filterLabel: { 
        fontSize: 16, 
        fontWeight: 'bold', 
        marginBottom: 8,
    },
    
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
        marginBottom: 15,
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
    countBubble: {
        marginTop: 8,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 16,
        minWidth: 32,
        alignItems: 'center',
    },
    countBubbleText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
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
    draftDate: {
        fontSize: 11,
        marginTop: 4,
        fontStyle: 'italic',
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
        marginBottom: 4,
    },
    categoryBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
        marginTop: 6,
        marginBottom: 4,
    },
    categoryBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    publishedDate: {
        fontSize: 10,
        marginTop: 4,
        fontStyle: 'italic',
    },
    publishedStats: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        fontWeight: '600',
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