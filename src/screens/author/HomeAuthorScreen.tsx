import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Dimensions, Alert, Linking, Animated} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { fetchAllPromotions, toggleLikePromotion, toggleSavePromotion } from '../../services/promotionService';
import { globalStyles } from '../../styles/globalStyles';

const { width } = Dimensions.get('window');
const NEWS_API_KEY = '926f86952eb84fb3b847264aeaf4df2d';
const HomeAuthorScreen = ({ navigation }) => {
    // Helper untuk top 3 promosi
    const getTopPromotions = () => {
      if (!promotions || promotions.length === 0) return [];
      // Urutkan berdasarkan likes_count, ambil 3 teratas
      const sorted = [...promotions].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
      return sorted.slice(0, 3);
    };

    const topPromotions = getTopPromotions();
  const { theme, COLORS } = useTheme();
  const isDark = theme.background === COLORS.darkest;
  // State dan variabel yang dibutuhkan
  const [newsExpanded, setNewsExpanded] = useState(false);
  const [showNews, setShowNews] = useState(true);
  const newsWidth = useRef(new Animated.Value(0)).current;
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [news, setNews] = useState([]);
  const [newsAnim] = useState(new Animated.Value(0));
  const userId = null; // TODO: Ganti dengan userId dari context/auth jika ada

  // Toggle sidebar berita
  const toggleNews = () => {
    setNewsExpanded(!newsExpanded);
    Animated.spring(newsWidth, {
      toValue: newsExpanded ? 0 : 1,
      useNativeDriver: false,
      tension: 50,
      friction: 7
    }).start();
  };

  const toggleShowNews = () => {
    setShowNews(!showNews);
    Animated.timing(newsAnim, {
      toValue: showNews ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  // Refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPromotions();
    setRefreshing(false);
  };

  // Fetch promotions
  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const data = await fetchAllPromotions();
      setPromotions(data);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
    setLoading(false);
  };

  // Default/fallback news
  const defaultNews = [
    {
      title: 'Tips Menulis Kreatif untuk Penulis Pemula',
      description: 'Panduan singkat agar tulisanmu lebih menarik dan kreatif.',
      url: 'https://www.kompas.com/edu/read/2023/01/10/menulis-kreatif',
      urlToImage: 'https://asset.kompas.com/crops/menulis.jpg',
      source: { name: 'Kompas Edu' }
    },
    {
      title: 'Cara Mempromosikan Karya di Media Sosial',
      description: 'Strategi promosi efektif untuk penulis digital.',
      url: 'https://www.cnnindonesia.com/teknologi/2023/02/15/promosi-karya',
      urlToImage: 'https://cdn.cnnindonesia.com/promosi.jpg',
      source: { name: 'CNN Indonesia' }
    },
    {
      title: '10 Website Inspirasi Penulis Indonesia',
      description: 'Rekomendasi website untuk mencari ide dan referensi.',
      url: 'https://kumparan.com/website-inspirasi',
      urlToImage: 'https://kumparan.com/inspirasi.jpg',
      source: { name: 'Kumparan' }
    },
    {
      title: 'Pentingnya Membaca untuk Penulis',
      description: 'Kenapa penulis harus rajin membaca buku dan artikel.',
      url: 'https://www.tribunnews.com/edukasi/2023/03/20/membaca-penulis',
      urlToImage: 'https://tribunnews.com/membaca.jpg',
      source: { name: 'Tribun Edukasi' }
    },
    {
      title: 'Teknik Editing Naskah yang Efektif',
      description: 'Langkah-langkah editing agar naskah siap terbit.',
      url: 'https://www.idntimes.com/tekno/editing-naskah',
      urlToImage: 'https://idntimes.com/editing.jpg',
      source: { name: 'IDN Times' }
    },
    {
      title: 'Mengenal Genre Fiksi Populer di Indonesia',
      description: 'Genre fiksi yang paling banyak diminati pembaca.',
      url: 'https://www.kompasiana.com/genre-fiksi',
      urlToImage: 'https://kompasiana.com/genre.jpg',
      source: { name: 'Kompasiana' }
    },
    {
      title: 'Tips Membuat Cover Buku yang Menarik',
      description: 'Desain cover yang bisa meningkatkan penjualan buku.',
      url: 'https://www.gramedia.com/cover-buku',
      urlToImage: 'https://gramedia.com/cover.jpg',
      source: { name: 'Gramedia' }
    },
    {
      title: 'Cara Mengatasi Writer’s Block',
      description: 'Solusi praktis saat ide menulis buntu.',
      url: 'https://www.tempo.co/writers-block',
      urlToImage: 'https://tempo.co/block.jpg',
      source: { name: 'Tempo' }
    },
    {
      title: 'Komunitas Penulis Online Terbaik',
      description: 'Gabung komunitas untuk networking dan belajar.',
      url: 'https://www.selasar.com/komunitas-penulis',
      urlToImage: 'https://selasar.com/komunitas.jpg',
      source: { name: 'Selasar' }
    },
    {
      title: 'Peluang Menjadi Penulis Freelance',
      description: 'Bagaimana memulai karir sebagai penulis lepas.',
      url: 'https://www.liputan6.com/penulis-freelance',
      urlToImage: 'https://liputan6.com/freelance.jpg',
      source: { name: 'Liputan6' }
    }
  ];

  // Fetch news dengan fallback
  const fetchNews = async () => {
    try {
      const response = await fetch(`https://newsapi.org/v2/top-headlines?country=id&apiKey=${NEWS_API_KEY}`);
      const json = await response.json();
      if (json.articles && json.articles.length > 0) {
        setNews(json.articles);
      } else {
        setNews(defaultNews);
      }
    } catch (error) {
      setNews(defaultNews);
    }
  };

  useEffect(() => {
    fetchPromotions();
    fetchNews();
  }, []);
  const handleLike = async (promotionId, index) => {
    try {
      const result = await toggleLikePromotion(promotionId, userId);
      const updated = [...promotions];
      updated[index].isLiked = result.isLiked;
      updated[index].likes_count += result.isLiked ? 1 : -1;
      setPromotions(updated);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  const handleSave = async (promotionId, index) => {
    try {
      const result = await toggleSavePromotion(promotionId, userId);
      const updated = [...promotions];
      updated[index].isSaved = result.isSaved;
      updated[index].saves_count += result.isSaved ? 1 : -1;
      setPromotions(updated);
      Alert.alert('Berhasil', result.isSaved ? 'Promosi disimpan!' : 'Promosi dihapus dari simpanan');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  const renderPromotionCard = (item, index) => {
    return (
      <View key={item.id_promotion} style={[styles.promotionCard, { 
        backgroundColor: isDark ? COLORS.dark : COLORS.white 
      }]}>

        <View style={styles.cardHeader}>
          <View style={styles.authorInfo}>
            {item.author_profile_image ? (
              <Image source={{ uri: item.author_profile_image }} style={styles.authorAvatar} />
            ) : (
              <View style={[styles.authorAvatar, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={20} color="#999" />
              </View>
            )}
            <View>
              <Text style={[styles.authorName, { color: theme.text }]}>
                {item.pen_name || 'Anonymous'}
              </Text>
              <Text style={[styles.authorEmail, { color: theme.accent }]}>
                {item.category}
              </Text>

              {item.created_at && (
                <Text style={[styles.promotionDate, { color: theme.accent }]}>
                  {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
              )}
            </View>
          </View>
        </View>

        {item.cover_image && (
          <Image 
            source={{ uri: item.cover_image }} 
            style={styles.coverImage}
            resizeMode="cover"
          />
        )}

        <View style={styles.cardContent}>
          <Text style={[styles.promotionTitle, { color: theme.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.promotionDescription, { color: theme.accent }]} numberOfLines={3}>
            {item.description.replace(/<[^>]*>/g, '')} {}
          </Text>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleLike(item.id_promotion, index)}
          >
            <Ionicons 
              name={item.isLiked ? "heart" : "heart-outline"} 
              size={24} 
              color={item.isLiked ? "#FF3B30" : theme.text} 
            />
            <Text style={[styles.actionText, { color: theme.text }]}>
              {item.likes_count || 0}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={22} color={theme.text} />
            <Text style={[styles.actionText, { color: theme.text }]}>Komen</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleSave(item.id_promotion, index)}
          >
            <Ionicons 
              name={item.isSaved ? "bookmark" : "bookmark-outline"} 
              size={22} 
              color={item.isSaved ? COLORS.primary : theme.text} 
            />
            <Text style={[styles.actionText, { color: theme.text }]}>
              {item.isSaved ? 'Tersimpan' : 'Simpan'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const renderNewsCard = (item, index) => {
    return (
      <TouchableOpacity 
        key={index}
        style={[styles.newsCard, { backgroundColor: isDark ? COLORS.dark : '#F5F5F5' }]}
        onPress={() => item.url && Linking.openURL(item.url)}
      >
        {item.urlToImage && (
          <Image source={{ uri: item.urlToImage }} style={styles.newsImage} />
        )}
        <View style={styles.newsContent}>
          <Text style={[styles.newsSource, { color: COLORS.primary }]} numberOfLines={1}>
            {item.source?.name || 'Berita'}
          </Text>
          <Text style={[styles.newsTitle, { color: theme.text }]} numberOfLines={newsExpanded ? 3 : 2}>
            {item.title}
          </Text>
          {newsExpanded && (
            <Text style={[styles.newsDescription, { color: theme.accent }]} numberOfLines={3}>
              {item.description}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };
  const sidebarWidthInterpolate = newsWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [60, width * 0.5] 
  });
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: theme.text, marginTop: 10 }}>Memuat...</Text>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}> 
      <View style={{alignItems: 'center', justifyContent: 'center', paddingTop: 44, paddingBottom: 18, backgroundColor: '#fff', borderBottomLeftRadius: 18, borderBottomRightRadius: 18, elevation: 3}}>
        <Text style={globalStyles.header}>Beranda Promosi</Text>
      </View>
      {/* Tombol horizontal kecil dan estetik ala contoh */}
      <View style={styles.menuRowDashboardSmall}>
        <TouchableOpacity style={[styles.menuCardSmall, showNews && styles.menuCardSmallActive]} onPress={toggleShowNews}>
          <Ionicons name="newspaper-outline" size={22} color={showNews ? '#D72660' : '#7A2946'} style={{ marginBottom: 2 }} />
          <Text style={[styles.menuCardSmallText, showNews && { color: '#D72660' }]}>Berita Terkini</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuCardSmall} onPress={() => Linking.openURL('https://www.ufukliterasi.com/')}> 
          <Ionicons name="book-outline" size={22} color="#7A2946" style={{ marginBottom: 2 }} />
          <Text style={styles.menuCardSmallText}>Ragam Ufuk Literasi</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuCardSmall} onPress={() => navigation.navigate('EdukasiScreen')}>
          <Ionicons name="school-outline" size={22} color="#7A2946" style={{ marginBottom: 2 }} />
          <Text style={styles.menuCardSmallText}>Edukasi</Text>
        </TouchableOpacity>
      </View>
      {/* Animasi berita terkini, card bisa ditekan untuk buka URL */}
      <Animated.View style={{
        height: newsAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 220] }),
        overflow: 'hidden',
        marginHorizontal: 16,
        marginBottom: 10,
        backgroundColor: '#FFF',
        borderRadius: 12,
        elevation: showNews ? 2 : 0,
      }}>
        <ScrollView style={{ padding: 14 }}>
          <Text style={{ fontWeight: 'bold', color: COLORS.primary, marginBottom: 8 }}>📰 Berita Terkini</Text>
          {news.length > 0 ? (
            news.slice(0, 5).map((item, idx) => (
              <TouchableOpacity
                key={idx}
                style={{ marginBottom: 12, borderRadius: 8, backgroundColor: '#F8F8F8', padding: 10 }}
                activeOpacity={0.7}
                onPress={() => item.url && Linking.openURL(item.url)}
              >
                <Text style={{ fontWeight: 'bold', color: theme.text }}>{item.title}</Text>
                <Text style={{ color: theme.accent, fontSize: 12 }}>{item.description}</Text>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={{ color: theme.accent }}>Loading berita...</Text>
          )}
        </ScrollView>
      </Animated.View>
      {/* Dashboard Top 3 Kategori Promosi (rapi) */}
      <View style={styles.topCategoryContainer}>
        <View style={styles.topCategoryHeader}>
          <Ionicons name="trophy" size={18} color="#D72660" style={{ marginRight: 6 }} />
          <Text style={styles.topCategoryTitle}>Top 3 Kategori Promosi</Text>
        </View>
        {topPromotions.map((item, idx) => (
          <View key={item.id_promotion} style={styles.topCategoryRowVertical}>
            <View style={[styles.rankCircle, idx === 0 ? styles.rank1 : idx === 1 ? styles.rank2 : styles.rank3]}>
              <Text style={styles.rankText}>{`#${idx + 1}`}</Text>
            </View>
            <View style={[styles.categoryBadgeSmall, idx === 0 ? styles.badge1 : idx === 1 ? styles.badge2 : styles.badge3]}>
              <Text style={styles.categoryTextSmall}>{item.category || '-'}</Text>
            </View>
            <View style={styles.likeContainerSmall}>
              <Ionicons name="heart" size={16} color="#D72660" style={{ marginRight: 2 }} />
              <Text style={styles.likeTextSmall}>{item.likes_count || 0}</Text>
            </View>
          </View>
        ))}
      </View>
      {/* Konten promosi */}
      <ScrollView style={styles.feed} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} showsVerticalScrollIndicator={false}>
        {promotions.length > 0 ? (
          promotions.map((item, index) => renderPromotionCard(item, index))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="megaphone-outline" size={80} color="#ccc" />
            <Text style={[styles.emptyText, { color: theme.text }]}>Belum ada promosi</Text>
            <Text style={[styles.emptySubtext, { color: theme.accent }]}>Mulai promosikan karya Anda!</Text>
          </View>
        )}
      </ScrollView>
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreatePromotionScreen')}>
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
              menuRowDashboardSmall: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                backgroundColor: '#F8F6F8',
                borderRadius: 12,
                marginHorizontal: 16,
                marginBottom: 10,
                paddingVertical: 8,
                gap: 8,
              },
              menuCardSmall: {
                flex: 1,
                backgroundColor: '#FFF',
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 10,
                marginHorizontal: 2,
                borderWidth: 1.2,
                borderColor: '#E5E5E5',
                elevation: 1,
                minWidth: 0,
              },
              menuCardSmallActive: {
                borderColor: '#D72660',
                backgroundColor: 'rgba(215,38,96,0.08)',
              },
              menuCardSmallText: {
                fontSize: 13,
                fontWeight: '600',
                color: '#A53860',
                textAlign: 'center',
                marginTop: 2,
              },
            menuRowDashboard: {
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: 10,
              backgroundColor: '#FFF',
              borderRadius: 12,
              marginHorizontal: 16,
              marginBottom: 10,
              gap: 10,
            },
            menuCard: {
              flex: 1,
              backgroundColor: '#F8F6F8',
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 18,
              marginHorizontal: 2,
              borderWidth: 1.5,
              borderColor: '#E5E5E5',
              elevation: 1,
            },
            menuCardActive: {
              borderColor: '#D72660',
              backgroundColor: 'rgba(215,38,96,0.08)',
            },
            menuCardText: {
              fontSize: 15,
              fontWeight: '600',
              color: '#7A2946',
              textAlign: 'center',
            },
          topCategoryRowVertical: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 4,
            marginBottom: 2,
            borderBottomWidth: 0.5,
            borderBottomColor: '#F0F0F0',
          },
          categoryBadgeSmall: {
            borderRadius: 6,
            paddingHorizontal: 10,
            paddingVertical: 2,
            marginRight: 8,
            minWidth: 60,
            alignItems: 'center',
            justifyContent: 'center',
          },
          categoryTextSmall: {
            color: '#FFF',
            fontWeight: 'bold',
            fontSize: 12,
            textAlign: 'center',
          },
          likeContainerSmall: {
            flexDirection: 'row',
            alignItems: 'center',
            marginLeft: 'auto',
            backgroundColor: '#F8F8F8',
            borderRadius: 6,
            paddingHorizontal: 6,
            paddingVertical: 2,
          },
          likeTextSmall: {
            color: '#D72660',
            fontWeight: 'bold',
            fontSize: 13,
            marginLeft: 2,
          },
        topCategoryContainer: {
          backgroundColor: '#FFF',
          borderRadius: 12,
          marginHorizontal: 16,
          marginTop: 12,
          marginBottom: 10,
          padding: 14,
          elevation: 2,
        },
        topCategoryHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 8,
        },
        topCategoryTitle: {
          fontSize: 15,
          fontWeight: 'bold',
          color: '#D72660',
        },
        topCategoryRow: {
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 8,
        },
        rankCircle: {
          width: 32,
          height: 32,
          borderRadius: 16,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 8,
        },
        rank1: { backgroundColor: '#3A3A8F' },
        rank2: { backgroundColor: '#7A2946' },
        rank3: { backgroundColor: '#3A7A8F' },
        rankText: {
          color: '#FFF',
          fontWeight: 'bold',
          fontSize: 13,
        },
        categoryBadge: {
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 4,
          marginRight: 8,
        },
        badge1: { backgroundColor: '#3A7A8F' },
        badge2: { backgroundColor: '#7A2946' },
        badge3: { backgroundColor: '#3A3A8F' },
        categoryText: {
          color: '#FFF',
          fontWeight: 'bold',
          fontSize: 13,
        },
        likeContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          marginLeft: 'auto',
          backgroundColor: '#F8F8F8',
          borderRadius: 8,
          paddingHorizontal: 8,
          paddingVertical: 2,
        },
        likeText: {
          color: '#D72660',
          fontWeight: 'bold',
          fontSize: 14,
          marginLeft: 2,
        },
      dashboardContainer: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: '#FFF',
        borderRadius: 12,
        elevation: 2,
      },
      dashboardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
      },
      dashboardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
      },
      dashboardCard: {
        flex: 1,
        marginHorizontal: 4,
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
        elevation: 2,
      },
      dashboardRank: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 4,
      },
      dashboardPromoTitle: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 4,
      },
      dashboardLikes: {
        fontSize: 12,
        color: '#555',
      },
      gold: {
        backgroundColor: '#FFD700',
      },
      silver: {
        backgroundColor: '#C0C0C0',
      },
      bronze: {
        backgroundColor: '#CD7F32',
      },
    promotionCard: {
      marginBottom: 20,
      borderRadius: 12,
      overflow: 'hidden',
      elevation: 3,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 5,
    },
    feed: {
      flex: 1,
      paddingHorizontal: 10,
    },
    cardHeader: {
      padding: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    authorInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    authorAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: 10,
    },
    avatarPlaceholder: {
      backgroundColor: '#F0F0F0',
      justifyContent: 'center',
      alignItems: 'center',
    },
    authorName: {
      fontSize: 14,
      fontWeight: '600',
    },
    authorEmail: {
      fontSize: 12,
    },
    promotionDate: {
      fontSize: 10,
      marginTop: 2,
      fontStyle: 'italic',
    },
    cardContent: {
      padding: 15,
    },
    promotionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    promotionDescription: {
      fontSize: 14,
      lineHeight: 20,
    },
    cardActions: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      padding: 15,
      borderTopWidth: 1,
      borderTopColor: 'rgba(0,0,0,0.1)',
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    actionText: {
      fontSize: 12,
    },
    newsCard: {
      marginBottom: 15,
      borderRadius: 10,
      overflow: 'hidden',
      elevation: 2,
    },
    newsImage: {
      width: '100%',
      height: 120,
    },
    newsContent: {
      padding: 10,
    },
    newsSource: {
      fontSize: 10,
      fontWeight: 'bold',
      marginBottom: 4,
      textTransform: 'uppercase',
    },
    newsTitle: {
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 6,
      lineHeight: 18,
    },
    newsDescription: {
      fontSize: 11,
      lineHeight: 16,
    },
    menuRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: 'rgba(0,0,0,0.1)',
      backgroundColor: '#FFF',
      elevation: 2,
      borderRadius: 12,
      marginHorizontal: 16,
      marginBottom: 10,
    },
    menuButton: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 10,
    },
    menuActive: {
      backgroundColor: 'rgba(215, 38, 96, 0.1)',
    },
    menuText: {
      fontSize: 14,
      fontWeight: '500',
      color: '#000000ff', // ganti dengan warna utama dari ThemeContext.js
    },
  container: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  coverImage: {
    width: '100%',
    height: 250,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#A53860',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
});
export default HomeAuthorScreen;
