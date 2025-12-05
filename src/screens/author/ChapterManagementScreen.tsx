import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { createContent } from '../../services/dataService';
import { supabase } from '../../services/supabase';
import { addPointsForPublish, addPointsForDraft } from '../../services/gamificationService';

const ChapterManagementScreen = ({ route, navigation }) => {
    const { initialChapters, category, onSaveChapters, title, jenis, selectedKategori, coverImage, mode } = route.params;
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;
    const [chapters, setChapters] = useState(initialChapters || []);
    const [showPublishModal, setShowPublishModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const handleAddChapter = () => {
        navigation.navigate('ChapterEditor', {
            mode: 'chapters',
            chapterIndex: chapters.length + 1,
            onSave: (chapterData) => {
                setChapters([...chapters, chapterData]);
            }
        });
    };

    const handleEditChapter = (index) => {
        navigation.navigate('ChapterEditor', {
            mode: 'chapters',
            chapterIndex: index + 1,
            initialContent: chapters[index],
            onSave: (chapterData) => {
                const updatedChapters = [...chapters];
                updatedChapters[index] = chapterData;
                setChapters(updatedChapters);
            }
        });
    };

    const handleDeleteChapter = (index) => {
        Alert.alert(
            'Hapus Bab',
            `Yakin ingin menghapus ${chapters[index].title}?`,
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: () => {
                        const updatedChapters = chapters.filter((_, i) => i !== index);
                        setChapters(updatedChapters);
                    }
                }
            ]
        );
    };

    const handleShowPublishModal = () => {
        if (chapters.length === 0) {
            Alert.alert('Error', 'Minimal harus ada 1 bab!');
            return;
        }
        setShowPublishModal(true);
    };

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
            console.error('Upload Image Error:', error);
            throw new Error('Gagal upload gambar: ' + error.message);
        }
    };

    const handlePublish = async () => {
        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert('Error', 'Anda belum login.');
                return;
            }

            const author_id = session.user.id;
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            const combinedContent = chapters.map((ch, idx) => 
                `<h2>Bab ${idx + 1}: ${ch.title}</h2>${ch.content}`
            ).join('<br/>');

            await createContent(title, combinedContent, author_id, jenis, 'published', coverImageUrl, mode);
            await addPointsForPublish(author_id);

            setShowPublishModal(false);
            Alert.alert('Berhasil', 'Karya berhasil dipublikasikan!', [
                { text: 'OK', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'AuthorStack' }] }) }
            ]);
        } catch (error) {
            console.error('Publish Error:', error);
            Alert.alert('Gagal', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveDraft = async () => {
        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert('Error', 'Anda belum login.');
                return;
            }

            const author_id = session.user.id;
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            const combinedContent = chapters.map((ch, idx) => 
                `<h2>Bab ${idx + 1}: ${ch.title}</h2>${ch.content}`
            ).join('<br/>');

            await createContent(title, combinedContent, author_id, jenis, 'draft', coverImageUrl, mode);
            await addPointsForDraft(author_id);

            setShowPublishModal(false);
            Alert.alert('Berhasil', 'Draft berhasil disimpan!', [
                { text: 'OK', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'AuthorStack' }] }) }
            ]);
        } catch (error) {
            console.error('Draft Error:', error);
            Alert.alert('Gagal', error.message);
        } finally {
            setLoading(false);
        }
    };
    
    const getTotalWords = () => {
        return chapters.reduce((sum, chapter) => sum + (chapter.wordCount || 0), 0);
    };
    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Floating Back Button */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Scripto Text */}
            <Text style={styles.scriptoText}>Scripto</Text>

            {/* Checkmark Button (top-right) */}
            <TouchableOpacity 
                style={styles.checkmarkButton}
                onPress={handleShowPublishModal}
            >
                <Ionicons name="checkmark" size={28} color="#FFF" />
            </TouchableOpacity>

            {/* Stats Container */}
            <View style={[styles.statsContainer, { backgroundColor: isDark ? COLORS.dark : '#F5F5F5' }]}>
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: COLORS.primary }]}>{chapters.length}</Text>
                    <Text style={[styles.statLabel, { color: theme.text }]}>Total Bab</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: COLORS.primary }]}>{getTotalWords()}</Text>
                    <Text style={[styles.statLabel, { color: theme.text }]}>Total Kata</Text>
                </View>
            </View>
            {}
            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {chapters.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="book-outline" size={64} color={theme.accent} />
                        <Text style={[styles.emptyText, { color: theme.text }]}>
                            Belum ada bab. Tap tombol + untuk menambah bab pertama!
                        </Text>
                    </View>
                ) : (
                    chapters.map((chapter, index) => (
                        <View
                            key={index}
                            style={[styles.chapterCard, {
                                backgroundColor: isDark ? COLORS.dark : COLORS.white,
                                borderColor: COLORS.primary
                            }]}
                        >
                            <View style={styles.chapterInfo}>
                                <View style={[styles.chapterNumber, { backgroundColor: COLORS.primary }]}>
                                    <Text style={styles.chapterNumberText}>{index + 1}</Text>
                                </View>
                                <View style={styles.chapterDetails}>
                                    <Text style={[styles.chapterTitle, { color: theme.text }]}>
                                        {chapter.title || `Bab ${index + 1}`}
                                    </Text>
                                    <Text style={[styles.chapterMeta, { color: theme.accent }]}>
                                        {chapter.wordCount || 0} kata
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.chapterActions}>
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => handleEditChapter(index)}
                                >
                                    <Ionicons name="create-outline" size={20} color={COLORS.primary} />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => handleDeleteChapter(index)}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
            {/* FAB - Add Chapter */}
            <TouchableOpacity
                style={styles.fab}
                onPress={handleAddChapter}
            >
                <Ionicons name="add" size={30} color="#FFF" />
            </TouchableOpacity>

            {/* Modal Publikasi/Draft */}
            <Modal
                visible={showPublishModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => !loading && setShowPublishModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: isDark ? COLORS.dark : COLORS.white }]}>
                        <Ionicons name="cloud-upload-outline" size={64} color={COLORS.primary} />
                        <Text style={[styles.modalTitle, { color: theme.text }]}>Selesaikan Karya</Text>
                        <Text style={[styles.modalSubtitle, { color: theme.accent }]}>
                            {chapters.length} bab siap untuk dipublikasikan
                        </Text>

                        {/* Tombol Publikasikan */}
                        <TouchableOpacity
                            style={[styles.modalButton, { backgroundColor: COLORS.primary }]}
                            onPress={handlePublish}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <>
                                    <Ionicons name="cloud-upload" size={20} color="#FFF" />
                                    <Text style={styles.modalButtonText}>Publikasikan</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Tombol Simpan sebagai Draft */}
                        <TouchableOpacity
                            style={[styles.modalButtonOutline, { borderColor: COLORS.primary }]}
                            onPress={handleSaveDraft}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={COLORS.primary} />
                            ) : (
                                <>
                                    <Ionicons name="save-outline" size={20} color={COLORS.primary} />
                                    <Text style={[styles.modalButtonTextOutline, { color: COLORS.primary }]}>Simpan sebagai Draft</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Tombol Batal */}
                        <TouchableOpacity
                            style={styles.modalCancelButton}
                            onPress={() => setShowPublishModal(false)}
                            disabled={loading}
                        >
                            <Text style={[styles.modalCancelText, { color: theme.accent }]}>Batal</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};
const COLORS_CONST = {
    primary: '#A53860',
    dark: '#2C2C2C',
    white: '#FFFFFF',
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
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
        right: 70,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#A53860',
        zIndex: 10,
        letterSpacing: 0.5,
    },
    saveButton: {
        position: 'absolute',
        top: 50,
        right: 20,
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
    checkmarkButton: {
        position: 'absolute',
        top: 50,
        right: 20,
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
    statsContainer: {
        flexDirection: 'row',
        padding: 20,
        marginHorizontal: 20,
        marginTop: 100,
        borderRadius: 12,
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 4,
        opacity: 0.7,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#DDD',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    scrollContent: {
        paddingBottom: 80,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 15,
        opacity: 0.7,
        paddingHorizontal: 40,
    },
    chapterCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderRadius: 12,
        borderWidth: 1.5,
        marginBottom: 12,
    },
    chapterInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    chapterNumber: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    chapterNumberText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    chapterDetails: {
        flex: 1,
    },
    chapterTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    chapterMeta: {
        fontSize: 12,
        opacity: 0.7,
    },
    chapterActions: {
        flexDirection: 'row',
        gap: 10,
    },
    actionButton: {
        padding: 8,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#A53860',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
        zIndex: 10,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 8,
        textAlign: 'center',
    },
    modalSubtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 30,
    },
    modalButton: {
        width: '100%',
        flexDirection: 'row',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 12,
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    modalButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalButtonOutline: {
        width: '100%',
        flexDirection: 'row',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        borderWidth: 2,
        backgroundColor: 'transparent',
        marginBottom: 12,
    },
    modalButtonTextOutline: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalCancelButton: {
        marginTop: 10,
        paddingVertical: 12,
    },
    modalCancelText: {
        fontSize: 14,
        fontWeight: '600',
    },
});
export default ChapterManagementScreen;
