import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { getDetailedStats } from './database';

const AdminReportScreen = () => {
    const isFocused = useIsFocused();
    const navigation = useNavigation();
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isFocused) loadReport();
    }, [isFocused]);

    const loadReport = async () => {
        try {
            const data = await getDetailedStats();
            setReport(data);
        } catch (error) {
            console.log('Error loading report:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator size="large" color="#6C5CE7" style={{ marginTop: 50 }} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtn}>← Quay lại</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Báo cáo Chi tiết</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Tổng quan */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>TỔNG QUAN DOANH THU</Text>
                    <View style={styles.overviewRow}>
                        <View style={styles.overviewCard}>
                            <Text style={styles.ovLabel}>Tổng đơn hàng</Text>
                            <Text style={styles.ovValue}>{report?.overview?.totalOrders || 0}</Text>
                        </View>
                        <View style={styles.overviewCard}>
                            <Text style={styles.ovLabel}>Tổng doanh thu</Text>
                            <Text style={[styles.ovValue, { color: '#2ecc71' }]}>{report?.overview?.totalRevenue?.toLocaleString() || 0}đ</Text>
                        </View>
                    </View>
                </View>

                {/* Theo trạng thái */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>ĐƠN HÀNG THEO TRẠNG THÁI</Text>
                    <View style={styles.statusList}>
                        {report?.byStatus?.map((s: any, index: number) => (
                            <View key={index} style={styles.statusItem}>
                                <Text style={styles.statusName}>{s.status}</Text>
                                <Text style={styles.statusCount}>{s.count} đơn</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Theo danh mục */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>DOANH THU THEO DANH MỤC</Text>
                    <View style={styles.categoryList}>
                        {report?.byCategory?.map((c: any, index: number) => (
                            <View key={index} style={styles.catItem}>
                                <Text style={styles.catName}>{c.categoryName}</Text>
                                <View style={styles.catBarContainer}>
                                    <View style={[styles.catBar, { width: `${Math.min(100, (c.revenue / (report.overview.totalRevenue || 1)) * 100)}%` }]} />
                                </View>
                                <Text style={styles.catRevenue}>{c.revenue.toLocaleString()}đ</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Top bán chạy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>TOP 5 SÁCH BÁN CHẠY</Text>
                    {report?.topProducts?.map((p: any, index: number) => (
                        <View key={index} style={styles.topItem}>
                            <Text style={styles.topRank}>{index + 1}</Text>
                            <Text style={styles.topName} numberOfLines={1}>{p.name}</Text>
                            <Text style={styles.topCount}>{p.totalSold} đã bán</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F0F2F5' },
    header: { 
        paddingTop: 50,
        paddingBottom: 25, 
        paddingHorizontal: 25,
        backgroundColor: '#fff', 
        flexDirection: 'row', 
        alignItems: 'center',
        borderBottomLeftRadius: 35,
        borderBottomRightRadius: 35,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20
    },
    backBtn: { fontSize: 16, color: '#6C5CE7', marginRight: 15, fontWeight: '800' },
    title: { fontSize: 22, fontWeight: '900', color: '#1A202C' },
    content: { padding: 20 },
    section: { 
        backgroundColor: '#fff', 
        borderRadius: 25, 
        padding: 22, 
        marginBottom: 20, 
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.04,
        shadowRadius: 15
    },
    sectionTitle: { fontSize: 13, fontWeight: '900', color: '#A0AEC0', marginBottom: 20, letterSpacing: 1.5, textTransform: 'uppercase' },
    overviewRow: { flexDirection: 'row', justifyContent: 'space-between' },
    overviewCard: { flex: 0.48, alignItems: 'center', backgroundColor: '#F7FAFC', padding: 15, borderRadius: 20 },
    ovLabel: { fontSize: 12, color: '#718096', fontWeight: '700' },
    ovValue: { fontSize: 24, fontWeight: '900', color: '#2D3748', marginTop: 8 },
    statusList: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    statusItem: { width: '48%', backgroundColor: '#F8FAFC', padding: 15, borderRadius: 18, marginBottom: 15, borderWidth: 1, borderColor: '#EDF2F7' },
    statusName: { fontSize: 12, color: '#718096', fontWeight: '800' },
    statusCount: { fontSize: 18, color: '#1A202C', fontWeight: '900', marginTop: 5 },
    categoryList: { marginTop: 5 },
    catItem: { marginBottom: 20 },
    catName: { fontSize: 14, fontWeight: '800', color: '#2D3748', marginBottom: 8 },
    catBarContainer: { height: 10, backgroundColor: '#EDF2F7', borderRadius: 5, overflow: 'hidden' },
    catBar: { height: '100%', backgroundColor: '#6C5CE7', borderRadius: 5 },
    catRevenue: { fontSize: 13, color: '#718096', marginTop: 8, textAlign: 'right', fontWeight: '800' },
    topItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1.5, borderBottomColor: '#F7FAFC' },
    topRank: { width: 35, fontSize: 20, fontWeight: '900', color: '#6C5CE7' },
    topName: { flex: 1, fontSize: 15, color: '#2D3748', fontWeight: '700' },
    topCount: { fontSize: 13, color: '#A0AEC0', fontWeight: '800' }
});

export default AdminReportScreen;
