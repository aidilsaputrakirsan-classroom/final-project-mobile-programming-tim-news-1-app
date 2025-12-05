import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { fetchAuthorContent } from '../../services/dataService';
import { fetchAuthorPromotions } from '../../services/promotionService';
import { getFollowersCount, getFollowingCount, followUser, unfollowUser, isFollowing } from '../../services/followService';

const PublicProfileScreen = ({ route, navigation }) => {
    const { userId } = route.params; // ID user yang profilnya dilihat
    const { theme, COLORS } = useTheme();
    
    const [userData, setUserData] = useState(null);
    const [stats, setStats] = useState({ published: 0, draft: 0, archived: 0 });
    const [promotionsCount, setPromotionsCount] = useState(0);
    const [followersCount, setFollowersCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isFollowingUser, setIsFollowingUser] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);

    const isDark = theme?.background === COLORS?.darkest;

    useEffect(() => {
        const fetchPublicProfile = async () => {
            setLoading(true);
            try {
                // Ambil data user dari tabel users
                const { data: user, error } = await supabase
                    .from('users')
                    .select('username, role, pen_name, bio, profile_image, created_at')
                    .eq('user_id', userId)
                    .single();

                if (error) throw error;

                if (user) {
                    setUserData(user);

                    // Ambil statistik konten
                    try {
                        const content = await fetchAuthorContent(userId);
                        const published = content.filter(w => w.status === 'published').length;
                        setStats({ published, draft: 0, archived: 0 }); // Hanya tampilkan published untuk public
                    } catch (contentError) {
                        setStats({ published: 0, draft: 0, archived: 0 });
                    }

                    // Ambil jumlah promosi
                    try {
                        const promos = await fetchAuthorPromotions(userId);
                        setPromotionsCount(promos ? promos.length : 0);
                    } catch (e) {
                        setPromotionsCount(0);
                    }

                    // Ambil jumlah followers dan following
                    try {
                        const [followersNum, followingNum, following] = await Promise.all([
                            getFollowersCount(userId),
                            getFollowingCount(userId),
                            isFollowing(userId)
                        ]);
                        setFollowersCount(followersNum);
                        setFollowingCount(followingNum);
                        setIsFollowingUser(following);
                    } catch (followError) {
                        console.error('Error fetching followers/following:', followError);
                    }
                }
            } catch (error) {
                console.error('Error fetching public profile:', error);
                Alert.alert('Error', 'Gagal memuat profil pengguna');
            } finally {
                setLoading(false);
            }
        };

        fetchPublicProfile();
    }, [userId]);

    const handleFollowToggle = async () => {
        // Check if user is reader role
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data: userData } = await supabase
                .from('users')
                .select('role')
                .eq('user_id', user.id)
                .single();
            
            if (userData?.role === 'reader') {
                Alert.alert(
                    'Login Required',
                    'Fitur ini hanya tersedia untuk pengguna yang sudah login sebagai Author.',
                    [
                        { text: 'OK', style: 'cancel' }
                    ]
                );
                return;
            }
        } else {
            Alert.alert(
                'Login Required',
                'Anda harus login terlebih dahulu.',
                [
                    { text: 'OK', style: 'cancel' }
                ]
            );
            return;
        }

        setFollowLoading(true);
        try {
            if (isFollowingUser) {
                await unfollowUser(userId);
                setIsFollowingUser(false);
                setFollowersCount(prev => prev - 1);
            } else {
                await followUser(userId);
                setIsFollowingUser(true);
                setFollowersCount(prev => prev + 1);
            }
        } catch (error) {
            console.error('Error toggling follow:', error);
            Alert.alert('Error', 'Gagal mengubah status mengikuti');
        } finally {
            setFollowLoading(false);
        }
    };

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
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Floating Back Button */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text */}
            <Text style={styles.scriptoText}>Scripto</Text>

            <ScrollView style={styles.scrollContent}>
                {/* Header Background dengan Profile Picture */}
                <View style={[styles.headerBg, { backgroundColor: '#FFF' }]}>
                    {/* Profile Image */}
                    <View style={styles.profileImageContainer}>
                        {userData.profile_image ? (
                            <Image source={{ uri: userData.profile_image }} style={styles.profileImage} />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Ionicons name="person" size={60} color="#ccc" />
                            </View>
                        )}
                    </View>

                    {/* Username */}
                    <Text style={[styles.username, { color: theme.text }]}>>
                        {userData.username || 'User'}
                    </Text>

                    {/* Pen Name (Nama Pena) */}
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
                        <Text style={[styles.bio, { color: theme.accent }]}>
                            {userData.bio}
                        </Text>
                    )}

                    {/* Pengikut & Diikuti */}
                    <View style={{ flexDirection: 'row', gap: 20, marginTop: 15 }}>
                        <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.primary }}>{followersCount}</Text>
                            <Text style={{ fontSize: 13, color: theme.accent }}>Pengikut</Text>
                        </View>
                        <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.primary }}>{followingCount}</Text>
                            <Text style={{ fontSize: 13, color: theme.accent }}>Diikuti</Text>
                        </View>
                    </View>

                    {/* Member Since */}
                    <Text style={[styles.memberSince, { color: theme.accent }]}>
                        Bergabung {formatJoinDate(userData.created_at)}
                    </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: isFollowingUser ? '#E0E0E0' : '#A53860' }]}
                        onPress={handleFollowToggle}
                        disabled={followLoading}
                    >
                        {followLoading ? (
                            <ActivityIndicator color="#FFF" size="small" />
                        ) : (
                            <>
                                <Ionicons 
                                    name={isFollowingUser ? "checkmark-circle" : "person-add"} 
                                    size={20} 
                                    color={isFollowingUser ? '#555' : '#FFF'} 
                                />
                                <Text style={[styles.actionButtonText, { color: isFollowingUser ? '#555' : '#FFF' }]}>
                                    {isFollowingUser ? 'Mengikuti' : 'Ikuti'}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#A53860' }]}
                        onPress={async () => {
                            const { data: { user } } = await supabase.auth.getUser();
                            if (user) {
                                const { data: userData } = await supabase
                                    .from('users')
                                    .select('role')
                                    .eq('user_id', user.id)
                                    .single();
                                
                                if (userData?.role === 'reader') {
                                    Alert.alert(
                                        'Login Required',
                                        'Fitur ini hanya tersedia untuk pengguna yang sudah login sebagai Author.',
                                        [{ text: 'OK', style: 'cancel' }]
                                    );
                                    return;
                                }
                            } else {
                                Alert.alert(
                                    'Login Required',
                                    'Anda harus login terlebih dahulu.',
                                    [{ text: 'OK', style: 'cancel' }]
                                );
                                return;
                            }
                            Alert.alert('Fitur Chat', 'Fitur chat akan segera tersedia');
                        }}
                    >
                        <Ionicons name="chatbubble-ellipses" size={20} color="#FFF" />
                        <Text style={[styles.actionButtonText, { color: '#FFF' }]}>Kirim Pesan</Text>
                    </TouchableOpacity>
                </View>

                {/* Statistik Konten */}
                <View style={[styles.statsContainer, { backgroundColor: isDark ? COLORS.dark : '#F5F5F5' }]}>
                    <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.darkest : '#FFF' }]}>
                        <Ionicons name="book" size={24} color={COLORS.primary} />
                        <Text style={[styles.statNumber, { color: theme.text }]}>{stats.published}</Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Karya Terbit</Text>
                    </View>

                    <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.darkest : '#FFF' }]}>
                        <Ionicons name="megaphone" size={24} color={COLORS.primary} />
                        <Text style={[styles.statNumber, { color: theme.text }]}>{promotionsCount}</Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Promosi</Text>
                    </View>
                </View>
            </ScrollView>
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
        zIndex: 10,
        backgroundColor: '#A53860',
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    scriptoText: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 28,
        fontWeight: 'bold',
        color: '#A53860',
        zIndex: 5,
    },
    scrollContent: {
        flex: 1,
        marginTop: 100,
    },
    headerBg: {
        paddingTop: 30,
        paddingBottom: 25,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    profileImageContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        overflow: 'hidden',
        marginBottom: 15,
        borderWidth: 3,
        borderColor: '#A53860',
    },
    profileImage: {
        width: '100%',
        height: '100%',
    },
    profileImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    username: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    penNameBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF0F5',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        marginBottom: 10,
    },
    penName: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 5,
    },
    bio: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 10,
    },
    memberSince: {
        fontSize: 12,
        marginTop: 10,
    },
    actionContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 15,
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 8,
    },
    actionButtonText: {
        fontSize: 15,
        fontWeight: '600',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 15,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 20,
        borderRadius: 15,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 13,
        marginTop: 4,
    },
});

export default PublicProfileScreen;
