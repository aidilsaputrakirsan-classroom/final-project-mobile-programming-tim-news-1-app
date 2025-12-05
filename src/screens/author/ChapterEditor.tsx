import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

// Fungsi untuk hitung jumlah kata dari HTML
const countWordsFromHTML = (html: string) => {
    if (!html) return 0;
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};

const ChapterEditor = ({ route, navigation }) => {
    const { mode, chapterIndex, initialContent, onSave } = route.params;
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;
    const richText = useRef(null);

    const [title, setTitle] = useState(initialContent?.title || '');
    const [content, setContent] = useState(initialContent?.content || '');
    const [wordCount, setWordCount] = useState(initialContent?.wordCount || 0);

    const handleSave = () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Judul bab wajib diisi!');
            return;
        }
        if (!content.trim() || wordCount === 0) {
            Alert.alert('Error', 'Konten bab wajib diisi!');
            return;
        }

        const chapterData = {
            title: title.trim(),
            content: content,
            wordCount: wordCount,
        };

        onSave(chapterData);
        navigation.goBack();
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Floating Back Button */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text */}
            <Text style={styles.scriptoText}>Scripto</Text>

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
                    {/* Chapter Info */}
                    <View style={styles.chapterInfo}>
                        <View style={[styles.chapterBadge, { backgroundColor: '#A53860' }]}>
                            <Text style={styles.chapterBadgeText}>Bab {chapterIndex}</Text>
                        </View>
                    </View>

                    {/* Title Input */}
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

                    {/* Rich Text Editor */}
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Isi Bab</Text>
                    
                    <RichToolbar
                        editor={richText}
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

                    <RichEditor
                        ref={richText}
                        onChange={(html) => {
                            const words = countWordsFromHTML(html);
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

                    <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.accent }]}>
                        {wordCount}/5000 kata
                    </Text>

                    {/* Save Button */}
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

export default ChapterEditor;
