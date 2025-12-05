import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert, Animated, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';

import { fetchAuthorContent } from '../../services/dataService';
import { fetchAuthorPromotions } from '../../services/promotionService';
import { getFollowersCount, getFollowingCount, getFollowersList, getFollowingList } from '../../services/followService';


const ProfileScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme(); 

    // State untuk data user dan statistik
    const [userData, setUserData] = useState(null);
    const [stats, setStats] = useState({ published: 0, draft: 0, archived: 0 });
    const [promotionsCount, setPromotionsCount] = useState(0);
    const [likesSavesStats, setLikesSavesStats] = useState({
        promotionLikes: 0,
        promotionSaves: 0,
        contentLikes: 0,
        contentSaves: 0
    });
    const [loading, setLoading] = useState(true);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showFollowersModal, setShowFollowersModal] = useState(false);
    const [showFollowingModal, setShowFollowingModal] = useState(false);
    const [followersCount, setFollowersCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);
    const [followersList, setFollowersList] = useState([]);
    const [followingList, setFollowingList] = useState([]);
    const [loadingFollowers, setLoadingFollowers] = useState(false);
    const [loadingFollowing, setLoadingFollowing] = useState(false);
    const modalAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const followersModalAnim = useRef(new Animated.Value(0)).current;
    const followingModalAnim = useRef(new Animated.Value(0)).current;

    const isDark = theme?.background === COLORS?.darkest;

    // FUNGSI: Ambil total likes dan saves
    const fetchLikesSavesStats = useCallback(async () => {
        try {
            // Ambil user ID yang login
            const { data: { session } } = await supabase.auth.getSession();
            const user_id = session?.user?.id;
            if (!user_id) return;

            // Ambil data likes/saves dari tabel promotion
            const { data: promotionData } = await supabase
                .from('promotion')
                .select('likes_count, saves_count')
                .eq('id_author', user_id);

            const promotionLikes = promotionData?.reduce((sum, p) => sum + (p.likes_count || 0), 0) || 0;
            const promotionSaves = promotionData?.reduce((sum, p) => sum + (p.saves_count || 0), 0) || 0;

            // Ambil data likes/saves dari tabel content
            const { data: contentData } = await supabase
                .from('content')
                .select('likes_count, saves_count')
                .eq('id_author', user_id);

            const contentLikes = contentData?.reduce((sum, c) => sum + (c.likes_count || 0), 0) || 0;
            const contentSaves = contentData?.reduce((sum, c) => sum + (c.saves_count || 0), 0) || 0;

            // Update state
            setLikesSavesStats({
                promotionLikes,
                promotionSaves,
                contentLikes,
                contentSaves
            });

            console.log('🔄 Likes/Saves Updated:', { promotionLikes, promotionSaves, contentLikes, contentSaves });
        } catch (error) {
            console.error('ProfileScreen - fetchLikesSavesStats error:', error);
        }
    }, []);

    // HOOK: Reload likes/saves setiap screen difocus
    useFocusEffect(
        useCallback(() => {
            fetchLikesSavesStats();
        }, [fetchLikesSavesStats])
    );

    // HOOK: Load profil saat pertama buka
    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                // Ambil session user
                const { data: { session } } = await supabase.auth.getSession();
                const user_id = session?.user?.id;
                const email = session?.user?.email;

                if (user_id) {
                    // Ambil data user dari tabel users
                    const { data: user, error } = await supabase
                        .from('users')
                        .select('username, role, pen_name, bio, profile_image, created_at')
                        .eq('user_id', user_id)
                        .single();

                    // Handle error
                    if (error) {
                        if (error.code === 'PGRST116' || error.message.includes('no rows')) {
                            Alert.alert(
                                'Data Tidak Ditemukan',
                                'Akun Anda belum terdaftar di tabel users. Silakan logout dan login kembali.'
                            );
                        }
                    }

                    // Kalau data user berhasil diambil
                    if (!error && user) {
                        setUserData({ ...user, email });

                        try {
                            // Ambil semua konten milik author
                            const content = await fetchAuthorContent(user_id);
                            // Hitung jumlah konten berdasarkan status
                            const published = content.filter(w => w.status === 'published').length;
                            const draft = content.filter(w => w.status === 'draft').length;
                            const archived = content.filter(w => w.status === 'archived').length;
                            setStats({ published, draft, archived });
                        } catch (contentError) {
                            setStats({ published: 0, draft: 0, archived: 0 });
                        }

                        // Ambil jumlah promosi
                        try {
                            const promos = await fetchAuthorPromotions(user_id);
                            setPromotionsCount(promos ? promos.length : 0);
                        } catch (e) {
                            setPromotionsCount(0);
                        }

                        // Ambil statistik likes/saves
                        await fetchLikesSavesStats();

                        // Ambil jumlah followers dan following
                        try {
                            const [followersNum, followingNum] = await Promise.all([
                                getFollowersCount(user_id),
                                getFollowingCount(user_id)
                            ]);
                            setFollowersCount(followersNum);
                            setFollowingCount(followingNum);
                        } catch (followError) {
                            console.error('Error fetching followers/following:', followError);
                            setFollowersCount(0);
                            setFollowingCount(0);
                        }
                    }
                } else {
                    Alert.alert('Error', 'Session tidak ditemukan. Silakan login kembali.');
                }
            } catch (error) {
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
        // Re-fetch profile saat screen di-focus
        const unsubscribe = navigation.addListener('focus', fetchProfile);
        return unsubscribe;
    }, [navigation]);

    // HELPER: Format tanggal bergabung
    const formatJoinDate = (dateString) => {
        if (!dateString) return 'Memuat...';
        return new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
    };

    // RENDER: Loading state
    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={{ color: theme.text, marginTop: 10 }}>Memuat Profil...</Text>
            </View>
        );
    }

    // RENDER: Error state (data tidak ada)
    if (!userData) {
         return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: theme.text }}>Gagal memuat data profil.</Text>
            </View>
        );
    }

    // RENDER: Main UI
    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}> 
            {/* FAB Chat Button */}
            <TouchableOpacity
                style={{
                    position: 'absolute',
                    bottom: 30,
                    right: 30,
                    zIndex: 100,
                    backgroundColor: '#A53860',
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: '#000',
                    shadowOpacity: 0.2,
                    shadowRadius: 6,
                    elevation: 6,
                }}
                onPress={() => navigation.navigate('ChatScreen')}
            >
                <Ionicons name="chatbubble-ellipses" size={30} color="#FFF" />
            </TouchableOpacity>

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

                    {/* Email */}
                    <Text style={[styles.email, { color: theme.text }]}>{userData.email}</Text>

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
                        <TouchableOpacity 
                            onPress={async () => {
                                setShowFollowersModal(true);
                                setLoadingFollowers(true);
                                Animated.timing(followersModalAnim, {
                                    toValue: 1,
                                    duration: 300,
                                    useNativeDriver: true,
                                }).start();
                                try {
                                    const { data: { user } } = await supabase.auth.getUser();
                                    if (user) {
                                        const list = await getFollowersList(user.id);
                                        setFollowersList(list);
                                    }
                                } catch (error) {
                                    console.error('Error loading followers:', error);
                                } finally {
                                    setLoadingFollowers(false);
                                }
                            }}
                            style={{ alignItems: 'center' }}
                        >
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.primary }}>{followersCount}</Text>
                            <Text style={{ fontSize: 13, color: theme.accent }}>Pengikut</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={async () => {
                                setShowFollowingModal(true);
                                setLoadingFollowing(true);
                                Animated.timing(followingModalAnim, {
                                    toValue: 1,
                                    duration: 300,
                                    useNativeDriver: true,
                                }).start();
                                try {
                                    const { data: { user } } = await supabase.auth.getUser();
                                    if (user) {
                                        const list = await getFollowingList(user.id);
                                        setFollowingList(list);
                                    }
                                } catch (error) {
                                    console.error('Error loading following:', error);
                                } finally {
                                    setLoadingFollowing(false);
                                }
                            }}
                            style={{ alignItems: 'center' }}
                        >
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.primary }}>{followingCount}</Text>
                            <Text style={{ fontSize: 13, color: theme.accent }}>Diikuti</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Statistik Karya (Published, Draft, Archived) */}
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

                {/* Statistik Promosi Diunggah */}
                <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
                    <View style={[styles.statBox, { backgroundColor: isDark ? COLORS.dark : '#F3E5F5' }]}>
                        <Text style={[styles.statValue, { color: '#9C27B0' }]}>{promotionsCount}</Text>
                        <Text style={[styles.statLabel, { color: theme.text }]}>Promosi Diunggah</Text>
                    </View>
                </View>

                {/* Tombol Action (Lihat Akun & Edit Akun) */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity 
                        style={[styles.actionButton, { backgroundColor: isDark ? COLORS.dark : COLORS.white, borderColor: COLORS.primary }]}
                        onPress={() => {
                            setShowProfileModal(true);
                            Animated.parallel([
                                Animated.timing(modalAnim, {
                                    toValue: 1,
                                    duration: 300,
                                    useNativeDriver: true,
                                }),
                                Animated.spring(scaleAnim, {
                                    toValue: 1,
                                    friction: 8,
                                    useNativeDriver: true,
                                })
                            ]).start();
                        }}
                    >
                        <Ionicons name="eye-outline" size={20} color={COLORS.primary} />
                        <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>Lihat Akun</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.actionButton, styles.actionButtonPrimary, { backgroundColor: '#A53860' }]}
                        onPress={() => navigation.navigate('EditProfileScreen')}
                    >
                        <Ionicons name="create-outline" size={20} color="#FFF" />
                        <Text style={[styles.actionButtonText, { color: '#FFF' }]}>Edit Akun</Text>
                    </TouchableOpacity>
                </View>

                {/* Statistik Likes & Saves (Promosi & Karya) */}
                <View style={styles.likesSavesContainer}>
                    {/* Section Promosi */}
                    <View style={[styles.likesSavesSection, { 
                        backgroundColor: isDark ? COLORS.dark : '#FFEEF3',
                        borderRightWidth: 1,
                        borderRightColor: isDark ? COLORS.accent : '#FFD6E0'
                    }]}> 
                        <Text style={[styles.likesSavesSectionTitle, { color: COLORS.primary }]}> 
                            Promosi
                        </Text>
                        <View style={styles.likesSavesRow}>
                            <View style={styles.likesSavesItem}>
                                <Ionicons name="heart" size={20} color={COLORS.primary} />
                                <Text style={[styles.likesSavesValue, { color: theme.text }]}> 
                                    {likesSavesStats.promotionLikes}
                                </Text>
                            </View>
                            <View style={styles.likesSavesItem}>
                                <Ionicons name="bookmark" size={20} color={COLORS.primary} />
                                <Text style={[styles.likesSavesValue, { color: theme.text }]}> 
                                    {likesSavesStats.promotionSaves}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Section Karya */}
                    <View style={[styles.likesSavesSection, { 
                        backgroundColor: isDark ? COLORS.dark : '#FFEEF3'
                    }]}>
                        <Text style={[styles.likesSavesSectionTitle, { color: COLORS.primary }]}>
                            Karya
                        </Text>
                        <View style={styles.likesSavesRow}>
                            <View style={styles.likesSavesItem}>
                                <Ionicons name="heart" size={20} color={COLORS.primary} />
                                <Text style={[styles.likesSavesValue, { color: theme.text }]}>
                                    {likesSavesStats.contentLikes}
                                </Text>
                            </View>
                            <View style={styles.likesSavesItem}>
                                <Ionicons name="bookmark" size={20} color={COLORS.primary} />
                                <Text style={[styles.likesSavesValue, { color: theme.text }]}>
                                    {likesSavesStats.contentSaves}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Info Member Sejak */}
                <Text style={[styles.memberText, { color: theme.accent }]}>
                    Member Scripto sejak {formatJoinDate(userData.created_at)} 📚
                </Text>
            </ScrollView>

            {/* Modal Slidebar Akun */}
            <Modal
                visible={showProfileModal}
                transparent={true}
                animationType="none"
                onRequestClose={() => {
                    Animated.parallel([
                        Animated.timing(modalAnim, {
                            toValue: 0,
                            duration: 250,
                            useNativeDriver: true,
                        }),
                        Animated.timing(scaleAnim, {
                            toValue: 0.3,
                            duration: 250,
                            useNativeDriver: true,
                        })
                    ]).start(() => setShowProfileModal(false));
                }}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    style={{
                        flex: 1,
                        backgroundColor: '#EF88AD',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                    onPress={() => {
                        Animated.parallel([
                            Animated.timing(modalAnim, {
                                toValue: 0,
                                duration: 250,
                                useNativeDriver: true,
                            }),
                            Animated.timing(scaleAnim, {
                                toValue: 0.3,
                                duration: 250,
                                useNativeDriver: true,
                            })
                        ]).start(() => setShowProfileModal(false));
                    }}
                >
                    <Animated.View
                        style={{
                            width: '85%',
                            backgroundColor: isDark ? COLORS.dark : '#FFF',
                            borderRadius: 20,
                            padding: 30,
                            alignItems: 'center',
                            opacity: modalAnim,
                            transform: [{ scale: scaleAnim }],
                            shadowColor: '#000',
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                            elevation: 10,
                        }}
                        onStartShouldSetResponder={() => true}
                    >
                        <TouchableOpacity
                            style={{
                                position: 'absolute',
                                top: 15,
                                right: 15,
                                zIndex: 10,
                            }}
                            onPress={() => {
                                Animated.parallel([
                                    Animated.timing(modalAnim, {
                                        toValue: 0,
                                        duration: 250,
                                        useNativeDriver: true,
                                    }),
                                    Animated.timing(scaleAnim, {
                                        toValue: 0.3,
                                        duration: 250,
                                        useNativeDriver: true,
                                    })
                                ]).start(() => setShowProfileModal(false));
                            }}
                        >
                            <Ionicons name="close-circle" size={28} color={COLORS.primary} />
                        </TouchableOpacity>

                        {/* Profile Image */}
                        {userData.profile_image ? (
                            <Image source={{ uri: userData.profile_image }} style={{ width: 100, height: 100, borderRadius: 50, marginBottom: 15, borderWidth: 3, borderColor: COLORS.primary }} />
                        ) : (
                            <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center', marginBottom: 15, borderWidth: 3, borderColor: COLORS.primary }}>
                                <Ionicons name="person" size={50} color="#ccc" />
                            </View>
                        )}

                        {/* Username */}
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text, marginBottom: 5 }}>
                            {userData.username || 'User'}
                        </Text>

                        {/* Pen Name */}
                        {userData.pen_name && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, backgroundColor: isDark ? COLORS.darkest : '#FFF0F5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 }}>
                                <Ionicons name="create" size={14} color={COLORS.primary} />
                                <Text style={{ fontSize: 14, color: COLORS.primary, marginLeft: 5, fontWeight: '600' }}>
                                    {userData.pen_name}
                                </Text>
                            </View>
                        )}

                        {/* Role */}
                        <Text style={{ fontSize: 14, color: COLORS.primary, fontWeight: '600', marginBottom: 20 }}>
                            {userData.role === 'author' ? 'Pengarang' : userData.role}
                        </Text>

                        {/* Divider */}
                        <View style={{ width: '100%', height: 1, backgroundColor: isDark ? COLORS.accent : '#E0E0E0', marginBottom: 15 }} />

                        {/* Email */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                            <Ionicons name="mail" size={16} color={theme.accent} />
                            <Text style={{ fontSize: 13, color: theme.accent, marginLeft: 8 }}>
                                {userData.email}
                            </Text>
                        </View>

                        {/* Member Since */}
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="calendar" size={16} color={theme.accent} />
                            <Text style={{ fontSize: 13, color: theme.accent, marginLeft: 8 }}>
                                Bergabung {formatJoinDate(userData.created_at)}
                            </Text>
                        </View>
                    </Animated.View>
                </TouchableOpacity>
            </Modal>

            {/* Modal Followers */}
            <Modal
                visible={showFollowersModal}
                transparent={true}
                animationType="none"
                onRequestClose={() => {
                    Animated.timing(followersModalAnim, {
                        toValue: 0,
                        duration: 250,
                        useNativeDriver: true,
                    }).start(() => setShowFollowersModal(false));
                }}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                    onPress={() => {
                        Animated.timing(followersModalAnim, {
                            toValue: 0,
                            duration: 250,
                            useNativeDriver: true,
                        }).start(() => setShowFollowersModal(false));
                    }}
                >
                    <Animated.View
                        style={{
                            width: '85%',
                            maxHeight: '70%',
                            backgroundColor: isDark ? COLORS.dark : '#FFF',
                            borderRadius: 20,
                            padding: 20,
                            opacity: followersModalAnim,
                            shadowColor: '#000',
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                            elevation: 10,
                        }}
                        onStartShouldSetResponder={() => true}
                    >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>Pengikut</Text>
                            <TouchableOpacity onPress={() => {
                                Animated.timing(followersModalAnim, {
                                    toValue: 0,
                                    duration: 250,
                                    useNativeDriver: true,
                                }).start(() => setShowFollowersModal(false));
                            }}>
                                <Ionicons name="close-circle" size={28} color={COLORS.primary} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {loadingFollowers ? (
                                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 20 }} />
                            ) : followersList.length === 0 ? (
                                <Text style={{ color: theme.accent, textAlign: 'center', marginTop: 20 }}>
                                    Belum ada pengikut
                                </Text>
                            ) : (
                                followersList.map((follower, index) => (
                                    <TouchableOpacity
                                        key={follower.id}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            paddingVertical: 12,
                                            borderBottomWidth: index < followersList.length - 1 ? 1 : 0,
                                            borderBottomColor: isDark ? COLORS.accent : '#E0E0E0',
                                        }}
                                        onPress={() => {
                                            setShowFollowersModal(false);
                                            navigation.navigate('PublicProfile', { userId: follower.id });
                                        }}
                                    >
                                        <Image
                                            source={{ uri: follower.image_url || 'https://via.placeholder.com/50' }}
                                            style={{ width: 45, height: 45, borderRadius: 22.5, marginRight: 12 }}
                                        />
                                        <Text style={{ fontSize: 15, fontWeight: '600', color: theme.text, flex: 1 }}>
                                            {follower.pen_name || 'User'}
                                        </Text>
                                        <Ionicons name="chevron-forward" size={20} color={theme.accent} />
                                    </TouchableOpacity>
                                ))
                            )}
                        </ScrollView>
                    </Animated.View>
                </TouchableOpacity>
            </Modal>

            {/* Modal Following */}
            <Modal
                visible={showFollowingModal}
                transparent={true}
                animationType="none"
                onRequestClose={() => {
                    Animated.timing(followingModalAnim, {
                        toValue: 0,
                        duration: 250,
                        useNativeDriver: true,
                    }).start(() => setShowFollowingModal(false));
                }}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                    onPress={() => {
                        Animated.timing(followingModalAnim, {
                            toValue: 0,
                            duration: 250,
                            useNativeDriver: true,
                        }).start(() => setShowFollowingModal(false));
                    }}
                >
                    <Animated.View
                        style={{
                            width: '85%',
                            maxHeight: '70%',
                            backgroundColor: isDark ? COLORS.dark : '#FFF',
                            borderRadius: 20,
                            padding: 20,
                            opacity: followingModalAnim,
                            shadowColor: '#000',
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                            elevation: 10,
                        }}
                        onStartShouldSetResponder={() => true}
                    >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>Diikuti</Text>
                            <TouchableOpacity onPress={() => {
                                Animated.timing(followingModalAnim, {
                                    toValue: 0,
                                    duration: 250,
                                    useNativeDriver: true,
                                }).start(() => setShowFollowingModal(false));
                            }}>
                                <Ionicons name="close-circle" size={28} color={COLORS.primary} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {loadingFollowing ? (
                                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 20 }} />
                            ) : followingList.length === 0 ? (
                                <Text style={{ color: theme.accent, textAlign: 'center', marginTop: 20 }}>
                                    Belum mengikuti siapa pun
                                </Text>
                            ) : (
                                followingList.map((following, index) => (
                                    <TouchableOpacity
                                        key={following.id}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            paddingVertical: 12,
                                            borderBottomWidth: index < followingList.length - 1 ? 1 : 0,
                                            borderBottomColor: isDark ? COLORS.accent : '#E0E0E0',
                                        }}
                                        onPress={() => {
                                            setShowFollowingModal(false);
                                            navigation.navigate('PublicProfile', { userId: following.id });
                                        }}
                                    >
                                        <Image
                                            source={{ uri: following.image_url || 'https://via.placeholder.com/50' }}
                                            style={{ width: 45, height: 45, borderRadius: 22.5, marginRight: 12 }}
                                        />
                                        <Text style={{ fontSize: 15, fontWeight: '600', color: theme.text, flex: 1 }}>
                                            {following.pen_name || 'User'}
                                        </Text>
                                        <Ionicons name="chevron-forward" size={20} color={theme.accent} />
                                    </TouchableOpacity>
                                ))
                            )}
                        </ScrollView>
                    </Animated.View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};
const styles = StyleSheet.create({
    container: { flex: 1 },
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
    scrollContent: {
        flex: 1,
    },
    headerBg: {
        padding: 30,
        paddingTop: 60,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    profileImageContainer: {
        marginBottom: 15,
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: '#670D2F',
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
    bio: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 15,
        paddingHorizontal: 30,
        lineHeight: 20,
        fontStyle: 'italic',
    },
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
    likesSavesContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    likesSavesSection: {
        flex: 1,
        padding: 15,
        alignItems: 'center',
    },
    likesSavesSectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    likesSavesRow: {
        flexDirection: 'row',
        gap: 15,
    },
    likesSavesItem: {
        alignItems: 'center',
        gap: 5,
    },
    likesSavesValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    memberText: { 
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 30,
    },
});

export default ProfileScreen;