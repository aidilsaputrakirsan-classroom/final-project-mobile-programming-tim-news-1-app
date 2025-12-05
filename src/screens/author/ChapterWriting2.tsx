import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

const ChapterWriting2 = ({ navigation, route }) => {
    const { theme, COLORS, isDarkMode } = useTheme();
    const isDark = isDarkMode;

    // Ambil data dari screen sebelumnya
    const { title, jenis, selectedKategori, coverImage, mode } = route.params;

    // Pilih mode menulis
    const handleSelectMode = (writingMode) => {
        navigation.navigate('ChapterWriting3', {
            title,
            jenis,
            selectedKategori,
            coverImage,
            mode,
            writingMode
        });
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
                    <View style={styles.progressLine} />
                    <View style={styles.progressDot} />
                </View>
                <Text style={[styles.progressText, { color: theme.accent }]}>
                    Langkah 2 dari 3 - Pilih mode menulis
                </Text>
            </View>

            {/* Title */}
            <Text style={[styles.title, { color: theme.text }]}>
                Bagaimana Anda ingin menulis?
            </Text>
            <Text style={[styles.subtitle, { color: theme.accent }]}>
                Pilih mode yang sesuai dengan gaya menulis Anda
            </Text>

            {/* Mode Selection Cards */}
            <View style={styles.modesContainer}>
                {/* Mode: Tulis Sekali Jadi */}
                <TouchableOpacity
                    style={[styles.modeCard, { 
                        backgroundColor: isDark ? COLORS.dark : COLORS.white,
                        borderColor: COLORS.primary 
                    }]}
                    onPress={() => handleSelectMode('single')}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconContainer, { backgroundColor: 'rgba(165, 56, 96, 0.1)' }]}>
                        <Ionicons name="document-text" size={50} color={COLORS.primary} />
                    </View>
                    <Text style={[styles.modeTitle, { color: theme.text }]}>
                        Tulis Sekali Jadi
                    </Text>
                    <Text style={[styles.modeDesc, { color: theme.accent }]}>
                        Tulis langsung dalam satu halaman. Cocok untuk cerpen, puisi, atau karya pendek.
                    </Text>
                    <View style={styles.checkList}>
                        <View style={styles.checkItem}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={[styles.checkText, { color: theme.text }]}>Lebih cepat</Text>
                        </View>
                        <View style={styles.checkItem}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={[styles.checkText, { color: theme.text }]}>Sederhana</Text>
                        </View>
                        <View style={styles.checkItem}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={[styles.checkText, { color: theme.text }]}>1 halaman editor</Text>
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Mode: Tulis Per Bab */}
                <TouchableOpacity
                    style={[styles.modeCard, { 
                        backgroundColor: isDark ? COLORS.dark : COLORS.white,
                        borderColor: COLORS.primary 
                    }]}
                    onPress={() => handleSelectMode('chapters')}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconContainer, { backgroundColor: 'rgba(165, 56, 96, 0.1)' }]}>
                        <Ionicons name="book" size={50} color={COLORS.primary} />
                    </View>
                    <Text style={[styles.modeTitle, { color: theme.text }]}>
                        Tulis Per Bab
                    </Text>
                    <Text style={[styles.modeDesc, { color: theme.accent }]}>
                        Bagi karya menjadi beberapa bab/bagian. Cocok untuk novel atau karya panjang.
                    </Text>
                    <View style={styles.checkList}>
                        <View style={styles.checkItem}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={[styles.checkText, { color: theme.text }]}>Lebih terstruktur</Text>
                        </View>
                        <View style={styles.checkItem}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={[styles.checkText, { color: theme.text }]}>Manajemen bab</Text>
                        </View>
                        <View style={styles.checkItem}>
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                            <Text style={[styles.checkText, { color: theme.text }]}>Navigasi mudah</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
            <View style={{ height: 50 }} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        padding: 20,
        paddingTop: 100,
    },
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
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 40,
    },
    modesContainer: {
        gap: 20,
    },
    modeCard: {
        padding: 24,
        borderRadius: 16,
        borderWidth: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 16,
    },
    modeTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    modeDesc: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
    },
    checkList: {
        gap: 10,
    },
    checkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    checkText: {
        fontSize: 14,
        fontWeight: '500',
    },
});

export default ChapterWriting2;
