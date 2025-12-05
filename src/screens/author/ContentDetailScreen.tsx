import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { WebView } from 'react-native-webview';
import { supabase } from '../../services/supabase';
import { checkUserLikedContent, likeContent, unlikeContent, checkUserSavedContent, saveContent, unsaveContent} from '../../services/dataService';
import { LinearGradient } from 'expo-linear-gradient';

// Daftar jenis dengan warna masing-masing
const JENIS_LIST = [
    { name: 'Novel', color: '#A53860' },
    { name: 'Cerpen', color: '#FF6B35' },
    { name: 'Prosa', color: '#F7931E' },
    { name: 'Puisi', color: '#FDC830' },
    { name: 'Pantun', color: '#37B7C3' },
    { name: 'Syair', color: '#088395' },
    { name: 'Umum', color: '#71C9CE' },
];

// Daftar kategori dengan warna
const KATEGORI_LIST = [
    { name: 'Horor', color: '#fb2727ff' },
    { name: 'Romansa', color: '#ff1db4ff' },
    { name: 'Fiksi', color: '#36fa33ff' },
    { name: 'Fiksi Ilmiah', color: '#1f66ffff' },
    { name: 'Misteri', color: '#7719f1ff' },
    { name: 'Aksi Petualangan', color: '#fb7814ff' },
    { name: 'Komedi', color: '#fffb13ef' },
    { name: 'Biografi', color: '#32f1f7ff' },
];


const ContentDetailScreen = ({ route, navigation }) => {
    const { content } = route.params;  // Data konten dari screen sebelumnya
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;
    
    // State untuk like dan save (status tombol)
    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    
    // State untuk counter realtime (angka yang tampil)
    const [likesCount, setLikesCount] = useState(content.likes_count || 0);
    const [savesCount, setSavesCount] = useState(content.saves_count || 0);

   // HOOK: Load status like dan save saat pertama buka
    useEffect(() => {
        const loadLikeSaveStatus = async () => {
            try {
                // Ambil user yang sedang login
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                // Cek apakah user sudah like/save content ini
                const [liked, saved] = await Promise.all([
                    checkUserLikedContent(content.id_content, user.id),
                    checkUserSavedContent(content.id_content, user.id)
                ]);

                // Update state tombol
                setIsLiked(liked);
                setIsSaved(saved);
            } catch (error) {
                console.error('Error loading like/save status:', error);
            }
        };

        loadLikeSaveStatus();
    }, [content.id_content]);

    // FUNGSI: Ambil warna jenis
    const getJenisColor = (jenis) => {
        const item = JENIS_LIST.find(c => c.name === jenis);
        return item ? item.color : '#A53860';
    };

    // FUNGSI: Format tanggal jadi format Indonesia
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';

        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'N/A';

            // Format tanggal Indonesia
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch (error) {
            return 'N/A';
        }
    };

    // HANDLER: Share konten
    const handleShare = async () => {
        try {
            await Share.share({
                message: `Baca "${content.title}" karya ${content.pen_name || 'Anonim'} di Scripto!`,
                title: content.title,
            });
        } catch (error) {
            console.error('Share error:', error);
        }
    };

    // HANDLER: Like konten (dengan update realtime)
    const handleLike = async () => {
        try {
            // Ambil user yang sedang login
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                Alert.alert('Error', 'Anda harus login terlebih dahulu');
                return;
            }

            if (isLiked) {
                // Unlike - kurangi counter dan hapus dari database
                await unlikeContent(content.id_content, user.id);
                setLikesCount(prev => prev - 1);
                setIsLiked(false);
            } else {
                // Like - tambah counter dan simpan ke database
                await likeContent(content.id_content, user.id);
                setLikesCount(prev => prev + 1);
                setIsLiked(true);
            }
        } catch (error) {
            console.error('handleLike error:', error);
            Alert.alert('Error', error.message || 'Gagal menyukai konten');
        }
    };

    // HANDLER: Save konten (dengan update realtime)
    const handleSave = async () => {
        try {
            // Ambil user yang sedang login
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                Alert.alert('Error', 'Anda harus login terlebih dahulu');
                return;
            }

            if (isSaved) {
                // Unsave - kurangi counter dan hapus dari database
                await unsaveContent(content.id_content, user.id);
                setSavesCount(prev => prev - 1);
                setIsSaved(false);
            } else {
                // Save - tambah counter dan simpan ke database
                await saveContent(content.id_content, user.id);
                setSavesCount(prev => prev + 1);
                setIsSaved(true);
            }
        } catch (error) {
            console.error('handleSave error:', error);
            Alert.alert('Error', error.message || 'Gagal menyimpan konten');
        }
    };

    // RENDER: Main UI
    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Back Button - Floating */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text */}
            <Text style={styles.scriptoText}>Scripto</Text>

            {/* Share Button - Floating */}
            <TouchableOpacity 
                style={styles.shareButton}
                onPress={handleShare}
            >
                <Ionicons name="share-outline" size={24} color="#FFF" />
            </TouchableOpacity>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Cover Image */}
                {content.cover_image ? (
                    <Image 
                        source={{ uri: content.cover_image }} 
                        style={styles.coverImage}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={[styles.coverImagePlaceholder, { backgroundColor: isDark ? COLORS.dark : '#F5F5F5' }]}>
                        <Ionicons name="image-outline" size={80} color={theme.accent} />
                    </View>
                )}

                {/* Judul & Info Penulis */}
                <View style={styles.titleSection}>
                    <Text style={[styles.title, { color: theme.text }]}>{content.title}</Text>
                    
                    {/* Nama Pena dengan Foto Profil */}
                    {content.pen_name && (
                        <View style={styles.authorInfoRow}>
                            {content.author_profile_image ? (
                                <Image 
                                    source={{ uri: content.author_profile_image }} 
                                    style={styles.authorProfileImage} 
                                />
                            ) : (
                                <View style={styles.authorProfilePlaceholder}>
                                    <Ionicons name="person" size={16} color="#999" />
                                </View>
                            )}
                            <Text style={[styles.author, { color: theme.accent }]}>
                                oleh {content.pen_name}
                            </Text>
                        </View>
                    )}

                    {/* Badge Jenis */}
                    <View style={[styles.jenisBadge, { backgroundColor: getJenisColor(content.jenis) }]}>
                        <Text style={[styles.jenisBadgeText, { color: '#fff', fontWeight: 'bold' }]}>{content.jenis}</Text>
                    </View>

                    {/* Kategori Pills */}
                    {content.genre && content.genre.length > 0 && (
                        <View style={styles.kategoriContainer}>
                            {content.genre.map((kategori, index) => {
                                const kategoriData = KATEGORI_LIST.find(k => k.name === kategori);
                                const kategoriColor = kategoriData ? kategoriData.color : '#A53860';
                                return (
                                    <View 
                                        key={index}
                                        style={[styles.kategoriPill, { backgroundColor: kategoriColor }]}
                                    >
                                        <Text style={styles.kategoriText}>{kategori}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </View>

                {/* Statistik Likes & Saves */}
                <View style={[styles.statsRow, { 
                    backgroundColor: isDark ? COLORS.dark : '#F5F5F5',
                    borderColor: isDark ? COLORS.primary : '#E0E0E0'
                }]}>
                    <View style={styles.statItem}>
                        <Ionicons name="heart-outline" size={20} color="#FF3B30" />
                        <Text style={[styles.statValue, { color: theme.text }]}>
                            {likesCount}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Suka</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="bookmark-outline" size={20} color="#007AFF" />
                        <Text style={[styles.statValue, { color: theme.text }]}>
                            {savesCount}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Simpan</Text>
                    </View>
                </View>

                {/* Tombol Aksi: Like & Save */}
                <View style={styles.actionRow}>
                    {/* Tombol Like */}
                    <TouchableOpacity 
                        style={[styles.actionButton, { 
                            backgroundColor: isLiked ? '#FF3B30' : (isDark ? COLORS.dark : '#FFF'),
                            borderColor: '#FF3B30'
                        }]}
                        onPress={handleLike}
                    >
                        <Ionicons 
                            name={isLiked ? "heart" : "heart-outline"} 
                            size={22} 
                            color={isLiked ? '#FFF' : '#FF3B30'} 
                        />
                        <Text style={[styles.actionButtonText, { 
                            color: isLiked ? '#FFF' : '#FF3B30' 
                        }]}>
                            {isLiked ? 'Disukai' : 'Suka'}
                        </Text>
                    </TouchableOpacity>

                    {/* Tombol Save */}
                    <TouchableOpacity 
                        style={[styles.actionButton, { 
                            backgroundColor: isSaved ? '#007AFF' : (isDark ? COLORS.dark : '#FFF'),
                            borderColor: '#007AFF'
                        }]}
                        onPress={handleSave}
                    >
                        <Ionicons 
                            name={isSaved ? "bookmark" : "bookmark-outline"} 
                            size={22} 
                            color={isSaved ? '#FFF' : '#007AFF'} 
                        />
                        <Text style={[styles.actionButtonText, { 
                            color: isSaved ? '#FFF' : '#007AFF' 
                        }]}>
                            {isSaved ? 'Tersimpan' : 'Simpan'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Metadata: Tanggal Publikasi & Update */}
                <View style={[styles.metadataSection, { 
                    backgroundColor: isDark ? COLORS.dark : '#F5F5F5' 
                }]}>
                    <View style={styles.metadataRow}>
                        <Ionicons name="calendar-outline" size={18} color={theme.accent} />
                        <Text style={[styles.metadataText, { color: theme.accent }]}>
                            Dipublikasikan: {formatDate(content.published_at || content.created_at)}
                        </Text>
                    </View>
                    {content.updated_at && content.updated_at !== content.created_at && (
                        <View style={styles.metadataRow}>
                            <Ionicons name="refresh-outline" size={18} color={theme.accent} />
                            <Text style={[styles.metadataText, { color: theme.accent }]}>
                                Diperbarui: {formatDate(content.updated_at)}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Isi Karya dengan WebView */}
                <View style={styles.contentSection}>
                    <Text style={[styles.sectionTitle, { color: COLORS.primary }]}>📖 Isi Karya</Text>
                    
                    {/* WebView untuk render HTML content */}
                    <View style={[styles.contentWebView, { 
                        backgroundColor: isDark ? COLORS.dark : '#FFF',
                        borderColor: isDark ? COLORS.primary : '#E0E0E0'
                    }]}>
                        <WebView
                            originWhitelist={['*']}
                            source={{ 
                                html: `
                                    <!DOCTYPE html>
                                    <html>
                                    <head>
                                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                        <style>
                                            body {
                                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                                                font-size: 16px;
                                                line-height: 1.8;
                                                color: ${isDark ? '#E0E0E0' : '#333'};
                                                background-color: ${isDark ? COLORS.dark : '#FFF'};
                                                padding: 15px;
                                                margin: 0;
                                            }
                                            h1, h2, h3 { 
                                                color: ${COLORS.primary}; 
                                                margin-top: 20px;
                                                margin-bottom: 10px;
                                            }
                                            p { 
                                                margin-bottom: 12px; 
                                                text-align: justify;
                                            }
                                            img {
                                                max-width: 100%;
                                                height: auto;
                                                border-radius: 8px;
                                                margin: 15px 0;
                                            }
                                        </style>
                                    </head>
                                    <body>
                                        ${content.fill || '<p>Konten tidak tersedia.</p>'}
                                    </body>
                                    </html>
                                ` 
                            }}
                            style={{ height: 500, backgroundColor: 'transparent' }}
                            scrollEnabled={false}
                        />
                    </View>
                </View>

                {/* Spacing bawah */}
                <View style={{ height: 30 }} />
            </ScrollView>
        </View>
    );
};
const COLORS_CONST = {
    primary: '#A53860',
    dark: '#2C2C2C',
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#A53860',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        elevation: 5,
    },
    shareButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#A53860',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        elevation: 5,
    },
    jenisBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginTop: 8,
    },
    jenisBadgeText: {
        fontSize: 13,
        fontWeight: '600',
    },
    kategoriContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 12,
    },
    kategoriPill: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    kategoriText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#FFF',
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 15,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFF',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    content: {
        flex: 1,
    },
    coverImage: {
        width: '100%',
        height: 250,
    },
    coverImagePlaceholder: {
        width: '100%',
        height: 250,
        justifyContent: 'center',
        alignItems: 'center',
    },
    titleSection: {
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    author: {
        fontSize: 16,
        marginBottom: 12,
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
    statsRow: {
        flexDirection: 'row',
        marginHorizontal: 20,
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 15,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 4,
    },
    statLabel: {
        fontSize: 11,
        opacity: 0.8,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#DDD',
        marginHorizontal: 10,
    },
    actionRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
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
    actionButtonText: {
        fontSize: 15,
        fontWeight: '600',
    },
    metadataSection: {
        marginHorizontal: 20,
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        gap: 8,
    },
    metadataRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    metadataText: {
        fontSize: 13,
    },
    contentSection: {
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    contentWebView: {
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
        minHeight: 500,
    },
});

export default ContentDetailScreen;
