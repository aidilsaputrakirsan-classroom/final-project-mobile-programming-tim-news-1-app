import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../context/ThemeContext';

const EducationDetailScreen = ({ navigation, route }) => {
  const { theme, COLORS, isDarkMode } = useTheme();
  const isDark = isDarkMode;
  
  const { education } = route.params;
  
  const JENIS_COLORS = {
    'Novel': '#9E335E',
    'Cerpen': '#6A5ACD',
    'Prosa': '#FFB5A7',
    'Puisi': '#81C784',
    'Pantun': '#FFD700',
    'Syair': '#008080',
    'Umum': '#C39BD3',
  };

  const color = JENIS_COLORS[education.jenis] || '#A53860';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: color }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{education.title}</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Jenis Badge */}
        <View style={[styles.jenisBadge, { backgroundColor: color }]}>
          <Ionicons name="book" size={16} color="#FFF" />
          <Text style={styles.jenisBadgeText}>{education.jenis}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{education.title}</Text>

        {/* Content */}
        <View style={styles.contentContainer}>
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
                      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                      padding: 0;
                      margin: 0;
                      font-size: 16px;
                      line-height: 1.6;
                      color: #333;
                    }
                    h1, h2, h3 { color: ${color}; }
                    a { color: ${color}; }
                    ul, ol { padding-left: 20px; }
                    img { max-width: 100%; height: auto; }
                  </style>
                </head>
                <body>
                  ${education.content}
                </body>
                </html>
              ` 
            }}
            style={styles.webview}
            scalesPageToFit={true}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  content: {
    padding: 20,
  },
  jenisBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 15,
  },
  jenisBadgeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  contentContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    minHeight: 400,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  webview: {
    backgroundColor: 'transparent',
    minHeight: 400,
  },
});

export default EducationDetailScreen;
