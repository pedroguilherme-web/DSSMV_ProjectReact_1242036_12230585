import TrendingCarouselConfig from "./TrendingCarouselConfig";

export default class TrendingCarouselController {
    setItems(items) {
        const list = Array.isArray(items) ? items : [];
        const n = list.length;

        if (!n) {
            return { baseItems: [], virtualData: [], startAdapterIndex: 0, n: 0, total: 0 };
        }

        const total = n * TrendingCarouselConfig.MULTIPLIER;

        // data “leve”: só índices
        const virtualData = Array.from({ length: total }, (_, i) => i);

        // ancora no “meio” da lista virtual
        const blocks = Math.floor(total / n);
        const midBlock = Math.max(0, Math.floor(blocks / 2));
        const startAdapterIndex = midBlock * n; // começa no item 0, mas no meio

        return { baseItems: list, virtualData, startAdapterIndex, n, total };
    }

    offsetForAdapterIndex(adapterIndex) {
        return adapterIndex * TrendingCarouselConfig.getItemTotal();
    }

    // se estiver muito perto do início/fim, salta para o meio mantendo o mesmo item lógico
    recenterIfNeeded(adapterIndex, n, total) {
        if (!n || !total) return adapterIndex;

        const margin = n * 2;
        if (adapterIndex < margin || adapterIndex > total - margin) {
            const blocks = Math.floor(total / n);
            const midBlock = Math.max(0, Math.floor(blocks / 2));
            return midBlock * n + (adapterIndex % n);
        }
        return adapterIndex;
    }
}
