import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { addPointsForPromotion } from '../../services/gamificationService';

const countWordsFromHTML = (html) => {
    if (!html) return 0;
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
    const words = text.split(/\s+/).filter(Boolean);
    return words.length;
};

const PromotionWriting2 = ({ route, navigation }) => {
    const { title, coverImage, jenis } = route.params;
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;
    const richText = useRef(null);

    const [description, setDescription] = useState('');
    const [wordCount, setWordCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const uploadImage = async (imageUri) => {
        try {
            const fileName = `promotion_cover_${Date.now()}.jpg`;
            const filePath = `promotion-covers/${fileName}`;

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

    const handlePublish = async () => {
        if (!description.trim() || wordCount === 0) {
            Alert.alert("Error", "Deskripsi promosi wajib diisi!");
            return;
        }

        setLoading(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session || !session.user) {
                Alert.alert("Error", "Anda belum login. Silakan login terlebih dahulu.");
                return;
            }

            const author_id = session.user.id;

            // Upload cover image jika ada
            let coverImageUrl = null;
            if (coverImage) {
                coverImageUrl = await uploadImage(coverImage);
            }

            // Insert promotion ke database
            const { data, error } = await supabase
                .from('promotion')
                .insert([
                    {
                        id_author: author_id,
                        title: title,
                        description: description,
                        cover_image: coverImageUrl,
                        jenis: jenis,
                    }
                ])
                .select();

            if (error) throw error;

            // Tambah poin untuk promosi
            await addPointsForPromotion(author_id);

            Alert.alert("Berhasil", "Promosi berhasil dipublikasikan!", [
                {
                    text: "OK",
                    onPress: () => {
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'AuthorStack' }],
                        });
                    }
                }
            ]);

        } catch (error) {
            console.error("Publish Promotion Error:", error);
            Alert.alert("Gagal Publikasi", error.message || JSON.stringify(error));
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
                    {/* Progress Indicator */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressDots}>
                            <View style={styles.progressDot} />
                            <View style={[styles.progressLine, styles.progressLineActive]} />
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                        </View>
                        <Text style={[styles.progressText, { color: theme.accent }]}>
                            Langkah 2 dari 2 - Deskripsi Promosi
                        </Text>
                    </View>

                    {/* Rich Text Editor */}
                    <Text style={[styles.sectionLabel, { color: '#A53860' }]}>Deskripsi promosi</Text>
                    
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
                        selectedIconTint={'#A53860'}
                        style={[styles.richToolbar, { 
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            borderColor: '#A53860'
                        }]}
                    />

                    <RichEditor
                        ref={richText}
                        onChange={(html) => {
                            const words = countWordsFromHTML(html);
                            if (words <= 2000) {
                                setDescription(html);
                                setWordCount(words);
                            } else {
                                Alert.alert("Batas Deskripsi", "Deskripsi maksimal 2000 kata!");
                            }
                        }}
                        placeholder="Tulis deskripsi promosi Anda di sini..."
                        style={[styles.richEditor, { 
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            borderColor: '#A53860'
                        }]}
                        initialContentHTML={description}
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

                    <Text style={[styles.wordCounter, { color: wordCount > 2000 ? 'red' : theme.accent }]}>
                        {wordCount}/2000 kata
                    </Text>

                    {/* Button Publikasi */}
                    <TouchableOpacity 
                        style={[styles.publishButton, { backgroundColor: '#A53860' }]}
                        onPress={handlePublish}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" size="small" />
                        ) : (
                            <>
                                <Ionicons name="cloud-upload" size={20} color="#FFF" />
                                <Text style={styles.publishButtonText}>Publikasikan Promosi</Text>
                            </>
                        )}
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
    progressContainer: {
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
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        letterSpacing: 0.3,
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
    publishButton: {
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
    publishButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default PromotionWriting2;
