import React, { useContext } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';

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
  const { contentTitle, chapter, chapterIndex, totalChapters } = route.params;
  const { theme, isDark } = useContext(ThemeContext);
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
  
  const cleanContent = stripHtmlTags(chapter.content || '');
  return (
    <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerSubtitle} numberOfLines={1}>{contentTitle}</Text>
          <Text style={styles.headerTitle}>Bab {chapterIndex + 1} dari {totalChapters}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.chapterHeader, { backgroundColor: COLORS_THEME.card }]}>
          <Text style={[styles.chapterNumber, { color: COLORS.primary }]}>
            BAB {chapterIndex + 1}
          </Text>
          <Text style={[styles.chapterTitle, { color: COLORS_THEME.text }]}>
            {chapter.title || `Bab ${chapterIndex + 1}`}
          </Text>
          {chapter.wordCount && (
            <Text style={[styles.chapterMeta, { color: COLORS_THEME.lightText }]}>
              {chapter.wordCount} kata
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
            Akhir Bab {chapterIndex + 1}
          </Text>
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
  },
});
export default ChapterReaderScreen;
