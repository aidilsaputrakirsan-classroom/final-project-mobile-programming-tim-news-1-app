import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';

// Mengimpor konteks tema untuk dukungan mode gelap/terang
import { useTheme } from '../../context/ThemeContext';

// Fungsi utilitas untuk menghitung jumlah kata dari konten HTML
const countWordsFromHTML = (html: string) => {
    if (!html) return 0;
    // Menghapus semua tag HTML dan karakter non-breaking space, lalu membagi teks menjadi kata-kata
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};

// Komponen utama Editor Bab
const ChapterEditor = ({ route, navigation }) => {
    // Mendapatkan parameter dari navigasi
    const { mode, chapterIndex, initialContent, onSave } = route.params;
    // Menggunakan hook tema
    const { theme, COLORS, isDarkMode } = useTheme();
    const isDark = isDarkMode;
    // Referensi untuk Rich Text Editor
    const richText = useRef(null);

    // State untuk judul, konten, dan hitungan kata
    const [title, setTitle] = useState(initialContent?.title || '');
    const [content, setContent] = useState(initialContent?.content || '');
    const [wordCount, setWordCount] = useState(initialContent?.wordCount || 0);

    // Handler untuk menyimpan data bab
    const handleSave = () => {
        // Validasi input
        if (!title.trim()) {
            Alert.alert('Error', 'Judul bab wajib diisi!');
            return;
        }
        if (!content.trim() || wordCount === 0) {
            Alert.alert('Error', 'Konten bab wajib diisi!');
            return;
        }

        // Objek data bab yang akan dikembalikan
        const chapterData = {
            title: title.trim(),
            content: content,
            wordCount: wordCount,
        };

        // Memanggil fungsi callback onSave yang diberikan dari layar sebelumnya
        onSave(chapterData);
        // Kembali ke layar sebelumnya
        navigation.goBack();
    };

    // Render tampilan editor
    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Tombol Kembali mengambang */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Teks "Scripto" di header */}
            <Text style={styles.scriptoText}>Scripto</Text>

            {/* Komponen untuk menghindari keyboard menutupi input */}
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <ScrollView 
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Informasi Bab */}
                    <View style={styles.chapterInfo}>
                        <View style={[styles.chapterBadge, { backgroundColor: '#A53860' }]}>
                            <Text style={styles.chapterBadgeText}>Bab {chapterIndex}</Text>
                        </View>
                    </View>

                    {/* Input Judul */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Judul Bab</Text>
                    <TextInput 
                        style={[styles.titleInput, { 
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            color: theme.text,
                            borderColor: COLORS.primary
                        }]}
                        placeholder={`Contoh: Pertemuan Pertama`}
                        placeholderTextColor={isDark ? COLORS.light : '#999'}
                        value={title}
                        onChangeText={setTitle}
                    />

                    {/* Editor Teks Kaya (Rich Text Editor) */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Isi Bab</Text>
                    
                    {/* Toolbar Editor */}
                    <RichToolbar
                        editor={richText}
                        // Daftar aksi (tombol) yang tersedia di toolbar
                        actions={[
                            actions.setBold,
                            actions.setItalic,
                            actions.setUnderline,
                            actions.insertBulletsList,
                            actions.insertOrderedList,
                            actions.alignLeft,
                            actions.alignCenter,
                            actions.alignRight,
                            actions.undo,
                            actions.redo,
                        ]}
                        iconTint={isDark ? COLORS.light : COLORS.dark}
                        selectedIconTint={COLORS.primary}
                        style={[styles.richToolbar, { 
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            borderColor: COLORS.primary
                        }]}
                    />

                    {/* Editor Konten */}
                    <RichEditor
                        ref={richText}
                        // Handler saat konten berubah
                        onChange={(html) => {
                            const words = countWordsFromHTML(html);
                            // Batasan 5000 kata
                            if (words <= 5000) {
                                setContent(html);
                                setWordCount(words);
                            } else {
                                Alert.alert("Batas Konten", "Konten maksimal 5000 kata per bab!");
                            }
                        }}
                        placeholder="Mulai menulis bab Anda di sini..."
                        style={[styles.richEditor, { 
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            borderColor: COLORS.primary
                        }]}
                        initialContentHTML={content}
                        // Gaya (style) khusus untuk konten editor (Webview)
                        editorStyle={{
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            color: theme.text,
                            placeholderColor: isDark ? COLORS.light : '#999',
                            contentCSSText: `
                                font-size: 16px; 
                                line-height: 1.8; 
                                padding: 15px;
                                color: ${theme.text};
                                font-family: system-ui;
                            `
                        }}
                    />

                    {/* Tampilan hitungan kata */}
                    <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.accent }]}>
                        {wordCount}/5000 kata
                    </Text>

                    {/* Tombol Simpan */}
                    <TouchableOpacity 
                        style={[styles.saveButton, { backgroundColor: '#A53860' }]}
                        onPress={handleSave}
                    >
                        <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                        <Text style={styles.saveButtonText}>Simpan Bab</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

// Definisi gaya (styling) untuk seluruh komponen layar
const styles = StyleSheet.create({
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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    scriptoText: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#A53860',
        zIndex: 10,
        letterSpacing: 0.5,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 100,
        paddingBottom: 40,
    },
    chapterInfo: {
        alignItems: 'center',
        marginBottom: 20,
    },
    chapterBadge: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
    },
    chapterBadgeText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        marginTop: 5,
        letterSpacing: 0.3,
    },
    titleInput: {
        fontSize: 18,
        fontWeight: '600',
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 20,
    },
    richToolbar: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderWidth: 2,
        borderBottomWidth: 1,
        minHeight: 50,
        paddingHorizontal: 8,
    },
    richEditor: {
        height: 300,
        borderWidth: 2,
        borderTopWidth: 0,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    wordCounter: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
        marginRight: 8,
        marginBottom: 20,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 12,
        gap: 10,
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

// Mengekspor komponen editor bab
export default ChapterEditor;