import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { fetchAuthorContent } from '../../services/dataService'; // Import fungsi READ
import { supabase } from '../../services/supabase'; // Untuk mendapatkan user session

const CreativeScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 
    const isDark = theme.background === COLORS.darkest;

    const [works, setWorks] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- FUNGSI MEMUAT DATA KARYA ---
    useEffect(() => {
        const loadContent = async () => {
            setLoading(true);
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const author_id = session?.user?.id;
                
                if (author_id) {
                    // Panggil fungsi READ dari dataService.js
                    const content = await fetchAuthorContent(author_id);
                    setWorks(content);
                }
            } catch (error) {
                console.error("Fetch Works Error:", error.message);
            } finally {
                setLoading(false);
            }
        };
        loadContent();
    }, []);

    // --- RENDER ITEM KARYA ---
    const renderItem = ({ item }) => (
        <TouchableOpacity 
            style={[styles.workItem, { 
                backgroundColor: isDark ? COLORS.dark : COLORS.white,
                borderLeftColor: item.status === 'published' ? COLORS.primary : COLORS.dark
            }]}
            // NOTE: Nanti navigasi ke EditScreen
            onPress={() => alert(`Buka editor untuk: ${item.title}`)}
        >
            <View>
                <Text style={[styles.workTitle, { color: theme.text }]}>{item.title}</Text>
                <Text style={styles.workStatus}>Status: {item.status}</Text>
            </View>
            <Ionicons name="create-outline" size={24} color={theme.accent} />
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.header, { color: theme.text }]}>Karya Saya ({works.length})</Text>
            
            {loading ? (
                <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={works}
                    renderItem={renderItem}
                    keyExtractor={item => item.id_content} // Menggunakan PK dari DB
                    ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.text }]}>Anda belum memiliki karya. Mulai menulis!</Text>}
                    style={styles.list}
                />
            )}
            
            {/* Tombol Floating untuk CREATE (Untuk Navigasi cepat) */}
            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('WritingScreen')}>
                <Ionicons name="add" size={30} color={COLORS.white} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create<any>({
    colors: { primary: '#A53860', dark: '#670D2F', lightest: '#F8F8F8', darkest: '#3A0519', white: '#FFFFFF' },
    container: { flex: 1, padding: 20 },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    list: { width: '100%' },
    
    workItem: {
        padding: 15, borderRadius: 8, marginBottom: 10,
        borderLeftWidth: 5, 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.05, elevation: 2,
    },
    workTitle: { fontSize: 16, fontWeight: '600' },
    workStatus: { fontSize: 14, color: '#A53860', marginTop: 5 },
    emptyText: { textAlign: 'center', marginTop: 50 },

    fab: {
        position: 'absolute', bottom: 30, right: 30,
        backgroundColor: '#A53860', // Primary Color
        width: 60, height: 60, borderRadius: 30,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, elevation: 10,
    }
});

export default CreativeScreen;