import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { fetchAuthorContent } from '../../services/dataService';

const ProfileScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 
    const [userData, setUserData] = useState(null);
    const [stats, setStats] = useState({ published: 0, draft: 0, archived: 0 });
    const [loading, setLoading] = useState(true);

    const isDark = theme?.background === COLORS?.darkest;

    // --- FUNGSI MEMUAT DATA PROFIL ---
    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const user_id = session?.user?.id;
                const email = session?.user?.email;

                console.log('ProfileScreen - User ID:', user_id);
                console.log('ProfileScreen - Email:', email);

                if (user_id) {
                    // Fetch user data dari tabel users (HAPUS created_at karena tidak ada)
                    const { data: user, error } = await supabase
                        .from('users')
                        .select('username, role, pen_name, bio, profile_image')
                        .eq('user_id', user_id)
                        .single();

                    console.log('ProfileScreen - Raw response:', { user, error });

                    if (error) {
                        console.error('ProfileScreen - Supabase error:', {
                            message: error.message,
                            details: error.details,
                            hint: error.hint,
                            code: error.code
                        });
                        
                        // Jika error RLS, coba query tanpa RLS
                        if (error.code === 'PGRST116' || error.message.includes('no rows')) {
                            console.warn('ProfileScreen - User not found in users table for user_id:', user_id);
                            Alert.alert(
                                'Data Tidak Ditemukan',
                                'Akun Anda belum terdaftar di tabel users. Silakan logout dan login kembali.'
                            );
                        }
                    }

                    if (!error && user) {
                        setUserData({ ...user, email });
                        console.log('ProfileScreen - UserData set:', { ...user, email });
                        
                        // Fetch stats karya
                        try {
                            const content = await fetchAuthorContent(user_id);
                            console.log('ProfileScreen - Content fetched:', content);
                            
                            const published = content.filter(w => w.status === 'published').length;
                            const draft = content.filter(w => w.status === 'draft').length;
                            const archived = content.filter(w => w.status === 'archived').length;
                            
                            setStats({ published, draft, archived });
                            console.log('ProfileScreen - Stats set:', { published, draft, archived });
                        } catch (contentError) {
                            console.error('ProfileScreen - Content fetch error:', contentError);
                            // Set stats ke 0 jika error
                            setStats({ published: 0, draft: 0, archived: 0 });
                        }
                    }
                } else {
                    console.error('ProfileScreen - No user_id found in session');
                    Alert.alert('Error', 'Session tidak ditemukan. Silakan login kembali.');
                }
            } catch (error) {
                console.error("ProfileScreen - Fetch Profile Error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
        
        // Refresh saat kembali dari EditProfile
        const unsubscribe = navigation.addListener('focus', fetchProfile);
        return unsubscribe;
    }, [navigation]);
    
    const formatJoinDate = (dateString) => {
        if (!dateString) return 'Memuat...';
        return new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
    };

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={{ color: theme.text, marginTop: 10 }}>Memuat Profil...</Text>
            </View>
        );
    }
    
    if (!userData) {
         return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: theme.text }}>Gagal memuat data profil.</Text>
            </View>
        );
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header dengan Background Pink Muda */}
            <View style={[styles.headerBg, { backgroundColor: '#FFE4E1' }]}>
                {/* Foto Profile */}
                <View style={styles.profileImageContainer}>
                    {userData.profile_image ? (
                        <Image source={{ uri: userData.profile_image }} style={styles.profileImage} />
                    ) : (
                        <View style={styles.profileImagePlaceholder}>
                            <Ionicons name="person" size={60} color="#ccc" />
                        </View>
                    )}
                </View>
                
                {/* Info User */}
                <Text style={[styles.email, { color: '#333' }]}>{userData.email}</Text>
                <Text style={[styles.role, { color: COLORS.primary }]}>
                    {userData.role === 'author' ? '✍️ Pengarang' : userData.role}
                </Text>
                
                {/* Nama Pena */}
                {userData.pen_name && (
                    <View style={styles.penNameBadge}>
                        <Ionicons name="create" size={16} color={COLORS.primary} />
                        <Text style={[styles.penName, { color: COLORS.primary }]}>
                            {userData.pen_name}
                        </Text>
                    </View>
                )}
                
                {/* Bio */}
                {userData.bio && (
                    <Text style={[styles.bio, { color: '#555' }]}>
                        {userData.bio}
                    </Text>
                )}
            </View>

            {/* Stats Karya */}
            <View style={styles.statsContainer}>
                <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.dark : '#E8F5E9' }]}>
                    <Text style={[styles.statValue, { color: '#4CAF50' }]}>{stats.published}</Text>
                    <Text style={[styles.statLabel, { color: theme.text }]}>Karya Rilis</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.dark : '#E3F2FD' }]}>
                    <Text style={[styles.statValue, { color: '#2196F3' }]}>{stats.draft}</Text>
                    <Text style={[styles.statLabel, { color: theme.text }]}>Rancangan</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.dark : '#FFF9C4' }]}>
                    <Text style={[styles.statValue, { color: '#F57C00' }]}>{stats.archived}</Text>
                    <Text style={[styles.statLabel, { color: theme.text }]}>Arsip</Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionContainer}>
                <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: isDark ? COLORS.dark : COLORS.white, borderColor: COLORS.primary }]}
                    onPress={() => {
                        // TODO: Navigate to ViewProfile
                        alert('Fitur Lihat Profil akan segera tersedia');
                    }}
                >
                    <Ionicons name="eye-outline" size={20} color={COLORS.primary} />
                    <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>Lihat Profil</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.actionButton, styles.actionButtonPrimary, { backgroundColor: COLORS.primary }]}
                    onPress={() => navigation.navigate('EditProfileScreen')}
                >
                    <Ionicons name="create-outline" size={20} color="#FFF" />
                    <Text style={[styles.actionButtonText, { color: '#FFF' }]}>Edit Profil</Text>
                </TouchableOpacity>
            </View>

            {/* Member Info */}
            <Text style={[styles.memberText, { color: theme.accent }]}>
                Member Scripto 📚
            </Text>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    
    // Header with Pink Background
    headerBg: {
        padding: 30,
        paddingTop: 50,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    
    // Profile Image
    profileImageContainer: {
        marginBottom: 15,
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: '#FFF',
    },
    profileImagePlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#FFF',
    },
    
    email: {
        fontSize: 16,
        marginBottom: 5,
        fontWeight: '500',
    },
    role: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    
    // Pen Name Badge
    penNameBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 5,
        gap: 5,
    },
    penName: {
        fontSize: 14,
        fontWeight: '600',
    },
    
    // Bio Text
    bio: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 15,
        paddingHorizontal: 30,
        lineHeight: 20,
        fontStyle: 'italic',
    },

    // Stats Container
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 10,
    },
    statBox: {
        flex: 1,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        elevation: 2,
    },
    statValue: { 
        fontSize: 28, 
        fontWeight: 'bold',
        marginBottom: 5,
    },
    statLabel: { 
        fontSize: 12,
        textAlign: 'center',
    },

    // Action Buttons
    actionContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 10,
        marginBottom: 20,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 2,
        gap: 8,
    },
    actionButtonPrimary: {
        borderWidth: 0,
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },

    memberText: { 
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 30,
    },
});

export default ProfileScreen;