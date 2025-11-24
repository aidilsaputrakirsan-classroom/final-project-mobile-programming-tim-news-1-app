import React, { useState, useRef } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert, ActivityIndicator, KeyboardAvoidingView, Platform} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { createPromotion } from '../../services/promotionService';
import { globalStyles } from '../../styles/globalStyles';

const CATEGORIES = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];
const countWordsFromHTML = (html) => {
    if (!html) return 0;
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};
const CreatePromotionScreen = ({ navigation }) => {
  const { theme, COLORS } = useTheme();
  const isDark = theme.background === COLORS.darkest;
  const richText = useRef(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [wordCount, setWordCount] = useState(0); 
  const pickCoverImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Kami membutuhkan akses ke galeri.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], 
      allowsEditing: true,
      aspect: [16, 9], 
      quality: 0.7,
    });
    if (!result.canceled) {
      setCoverImage(result.assets[0].uri);
    }
  };
  const uploadCoverImage = async (imageUri) => {
    try {
      const fileName = `promotion_${Date.now()}.jpg`;
      const filePath = `promotions/${fileName}`;
      const fileData = await fetch(imageUri);
      const fileBlob = await fileData.arrayBuffer();
      const { data, error } = await supabase.storage
        .from('content-covers')
        .upload(filePath, fileBlob, {
          contentType: 'image/jpeg',
          upsert: false
        });
      if (error) throw error;
      const { data: urlData } = supabase.storage
        .from('content-covers')
        .getPublicUrl(filePath);
      return urlData.publicUrl;
    } catch (error) {
      console.error("Upload Cover Error:", error);
      throw new Error('Gagal upload gambar: ' + error.message);
    }
  };
  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Judul wajib diisi!');
      return;
    }
    if (!description.trim() || description === '<p></p>' || description === '<br>') {
      Alert.alert('Error', 'Deskripsi promosi wajib diisi!');
      return;
    }
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const author_id = session?.user?.id;
      let coverImageUrl = null;
      if (coverImage) {
        coverImageUrl = await uploadCoverImage(coverImage);
      }
      await createPromotion(
        title.trim(),
        category,
        description,
        author_id,
        coverImageUrl
      );
      Alert.alert('Berhasil!', 'Promosi berhasil dipublikasikan!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]);
    } catch (error) {
      console.error('Publish Promotion Error:', error);
      Alert.alert('Gagal', error.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buat Promosi Baru</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={true}>
        {}
        <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>🖼️ GAMBAR COVER</Text>
        {coverImage ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: coverImage }} style={styles.imagePreview} />
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={() => setCoverImage(null)}
            >
              <Ionicons name="close-circle" size={32} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.uploadButton, { backgroundColor: isDark ? COLORS.dark : '#F5F5F5' }]}
            onPress={pickCoverImage}
          >
            <Ionicons name="cloud-upload" size={40} color={COLORS.primary} />
            <Text style={[styles.uploadText, { color: COLORS.primary }]}>
              Pilih Gambar Cover (16:9)
            </Text>
            <Text style={[styles.uploadHint, { color: theme.accent }]}>
              Tap untuk pilih dari galeri
            </Text>
          </TouchableOpacity>
        )}
        {}
        <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📝 JUDUL PROMOSI</Text>
        <TextInput
          style={[styles.titleInput, {
            backgroundColor: isDark ? COLORS.dark : COLORS.white,
            color: theme.text,
            borderColor: COLORS.primary
          }]}
          placeholder="Contoh: Novel Fantasi Terbaru - Petualangan di Dunia Lain"
          placeholderTextColor={isDark ? COLORS.light : '#999'}
          value={title}
          onChangeText={(text) => {
            const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
            if (wordCount <= 20 || text.length < title.length) {
              setTitle(text);
            } else {
              Alert.alert("Batas Judul", "Judul maksimal 20 kata!");
            }
          }}
          multiline
        />
        <Text style={[styles.wordCounter, { color: theme.text }]}>
          {title.trim().split(/\s+/).filter(Boolean).length}/20 kata
        </Text>
        {}
        <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📚 KATEGORI</Text>
        <View style={[styles.pickerContainer, {
          backgroundColor: isDark ? COLORS.dark : COLORS.white,
          borderColor: COLORS.primary
        }]}>
          <Picker
            selectedValue={category}
            onValueChange={(itemValue) => setCategory(itemValue)}
            style={{ color: theme.text }}
          >
            {CATEGORIES.map(cat => (
              <Picker.Item key={cat} label={cat} value={cat} />
            ))}
          </Picker>
        </View>
        {}
        <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>✍️ DESKRIPSI PROMOSI</Text>
        {}
        <RichToolbar
          editor={richText}
          actions={[
            actions.setBold,
            actions.setItalic,
            actions.setUnderline,
            actions.insertBulletsList,
            actions.insertOrderedList,
            actions.heading1,
            actions.heading2,
          ]}
          iconTint={isDark ? COLORS.light : COLORS.dark}
          selectedIconTint={COLORS.primary}
          style={[styles.richToolbar, {
            backgroundColor: isDark ? COLORS.dark : '#F5F5F5',
            borderColor: COLORS.primary,
            borderTopWidth: 2,
            borderLeftWidth: 2,
            borderRightWidth: 2,
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
          }]}
        />
        <View style={[styles.editorContainer, {
          backgroundColor: isDark ? COLORS.dark : COLORS.white,
          borderColor: COLORS.primary,
          borderTopWidth: 0, 
        }]}>
          <RichEditor
            ref={richText}
            onChange={(html) => {
              const words = countWordsFromHTML(html);
              if (words <= 5000) {
                setDescription(html);
                setWordCount(words);
              } else {
                Alert.alert("Batas Konten", "Deskripsi maksimal 5000 kata!");
              }
            }}
            placeholder="Tulis deskripsi promosi di sini... Jelaskan sinopsis, keunikan, atau alasan mengapa pembaca harus tertarik!"
            initialHeight={200}
            style={{
              borderBottomLeftRadius: 10,
              borderBottomRightRadius: 10,
            }}
            editorStyle={{
              backgroundColor: isDark ? COLORS.dark : COLORS.white,
              color: theme.text,
              placeholderColor: isDark ? COLORS.light : '#999',
              contentCSSText: `
                font-size: 16px;
                line-height: 1.8;
                padding: 15px;
                color: ${theme.text};
              `
            }}
          />
        </View>
        {}
        <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.text }]}>
          {wordCount}/5000 kata
        </Text>
        {}
        <TouchableOpacity
          style={[styles.publishButton, { backgroundColor: COLORS.primary }]}
          onPress={handlePublish}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="megaphone" size={20} color="#FFF" />
              <Text style={styles.publishButtonText}>Publikasikan Promosi</Text>
            </>
          )}
        </TouchableOpacity>
        <View style={{ height: 50 }} />
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  uploadButton: {
    height: 180,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#A53860',
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  uploadHint: {
    fontSize: 12,
    marginTop: 5,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
  },
  titleInput: {
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 15,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  wordCounter: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
    marginRight: 8,
  },
  pickerContainer: {
    borderWidth: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  editorContainer: {
    borderWidth: 2,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    minHeight: 200,
    marginBottom: 15,
    overflow: 'hidden',
  },
  richToolbar: {
    minHeight: 50,
    paddingHorizontal: 8,
    marginBottom: 0, 
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 20,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  publishButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
export default CreatePromotionScreen;
