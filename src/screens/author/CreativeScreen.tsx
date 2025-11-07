import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker'; // Wajib instal: npm install @react-native-picker/picker
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent } from '../../services/dataService'; // Import fungsi READ
import { supabase } from '../../services/supabase'; // Untuk mendapatkan user session

// Definisikan opsi kategori untuk filter (Harus sama dengan yang di WritingScreen)
const CATEGORIES = ['Semua', 'Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

const CreativeScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 
    const isDark = theme.background === COLORS.darkest;

    const [allWorks, setAllWorks] = useState([]); // Menyimpan semua karya
    const [filteredWorks, setFilteredWorks] = useState([]); // Menyimpan karya yang difilter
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

    // --- FUNGSI FILTER BERDASARKAN KATEGORI ---
    useEffect(() => {
        if (selectedCategory === 'Semua') {
            setFilteredWorks(allWorks);
        } else {
            // Logika filter berdasarkan kolom 'category' di database
            const filtered = allWorks.filter(work => work.category === selectedCategory);
            setFilteredWorks(filtered);
        }
    }, [selectedCategory, allWorks]); 

    // --- RENDER ITEM KARYA ---
    const renderItem = ({ item }) => {
        const isPublished = item.status === 'published';
        const isDraft = item.status === 'draft';
        
        return (
            <TouchableOpacity 
                style={[styles.workItem, { 
                    backgroundColor: isDark ? COLORS.dark : COLORS.white,
                    borderLeftColor: isPublished ? COLORS.primary : '#FFA500', // Orange untuk draft
                    borderLeftWidth: 5,
                    opacity: isDraft ? 0.85 : 1, // Draft sedikit transparan
                }]}
                onPress={() => {
                    if (isDraft) {
                        // TODO: Navigasi ke EditScreen dengan data item
                        alert(`Edit draf: ${item.title}\n(Fitur edit akan ditambahkan)`);
                    } else {
                        alert(`Lihat detail: ${item.title}\n(Published)`);
                    }
                }}
            >
                <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                        <Text style={[styles.workTitle, { color: theme.text }]}>{item.title}</Text>
                        {isDraft && (
                            <View style={styles.draftBadge}>
                                <Text style={styles.draftBadgeText}>DRAF</Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.workStatus, { color: theme.accent }]}>
                        📚 {item.category} | {isPublished ? '✅ Published' : '✏️ Draft'}
                    </Text>
                </View>
                <Ionicons 
                    name={isDraft ? "create" : "eye-outline"} 
                    size={24} 
                    color={isDraft ? '#FFA500' : COLORS.primary} 
                />
            </TouchableOpacity>
        );
    };

    const pickerStyle = isDark ? { color: COLORS.light, backgroundColor: COLORS.dark } : { color: COLORS.darkest, backgroundColor: COLORS.white };


    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.header, { color: theme.text }]}>Karya Saya ({allWorks.length})</Text>
            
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
                <FlatList
                    data={filteredWorks}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => item.id_content || index.toString()} // Fallback key
                    ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.text }]}>Tidak ada karya dalam kategori ini.</Text>}
                    style={styles.list}
                />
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
    list: { width: '100%', flexGrow: 1 }, // FlekGrow: 1 untuk FlatList

    // Filter Styles
    filterContainer: { width: '100%', marginBottom: 15 },
    filterLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
    pickerContainer: {
        borderWidth: 1,
        borderRadius: 8,
        overflow: 'hidden',
    },
    picker: { width: '100%', height: 50 },

    // Work Item Styles
    workItem: {
        padding: 15, 
        borderRadius: 8, 
        marginBottom: 10,
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        shadowColor: '#000', 
        shadowOpacity: 0.05, 
        elevation: 2,
    },
    workTitle: { 
        fontSize: 16, 
        fontWeight: '600',
        marginRight: 8,
    },
    workStatus: { 
        fontSize: 14, 
        marginTop: 5 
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