import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';

const COLORS = {
  primary: '#A53860',
  white: '#FFFFFF',
  dark: '#1a1a1a',
  light: '#f5f5f5',
};

interface ContentDetailAuthor2Props {
  route: any;
  navigation: any;
}

const ContentDetailAuthor2Screen: React.FC<ContentDetailAuthor2Props> = ({
  route,
  navigation,
}) => {
  const { contentId, mode } = route.params;
  const { theme, isDark } = useContext(ThemeContext);
  const [content, setContent] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const COLORS_THEME = {
    background: isDark ? COLORS.dark : COLORS.light,
    card: isDark ? '#2a2a2a' : COLORS.white,
    text: theme.text,
    lightText: theme.accent,
    border: isDark ? '#444' : '#e0e0e0',
    primary: COLORS.primary,
  };

  useEffect(() => {
    loadContent();
  }, []);

  const stripHtmlTags = (html: string): string => {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  };

  const loadContent = async () => {
    try {
      setLoading(true);

      const { data: contentData, error } = await supabase
        .from('content')
        .select('*')
        .eq('id_content', contentId)
        .single();

      if (error) throw error;

      setContent(contentData);

      // Parse content based on mode
      const fillContent = contentData.fill || '';
      
      if (mode === 'bab') {
        try {
          const parsed = JSON.parse(fillContent);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setChapters(parsed);
          } else {
            setChapters([]);
          }
        } catch (e) {
          console.log('[ContentDetailAuthor2] Parse error for chapters:', e);
          setChapters([]);
        }
      }
    } catch (error) {
      console.error('[ContentDetailAuthor2] Error loading content:', error);
      Alert.alert('Error', 'Gagal memuat isi karya');
    } finally {
      setLoading(false);
    }
  };

  const handleReadChapter = (chapterIndex: number) => {
    if (!content) return;
    navigation.navigate('ChapterReaderScreen', {
      contentTitle: content.title,
      chapter: chapters[chapterIndex],
      chapterIndex: chapterIndex,
      totalChapters: chapters.length,
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Isi Karya</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!content) {
    return (
      <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Isi Karya</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: COLORS_THEME.text }]}>
            Karya tidak ditemukan
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Isi Karya</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={[styles.contentContainer, { backgroundColor: COLORS_THEME.card }]}>
          {mode === 'sekali_jadi' ? (
            // Sekali Jadi Mode - Display content directly
            <View style={styles.contentSection}>
              <Text style={[styles.sectionTitle, { color: COLORS_THEME.text }]}>
                Isi Karya
              </Text>
              <Text style={[styles.contentText, { color: COLORS_THEME.text }]}>
                {stripHtmlTags(content.fill || '')}
              </Text>
            </View>
          ) : (
            // Bab Mode - Chapter Management
            <View style={styles.chaptersSection}>
              <View style={styles.chapterHeader}>
                <Text style={[styles.sectionTitle, { color: COLORS_THEME.text }]}>
                  Manajemen Bab
                </Text>
                <TouchableOpacity
                  style={[styles.addChapterButton, { backgroundColor: COLORS.primary }]}
                  onPress={() => {
                    navigation.navigate('ChapterEditor', {
                      contentId: content.id_content,
                      mode: 'add',
                    });
                  }}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.addChapterText}>Tambah Bab</Text>
                </TouchableOpacity>
              </View>

              {chapters.length === 0 ? (
                <View style={styles.emptyChapters}>
                  <Ionicons name="book-outline" size={64} color={COLORS_THEME.lightText} />
                  <Text style={[styles.emptyChaptersText, { color: COLORS_THEME.lightText }]}>
                    Belum ada bab
                  </Text>
                  <Text style={[styles.emptyChaptersSubtext, { color: COLORS_THEME.lightText }]}>
                    Tambahkan bab pertama untuk karya Anda
                  </Text>
                </View>
              ) : (
                <>
                  <Text style={[styles.chapterCount, { color: COLORS_THEME.lightText }]}>
                    Total {chapters.length} bab
                  </Text>
                  {chapters.map((chapter: any, index: number) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.chapterCard,
                        {
                          backgroundColor: COLORS_THEME.background,
                          borderColor: COLORS_THEME.border,
                        },
                      ]}
                      onPress={() => handleReadChapter(index)}
                    >
                      <View style={styles.chapterInfo}>
                        <Text style={[styles.chapterNumber, { color: COLORS.primary }]}>
                          Bab {index + 1}
                        </Text>
                        <Text style={[styles.chapterTitle, { color: COLORS_THEME.text }]}>
                          {chapter.title}
                        </Text>
                        {chapter.wordCount && (
                          <Text style={[styles.chapterMeta, { color: COLORS_THEME.lightText }]}>
                            {chapter.wordCount} kata
                          </Text>
                        )}
                      </View>
                      <View style={styles.chapterActions}>
                        <TouchableOpacity
                          style={styles.chapterActionButton}
                          onPress={(e) => {
                            e.stopPropagation();
                            navigation.navigate('ChapterEditor', {
                              contentId: content.id_content,
                              chapterIndex: index,
                              mode: 'edit',
                            });
                          }}
                        >
                          <Ionicons name="create-outline" size={20} color={COLORS.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.chapterActionButton}
                          onPress={(e) => {
                            e.stopPropagation();
                            Alert.alert(
                              'Hapus Bab',
                              `Apakah Anda yakin ingin menghapus "${chapter.title}"?`,
                              [
                                { text: 'Batal', style: 'cancel' },
                                {
                                  text: 'Hapus',
                                  style: 'destructive',
                                  onPress: async () => {
                                    try {
                                      const updatedChapters = chapters.filter(
                                        (_, i) => i !== index
                                      );
                                      await supabase
                                        .from('content')
                                        .update({ fill: JSON.stringify(updatedChapters) })
                                        .eq('id_content', contentId);
                                      setChapters(updatedChapters);
                                      Alert.alert('Berhasil', 'Bab berhasil dihapus');
                                    } catch (error) {
                                      Alert.alert('Error', 'Gagal menghapus bab');
                                    }
                                  },
                                },
                              ]
                            );
                          }}
                        >
                          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  ))}
                </>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    margin: 16,
    borderRadius: 12,
  },
  contentSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  contentText: {
    fontSize: 15,
    lineHeight: 26,
    textAlign: 'justify',
  },
  chaptersSection: {
    marginBottom: 24,
  },
  chapterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addChapterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addChapterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  chapterCount: {
    fontSize: 14,
    marginBottom: 12,
  },
  emptyChapters: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyChaptersText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyChaptersSubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  chapterInfo: {
    flex: 1,
    gap: 4,
  },
  chapterNumber: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  chapterMeta: {
    fontSize: 13,
  },
  chapterActions: {
    flexDirection: 'row',
    gap: 12,
  },
  chapterActionButton: {
    padding: 8,
  },
});

export default ContentDetailAuthor2Screen;
