import React, { useState, useRef } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Dimensions,
    FlatList,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// Lightning bolt icon component
const LightningIcon = ({ size = 80 }: { size?: number }) => {
    return (
        <View style={styles.iconContainer}>
            <Svg width={size} height={size * 1.2} viewBox="0 0 24 30">
                <Path
                    d="M13 2L4 14h7l-2 12 11-14h-7l4-10z"
                    stroke="#ADFF2F"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </View>
    );
};

// Flame icon component
const FlameIcon = ({ size = 80 }: { size?: number }) => {
    return (
        <View style={styles.iconContainer}>
            <Svg width={size} height={size * 1.1} viewBox="0 0 24 26">
                <Path
                    d="M12 2c-2 0-3 1-4 3-1 2-1 4 0 6 0 1 0 2-1 3v1c0 1 0 2 1 3 1 1 2 1 4 1s3 0 4-1c1-1 1-2 1-3v-1c-1-1-1-2-1-3 1-2 1-4 0-6-1-2-2-3-4-3z"
                    stroke="#ADFF2F"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Path
                    d="M10 8c0 1 1 2 2 2s2-1 2-2"
                    stroke="#ADFF2F"
                    strokeWidth="1.5"
                    fill="none"
                />
            </Svg>
        </View>
    );
};

// Trophy icon component
const TrophyIcon = ({ size = 80 }: { size?: number }) => {
    return (
        <View style={styles.iconContainer}>
            <Svg width={size} height={size * 1.1} viewBox="0 0 24 26">
                <Path
                    d="M7 2h10v6H7V2zm1 6v6c0 2 2 3 4 3s4-1 4-3V8H8z"
                    stroke="#ADFF2F"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Path
                    d="M6 14h2v2H6v-2zm10 0h2v2h-2v-2zM9 16h6"
                    stroke="#ADFF2F"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                <Path
                    d="M10 8h4M11 10h2"
                    stroke="#ADFF2F"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </Svg>
        </View>
    );
};

const slides = [
    {
        id: '1',
        icon: LightningIcon,
        title: 'Run.\nCompete.\nEvolve.',
        subtitle: 'Turn your runs into rewards & recognition',
    },
    {
        id: '2',
        icon: FlameIcon,
        title: 'Build discipline through streaks & competition',
        subtitle: 'Stay consistent, stay motivated',
    },
    {
        id: '3',
        icon: TrophyIcon,
        title: 'Unlock avatars. Win real rewards.',
        subtitle: '',
    },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;
    const slidesRef = useRef<FlatList>(null);

    const viewableItemsChanged = useRef(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    const handleGetStarted = () => {
        router.replace('/auth');
    };

    const renderSlide = ({ item }: { item: typeof slides[0] }) => {
        const IconComponent = item.icon;
        return (
            <View style={styles.slide}>
                <IconComponent size={80} />
                <Text style={styles.title}>{item.title}</Text>
                {item.subtitle ? (
                    <Text style={styles.subtitle}>{item.subtitle}</Text>
                ) : null}
            </View>
        );
    };

    const Paginator = () => (
        <View style={styles.paginatorContainer}>
            {slides.map((_, index) => {
                const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

                const dotWidth = scrollX.interpolate({
                    inputRange,
                    outputRange: [8, 24, 8],
                    extrapolate: 'clamp',
                });

                const opacity = scrollX.interpolate({
                    inputRange,
                    outputRange: [0.3, 1, 0.3],
                    extrapolate: 'clamp',
                });

                return (
                    <Animated.View
                        key={index}
                        style={[
                            styles.dot,
                            {
                                width: dotWidth,
                                opacity,
                            },
                        ]}
                    />
                );
            })}
        </View>
    );

    return (
        <LinearGradient
            colors={['#2D4A1C', '#1A3D1A', '#3D2A1A', '#4A2A12']}
            locations={[0, 0.3, 0.7, 1]}
            style={styles.container}
        >
            <FlatList
                data={slides}
                renderItem={renderSlide}
                horizontal
                showsHorizontalScrollIndicator={false}
                pagingEnabled
                bounces={false}
                keyExtractor={(item) => item.id}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
                onViewableItemsChanged={viewableItemsChanged}
                viewabilityConfig={viewConfig}
                ref={slidesRef}
                style={styles.flatList}
                contentContainerStyle={styles.flatListContent}
                getItemLayout={(data, index) => ({
                    length: width,
                    offset: width * index,
                    index,
                })}
            />

            <View style={styles.bottomContainer}>
                <Paginator />
                <TouchableOpacity
                    style={styles.getStartedButton}
                    onPress={handleGetStarted}
                    activeOpacity={0.8}
                >
                    <Text style={styles.getStartedText}>Get Started</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    flatList: {
        flex: 1,
    },
    flatListContent: {
        alignItems: 'center',
    },
    slide: {
        width: width,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingVertical: 40,
    },
    iconContainer: {
        marginBottom: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 50,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.7)',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    bottomContainer: {
        paddingHorizontal: 40,
        paddingBottom: 50,
        alignItems: 'center',
    },
    paginatorContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    dot: {
        height: 4,
        borderRadius: 2,
        backgroundColor: '#ADFF2F',
        marginHorizontal: 4,
    },
    getStartedButton: {
        backgroundColor: '#ADFF2F',
        paddingVertical: 18,
        paddingHorizontal: 80,
        borderRadius: 30,
        width: '100%',
        alignItems: 'center',
    },
    getStartedText: {
        color: '#000000',
        fontSize: 18,
        fontWeight: '600',
    },
});
