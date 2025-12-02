import React, { useEffect, useState, useRef } from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, KeyboardAvoidingView, Platform, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { supabase } from '../../services/supabase';

const SuperAdminEducationScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [educations, setEducations] = useState([]);
  const [newEduTitle, setNewEduTitle] = useState('');
  const [newEduContent, setNewEduContent] = useState('');
  const [selectedJenis, setSelectedJenis] = useState('Puisi');
  const richText = useRef<RichEditor>(null);

  // Jenis dan warna (SAMA dengan LibraryReaderScreen)
  const JENIS = [
    { name: 'Semua', color: '#A53860' },
    { name: 'Novel', color: '#e95094' },
    { name: 'Cerpen', color: '#426cb7' },
    { name: 'Prosa', color: '#8e5dbf' },
    { name: 'Puisi', color: '#48ae4e' },
    { name: 'Pantun', color: '#d9bd3e' },
    { name: 'Syair', color: '#3c9acb' },
    { name: 'Umum', color: '#e8a4c0ff' },
  ];

  // Fetch edukasi dari Supabase
  useEffect(() => {
    fetchEducations();
  }, []);

  const fetchEducations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('education')
      .select('id, title, content, jenis')
      .order('created_at', { ascending: false });
    if (error) {
      Alert.alert('Gagal memuat edukasi', error.message);
      setEducations([]);
    } else {
      setEducations(data || []);
    }
    setLoading(false);
  };

  // Insert edukasi ke Supabase
  const handleAddEducation = async () => {
    if (!newEduTitle || !newEduContent || !selectedJenis) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('education')
      .insert([{ title: newEduTitle, content: newEduContent, jenis: selectedJenis }]);
    if (error) {
      Alert.alert('Gagal menambah edukasi', error.message);
    } else {
      setNewEduTitle('');
      setNewEduContent('');
      setSelectedJenis('Puisi');
      if (richText.current) {
        richText.current.setContentHTML('');
      }
      fetchEducations();
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#A53860" />
        </TouchableOpacity>
        <Text style={styles.title}>Konten Edukasi Kepenulisan</Text>
        <View style={{ width: 28 }} />
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Judul Edukasi"
            value={newEduTitle}
            onChangeText={setNewEduTitle}
          />
          {/* Jenis dengan color palette */}
          <Text style={{ fontWeight: 'bold', marginBottom: 6, color: '#A53860' }}>Jenis Karya Sastra</Text>
          <View style={styles.categoryPalette}>
            {JENIS.map(jenis => (
              <TouchableOpacity
                key={jenis.name}
                style={[styles.categoryChip, selectedJenis === jenis.name && { backgroundColor: jenis.color }]}
                onPress={() => setSelectedJenis(jenis.name)}
              >
                <Text style={{ color: selectedJenis === jenis.name ? '#fff' : jenis.color, fontWeight: 'bold' }}>{jenis.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <RichEditor
            ref={richText}
            style={styles.richEditor}
            placeholder="Tulis konten edukasi dalam format markdown..."
            initialContentHTML={newEduContent}
            onChange={setNewEduContent}
            editorStyle={{ backgroundColor: '#fff', contentCSSText: 'border-radius:8px;' }}
          />
          <RichToolbar
            editor={richText}
            actions={[actions.setBold, actions.setItalic, actions.insertBulletsList, actions.insertOrderedList, actions.insertLink, actions.setStrikethrough, actions.setUnderline, actions.undo, actions.redo]}
            iconMap={{}}
            style={styles.richToolbar}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddEducation}>
            <Ionicons name="add" size={22} color="#fff" />
            <Text style={styles.addButtonText}>Tambah Edukasi</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator size="large" color="#A53860" />
        ) : (
          <FlatList
            data={educations}
            keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const jenisObj = JENIS.find(j => j.name === item.jenis) || { color: '#222' };
              return (
                <View style={styles.eduCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: jenisObj.color, marginRight: 8 }} />
                    <Text style={[styles.eduTitle, { flex: 1 }]}>{item.title}</Text>
                    <Text style={{ fontSize: 12, color: jenisObj.color, fontWeight: 'bold', marginLeft: 8 }}>{item.jenis}</Text>
                  </View>
                  {/* Preview markdown/HTML sebagai plain text */}
                  <Text style={styles.eduContent}>{item.content.replace(/<[^>]*>/g, '')}</Text>
                </View>
              );
            }}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 40,
    paddingBottom: 10,
    marginBottom: 10,
    backgroundColor: '#F8F8F8',
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#A53860',
    textAlign: 'center',
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  richEditor: {
    minHeight: 120,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  richToolbar: {
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#A53860',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 15,
  },
  eduCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  categoryChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#A53860',
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  eduTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A53860',
    marginBottom: 6,
  },
  eduContent: {
    fontSize: 14,
    color: '#222',
  },
});

export default SuperAdminEducationScreen;
