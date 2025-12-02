import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native'; 
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { signOut } from '../../services/AuthService';
import { supabase } from '../../services/supabase';

const SuperAdminScreen = ({ navigation }) => {
    const [loading, setLoading] = useState(true);
    const [storyCount, setStoryCount] = useState(0);
    const [promoCount, setPromoCount] = useState(0);
    const [authorCount, setAuthorCount] = useState(0);
    const { theme, COLORS } = useTheme();
    const handleLogout = async () => {
        try {
            await signOut(); 
            navigation.replace('Login'); 
        } catch (error) {
            Alert.alert("Logout Gagal", "Terjadi masalah saat logout: " + error.message);
        }
    };
    // Card statistik yang bisa ditekan untuk navigasi ke screen detail
    const StatCard = ({ title, value, iconName, onPress }) => (
        <TouchableOpacity style={[styles.card, { backgroundColor: theme.background }]} activeOpacity={0.8} onPress={onPress}>
            <Ionicons name={iconName} size={30} color={COLORS.primary} />
            <Text style={[styles.cardValue, { color: theme.text }]}>{value}</Text>
            <Text style={[styles.cardTitle, { color: COLORS.primary }]}>{title}</Text>
        </TouchableOpacity>
    );
    const fetchStats = async () => {
        setLoading(true);
        // Fetch uploaded (published) content by registered authors
        const { data: authorData } = await supabase
            .from('users')
            .select('user_id')
            .eq('role', 'author');
        const authorIds = authorData ? authorData.map(a => a.user_id) : [];
        let storyCountRes = 0;
        if (authorIds.length > 0) {
            const { count } = await supabase
                .from('content')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'published')
                .in('id_author', authorIds);
            storyCountRes = count ?? 0;
        }
        setStoryCount(storyCountRes);

        // Fetch promotions count by registered authors
        let promoCountRes = 0;
        if (authorIds.length > 0) {
            const { count } = await supabase
                .from('promotion')
                .select('*', { count: 'exact', head: true })
                .in('id_author', authorIds);
            promoCountRes = count ?? 0;
        }
        setPromoCount(promoCountRes);

        // Fetch registered authors count
        const { count: authorCountRes } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'author');
        setAuthorCount(authorCountRes ?? 0);

        setLoading(false);
    };

    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: 50 }]} style={[styles.container, { backgroundColor: theme.background }] }>
            {/* Restore original shield-checkmark icon for header */}
            <Ionicons name="shield-checkmark" size={70} color={COLORS.dark} style={{ marginBottom: 10 }} />
            <Text style={[styles.title, { color: theme.text }]}>Dashboard Super Admin</Text>
            <Text style={[styles.subtitle, { color: COLORS.primary }]}>Selamat datang, Pengelola Sistem Scripto.</Text>
            {loading ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
            ) : (
                <>
                                <View style={styles.statsWrapper}>
                                    <StatCard
                                        title="Karya Terunggah"
                                        value={storyCount}
                                        iconName="book"
                                        onPress={() => navigation.navigate('SuperAdminAllWorksScreen')}
                                    />
                                    <StatCard
                                        title="Promosi Terunggah"
                                        value={promoCount}
                                        iconName="megaphone"
                                        onPress={() => navigation.navigate('SuperAdminAllPromotionsScreen')}
                                    />
                                    <StatCard
                                        title="Jumlah Akun Pengarang"
                                        value={authorCount}
                                        iconName="person"
                                        onPress={() => navigation.navigate('SuperAdminAllAuthorsScreen')}
                                    />
                                </View>
                <TouchableOpacity style={styles.refreshButton} onPress={fetchStats}>
                    <Ionicons name="refresh" size={20} color={COLORS.primary} style={{ marginRight: 6 }} />
                    <Text style={{ color: COLORS.primary, fontWeight: 'bold', fontSize: 15 }}>Refresh</Text>
                </TouchableOpacity>
                </>
            )}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionHeaderText, { color: theme.text }]}>Manajemen & Akses</Text>
            </View>
            <View style={styles.buttonList}>
                <TouchableOpacity style={[styles.actionButton, { backgroundColor: COLORS.primary }] } onPress={() => navigation.navigate('SuperAdminEducationScreen')}>
                    <Text style={[styles.actionButtonText, { color: theme.background }]}>Moderasi Konten Edukasi</Text>
                </TouchableOpacity>
            </View>
            {/* Tombol logout dihapus, hanya tersedia di tab Profil */}
        </ScrollView>
    );
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 80,
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#3A0519',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: '#A53860',
        marginBottom: 30,
        textAlign: 'center',
    },
    statsWrapper: {
        width: '100%',
        maxWidth: 340,
        gap: 18,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 15,
        color: '#555',
        marginBottom: 6,
        fontWeight: '500',
        letterSpacing: 0.2,
    },
    statValue: {
        fontSize: 28,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    sectionHeader: {
        marginTop: 30,
        marginBottom: 15,
        borderBottomWidth: 2,
        borderBottomColor: '#EF88AD',
        width: '100%',
    },
    sectionHeaderText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#3A0519',
        paddingBottom: 5,
    },
    buttonList: {
        width: '100%',
    },
    actionButton: {
        backgroundColor: '#EF88AD',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#3A0519',
    },
    logoutButtonContainer: {
        marginTop: 50,
        width: '100%',
        borderRadius: 8,
        overflow: 'hidden',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 16,
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 6,
        elevation: 2,
    },
    cardValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#007AFF',
        marginVertical: 4,
    },
    cardTitle: {
        fontSize: 15,
        color: '#A53860',
        fontWeight: '500',
        letterSpacing: 0.2,
    },
    refreshButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 18,
        paddingVertical: 8,
        paddingHorizontal: 18,
        borderRadius: 8,
        backgroundColor: '#F8F8F8',
        alignSelf: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    statCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingVertical: 22,
        paddingHorizontal: 18,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 6,
        elevation: 2,
        marginBottom: 0,
        width: '90%',
        alignSelf: 'center',
        maxWidth: 400,
    },
});
export default SuperAdminScreen;