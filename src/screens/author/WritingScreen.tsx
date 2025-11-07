import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './../../context/ThemeContext';
import { createContent } from '../../services/dataService'; 
import { supabase } from '../../services/supabase'; 

// Definisikan opsi kategori
const CATEGORIES = ['Novel', 'Cerpen', 'Prosa', 'Puisi', 'Pantun', 'Syair', 'Umum'];

const WritingScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const richText = useRef(null); // Ref untuk Rich Editor
    
    // State untuk input data konten
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]); // Default ke Novel
    const [loading, setLoading] = useState(false);

    // --- FUNGSI CREATE (CRUD) ---
    const handlePublish = async () => {
        if (!title.trim() || !content.trim()) {
            Alert.alert("Error", "Judul dan konten wajib diisi.");
            return;
        }
        if (!category) {
            Alert.alert("Error", "Jenis Karya Sastra (Kategori) wajib dipilih.");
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
            console.log("🔍 DEBUG - User ID:", author_id);
            console.log("🔍 DEBUG - Data:", { title: title.trim(), fill: content.trim(), category, status: 'published' });

            // Panggil service CREATE dengan status 'published'
            const result = await createContent(title.trim(), content.trim(), author_id, category, 'published'); 
            
            console.log("✅ SUCCESS - Created:", result);
            Alert.alert("Sukses!", `Karya "${title}" berhasil dipublikasikan sebagai ${category}!`);
            navigation.goBack(); 

        } catch (error) {
            console.error("❌ ERROR Publish:", error);
            Alert.alert("Gagal Publikasi", error.message || JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    };

    // --- FUNGSI SIMPAN DRAF ---
    const handleSaveDraft = async () => {
        if (!title.trim() || !content.trim()) {
            Alert.alert("Error", "Judul dan konten wajib diisi.");
            return;
        }
        if (!category) {
            Alert.alert("Error", "Jenis Karya Sastra (Kategori) wajib dipilih.");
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
            console.log("🔍 DEBUG DRAFT - User ID:", author_id);

            // Panggil service CREATE dengan status 'draft'
            const result = await createContent(title.trim(), content.trim(), author_id, category, 'draft'); 
            
            console.log("✅ SUCCESS DRAFT - Created:", result);
            Alert.alert("Tersimpan!", `Draf "${title}" berhasil disimpan. Anda bisa mengeditnya nanti.`);
            navigation.goBack(); 

        } catch (error) {
            console.error("❌ ERROR Draft:", error);
            Alert.alert("Gagal Menyimpan Draf", error.message);
        } finally {
            setLoading(false);
        }
    };

    const isDark = theme.background === COLORS.darkest;
    const inputStyle = [styles.input, { 
        backgroundColor: isDark ? COLORS.dark : COLORS.white, 
        color: theme.text, 
        borderColor: theme.accent 
    }];
    const pickerStyle = isDark ? { color: COLORS.light, backgroundColor: COLORS.dark } : { color: COLORS.darkest, backgroundColor: COLORS.white };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1, backgroundColor: theme.background }}
        >
            <ScrollView 
                contentContainerStyle={styles.scrollContent} 
                style={[styles.container, { backgroundColor: theme.background }]}
                keyboardShouldPersistTaps="handled"
            >
                {/* HEADER dengan Icon */}
                <View style={styles.headerContainer}>
                    <Ionicons name="create" size={28} color={COLORS.primary} />
                    <Text style={[styles.header, { color: theme.text }]}>Tulis Karya Baru</Text>
                </View>
                
                {/* Input Judul */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📝 JUDUL KARYA</Text>
                <TextInput 
                    style={[inputStyle, styles.titleInput, {color: theme.text}]} 
                    placeholder="Contoh: Laskar Pelangi" 
                    value={title} 
                    onChangeText={setTitle}
                    placeholderTextColor={isDark ? COLORS.light : '#999'}
                />
                
                {/* DROPDOWN PEMILIHAN KATEGORI */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📚 JENIS KARYA SASTRA</Text>
                <View style={[styles.pickerContainer, { 
                    borderColor: COLORS.primary,
                    backgroundColor: isDark ? COLORS.dark : COLORS.white 
                }]}>
                    <Picker
                        selectedValue={category}
                        onValueChange={(itemValue) => setCategory(itemValue)}
                        style={[styles.picker, pickerStyle]}
                        dropdownIconColor={theme.text}
                    >
                        {CATEGORIES.map(cat => (
                            <Picker.Item key={cat} label={cat} value={cat} />
                        ))}
                    </Picker>
                </View>
                
                {/* RICH TEXT EDITOR seperti Google Docs */}
                <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>✍️ ISI KARYA (Editor Teks)</Text>
                
                {/* TOOLBAR: Bold, Italic, Underline, List, dll */}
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
                
                {/* RICH TEXT EDITOR */}
                <RichEditor
                    ref={richText}
                    onChange={(html) => setContent(html)}
                    placeholder="Mulai menulis karya Anda di sini... (Gunakan toolbar di atas untuk formatting)"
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
                
                {/* Tombol Aksi */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity 
                        style={[styles.button, styles.publishButton, loading && styles.buttonDisabled]} 
                        onPress={handlePublish}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                                <Text style={styles.buttonText}>  Publikasikan</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={[styles.button, styles.draftButton]} 
                        onPress={handleSaveDraft}
                        disabled={loading}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="save-outline" size={20} color={COLORS.dark} />
                            <Text style={[styles.buttonText, { color: COLORS.dark }]}>  Simpan Draf</Text>
                        </View>
                    </TouchableOpacity>
                </View>
                
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

// --- STYLESHEET ---
const COLORS_CONST = { 
    primary: '#A53860', 
    darkest: '#3A0519', 
    light: '#EF88AD', 
    dark: '#670D2F', 
    white: '#FFFFFF', 
    gray: '#CCCCCC' 
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
        flexGrow: 1, 
        padding: 20,
        paddingBottom: 40,
    },
    
    // Header dengan icon
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
        gap: 10,
    },
    header: {
        fontSize: 26,
        fontWeight: 'bold',
    },
    
    // Section labels
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        marginTop: 5,
        letterSpacing: 0.5,
    },
    
    // Input Judul
    titleInput: {
        fontSize: 18,
        fontWeight: '600',
        paddingVertical: 15,
        paddingHorizontal: 15,
        marginBottom: 20,
    },
    input: {
        borderWidth: 2,
        paddingHorizontal: 12,
        borderRadius: 10,
        fontSize: 16,
    },
    
    // Dropdown Picker Styles
    pickerContainer: {
        borderWidth: 2,
        borderRadius: 10,
        marginBottom: 20,
        overflow: 'hidden',
        minHeight: 55,
        justifyContent: 'center',
    },
    picker: {
        width: '100%',
        height: 55,
    },
    
    // Rich Text Editor Styles
    richToolbar: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderWidth: 2,
        borderBottomWidth: 0,
        minHeight: 50,
    },
    richEditor: {
        minHeight: 300,
        borderWidth: 2,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        flex: 1,
    },

    // Button Container
    buttonContainer: {
        marginTop: 25,
        gap: 12,
    },
    button: {
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    publishButton: {
        backgroundColor: COLORS_CONST.primary,
    },
    draftButton: {
        backgroundColor: COLORS_CONST.white,
        borderWidth: 2,
        borderColor: COLORS_CONST.dark,
    },
    buttonText: {
        color: COLORS_CONST.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    buttonDisabled: {
        backgroundColor: COLORS_CONST.light,
        opacity: 0.6,
    },
});

export default WritingScreen;