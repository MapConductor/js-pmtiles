import { PMTilesArchive } from '@mapconductor/js-sdk-core';
import { PMTilesTileProvider } from './PMTilesTileProvider';

// The non-UI half of react-pmtiles' PMTilesRasterLayer (its module-private
// `Opened`, `metadataAttribution` and `measureTileSize`), moved here so the
// React and Vue layers open an archive the same way. Text unchanged apart from
// the class name and `export`.

const DEFAULT_TILE_SIZE = 256;

/** An archive opened for a raster layer, with what the layer needs to know about it. */
export class OpenedPMTilesArchive {
    readonly routeId = `pmtiles-${Math.random().toString(36).slice(2, 10)}`;

    private constructor(
        readonly provider: PMTilesTileProvider,
        readonly tileSize: number,
        readonly attribution: string | null,
    ) {}

    static async open(
        url: string,
        headers: Record<string, string>,
        tileSize: number | undefined,
        attribution: string | undefined,
    ): Promise<OpenedPMTilesArchive> {
        const archive = await PMTilesArchive.open(url, headers);
        const provider = await PMTilesTileProvider.create(archive);
        const credit = attribution ?? (await metadataAttribution(archive));
        return new OpenedPMTilesArchive(
            provider,
            tileSize ?? (await measureTileSize(provider)) ?? DEFAULT_TILE_SIZE,
            credit,
        );
    }
}

/** The archive's own `attribution`, or null when it has none or says nothing readable. */
async function metadataAttribution(archive: PMTilesArchive): Promise<string | null> {
    try {
        const metadata = JSON.parse(await archive.metadata()) as { attribution?: unknown } | null;
        const value = metadata?.attribution;
        return typeof value === 'string' && value.trim() !== '' ? value : null;
    } catch {
        return null;
    }
}

/** The width of the tile at the archive's centre, at its shallowest zoom. */
async function measureTileSize(provider: PMTilesTileProvider): Promise<number | null> {
    if (typeof createImageBitmap !== 'function') return null;
    const { header } = provider;
    const z = header.minZoom;
    const n = 2 ** z;
    const x = Math.min(n - 1, Math.max(0, Math.floor(((header.centerLongitude + 180) / 360) * n)));
    const latitude = (Math.max(-85.0511, Math.min(85.0511, header.centerLatitude)) * Math.PI) / 180;
    const y = Math.min(
        n - 1,
        Math.max(0, Math.floor(((1 - Math.log(Math.tan(latitude) + 1 / Math.cos(latitude)) / Math.PI) / 2) * n)),
    );
    try {
        const bytes = await provider.renderTile({ z, x, y });
        if (!bytes) return null;
        const bitmap = await createImageBitmap(new Blob([bytes as BlobPart]));
        const width = bitmap.width;
        bitmap.close();
        return width > 0 ? width : null;
    } catch {
        return null;
    }
}
