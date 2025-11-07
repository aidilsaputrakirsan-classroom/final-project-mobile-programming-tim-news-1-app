import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent, deleteContent, updateContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';

// Definisikan opsi kategori untuk filter (Harus sama dengan yang di WritingScreen)
const CATEGORIES = ['Semua', 'Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

const CreativeScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 
    const isDark = theme.background === COLORS.darkest;

    const [allWorks, setAllWorks] = useState([]); // Menyimpan semua karya
    const [publishedWorks, setPublishedWorks] = useState([]); // Karya yang sudah published
    const [draftWorks, setDraftWorks] = useState([]); // Karya yang masih draft
    const [archivedWorks, setArchivedWorks] = useState([]); // Karya yang diarsipkan
    const [selectedCategory, setSelectedCategory] = useState('Semua');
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
        
        setPublishedWorks(published);
        setDraftWorks(drafts);
        setArchivedWorks(archived);
    }, [selectedCategory, allWorks]); 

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
        // TODO: Navigasi ke EditScreen dengan data item
        Alert.alert("Edit Karya", `Fitur edit untuk "${item.title}" akan segera ditambahkan!`);
    };

    // --- FUNGSI VIEW DETAIL (Untuk Published) ---
    const handleView = (item) => {
        Alert.alert("Detail Karya", `Fitur detail untuk "${item.title}" akan segera ditambahkan!`);
    };

    // --- RENDER ITEM KARYA ---
    const renderItem = ({ item }) => {
        const isPublished = item.status === 'published';
        const isDraft = item.status === 'draft';
        const isArchived = item.status === 'archived';
        
        return (
            <TouchableOpacity 
                style={[styles.workItem, { 
                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                    borderLeftColor: isPublished ? COLORS.primary : (isDraft ? '#FFA500' : '#888'),
                    borderLeftWidth: 5,
                    opacity: (isDraft || isArchived) ? 0.85 : 1,
                }]}
                onPress={() => isPublished ? handleView(item) : handleEdit(item)}
                activeOpacity={0.7}
            >
                {/* THUMBNAIL SAMPUL */}
                <View>
                    {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.thumbnail} />
                    ) : (
                        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                            <Ionicons name="image-outline" size={30} color="#ccc" />
                        </View>
                    )}
                </View>
                
                {/* INFO KARYA */}
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                        <Text style={[styles.workTitle, { color: theme.text }]} numberOfLines={2}>
                            {item.title}
                        </Text>
                        {isDraft && (
                            <View style={styles.draftBadge}>
                                <Text style={styles.draftBadgeText}>RANCANGAN</Text>
                            </View>
                        )}
                        {isArchived && (
                            <View style={[styles.draftBadge, { backgroundColor: '#888' }]}>
                                <Text style={styles.draftBadgeText}>ARSIP</Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.workStatus, { color: theme.accent }]}>
                        📚 {item.category}
                    </Text>
                </View>
                
                {/* ACTION BUTTONS */}
                <View style={styles.actionButtons}>
                    {isPublished && (
                        <>
                            <TouchableOpacity 
                                onPress={(e) => {
                                    handleView(item);
                                }} 
                                style={styles.actionBtn}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="eye-outline" size={22} color={COLORS.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={(e) => {
                                    handleArchive(item);
                                }} 
                                style={styles.actionBtn}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="archive-outline" size={22} color="#FFA500" />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={(e) => {
                                    handleDelete(item);
                                }} 
                                style={styles.actionBtn}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="trash-outline" size={22} color="#FF3B30" />
                            </TouchableOpacity>
                        </>
                    )}
                    {(isDraft || isArchived) && (
                        <>
                            <TouchableOpacity 
                                onPress={(e) => {
                                    handleEdit(item);
                                }} 
                                style={styles.actionBtn}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="create-outline" size={22} color={COLORS.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={(e) => {
                                    handleDelete(item);
                                }} 
                                style={styles.actionBtn}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="trash-outline" size={22} color="#FF3B30" />
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    const pickerStyle = isDark ? { color: COLORS.light, backgroundColor: COLORS.dark } : { color: COLORS.darkest, backgroundColor: COLORS.white };


    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header dengan total RILIS saja */}
            <Text style={[styles.header, { color: theme.text }]}>
                Total Karya Saya ({publishedWorks.length} Rilis)
            </Text>
            
            {/* DROPDOWN FILTER KATEGORI */}
            <View style={styles.filterContainer}>
                <Text style={[styles.filterLabel, {color: theme.text}]}>Filter Karya Sastra:</Text>
                <View style={[styles.pickerContainer, { borderColor: theme.accent }]}>
                    <Picker
                        selectedValue={selectedCategory}
                        onValueChange={(itemValue) => setSelectedCategory(itemValue)}
                        style={[styles.picker, pickerStyle]}
                        dropdownIconColor={theme.text}
                    >
                        {CATEGORIES.map(cat => (
                            <Picker.Item key={cat} label={cat} value={cat} />
                        ))}
                    </Picker>
                </View>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 50 }} />
            ) : (
                <ScrollView 
                    style={styles.list}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={true}
                >
                    {/* SECTION 1: KARYA RILIS */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                Karya Rilis ({publishedWorks.length})
                            </Text>
                        </View>
                        {publishedWorks.length > 0 ? (
                            publishedWorks.map((item, index) => (
                                <View key={item.id_content || index}>
                                    {renderItem({ item })}
                                </View>
                            ))
                        ) : (
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                Belum ada karya yang dirilis.
                            </Text>
                        )}
                    </View>

                    {/* SECTION 2: RANCANGAN */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="document-text" size={22} color="#FFA500" />
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                Rancangan ({draftWorks.length})
                            </Text>
                        </View>
                        {draftWorks.length > 0 ? (
                            draftWorks.map((item, index) => (
                                <View key={item.id_content || index}>
                                    {renderItem({ item })}
                                </View>
                            ))
                        ) : (
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                Tidak ada rancangan.
                            </Text>
                        )}
                    </View>

                    {/* SECTION 3: ARSIP */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="archive" size={22} color="#888" />
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                Arsip ({archivedWorks.length})
                            </Text>
                        </View>
                        {archivedWorks.length > 0 ? (
                            archivedWorks.map((item, index) => (
                                <View key={item.id_content || index}>
                                    {renderItem({ item })}
                                </View>
                            ))
                        ) : (
                            <Text style={[styles.emptyText, { color: theme.text }]}>
                                Tidak ada karya yang diarsipkan.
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
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    list: { flex: 1, width: '100%' },
    scrollContent: {
        paddingBottom: 20,
    },

    // Filter Styles
    filterContainer: { width: '100%', marginBottom: 15 },
    filterLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
    pickerContainer: {
        borderWidth: 1,
        borderRadius: 8,
        overflow: 'hidden',
    },
    picker: { width: '100%', height: 50 },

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