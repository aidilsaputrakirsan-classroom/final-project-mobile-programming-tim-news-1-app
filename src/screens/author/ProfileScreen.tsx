import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase'; // Untuk mendapatkan user session

const ProfileScreen = () => {
    const { theme, COLORS } = useTheme(); 
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Tambahkan variabel isDark untuk cek tema gelap
    const isDark = theme?.background === COLORS?.darkest;

    // --- FUNGSI MEMUAT DATA PROFIL ---
    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const user_id = session?.user?.id;

                if (user_id) {
                    // NOTE: Query ini akan diimplementasikan di dataService nanti
                    const { data, error } = await supabase
                        .from('users')
                        .select('username, bio, created_at')
                        .eq('user_id', user_id)
                        .single();

                    if (!error && data) {
                        setUserData(data);
                    }
                }
            } catch (error) {
                console.error("Fetch Profile Error:", error.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);
    
    // Format tanggal untuk tampilan yang lebih rapi
    const formatJoinDate = (dateString) => {
        if (!dateString) return 'Memuat...';
        return new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={{ color: theme.text, marginTop: 10 }}>Memuat Profil...</Text>
            </View>
        );
    }
    
    if (!userData) {
         return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center' }]}>
                <Text style={{ color: theme.text }}>Gagal memuat data profil. Cek koneksi.</Text>
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={[styles.container, { backgroundColor: theme.background }]}>
            <Ionicons name="person-circle" size={100} color={theme.accent} style={{ marginBottom: 15 }} />
            <Text style={[styles.username, { color: theme.text }]}>{userData.username}</Text>
            
            <View style={styles.card}>
                <Text style={styles.cardHeader}>Tentang Saya (Bio)</Text>
                <Text style={[styles.cardText, { color: theme.text }]}>{userData.bio || "Belum ada deskripsi."}</Text>
            </View>

            <View style={styles.statsRow}>
                <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.dark : COLORS.light }]}>
                    <Text style={[styles.statValue, { color: theme.text }]}>0</Text>
                    <Text style={[styles.statLabel, { color: isDark ? COLORS.light : COLORS.dark }]}>Total Karya</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.dark : COLORS.light }]}>
                    <Text style={[styles.statValue, { color: theme.text }]}>0</Text>
                    <Text style={[styles.statLabel, { color: isDark ? COLORS.light : COLORS.dark }]}>Pengikut</Text>
                </View>
            </View>
            
            <Text style={[styles.memberText, { color: theme.accent }]}>Bergabung sejak {formatJoinDate(userData.created_at)}</Text>
        </ScrollView>
    );
};

// Definisikan warna di luar StyleSheet
const COLORS = {
    primary: '#A53860',
    dark: '#670D2F',
    lightest: '#F8F8F8',
    darkest: '#3A0519',
    white: '#FFFFFF',
    light: '#EF88AD'
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 25, alignItems: 'center', paddingBottom: 50 },
    
    username: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
    
    card: {
        backgroundColor: '#FFFFFF', width: '100%', padding: 20, borderRadius: 10,
        marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.1, elevation: 3,
    },
    cardHeader: { fontSize: 18, fontWeight: 'bold', color: '#670D2F', marginBottom: 10 },
    cardText: { fontSize: 16 },

    statsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 30 },
    statBox: {
        width: '48%', padding: 15, borderRadius: 10,
        alignItems: 'center',
    },
    statValue: { fontSize: 24, fontWeight: 'bold' },
    statLabel: { fontSize: 14 },
    memberText: { fontSize: 14 },
});

export default ProfileScreen;