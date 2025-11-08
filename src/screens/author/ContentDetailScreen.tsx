import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { WebView } from 'react-native-webview';

// Definisikan opsi kategori untuk warna yang konsisten
const CATEGORIES = [
    { name: 'Novel', color: '#FFE4E1' }, // Misty Rose - Soft Peachy Pink
    { name: 'Cerpen', color: '#E6F3FF' }, // Alice Blue - Soft Sky Blue
    { name: 'Prosa', color: '#F0E6FF' }, // Lavender Mist - Soft Purple
    { name: 'Puisi', color: '#FFE6F0' }, // Soft Rose - Light Pink
    { name: 'Pantun', color: '#E6FFF5' }, // Mint Cream - Soft Mint
    { name: 'Syair', color: '#FFF9E6' }, // Cream - Soft Yellow
    { name: 'Umum', color: '#F5F0FF' }, // Magnolia - Soft Violet
];

const ContentDetailScreen = ({ route, navigation }) => {
    const { content } = route.params; // Data karya dari published card
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;

    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    // Helper function untuk get warna kategori
    const getCategoryColor = (category) => {
        const cat = CATEGORIES.find(c => c.name === category);
        return cat ? cat.color : '#FFB6C1';
    };

    // Format tanggal - gunakan published_at jika tersedia, fallback ke created_at
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            // Check if date is valid
            if (isNaN(date.getTime())) return 'N/A';
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch (error) {
            return 'N/A';
        }
    };

    // Handle Share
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

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>Detail Karya</Text>
                <TouchableOpacity onPress={handleShare}>
                    <Ionicons name="share-outline" size={24} color="#FFF" />
                </TouchableOpacity>
            </View>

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

                {/* Title & Author */}
                <View style={styles.titleSection}>
                    <Text style={[styles.title, { color: theme.text }]}>{content.title}</Text>
                    {content.pen_name && (
                        <Text style={[styles.author, { color: theme.accent }]}>
                            oleh {content.pen_name}
                        </Text>
                    )}
                    
                    {/* Category Badge dengan warna sesuai kategori */}
                    <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(content.category) }]}>
                        <Text style={[styles.categoryBadgeText, { color: '#333' }]}>{content.category}</Text>
                    </View>
                </View>

                {/* Stats Row */}
                <View style={[styles.statsRow, { 
                    backgroundColor: isDark ? COLORS.dark : '#F5F5F5',
                    borderColor: isDark ? COLORS.primary : '#E0E0E0'
                }]}>
                    <View style={styles.statItem}>
                        <Ionicons name="eye-outline" size={20} color={COLORS.primary} />
                        <Text style={[styles.statValue, { color: theme.text }]}>
                            {content.views_count || 0}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Views</Text>
                    </View>
                    
                    <View style={styles.statDivider} />
                    
                    <View style={styles.statItem}>
                        <Ionicons name="heart-outline" size={20} color="#FF3B30" />
                        <Text style={[styles.statValue, { color: theme.text }]}>
                            {content.likes_count || 0}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Likes</Text>
                    </View>
                    
                    <View style={styles.statDivider} />
                    
                    <View style={styles.statItem}>
                        <Ionicons name="bookmark-outline" size={20} color="#007AFF" />
                        <Text style={[styles.statValue, { color: theme.text }]}>
                            {content.saves_count || 0}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.accent }]}>Saves</Text>
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                    <TouchableOpacity 
                        style={[styles.actionButton, { 
                            backgroundColor: isLiked ? '#FF3B30' : (isDark ? COLORS.dark : '#FFF'),
                            borderColor: '#FF3B30'
                        }]}
                        onPress={() => setIsLiked(!isLiked)}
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

                    <TouchableOpacity 
                        style={[styles.actionButton, { 
                            backgroundColor: isSaved ? '#007AFF' : (isDark ? COLORS.dark : '#FFF'),
                            borderColor: '#007AFF'
                        }]}
                        onPress={() => setIsSaved(!isSaved)}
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

                {/* Metadata */}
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

                {/* Content */}
                <View style={styles.contentSection}>
                    <Text style={[styles.sectionTitle, { color: COLORS.primary }]}>📖 Isi Karya</Text>
                    
                    {/* Render HTML content using WebView */}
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
    categoryBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginTop: 8,
    },
    categoryBadgeText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '600',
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
