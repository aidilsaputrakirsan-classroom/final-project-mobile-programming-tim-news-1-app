import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { createContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase';
import { addPointsForPublish, addPointsForDraft } from '../../services/gamificationService';

// Fungsi hitung kata dari HTML
const countWordsFromHTML = (html) => {
    if (!html) return 0;
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};

const ChapterWriting3 = ({ navigation, route }) => {
    const { theme, COLORS, isDarkMode } = useTheme();
    const isDark = isDarkMode;
    const richText = useRef(null);

    // Ambil data dari screen sebelumnya
    const { title, jenis, selectedKategori, coverImage, writingMode, mode, chapters: initialChapters, content: initialContent } = route.params;

    // State
    const [content, setContent] = useState(initialContent || '');
    const [wordCount, setWordCount] = useState(initialContent ? countWordsFromHTML(initialContent) : 0);
    const [loading, setLoading] = useState(false);
    const [chapters, setChapters] = useState(initialChapters || []);

    // Upload image ke Supabase
    const uploadImage = async (imageUri) => {
        try {
            const fileName = `cover_${Date.now()}.jpg`;
            const filePath = `covers/${fileName}`;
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
            console.error("Upload Image Error:", error);
            throw new Error('Gagal upload gambar: ' + error.message);
        }
    };

    // Publikasikan
    const handlePublish = async () => {
        if (!content.trim()) {
            Alert.alert("Error", "Konten wajib diisi.");
            return;
        }

        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert("Error", "Anda belum login.");
                return;
            }

            const author_id = session.user.id;
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            await createContent(title, content, author_id, jenis, 'published', coverImageUrl, mode); 
            await addPointsForPublish(author_id);

            Alert.alert("Berhasil", "Karya berhasil dipublikasikan!", [
                { text: "OK", onPress: () => navigation.reset({ index: 0, routes: [{ name: 'AuthorStack' }] }) }
            ]);
        } catch (error) {
            console.error("Publish Error:", error);
            Alert.alert("Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };

    // Simpan sebagai draft
    const handleSaveDraft = async () => {
        if (!content.trim()) {
            Alert.alert("Error", "Konten wajib diisi.");
            return;
        }

        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert("Error", "Anda belum login.");
                return;
            }

            const author_id = session.user.id;
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            await createContent(title, content, author_id, jenis, 'draft', coverImageUrl, mode); 
            await addPointsForDraft(author_id);

            Alert.alert("Berhasil", "Draft berhasil disimpan!", [
                { text: "OK", onPress: () => navigation.reset({ index: 0, routes: [{ name: 'AuthorStack' }] }) }
            ]);
        } catch (error) {
            console.error("Draft Error:", error);
            Alert.alert("Gagal", error.message);
        } finally {
            setLoading(false);
        }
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
            <Text style={[styles.scriptoText, { color: isDark ? COLORS.light : COLORS.primary }]}>Scripto</Text>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView 
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header Progress */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressDots}>
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                            <View style={[styles.progressLine, styles.progressLineActive]} />
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                        </View>
                    </View>
                    <Text style={[styles.progressText, { color: theme.accent }]}>
                        {writingMode === 'single' ? 'Menulis karya' : 'Manajemen bab'}
                    </Text>

                    {writingMode === 'single' ? (
                        // Mode Single - Rich Text Editor
                        <>
                            <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Tulis karya Anda</Text>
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
                                        Alert.alert("Batas Konten", "Konten maksimal 5000 kata!");
                                    }
                                }}
                                placeholder="Mulai menulis karya Anda di sini..."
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
                            <Text style={[styles.wordCounter, { color: wordCount > 5000 ? 'red' : theme.text }]}>
                                {wordCount}/5000 kata
                            </Text>
                        </>
                    ) : (
                        // Mode Chapters - Manajemen Bab
                        <View style={styles.chaptersContainer}>
                            <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Manajemen bab</Text>
                            <View style={[styles.chaptersSummaryCard, { 
                                backgroundColor: isDark ? COLORS.dark : '#F5F5F5',
                                borderColor: COLORS.primary
                            }]}>
                                <Ionicons name="book" size={48} color={COLORS.primary} />
                                <Text style={[styles.chaptersSummaryText, { color: theme.text }]}>
                                    {chapters.length} Bab Tersimpan
                                </Text>
                                <Text style={[styles.chaptersSummaryMeta, { color: theme.accent }]}>
                                    {chapters.length === 0 ? 'Belum ada bab' : `Total: ${chapters.reduce((sum, ch) => sum + (ch.wordCount || 0), 0)} kata`}
                                </Text>
                                <TouchableOpacity
                                    style={[styles.editChaptersButton, { backgroundColor: COLORS.primary }]}
                                    onPress={() => {
                                        navigation.navigate('ChapterManagementScreen', {
                                            initialChapters: chapters,
                                            jenis: jenis,
                                            onSaveChapters: (savedChapters) => {
                                                setChapters(savedChapters);
                                                const combinedContent = savedChapters.map((ch, idx) => 
                                                    `<h2>Bab ${idx + 1}: ${ch.title}</h2>${ch.content}`
                                                ).join('<br/>');
                                                setContent(combinedContent);
                                                setWordCount(countWordsFromHTML(combinedContent));
                                            }
                                        });
                                    }}
                                >
                                    <Text style={styles.editChaptersButtonText}>
                                        {chapters.length === 0 ? 'Tambah Bab' : 'Kelola Bab'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity 
                            style={[styles.button, styles.publishButton, { backgroundColor: COLORS.primary }]}
                            onPress={handlePublish}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <>
                                    <Ionicons name="cloud-upload" size={20} color="#FFF" />
                                    <Text style={[styles.buttonText, { color: '#FFF' }]}>Publikasikan</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={[styles.button, styles.draftButton, { 
                                borderColor: isDark ? COLORS.light : COLORS.primary,
                                backgroundColor: 'transparent'
                            }]}
                            onPress={handleSaveDraft}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={isDark ? COLORS.light : COLORS.primary} />
                            ) : (
                                <>
                                    <Ionicons name="save-outline" size={20} color={isDark ? COLORS.light : COLORS.primary} />
                                    <Text style={[styles.buttonText, { color: isDark ? COLORS.light : COLORS.primary }]}>Simpan sebagai Draft</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 50 }} />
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
        backgroundColor: 'rgba(165, 56, 96, 0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        elevation: 5,
    },
    scriptoText: {
        position: 'absolute',
        top: 55,
        right: 20,
        fontSize: 18,
        fontWeight: 'bold',
        zIndex: 10,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 100,
    },
    progressContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: 30,
    },
    progressDots: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    progressDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#DDD',
    },
    progressDotActive: {
        backgroundColor: '#A53860',
    },
    progressLine: {
        width: 40,
        height: 2,
        backgroundColor: '#DDD',
        marginHorizontal: 8,
    },
    progressLineActive: {
        backgroundColor: '#A53860',
    },
    progressText: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
    },
    richToolbar: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderWidth: 2,
        borderBottomWidth: 1,
        minHeight: 50,
    },
    richEditor: {
        minHeight: 300,
        borderWidth: 2,
        borderTopWidth: 0,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
    },
    wordCounter: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 8,
        marginBottom: 20,
    },
    chaptersContainer: {
        flex: 1,
    },
    chaptersSummaryCard: {
        padding: 30,
        borderRadius: 16,
        borderWidth: 2,
        alignItems: 'center',
        gap: 12,
    },
    chaptersSummaryText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 8,
    },
    chaptersSummaryMeta: {
        fontSize: 14,
    },
    editChaptersButton: {
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 10,
        marginTop: 16,
    },
    editChaptersButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    buttonContainer: {
        marginTop: 30,
        gap: 12,
    },
    button: {
        flexDirection: 'row',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    publishButton: {
        shadowColor: '#A53860',
    },
    draftButton: {
        backgroundColor: '#FFF',
        borderWidth: 2,
        borderColor: '#A53860',
        borderRadius: 10,
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ChapterWriting3;
