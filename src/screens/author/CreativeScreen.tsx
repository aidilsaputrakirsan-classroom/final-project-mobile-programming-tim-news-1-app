import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert, FlatList, Modal } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent, deleteContent, updateContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';
import SearchWithHistory from '../../components/SearchWithHistory';

// Daftar jenis karya sastra dengan warna konsisten dari library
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

const CreativeScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 
    const isDark = theme.background === COLORS.darkest;

    // Fungsi untuk mendapatkan warna jenis
    const getJenisColor = (jenis) => {
        const item = JENIS_LIST.find(c => c.name === jenis);
        return item ? item.color : '#A53860';
    };

    // State untuk menyimpan data karya
    const [allWorks, setAllWorks] = useState([]); 
    const [publishedWorks, setPublishedWorks] = useState([]); 
    const [draftWorks, setDraftWorks] = useState([]); 
    const [archivedWorks, setArchivedWorks] = useState([]); 
    const [selectedJenis, setSelectedJenis] = useState('Semua');
    const [searchQueryPublished, setSearchQueryPublished] = useState(''); 
    const [searchQueryDraft, setSearchQueryDraft] = useState(''); 
    const [loading, setLoading] = useState(true);
    const [showModeModal, setShowModeModal] = useState(false);

    // Ambil data karya dari database saat pertama kali dibuka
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
        
        // Refresh data setiap kali screen ini dibuka
        const unsubscribe = navigation.addListener('focus', loadContent);
        return unsubscribe;
    }, [navigation]);

    // Filter karya berdasarkan kategori dan pencarian
    useEffect(() => {
        let published = allWorks.filter(work => work.status === 'published');
        let drafts = allWorks.filter(work => work.status === 'draft');
        let archived = allWorks.filter(work => work.status === 'archived');

        // Filter berdasarkan jenis yang dipilih
        if (selectedJenis !== 'Semua') {
            published = published.filter(work => work.jenis === selectedJenis);
            drafts = drafts.filter(work => work.jenis === selectedJenis);
            archived = archived.filter(work => work.jenis === selectedJenis);
        }

        // Filter berdasarkan pencarian (karya rilis)
        if (searchQueryPublished.trim()) {
            published = published.filter(work => 
                work.title.toLowerCase().includes(searchQueryPublished.toLowerCase())
            );
        }

        // Filter berdasarkan pencarian (rancangan)
        if (searchQueryDraft.trim()) {
            drafts = drafts.filter(work => 
                work.title.toLowerCase().includes(searchQueryDraft.toLowerCase())
            );
        }

        setPublishedWorks(published);
        setDraftWorks(drafts);
        setArchivedWorks(archived);
    }, [selectedJenis, allWorks, searchQueryPublished, searchQueryDraft]); 

    // Fungsi untuk hapus karya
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
                            
                            // Refresh data setelah hapus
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

    // Fungsi untuk arsipkan karya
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
                            
                            // Refresh data setelah arsip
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

    // Fungsi untuk edit karya
    const handleEdit = (item) => {
        navigation.navigate('EditScreen', { content: item });
    };

    // Fungsi untuk lihat detail karya
    const handleView = (item) => {
        navigation.navigate('ContentDetailAuthor1', { contentId: item.id_content });
    };

    // Tampilan kartu untuk karya yang sudah rilis
    const renderPublishedCard = ({ item }) => {
        return (
            <TouchableOpacity 
                style={[styles.publishedCard, { 
                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                }]}
                onPress={() => handleView(item)}
                activeOpacity={0.7}
            >
                {/* Gambar cover */}
                {item.cover_image ? (
                    <Image source={{ uri: item.cover_image }} style={styles.publishedCover} />
                ) : (
                    <View style={[styles.publishedCover, styles.publishedCoverPlaceholder]}>
                        <Ionicons name="book-outline" size={40} color="#ccc" />
                    </View>
                )}

                {/* Info karya */}
                <View style={[styles.publishedInfo, { 
                    backgroundColor: isDark ? COLORS.dark : '#FFFFFF'
                }]}>
                    <Text style={[styles.publishedTitle, { color: isDark ? theme.text : '#333' }]} numberOfLines={2}>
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
                            <Text style={[styles.publishedAuthor, { color: isDark ? theme.accent : '#555' }]} numberOfLines={1}>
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

                    {/* Tanggal rilis */}
                    {item.created_at && (
                        <Text style={[styles.publishedDate, { color: isDark ? theme.accent : '#999' }]}>
                            📅 {new Date(item.created_at).toLocaleDateString('id-ID', { 
                                day: 'numeric', 
                                month: 'short', 
                                year: 'numeric' 
                            })}
                        </Text>
                    )}

                    {/* Statistik like dan save */}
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

                {/* Tombol aksi */}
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

    // Tampilan item untuk rancangan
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
                {/* Thumbnail */}
                <View>
                    {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.thumbnail} />
                    ) : (
                        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                            <Ionicons name="document-text-outline" size={30} color="#ccc" />
                        </View>
                    )}
                </View>

                {/* Info rancangan */}
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.workTitle, { color: isDark ? theme.text : '#333', marginBottom: 8 }]} numberOfLines={2}>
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

                    {/* Tanggal terakhir edit */}
                    {item.updated_at && (
                        <Text style={[styles.draftDate, { color: isDark ? theme.accent : '#999' }]}>
                            ✏️ Terakhir diedit: {new Date(item.updated_at).toLocaleDateString('id-ID', { 
                                day: 'numeric', 
                                month: 'short', 
                                year: 'numeric' 
                            })}
                        </Text>
                    )}
                </View>

                {/* Tombol aksi */}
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

    const pickerStyle = isDark ? 
        { color: COLORS.light, backgroundColor: COLORS.dark } : 
        { color: COLORS.darkest, backgroundColor: COLORS.white };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            
            {/* Header sederhana tanpa gradient */}
            <View style={styles.header}>
                <View style={{ width: 28 }} />
                <Text style={styles.headerTitle}>Karya Saya</Text>
                
                {/* Tombol ke halaman arsip */}
                <TouchableOpacity 
                    onPress={() => navigation.navigate('ArchiveScreen')}
                    style={styles.headerIconButton}
                >
                    <Ionicons name="archive" size={24} color="#A53860" />
                    {archivedWorks.length > 0 && (
                        <View style={styles.headerBadgeCount}>
                            <Text style={styles.headerBadgeText}>{archivedWorks.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Filter jenis */}
            <View style={styles.filterContainer}>
                <Text style={[styles.filterLabel, {color: theme.text}]}>Filter Jenis:</Text>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsContainer}
                >
                    {JENIS_LIST.map(item => (
                        <TouchableOpacity
                            key={item.name}
                            style={[
                                styles.chip,
                                {
                                    backgroundColor: selectedJenis === item.name ? 
                                        item.color : 
                                        (isDark ? COLORS.dark : '#F5F5F5'),
                                    borderColor: item.color,
                                }
                            ]}
                            onPress={() => setSelectedJenis(item.name)}
                        >
                            <Text style={[
                                styles.chipText,
                                {
                                    color: selectedJenis === item.name ? '#fff' : theme.text,
                                    fontWeight: selectedJenis === item.name ? 'bold' : 'normal',
                                }
                            ]}>
                                {item.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Loading atau konten */}
            {loading ? (
                <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 50 }} />
            ) : (
                <ScrollView 
                    style={styles.list}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={true}
                >
                    
                    {/* Pencarian karya rilis */}
                    <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 5 }]}>
                        Cari Karya Rilis
                    </Text>
                    <SearchWithHistory
                        placeholder="Cari judul karya rilis..."
                        value={searchQueryPublished}
                        onChangeText={setSearchQueryPublished}
                        storageKey="@creative_published_search_history"
                        isDark={isDark}
                    />

                    {/* Section karya rilis */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeaderCentered}>
                            <Text style={[styles.sectionTitleCentered, { color: theme.text }]}>
                                Karya Rilis
                            </Text>
                            
                            {/* Jumlah karya rilis */}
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
                                {searchQueryPublished ? 
                                    'Tidak ada karya yang sesuai pencarian.' : 
                                    'Belum ada karya yang dirilis.'}
                            </Text>
                        )}
                    </View>

                    {/* Pencarian rancangan */}
                    <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 10 }]}>
                        Cari Rancangan
                    </Text>
                    <SearchWithHistory
                        placeholder="Cari judul rancangan..."
                        value={searchQueryDraft}
                        onChangeText={setSearchQueryDraft}
                        storageKey="@creative_draft_search_history"
                        isDark={isDark}
                    />

                    {/* Section rancangan */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeaderCentered}>
                            <Text style={[styles.sectionTitleCentered, { color: theme.text }]}>
                                Rancangan
                            </Text>
                            
                            {/* Jumlah rancangan */}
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
                                {searchQueryDraft ? 
                                    'Tidak ada rancangan yang sesuai pencarian.' : 
                                    'Tidak ada rancangan.'}
                            </Text>
                        )}
                    </View>

                    {/* Spacing bawah */}
                    <View style={{ height: 80 }} />
                </ScrollView>
            )}

            {/* Tombol floating untuk tulis karya baru */}
            <TouchableOpacity 
                style={styles.fab} 
                onPress={() => setShowModeModal(true)}
            >
                <Ionicons name="add" size={30} color={COLORS.white} />
            </TouchableOpacity>

            {/* Modal Pilih Mode Penulisan */}
            <Modal
                visible={showModeModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowModeModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: isDark ? COLORS.dark : COLORS.white }]}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>Pilih Mode Penulisan</Text>
                        <Text style={[styles.modalSubtitle, { color: theme.accent }]}>
                            Bagaimana Anda ingin menulis karya ini?
                        </Text>

                        {/* Opsi Sekali Jadi */}
                        <TouchableOpacity
                            style={[styles.modeOption, { borderColor: COLORS.primary }]}
                            onPress={() => {
                                setShowModeModal(false);
                                navigation.navigate('ChapterWriting1', { mode: 'sekali_jadi' });
                            }}
                        >
                            <View style={[styles.modeIconContainer, { backgroundColor: COLORS.primary + '20' }]}>
                                <Ionicons name="document-text" size={32} color={COLORS.primary} />
                            </View>
                            <View style={styles.modeTextContainer}>
                                <Text style={[styles.modeTitle, { color: theme.text }]}>Sekali Jadi</Text>
                                <Text style={[styles.modeDescription, { color: theme.accent }]}>
                                    Tulis karya dalam satu halaman tanpa pembagian bab
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color={theme.accent} />
                        </TouchableOpacity>

                        {/* Opsi Bab */}
                        <TouchableOpacity
                            style={[styles.modeOption, { borderColor: COLORS.primary }]}
                            onPress={() => {
                                setShowModeModal(false);
                                navigation.navigate('ChapterWriting1', { mode: 'bab' });
                            }}
                        >
                            <View style={[styles.modeIconContainer, { backgroundColor: COLORS.primary + '20' }]}>
                                <Ionicons name="book" size={32} color={COLORS.primary} />
                            </View>
                            <View style={styles.modeTextContainer}>
                                <Text style={[styles.modeTitle, { color: theme.text }]}>Per Bab</Text>
                                <Text style={[styles.modeDescription, { color: theme.accent }]}>
                                    Buat karya dengan pembagian bab untuk cerita panjang
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color={theme.accent} />
                        </TouchableOpacity>

                        {/* Tombol Batal */}
                        <TouchableOpacity
                            style={[styles.modalCancelButton, { borderColor: theme.accent }]}
                            onPress={() => setShowModeModal(false)}
                        >
                            <Text style={[styles.modalCancelText, { color: theme.accent }]}>Batal</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};
const styles = StyleSheet.create({
    container: { 
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(165, 56, 96, 0.1)',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#A53860',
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
        paddingHorizontal: 20, 
    },
    filterContainer: { 
        width: '100%', 
        marginTop: 20,
        marginBottom: 15,
        paddingHorizontal: 20, 
    },
    filterLabel: { 
        fontSize: 16, 
        fontWeight: 'bold', 
        marginBottom: 8,
    },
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
    publishedCategory: {
        fontSize: 12,
        marginBottom: 4,
    },
    jenisBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
        marginTop: 6,
        marginBottom: 4,
    },
    jenisBadgeText: {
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
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 24,
    },
    modeOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 2,
        marginBottom: 12,
    },
    modeIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    modeTextContainer: {
        flex: 1,
    },
    modeTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    modeDescription: {
        fontSize: 12,
        lineHeight: 18,
    },
    modalCancelButton: {
        marginTop: 12,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        alignItems: 'center',
    },
    modalCancelText: {
        fontSize: 16,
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
    fab: {
        position: 'absolute', bottom: 30, right: 30,
        backgroundColor: '#A53860', 
        width: 60, height: 60, borderRadius: 30,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, elevation: 10,
    }
});
export default CreativeScreen;