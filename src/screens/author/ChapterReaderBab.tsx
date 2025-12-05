import React, { useState, useRef, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLORS = {
  primary: '#A53860',
  white: '#FFFFFF',
  dark: '#1a1a1a',
  light: '#f5f5f5',
};

interface ChapterReaderProps {
  route: any;
  navigation: any;
}

const ChapterReaderScreen: React.FC<ChapterReaderProps> = ({ route, navigation }) => {
  const { contentTitle, chapters, initialChapterIndex } = route.params;
  const { theme, isDark } = useContext(ThemeContext);
  const [currentIndex, setCurrentIndex] = useState(initialChapterIndex || 0);
  const flatListRef = useRef<FlatList>(null);

  const COLORS_THEME = {
    background: isDark ? COLORS.dark : COLORS.light,
    card: isDark ? '#2a2a2a' : COLORS.white,
    text: theme.text,
    lightText: theme.accent,
    border: isDark ? '#444' : '#e0e0e0',
    primary: COLORS.primary,
  };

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

  const handlePrevChapter = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      flatListRef.current?.scrollToIndex({ index: newIndex, animated: true });
      setCurrentIndex(newIndex);
    }
  };

  const handleNextChapter = () => {
    if (currentIndex < chapters.length - 1) {
      const newIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: newIndex, animated: true });
      setCurrentIndex(newIndex);
    }
  };

  const renderChapter = ({ item, index }: { item: any; index: number }) => {
    const cleanContent = stripHtmlTags(item.content || '');

    return (
      <View style={{ width: SCREEN_WIDTH }}>
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.chapterHeader, { backgroundColor: COLORS_THEME.card }]}>
            <Text style={[styles.chapterNumber, { color: COLORS.primary }]}>
              BAB {index + 1}
            </Text>
            <Text style={[styles.chapterTitle, { color: COLORS_THEME.text }]}>
              {item.title || `Bab ${index + 1}`}
            </Text>
            {item.wordCount && (
              <Text style={[styles.chapterMeta, { color: COLORS_THEME.lightText }]}>
                {item.wordCount} kata
              </Text>
            )}
          </View>

          <View style={[styles.contentContainer, { backgroundColor: COLORS_THEME.card }]}>
            <Text style={[styles.contentText, { color: COLORS_THEME.text }]}>
              {cleanContent}
            </Text>
          </View>

          <View style={[styles.endSection, { backgroundColor: COLORS_THEME.card }]}>
            <Ionicons name="checkmark-circle" size={40} color={COLORS.primary} />
            <Text style={[styles.endText, { color: COLORS_THEME.text }]}>
              Akhir Bab {index + 1}
            </Text>

            {/* Navigation Buttons */}
            <View style={styles.navigationButtons}>
              {index > 0 && (
                <TouchableOpacity
                  style={[styles.navButton, { backgroundColor: COLORS.primary }]}
                  onPress={handlePrevChapter}
                >
                  <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
                  <Text style={styles.navButtonText}>Bab Sebelumnya</Text>
                </TouchableOpacity>
              )}

              {index < chapters.length - 1 && (
                <TouchableOpacity
                  style={[styles.navButton, { backgroundColor: COLORS.primary }]}
                  onPress={handleNextChapter}
                >
                  <Text style={styles.navButtonText}>Bab Selanjutnya</Text>
                  <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {contentTitle}
          </Text>
          <Text style={styles.headerTitle}>
            Bab {currentIndex + 1} dari {chapters.length}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Swipeable Chapters */}
      <FlatList
        ref={flatListRef}
        data={chapters}
        renderItem={renderChapter}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const newIndex = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
          setCurrentIndex(newIndex);
        }}
        initialScrollIndex={initialChapterIndex || 0}
        getItemLayout={(data, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  chapterHeader: {
    padding: 24,
    alignItems: 'center',
    marginBottom: 8,
  },
  chapterNumber: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 1,
  },
  chapterTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  chapterMeta: {
    fontSize: 13,
  },
  contentContainer: {
    padding: 24,
    marginBottom: 8,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 28,
    textAlign: 'justify',
  },
  endSection: {
    alignItems: 'center',
    padding: 32,
  },
  endText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 24,
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ChapterReaderScreen;
