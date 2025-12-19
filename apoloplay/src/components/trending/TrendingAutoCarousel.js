import React, { Component } from "react";
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, Dimensions } from "react-native";
import TrendingCarouselConfig from "./TrendingCarouselConfig";
import TrendingCarouselController from "./TrendingCarouselController";

export default class TrendingAutoCarousel extends Component {
    constructor(props) {
        super(props);

        this.listRef = null;

        this.controller = new TrendingCarouselController();

        this.autoRunning = false;
        this.userInteracting = false;

        this.tickTimer = null;
        this.resumeTimer = null;

        this.currentOffsetX = 0;
        this.lastPausedCenterAdapterIndex = null;

        // base data (reais)
        this.baseItems = [];
        this.n = 0;
        this.total = 0;

        this.state = {
            virtualData: [],
            ready: false,
            snapEnabled: true, // ✅ snap off durante drag (scroll simétrico)
        };
    }

    componentDidMount() {
        this.rebuild(this.props.items, true);
    }

    componentDidUpdate(prevProps) {
        if (prevProps.items !== this.props.items) {
            this.rebuild(this.props.items, true);
        }
        if (prevProps.autoPlay !== this.props.autoPlay) {
            if (this.props.autoPlay) this.startAuto();
            else this.stopAuto();
        }
    }

    componentWillUnmount() {
        this.stopAuto();
    }

    rebuild = (items, jumpToStart) => {
        const { baseItems, virtualData, startAdapterIndex, n, total } = this.controller.setItems(items);

        this.baseItems = baseItems;
        this.n = n;
        this.total = total;

        this.setState({ virtualData, ready: true }, () => {
            if (jumpToStart && n > 0) {
                const off = this.controller.offsetForAdapterIndex(startAdapterIndex);
                requestAnimationFrame(() => {
                    this.scrollToOffset(off, false);
                    this.currentOffsetX = off;
                    this.lastPausedCenterAdapterIndex = null;
                    if (this.props.autoPlay) this.startAuto();
                });
            }
        });
    };

    // ---------------- AUTO SCROLL ----------------
    startAuto = () => {
        if (!this.props.autoPlay) return;
        if (!this.n || !this.total || !this.listRef) return;

        this.stopAuto();
        this.autoRunning = true;

        this.scheduleTick(TrendingCarouselConfig.TICK_MS);
    };

    stopAuto = () => {
        this.autoRunning = false;

        if (this.tickTimer) clearTimeout(this.tickTimer);
        this.tickTimer = null;

        if (this.resumeTimer) clearTimeout(this.resumeTimer);
        this.resumeTimer = null;
    };

    scheduleTick = (delay) => {
        if (this.tickTimer) clearTimeout(this.tickTimer);
        this.tickTimer = setTimeout(this.tick, delay);
    };

    tick = () => {
        if (!this.autoRunning) return;

        if (!this.listRef || !this.n) {
            this.scheduleTick(TrendingCarouselConfig.TICK_MS);
            return;
        }

        // user a mexer -> não lutar contra o gesto
        if (this.userInteracting) {
            this.scheduleTick(TrendingCarouselConfig.TICK_MS);
            return;
        }

        // scroll contínuo (->)
        const nextOffset = this.currentOffsetX + TrendingCarouselConfig.STEP_PX;
        this.scrollToOffset(nextOffset, false);
        this.currentOffsetX = nextOffset;

        // recenter cedo (evita “demora” no fim/início)
        const approxAdapterIndex = this.getNearestAdapterIndex(this.currentOffsetX);
        const recentered = this.controller.recenterIfNeeded(approxAdapterIndex, this.n, this.total);
        if (recentered !== approxAdapterIndex) {
            const off = this.controller.offsetForAdapterIndex(recentered);
            this.scrollToOffset(off, false);
            this.currentOffsetX = off;
            this.lastPausedCenterAdapterIndex = null;
            this.scheduleTick(TrendingCarouselConfig.TICK_MS);
            return;
        }

        // pausa quando fica centrado
        const centered = this.getCenteredAdapterIndexIfCentered(this.currentOffsetX);
        if (centered !== -1 && centered !== this.lastPausedCenterAdapterIndex) {
            this.lastPausedCenterAdapterIndex = centered;
            this.scheduleTick(TrendingCarouselConfig.PAUSE_MS);
            return;
        }

        this.scheduleTick(TrendingCarouselConfig.TICK_MS);
    };

    scheduleResume = () => {
        if (!this.props.autoPlay) return;

        if (this.resumeTimer) clearTimeout(this.resumeTimer);
        this.resumeTimer = setTimeout(() => this.startAuto(), TrendingCarouselConfig.RESUME_DELAY_MS);
    };

    // ---------------- SCROLL EVENTS ----------------
    scrollToOffset = (offset, animated) => {
        if (!this.listRef) return;
        this.listRef.scrollToOffset({ offset: Math.max(0, offset), animated });
    };

    onScroll = (e) => {
        this.currentOffsetX = e.nativeEvent.contentOffset.x;
    };

    onBeginDrag = () => {
        // ✅ pára autoplay e desliga snap para o gesto ser igual nos 2 sentidos
        this.userInteracting = true;
        this.stopAuto();
        this.setState({ snapEnabled: false });
    };

    onEnd = () => {
        // reativa snap + retoma autoplay
        this.userInteracting = false;

        // recenter após gesto
        const i = this.getNearestAdapterIndex(this.currentOffsetX);
        const recentered = this.controller.recenterIfNeeded(i, this.n, this.total);
        if (recentered !== i) {
            const off = this.controller.offsetForAdapterIndex(recentered);
            this.scrollToOffset(off, false);
            this.currentOffsetX = off;
        }

        this.lastPausedCenterAdapterIndex = null;
        this.setState({ snapEnabled: true }, this.scheduleResume);
    };

    // ---------------- CENTER CALCS ----------------
    getNearestAdapterIndex = (offsetX) => {
        const { width } = Dimensions.get("window");
        const side = TrendingCarouselConfig.getSidePadding();
        const itemW = TrendingCarouselConfig.getItemWidth();
        const total = TrendingCarouselConfig.getItemTotal();

        const centerX = offsetX + width / 2;
        const raw = (centerX - side - itemW / 2) / total;
        const idx = Math.round(raw);

        if (idx < 0) return 0;
        if (idx >= this.total) return this.total - 1;
        return idx;
    };

    getCenteredAdapterIndexIfCentered = (offsetX) => {
        const { width } = Dimensions.get("window");
        const side = TrendingCarouselConfig.getSidePadding();
        const itemW = TrendingCarouselConfig.getItemWidth();
        const total = TrendingCarouselConfig.getItemTotal();

        const idx = this.getNearestAdapterIndex(offsetX);

        const centerX = offsetX + width / 2;
        const itemCenter = side + idx * total + itemW / 2;
        const dist = Math.abs(itemCenter - centerX);

        return dist <= TrendingCarouselConfig.CENTER_TOLERANCE_PX ? idx : -1;
    };

    // ---------------- RENDER ----------------
    getTitle = (item) => (this.props.getTitle ? this.props.getTitle(item) : item?.title ?? item?.name ?? "");
    getImageUrl = (item) => (this.props.getImageUrl ? this.props.getImageUrl(item) : item?.imageUrl ?? item?.coverUrl ?? null);

    renderItem = ({ item: virtualIndex }) => {
        if (!this.n) return null;

        const realItem = this.baseItems[virtualIndex % this.n];
        const itemW = TrendingCarouselConfig.getItemWidth();
        const title = this.getTitle(realItem);
        const imageUrl = this.getImageUrl(realItem);

        return (
            <TouchableOpacity
                style={{ width: itemW }}
                activeOpacity={0.85}
                onPress={() => this.props.onPressItem?.(realItem)}
            >
                <View style={[styles.coverWrap, { width: itemW, height: itemW }]}>
                    {imageUrl ? <Image source={{ uri: imageUrl }} style={styles.cover} /> : <View style={styles.coverPh} />}
                </View>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
            </TouchableOpacity>
        );
    };

    render() {
        if (!this.state.ready) return null;
        if (!this.state.virtualData.length) return null;

        const side = TrendingCarouselConfig.getSidePadding();
        const total = TrendingCarouselConfig.getItemTotal();

        return (
            <FlatList
                ref={(r) => (this.listRef = r)}
                data={this.state.virtualData}
                horizontal
                renderItem={this.renderItem}
                keyExtractor={(vIdx) => String(vIdx)} // ✅ sempre único

                showsHorizontalScrollIndicator={false}
                onScroll={this.onScroll}
                scrollEventThrottle={16}

                onScrollBeginDrag={this.onBeginDrag}
                onScrollEndDrag={this.onEnd}
                onMomentumScrollEnd={this.onEnd}

                contentContainerStyle={{ paddingHorizontal: side }}
                ItemSeparatorComponent={() => <View style={{ width: TrendingCarouselConfig.GAP }} />}

                // ✅ snap só quando não estás a arrastar (para não pesar mais num sentido)
                snapToInterval={this.state.snapEnabled ? total : undefined}
                snapToAlignment={this.state.snapEnabled ? "center" : undefined}
                decelerationRate={this.state.snapEnabled ? "fast" : "normal"}

                getItemLayout={(_, index) => ({ length: total, offset: total * index, index })}
            />
        );
    }
}

const styles = StyleSheet.create({
    coverWrap: { borderRadius: 14, overflow: "hidden", backgroundColor: "#1b1b1f" },
    cover: { width: "100%", height: "100%" },
    coverPh: { flex: 1, backgroundColor: "rgba(255,255,255,0.10)" },
    title: { marginTop: 8, color: "white", fontWeight: "700", fontSize: 14 },
});
