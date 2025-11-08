import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

// Fungsi untuk hitung kata dari HTML
const countWordsFromHTML = (html) => {
    if (!html) return 0;
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};

const ChapterWritingScreen = ({ route, navigation }) => {
    const { mode, category, onSave, initialContent, chapterIndex } = route.params;
    // mode: 'single' atau 'chapters'
    // category: untuk cek apakah Novel/Puisi/Pantun
    
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;
    const richText = useRef(null);
    
    const [chapterTitle, setChapterTitle] = useState(initialContent?.title || '');
    const [content, setContent] = useState(initialContent?.content || '');
    const [wordCount, setWordCount] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialContent?.content) {
            const words = countWordsFromHTML(initialContent.content);
            setWordCount(words);
            // Load content ke editor
            setTimeout(() => {
                if (richText.current) {
                    richText.current.setContentHTML(initialContent.content);
                }
            }, 500);
        }
    }, [initialContent]);

    const handleSave = () => {
        if (mode === 'chapters' && !chapterTitle.trim()) {
            Alert.alert('Error', 'Judul bab wajib diisi!');
            return;
        }

        if (!content || content === '<p></p>' || content === '<br>') {
            Alert.alert('Error', 'Konten tidak boleh kosong!');
            return;
        }

        // Callback ke parent screen
        onSave({
            title: chapterTitle,
            content: content,
            wordCount: wordCount,
            chapterIndex: chapterIndex
        });

        navigation.goBack();
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {mode === 'chapters' ? `Bab ${chapterIndex || 'Baru'}` : 'Tulis Karya'}
                </Text>
                <TouchableOpacity onPress={handleSave}>
                    <Ionicons name="checkmark" size={28} color="#FFF" />
                </TouchableOpacity>
            </View>

            <ScrollView 
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
            >
                {/* Chapter Title (only for chapters mode) */}
                {mode === 'chapters' && (
                    <>
                        <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>
                            📖 JUDUL BAB
                        </Text>
                        <TextInput
                            style={[styles.chapterTitleInput, {
                                backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                color: theme.text,
                                borderColor: COLORS.primary
                            }]}
                            placeholder="Contoh: Bab - Petualangan"
                            placeholderTextColor={isDark ? COLORS.light : '#999'}
                            value={chapterTitle}
                            onChangeText={setChapterTitle}
                        />
                    </>
                )}

                {/* Rich Text Editor Label */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary, marginTop: 15 }]}>
                    ✍️ ISI {mode === 'chapters' ? 'BAB' : 'KARYA'}
                </Text>

                {/* Rich Toolbar */}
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
                        actions.heading1,
                        actions.heading2,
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

                {/* Rich Editor - FULL SCREEN HEIGHT */}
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
                    placeholder="Mulai menulis di sini..."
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
                            font-size: 18px;
                            line-height: 1.8;
                            padding: 20px;
                            color: ${theme.text};
                            font-family: system-ui;
                            min-height: 500px;
                        `
                    }}
                />

                {/* Word Counter */}
                <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.text }]}>
                    {wordCount}/5000 kata
                </Text>

                <View style={{ height: 50 }} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const COLORS_CONST = {
    primary: '#A53860',
    dark: '#2C2C2C',
    white: '#FFFFFF',
    light: '#D3D3D3',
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
        paddingVertical: 15,
        paddingTop: 50,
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
    scrollContent: {
        paddingBottom: 20,
    },
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        letterSpacing: 0.5,
    },
    chapterTitleInput: {
        borderWidth: 2,
        borderRadius: 10,
        paddingHorizontal: 15,
        paddingVertical: 12,
        fontSize: 16,
        marginBottom: 10,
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
        minHeight: 400, // Lebih tinggi untuk menulis yang nyaman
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
        marginTop: 8,
        marginRight: 8,
        fontWeight: '600',
    },
});

export default ChapterWritingScreen;
