/**
 * Run History Map Component
 * Displays a past run route on a map
 */

import React from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { generateStaticRouteMapHTML } from '@/utils/mapHelpers';
import { Coordinate } from '@/utils/runCalculations';

interface RunHistoryMapProps {
    coordinates: Coordinate[];
    distance?: number;
    duration?: number;
    avgPace?: number;
    loading?: boolean;
}

export default function RunHistoryMap({
    coordinates,
    distance,
    duration,
    avgPace,
    loading = false,
}: RunHistoryMapProps) {
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ADFF2F" />
            </View>
        );
    }

    if (!coordinates || coordinates.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>📍</View>
            </View>
        );
    }

    const mapHTML = generateStaticRouteMapHTML(coordinates, {
        distance,
        duration,
        avgPace,
    });

    return (
        <View style={styles.container}>
            <WebView
                style={styles.webview}
                source={{ html: mapHTML }}
                scrollEnabled={false}
                bounces={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1d2c24',
        borderRadius: 12,
        overflow: 'hidden',
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1d2c24',
        borderRadius: 12,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1d2c24',
        borderRadius: 12,
    },
    emptyIcon: {
        fontSize: 48,
        opacity: 0.3,
    },
});
